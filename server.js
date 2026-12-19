import express from 'express';
import { WebSocketServer } from 'ws';
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from 'tiktok-live-connector';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveAppBaseDir() {
    const execPathLower = String(process.execPath || '').toLowerCase();
    const execBaseLower = path.basename(execPathLower);
    const isNodeOrBunRuntime =
        execBaseLower === 'node' ||
        execBaseLower === 'node.exe' ||
        execBaseLower === 'bun' ||
        execBaseLower === 'bun.exe';
    const isCompiledBundle =
        Boolean(process.pkg) ||
        String(__dirname || '').includes('~BUN') ||
        String(process.argv[1] || '').includes('~BUN') ||
        !isNodeOrBunRuntime;

    if (isCompiledBundle) {
        return path.dirname(process.execPath);
    }
    return __dirname;
}

const APP_BASE_DIR = resolveAppBaseDir();
const IS_RENDER = Boolean(process.env.RENDER);
const PUBLIC_URL = String(process.env.RENDER_EXTERNAL_URL || 'https://tiktok-overlay-1a0j.onrender.com').replace(/\/+$/, '');
const DATA_BASE_DIR = IS_RENDER
    ? path.resolve('/tmp', 'tiktok-overlay-data')
    : APP_BASE_DIR;
const SERVER_SESSION_ID = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const MAX_AUDIO_DATA_URL_LEN = 2_500_000;

// ==========================================
// 🔁 ระบบ Reconnect 5 รอบ + ล้างสถิติค้าง 10 นาที
// ==========================================
const MAX_AUTO_RECONNECT_ATTEMPTS = 5;
const STALE_STATS_TTL_MS = 10 * 60 * 1000;
const RECONNECT_DELAYS_MS = [3000, 6000, 12000, 20000, 30000];

let autoReconnectTimer = null;
let autoReconnectAttempts = 0;
let autoReconnectUsername = '';
let disconnectedAt = 0;
let staleStatsCleanupTimer = null;

fs.mkdirSync(DATA_BASE_DIR, { recursive: true });

// ==========================================
// 🔐 โหลดค่าจากไฟล์ .env (Euler Stream API Key เท่านั้น)
// ==========================================
const ENV_FILE = path.resolve(APP_BASE_DIR, '.env');
if (!IS_RENDER && fs.existsSync(ENV_FILE)) {
    const rawEnv = fs.readFileSync(ENV_FILE, 'utf-8');
    for (const line of rawEnv.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if (
            (val.startsWith('"') && val.endsWith('"')) ||
            (val.startsWith("'") && val.endsWith("'"))
        ) {
            val = val.slice(1, -1);
        }
        if (key && process.env[key] === undefined) {
            process.env[key] = val;
        }
    }
}

const EULER_API_KEY = String(process.env.EULER_API_KEY || '').trim();

function hasValidEulerApiKey() {
    return Boolean(EULER_API_KEY);
}

const app = express();
app.use(express.json({ limit: '25mb' }));

app.use((req, res, next) => {
    const reqPath = String(req.path || '').toLowerCase();
    if (
        reqPath.endsWith('.html') ||
        reqPath.endsWith('.js') ||
        reqPath.endsWith('.css') ||
        reqPath.startsWith('/overlay-') ||
        reqPath === '/admin'
    ) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
    }
    next();
});

const DECOR_UPLOAD_DIR = IS_RENDER
    ? path.resolve(DATA_BASE_DIR, 'uploads', 'timer-decor')
    : path.resolve(APP_BASE_DIR, 'public', 'uploads', 'timer-decor');
fs.mkdirSync(DECOR_UPLOAD_DIR, { recursive: true });

app.use('/uploads', express.static(path.dirname(DECOR_UPLOAD_DIR), {
    etag: false,
    lastModified: false,
    maxAge: 0
}));

app.use(express.static(path.resolve(APP_BASE_DIR, 'public'), {
    etag: false,
    lastModified: false,
    maxAge: 0
}));

const ALLOWED_SOUND_MODES = ['chime', 'sparkle', 'fanfare', 'bubble', 'arcade'];
const ALLOWED_OVERLAY_FONTS = ['font-default', 'font-itim', 'font-mali', 'font-sriracha', 'font-pattaya'];
const ALERT_EVENT_TYPES = ['gift', 'follow', 'share', 'superfan', 'subscribe'];
const MAX_ALERT_VISIBLE_CARDS = 1;

function sanitizeOverlayFont(val, fallback = 'font-default') {
    const raw = String(val ?? '').trim().toLowerCase();
    if (!raw || raw === 'default' || raw === 'kanit' || raw === 'font-kanit') return 'font-default';
    const withPrefix = raw.startsWith('font-') ? raw : `font-${raw}`;
    if (ALLOWED_OVERLAY_FONTS.includes(withPrefix)) return withPrefix;
    return ALLOWED_OVERLAY_FONTS.includes(fallback) ? fallback : 'font-default';
}

function clampNum(val, min, max, fallback) {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(min, Math.min(max, num));
}

function sanitizeSoundMode(mode, fallback = 'chime') {
    if (mode === 'custom' || ALLOWED_SOUND_MODES.includes(mode)) return mode;
    return ALLOWED_SOUND_MODES.includes(fallback) ? fallback : 'chime';
}

function normalizeGiftId(val) {
    return String(val ?? '').trim();
}

function normalizeGiftNameKey(val) {
    return String(val ?? '').trim().toLowerCase();
}

function isNumericGiftId(val) {
    return /^\d+$/.test(String(val ?? '').trim());
}

function isSubStickerId(val) {
    return /^sub_/i.test(String(val ?? '').trim());
}

function formatSubStickerDisplayName(rawName, stickerId) {
    const cleaned = String(rawName ?? '')
        .replace(/^sub\s*sticker\s*#?\s*/i, '')
        .trim();
    const baseName = cleaned || stickerId;
    if (/^สติ๊กเกอร์\s*\(/i.test(baseName)) {
        return baseName;
    }
    return `สติ๊กเกอร์(${baseName})`;
}

function extractGiftImageUrl(raw) {
    if (!raw || typeof raw !== 'object') return '';
    const candidates = [
        raw.image,
        raw.giftImage,
        raw.giftPictureUrl,
        raw.pictureUrl,
        raw.iconUrl,
        raw.giftIcon,
        raw.imageUrl,
        raw.icon?.urlList?.[0],
        raw.icon?.urlList?.[1],
        raw.icon?.url_list?.[0],
        raw.gift?.icon?.urlList?.[0],
        raw.gift?.icon?.urlList?.[1],
        raw.gift?.icon?.url_list?.[0],
        raw.gift?.image?.urlList?.[0],
        raw.gift?.image?.url_list?.[0],
        raw.giftDetails?.giftImage?.urlList?.[0],
        raw.giftDetails?.giftImage?.url_list?.[0]
    ];
    for (const c of candidates) {
        if (typeof c === 'string') {
            const trimmed = c.trim();
            if (trimmed.startsWith('http') || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) {
                return trimmed;
            }
        }
    }
    return '';
}

function sanitizeGiftSoundRules(rawRules) {
    const clean = {};
    if (!rawRules || typeof rawRules !== 'object' || Array.isArray(rawRules)) return clean;

    Object.entries(rawRules).forEach(([rawKey, rule]) => {
        if (!rule || typeof rule !== 'object') return;
        const giftId = normalizeGiftId(rule.giftId ?? rawKey);
        const giftName = String(rule.giftName ?? '').trim();
        const key = giftId || normalizeGiftNameKey(giftName || rawKey);
        if (!key) return;

        const rawAudio = typeof rule.customSoundData === 'string' ? rule.customSoundData : '';
        const customSoundData = rawAudio.length <= MAX_AUDIO_DATA_URL_LEN ? rawAudio : '';
        const customSoundName = typeof rule.customSoundName === 'string' ? rule.customSoundName.slice(0, 120) : '';
        const mode = rule.mode === 'custom' && customSoundData
            ? 'custom'
            : sanitizeSoundMode(rule.mode, 'chime');

        clean[key] = {
            giftId,
            giftName: giftName || (giftId ? `Gift #${giftId}` : String(rawKey)),
            image: extractGiftImageUrl(rule),
            enabled: rule.enabled !== undefined ? Boolean(rule.enabled) : true,
            mode,
            volume: clampNum(rule.volume, 0, 1, 0.8),
            customSoundData,
            customSoundName
        };
    });

    return clean;
}

function sanitizeKnownGiftsList(rawList) {
    if (!Array.isArray(rawList)) return [];
    const byKey = new Map();

    rawList.forEach((item) => {
        if (!item || typeof item !== 'object') return;
        const rawId = normalizeGiftId(item.id ?? item.giftId ?? '');
        const rawName = String(item.name ?? item.giftName ?? '').trim();
        const image = extractGiftImageUrl(item);
        const coins = Math.max(0, Number(item.coins ?? item.diamondCount ?? 0) || 0);
        if (!rawId && !rawName) return;

        const isSub = isSubStickerId(rawId);
        const cleanId = (isNumericGiftId(rawId) || isSub) ? rawId : '';
        const nameKey = normalizeGiftNameKey(rawName);
        const mapKey = isSub
            ? `sub:${cleanId}`
            : (nameKey && !/^gift\s*#/i.test(rawName)
                ? `name:${nameKey}`
                : `id:${cleanId || rawId || rawName}`);

        const prev = byKey.get(mapKey);
        if (!prev) {
            byKey.set(mapKey, {
                id: cleanId || rawId || rawName,
                name: rawName || (cleanId ? `Gift #${cleanId}` : `Gift #${rawId}`),
                coins,
                image
            });
        } else {
            byKey.set(mapKey, {
                id: (isNumericGiftId(cleanId) || isSub)
                    ? cleanId
                    : ((isNumericGiftId(prev.id) || isSubStickerId(prev.id)) ? prev.id : (cleanId || prev.id)),
                name: rawName && !/^gift\s*#/i.test(rawName) ? rawName : prev.name,
                coins: coins > 0 ? coins : prev.coins,
                image: image || prev.image || ''
            });
        }
    });

    return Array.from(byKey.values());
}

function resolveDataFilePath(fileName) {
    const safeName = path.basename(fileName);
    const dataPath = path.resolve(DATA_BASE_DIR, safeName);
    const repoPath = path.resolve(APP_BASE_DIR, safeName);

    if (IS_RENDER) {
        if (!fs.existsSync(dataPath) && fs.existsSync(repoPath)) {
            try {
                fs.copyFileSync(repoPath, dataPath);
            } catch (_) { }
        }
        return dataPath;
    }
    return fs.existsSync(dataPath) ? dataPath : repoPath;
}

const PORT = Number(process.env.PORT) || 3000;
const server = app.listen(PORT, '0.0.0.0', () => {
    const baseHint = IS_RENDER ? PUBLIC_URL : `http://localhost:${PORT}`;
    console.log(`หน้าตั้งค่า: ${baseHint}/admin`);
    console.log(`Overlay (Like): ${baseHint}/overlay-like.html`);
    console.log(`Overlay (Gift): ${baseHint}/overlay-gift.html`);
    console.log(`Overlay (Gift Alert): ${baseHint}/overlay-gift-alert.html`);
    console.log(`Overlay (Timer): ${baseHint}/overlay-timer.html`);
    console.log(`📁 Data Dir: ${DATA_BASE_DIR}`);
    console.log(`🆔 Session ID: ${SERVER_SESSION_ID}`);
    if (!hasValidEulerApiKey()) {
        console.warn('⚠️ ยังไม่พบ EULER_API_KEY ใน Environment — ระบบจะอนุญาตให้เชื่อมต่อเฉพาะเมื่อตั้งค่า EULER_API_KEY เท่านั้น');
    } else {
        console.log('🔑 โหลด EULER_API_KEY สำเร็จ (โหมดใช้ Euler Stream API Key เท่านั้น)');
    }

    if (!IS_RENDER) {
        const localUrl = `http://localhost:${PORT}/admin.html`;
        const startCmd = process.platform === 'win32' ? `start ${localUrl}` : process.platform === 'darwin' ? `open ${localUrl}` : `xdg-open ${localUrl}`;
        exec(startCmd);
    }
});

server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
        console.error(`❌ พอร์ต ${PORT} ถูกใช้งานอยู่แล้ว กรุณาปิดโปรเซสเดิมที่รันพอร์ต ${PORT} ก่อนครับ`);
    } else {
        console.error('❌ Server Error:', err);
    }
});

process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason) => {
    console.error('❌ Unhandled Rejection:', reason);
});

const wss = new WebSocketServer({ server });

function broadcast(data) {
    const payload = JSON.stringify({
        sessionId: SERVER_SESSION_ID,
        ...data
    });
    wss.clients.forEach(client => {
        if (client.readyState === 1) client.send(payload);
    });
}

const CONFIG_FILE = resolveDataFilePath('config.json');
const GIFTS_DATA_FILE = resolveDataFilePath('gifts-data.json');

const defaultConfig = {
    username: 'ladynooze',
    overlayStyle: 'modern',
    likeDisplayMode: 'like-only',
    likeOverlapAnimation: 'slide-x',
    likeOverlapIntervalSec: 8,
    likeFontFamily: 'font-default',
    giftFontFamily: 'font-default',
    giftAlertFontFamily: 'font-default',
    showLikeBox: true,
    showLeaderboard: true,
    showGiftLeaderboard: true,
    topLimit: 5,
    leaderboardTitle: '❤️ อันดับกดใจ',
    giftLeaderboardTitle: '🎁 อันดับส่งเหรียญ',
    titleColor: '#f472b6',
    nameColor: '#ffffff',
    accentColor: '#ff4d6d',
    bgColor: '#141518',
    bgOpacity: 0.88,
    giftAlertDuration: 4,
    giftAlertMaxVisible: MAX_ALERT_VISIBLE_CARDS,
    giftAlertScale: 1,
    giftAlertTitleColor: '#f472b6',
    giftAlertNameColor: '#ffffff',
    giftAlertAccentColor: '#ff4d6d',
    giftAlertBgColor: '#141518',
    giftAlertBgOpacity: 0.9,
    giftAlertTextShadowEnabled: true,
    giftAlertTextShadowColor: '#000000',
    giftAlertTextShadowBlur: 10,
    giftAlertSoundEnabled: true,
    giftAlertSoundMode: 'chime',
    giftAlertSoundVolume: 0.75,
    giftAlertEvents: {},
    giftSoundRules: {}
};

function sanitizeConfigPatch(partial = {}) {
    const next = { ...partial };
    if (next.likeDisplayMode !== undefined) {
        const allowedModes = ['like-only', 'overlap', 'gift-only'];
        next.likeDisplayMode = allowedModes.includes(next.likeDisplayMode) ? next.likeDisplayMode : 'like-only';
    }
    if (next.likeOverlapAnimation !== undefined) {
        const allowedAnims = ['slide-x', 'slide-y', 'fade'];
        next.likeOverlapAnimation = allowedAnims.includes(next.likeOverlapAnimation) ? next.likeOverlapAnimation : 'slide-x';
    }
    if (next.likeOverlapIntervalSec !== undefined) {
        next.likeOverlapIntervalSec = clampNum(next.likeOverlapIntervalSec, 3, 60, 8);
    }
    if (next.likeFontFamily !== undefined) {
        next.likeFontFamily = sanitizeOverlayFont(next.likeFontFamily, 'font-default');
    }
    if (next.giftFontFamily !== undefined) {
        next.giftFontFamily = sanitizeOverlayFont(next.giftFontFamily, 'font-default');
    }
    if (next.giftAlertFontFamily !== undefined) {
        next.giftAlertFontFamily = sanitizeOverlayFont(next.giftAlertFontFamily, 'font-default');
    }
    if (next.giftAlertDuration !== undefined) {
        next.giftAlertDuration = clampNum(next.giftAlertDuration, 1.5, 30, 4);
    }
    if (next.giftAlertScale !== undefined) {
        next.giftAlertScale = clampNum(next.giftAlertScale, 0.6, 3, 1);
    }
    if (next.giftAlertMaxVisible !== undefined) {
        next.giftAlertMaxVisible = MAX_ALERT_VISIBLE_CARDS;
    }
    if (next.giftSoundRules !== undefined) {
        next.giftSoundRules = sanitizeGiftSoundRules(next.giftSoundRules);
    }
    return next;
}

let config = { ...defaultConfig };
if (fs.existsSync(CONFIG_FILE)) {
    try {
        config = sanitizeConfigPatch({ ...defaultConfig, ...JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8')) });
        console.log('📂 โหลดการตั้งค่าเดิมสำเร็จจาก config.json');
    } catch (e) {
        console.error('⚠️ โหลดไฟล์ config ไม่สำเร็จ ใช้ค่าเริ่มต้นแทน');
    }
} else {
    try {
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
    } catch (e) {
        console.error('⚠️ สร้างไฟล์ config.json เริ่มต้นไม่สำเร็จ:', e);
    }
}

function getAlertCardDurationSec() {
    return clampNum(config?.giftAlertDuration, 1.5, 30, 4);
}

function saveConfigToFile() {
    try {
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
    } catch (e) {
        console.error('⚠️ บันทึกไฟล์ config ไม่สำเร็จ:', e);
    }
}

// ==========================================
// 🎁 ไฟล์ข้อมูลของขวัญแยกเฉพาะ (gifts-data.json)
// ==========================================
function loadGiftsDataFromFile() {
    try {
        if (fs.existsSync(GIFTS_DATA_FILE)) {
            const parsed = JSON.parse(fs.readFileSync(GIFTS_DATA_FILE, 'utf-8'));
            return {
                knownGifts: sanitizeKnownGiftsList(parsed?.knownGifts),
                giftSoundRules: sanitizeGiftSoundRules(parsed?.giftSoundRules)
            };
        }
    } catch (e) {
        console.error('⚠️ โหลด gifts-data.json ไม่สำเร็จ:', e);
    }
    return { knownGifts: [], giftSoundRules: {} };
}

let giftsDataState = loadGiftsDataFromFile();

if (
    config.giftSoundRules &&
    typeof config.giftSoundRules === 'object' &&
    Object.keys(config.giftSoundRules).length > 0 &&
    Object.keys(giftsDataState.giftSoundRules).length === 0
) {
    giftsDataState.giftSoundRules = sanitizeGiftSoundRules(config.giftSoundRules);
}

config.giftSoundRules = sanitizeGiftSoundRules(giftsDataState.giftSoundRules);

function saveGiftsDataToFile() {
    try {
        fs.writeFileSync(GIFTS_DATA_FILE, JSON.stringify({
            knownGifts: giftsDataState.knownGifts,
            giftSoundRules: giftsDataState.giftSoundRules
        }, null, 2));
    } catch (e) {
        console.error('⚠️ บันทึก gifts-data.json ไม่สำเร็จ:', e);
    }
}

saveGiftsDataToFile();

function recordServerKnownGift(giftItem) {
    if (!giftItem || typeof giftItem !== 'object') return false;
    const rawId = normalizeGiftId(giftItem.id ?? giftItem.giftId ?? '');
    const rawName = String(giftItem.name ?? giftItem.giftName ?? '').trim();
    const image = extractGiftImageUrl(giftItem);
    const coins = Math.max(0, Number(giftItem.coins ?? giftItem.diamondCount ?? 0) || 0);
    if (!rawId && !rawName) return false;

    giftsDataState.knownGifts = sanitizeKnownGiftsList([
        {
            id: (isNumericGiftId(rawId) || isSubStickerId(rawId)) ? rawId : (rawId || rawName),
            name: rawName || (rawId ? `Gift #${rawId}` : `Gift #${rawId}`),
            coins,
            image
        },
        ...giftsDataState.knownGifts
    ]);
    saveGiftsDataToFile();
    return true;
}

// ==========================================
// 🛡️ ระบบเช็คสถานะการโดนบล็อก / Rate Limit
// ==========================================
const blockMonitor = {
    isBlocked: false,
    blockType: 'none',
    message: 'ปกติ (ยังไม่โดนบล็อก)',
    rawError: null,
    blockedAt: null,
    retryAfterSec: 0,
    lastCheckedAt: null
};

function classifyTikTokError(err) {
    const status = err?.status || err?.statusCode || err?.response?.status || 0;
    const msg = String(err?.message || err || '');
    const lower = msg.toLowerCase();

    if (
        lower.includes('missing euler api key') ||
        lower.includes('invalid api key') ||
        lower.includes('unauthorized') ||
        status === 401
    ) {
        return {
            isBlocked: false,
            blockType: 'missing_api_key',
            message: 'Euler Stream API Key ไม่ถูกต้องหรือไม่ได้ตั้งค่าใน Environment',
            retryAfterSec: 0
        };
    }

    if (
        lower.includes('offline') ||
        lower.includes('not live') ||
        lower.includes('user is not online') ||
        lower.includes('room not found') ||
        lower.includes('failed to retrieve room id')
    ) {
        return {
            isBlocked: false,
            blockType: 'none',
            message: 'ปกติ (ไม่โดนบล็อก — ช่องนี้ยังไม่เปิดไลฟ์)',
            retryAfterSec: 0
        };
    }

    if (
        status === 429 ||
        lower.includes('429') ||
        lower.includes('rate limit') ||
        lower.includes('too many requests') ||
        lower.includes('quota')
    ) {
        const retryHeader = Number(err?.response?.headers?.['retry-after']);
        const waitSec = !Number.isNaN(retryHeader) && retryHeader > 0 ? Math.min(30, retryHeader) : 15;
        return {
            isBlocked: false,
            blockType: 'rate_limit_429',
            message: `จำกัดความถี่คำขอชั่วคราว (429) — พัก ${waitSec} วินาทีแล้วลองใหม่ได้`,
            retryAfterSec: waitSec
        };
    }

    if (
        status === 403 ||
        lower.includes('403') ||
        lower.includes('captcha') ||
        lower.includes('verify') ||
        lower.includes('blocked') ||
        lower.includes('access denied') ||
        lower.includes('ttwid')
    ) {
        return {
            isBlocked: false,
            blockType: 'captcha_or_waf',
            message: 'TikTok Web ปฏิเสธคำขอโดยตรง (403) — แต่ยังใช้งานผ่าน Euler Stream ได้',
            retryAfterSec: 10
        };
    }

    if (lower.includes('sign') || lower.includes('euler')) {
        return {
            isBlocked: false,
            blockType: 'euler_api_error',
            message: 'ตรวจสอบการเชื่อมต่อหรือโควตา Euler Stream API Key',
            retryAfterSec: 15
        };
    }

    return {
        isBlocked: false,
        blockType: 'network_error',
        message: 'เชื่อมต่อล่าช้า/Timeout (ยังไม่พบสัญญาณโดนบล็อก)',
        retryAfterSec: 0
    };
}

function getBlockStatusPayload() {
    let remainingCooldownSec = 0;
    if (blockMonitor.isBlocked && blockMonitor.blockedAt && blockMonitor.retryAfterSec > 0) {
        const elapsedSec = Math.floor((Date.now() - blockMonitor.blockedAt) / 1000);
        remainingCooldownSec = Math.max(0, blockMonitor.retryAfterSec - elapsedSec);
        if (remainingCooldownSec === 0) {
            blockMonitor.isBlocked = false;
            blockMonitor.blockType = 'none';
            blockMonitor.message = 'พ้นช่วงพักแล้ว (พร้อมลองเชื่อมต่อใหม่)';
        }
    }

    return {
        type: 'blockStatus',
        isBlocked: blockMonitor.isBlocked,
        blockType: blockMonitor.blockType,
        message: blockMonitor.message,
        rawError: blockMonitor.rawError,
        blockedAt: blockMonitor.blockedAt,
        remainingCooldownSec,
        lastCheckedAt: blockMonitor.lastCheckedAt
    };
}

function broadcastBlockStatus() {
    broadcast(getBlockStatusPayload());
}

async function runManualBlockCheck() {
    const now = Date.now();
    if (blockMonitor.lastCheckedAt && now - blockMonitor.lastCheckedAt < 10000) {
        broadcastBlockStatus();
        return;
    }

    blockMonitor.lastCheckedAt = now;
    broadcast({ type: 'blockStatus', checking: true, message: 'กำลังตรวจสอบสถานะ...' });

    if (tiktokConnection?.roomId) {
        blockMonitor.isBlocked = false;
        blockMonitor.blockType = 'none';
        blockMonitor.message = `ปกติ (เชื่อมต่อห้องไลฟ์ Room ID: ${tiktokConnection.roomId} อยู่)`;
        blockMonitor.rawError = null;
        blockMonitor.blockedAt = null;
        blockMonitor.retryAfterSec = 0;
        broadcastBlockStatus();
        return;
    }

    if (hasValidEulerApiKey()) {
        blockMonitor.isBlocked = false;
        blockMonitor.blockType = 'none';
        blockMonitor.message = 'ปกติ (ตั้งค่า Euler Stream API Key พร้อมใช้งานแล้ว)';
        blockMonitor.rawError = null;
        blockMonitor.blockedAt = null;
        blockMonitor.retryAfterSec = 0;
        broadcastBlockStatus();
        return;
    }

    blockMonitor.isBlocked = false;
    blockMonitor.blockType = 'missing_api_key';
    blockMonitor.message = 'ยังไม่พบ EULER_API_KEY ใน Environment';
    blockMonitor.rawError = null;
    blockMonitor.blockedAt = null;
    blockMonitor.retryAfterSec = 0;
    broadcastBlockStatus();
}

// ==========================================
// ส่วนเชื่อมต่อ TikTok Live (โหมดกดเชื่อมต่อเอง + Euler Stream API Key เท่านั้น)
// ==========================================
let tiktokConnection = null;
let isConnecting = false;
let isSimulatedLive = false;
let lastConnectAttemptAt = 0;
const MIN_CONNECT_GAP_MS = 5000;

let isStreamReady = false;
let streamReadyAt = 0;
let streamReadyTimer = null;

function setStreamNotReady() {
    isStreamReady = false;
    streamReadyAt = 0;
    if (streamReadyTimer) {
        clearTimeout(streamReadyTimer);
        streamReadyTimer = null;
    }
}

function markStreamReadyAfterInitialBurst(delayMs = 1500) {
    setStreamNotReady();
    streamReadyTimer = setTimeout(() => {
        isStreamReady = true;
        streamReadyAt = Date.now();
        streamReadyTimer = null;
    }, delayMs);
}

let currentStatus = {
    status: 'offline',
    message: hasValidEulerApiKey()
        ? 'โหมดกดเชื่อมต่อเอง: กดปุ่ม "เชื่อมต่อ" เพื่อเริ่มดึงข้อมูล (Euler Stream API Key)'
        : 'กรุณาตั้งค่า EULER_API_KEY ใน Environment ก่อนกดเชื่อมต่อ'
};

const userLikes = new Map();
const userGifts = new Map();
const avatarCache = new Map();
const giftStreakTotals = new Map();
const giftStreakRepeatCounts = new Map();
const recentGiftEventTimestamps = new Map();
let totalLikeCounter = 0;
let likeBroadcastTimer = null;

function clearAutoReconnectTimer() {
    if (autoReconnectTimer) {
        clearTimeout(autoReconnectTimer);
        autoReconnectTimer = null;
    }
}

function clearStaleStatsCleanupTimer() {
    if (staleStatsCleanupTimer) {
        clearTimeout(staleStatsCleanupTimer);
        staleStatsCleanupTimer = null;
    }
}

function cancelRecoveryTimers() {
    clearAutoReconnectTimer();
    clearStaleStatsCleanupTimer();
    autoReconnectAttempts = 0;
    autoReconnectUsername = '';
    disconnectedAt = 0;
}

function scheduleStaleStatsCleanup() {
    clearStaleStatsCleanupTimer();
    if (!disconnectedAt) disconnectedAt = Date.now();

    staleStatsCleanupTimer = setTimeout(() => {
        staleStatsCleanupTimer = null;
        if (tiktokConnection?.roomId || isSimulatedLive) return;
        resetLiveSessionStats();
        disconnectedAt = 0;
        currentStatus = {
            status: 'offline',
            message: 'ไม่ได้เชื่อมต่อเกิน 10 นาที — ล้างข้อมูลกดใจและเหรียญที่ค้างแล้ว'
        };
        broadcast(currentStatus);
    }, STALE_STATS_TTL_MS);
}

function scheduleAutoReconnect(targetUsername) {
    const cleanUser = String(targetUsername || '').trim().replace(/^@+/, '');
    if (!cleanUser || !hasValidEulerApiKey() || isSimulatedLive) return;

    if (autoReconnectAttempts >= MAX_AUTO_RECONNECT_ATTEMPTS) {
        currentStatus = {
            status: 'offline',
            message: `เชื่อมต่อ @${cleanUser} ใหม่ครบ ${MAX_AUTO_RECONNECT_ATTEMPTS} รอบแล้วยังไม่สำเร็จ (ยังเก็บยอดค้างไว้จนครบ 10 นาที)`
        };
        broadcast(currentStatus);
        return;
    }

    clearAutoReconnectTimer();
    const delayMs = RECONNECT_DELAYS_MS[Math.min(autoReconnectAttempts, RECONNECT_DELAYS_MS.length - 1)];
    autoReconnectAttempts += 1;
    autoReconnectUsername = cleanUser;

    currentStatus = {
        status: 'checking',
        message: `หลุดการเชื่อมต่อ — เตรียมเชื่อม @${cleanUser} ใหม่รอบที่ ${autoReconnectAttempts}/${MAX_AUTO_RECONNECT_ATTEMPTS} ใน ${Math.round(delayMs / 1000)} วิ...`
    };
    broadcast(currentStatus);

    autoReconnectTimer = setTimeout(async () => {
        autoReconnectTimer = null;
        if (tiktokConnection?.roomId || isSimulatedLive) return;
        config.username = cleanUser;
        await startConnection(true, { preserveStats: true, fromAutoReconnect: true });
    }, delayMs);
}

// ==========================================
// 📋 คิวแจ้งเตือนฝั่งเซิร์ฟเวอร์
// ==========================================
let alertQueue = [];

function broadcastAlertQueueUpdate() {
    broadcast({
        type: 'alertQueueUpdate',
        queue: alertQueue,
        queueCount: alertQueue.length,
        timestamp: Date.now()
    });
}

function pushToServerAlertQueue(eventPayload) {
    if (!eventPayload || typeof eventPayload !== 'object') return null;
    const item = {
        ...eventPayload,
        hasSavedRule: Boolean(eventPayload.hasSavedRule),
        displayDurationSec: Number.isFinite(Number(eventPayload.displayDurationSec))
            ? Number(eventPayload.displayDurationSec)
            : getAlertCardDurationSec(),
        queuedAt: eventPayload.queuedAt || Date.now()
    };
    alertQueue.push(item);
    broadcastAlertQueueUpdate();
    return item;
}

function resolveGiftSoundRule(giftId, giftName) {
    const rules = giftsDataState.giftSoundRules || config.giftSoundRules || {};
    const cleanId = normalizeGiftId(giftId);
    const cleanNameKey = normalizeGiftNameKey(giftName);

    if (cleanId && rules[cleanId]) return rules[cleanId];
    if (cleanId) {
        const byId = Object.values(rules).find((r) => r && normalizeGiftId(r.giftId) === cleanId);
        if (byId) return byId;
    }
    if (cleanNameKey && rules[cleanNameKey]) return rules[cleanNameKey];
    if (cleanNameKey) {
        const byName = Object.values(rules).find((r) => r && normalizeGiftNameKey(r.giftName) === cleanNameKey);
        if (byName) return byName;
    }
    return null;
}

function buildGiftAlertEventPayload({
    giftId = 'gift',
    giftName = 'ของขวัญ',
    giftImage = '',
    nickname = 'ผู้ชม',
    uniqueId = '',
    profilePictureUrl = '',
    coins = 1,
    repeatCount = 1,
    isMock = false
}) {
    const cleanId = normalizeGiftId(giftId || 'gift');
    const cleanName = String(giftName || `Gift #${cleanId}`).trim();
    const matchedRule = resolveGiftSoundRule(cleanId, cleanName);
    const hasSavedRule = Boolean(matchedRule);
    const displayDurationSec = getAlertCardDurationSec();
    const resolvedImage = giftImage || matchedRule?.image || '';

    const soundOverride = matchedRule
        ? {
            ruleKey: cleanId || normalizeGiftNameKey(cleanName),
            soundEnabled: matchedRule.enabled !== false,
            soundMode: matchedRule.mode,
            soundVolume: matchedRule.volume,
            customSoundData: matchedRule.customSoundData || '',
            customSoundName: matchedRule.customSoundName || ''
        }
        : null;

    return {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        eventType: 'gift',
        giftId: cleanId,
        giftName: cleanName,
        giftImage: resolvedImage,
        image: resolvedImage,
        nickname,
        uniqueId: uniqueId || nickname,
        profilePictureUrl,
        coins,
        repeatCount,
        isMock,
        hasSavedRule,
        displayDurationSec,
        soundOverride,
        timestamp: Date.now()
    };
}

function extractAvatarUrl(u) {
    if (!u) return '';
    const candidates = [u.profilePictureUrl, u.avatarThumb, u.avatarMedium, u.avatarLarger, u.profilePicture];
    for (const item of candidates) {
        if (!item) continue;
        if (typeof item === 'string' && item.startsWith('http')) return item;
        if (Array.isArray(item.urlList) && item.urlList.length > 0) {
            const jpegUrl = item.urlList.find(url => url.includes('.jpeg') || url.includes('.jpg'));
            return jpegUrl || item.urlList[0];
        }
    }
    return '';
}

function buildUserAlertPayload(eventType, data = {}) {
    const userObj = data.user || data;
    const nickname = String(userObj?.nickname || userObj?.uniqueId || data?.nickname || 'ผู้ชม').trim() || 'ผู้ชม';
    const displayId = String(userObj?.displayId || userObj?.uniqueId || nickname).trim() || nickname;
    const userKey = String(userObj?.userId || userObj?.uniqueId || userObj?.secUid || nickname);
    const profilePictureUrl =
        avatarCache.get(userKey) ||
        extractAvatarUrl(userObj) ||
        extractAvatarUrl(data) ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayId)}`;

    return {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        eventType,
        nickname,
        uniqueId: displayId,
        profilePictureUrl,
        repeatCount: Math.max(1, Number(data.repeatCount || data.count || 1)),
        level: Number(data.level || data.fanLevel || data.badgeLevel || 0) || 0,
        months: Number(data.months || data.subMonths || 0) || 0,
        hasSavedRule: false,
        displayDurationSec: getAlertCardDurationSec(),
        timestamp: Date.now()
    };
}

function buildQueuedAlertPayload(rawData = {}) {
    const evType = ALERT_EVENT_TYPES.includes(rawData.eventType) ? rawData.eventType : 'gift';
    const nickname = String(rawData.nickname || 'Queue Tester').trim() || 'Queue Tester';
    const uniqueId = String(rawData.uniqueId || nickname).trim() || nickname;
    const repeatCount = Math.max(1, Number(rawData.repeatCount) || 1);
    const profilePictureUrl =
        rawData.profilePictureUrl ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(uniqueId)}`;

    if (evType === 'gift') {
        const giftId = normalizeGiftId(rawData.giftId || '5655');
        const giftName = String(rawData.giftName || 'Rose').trim() || 'Rose';
        const coins = Math.max(0, Number(rawData.coins) || 0);
        return buildGiftAlertEventPayload({
            giftId,
            giftName,
            giftImage: extractGiftImageUrl(rawData),
            nickname,
            uniqueId,
            profilePictureUrl,
            coins,
            repeatCount,
            isMock: Boolean(rawData.isMock)
        });
    }

    const basePayload = buildUserAlertPayload(evType, rawData);
    return {
        ...basePayload,
        ...rawData,
        id: rawData.id || basePayload.id,
        eventType: evType,
        nickname,
        uniqueId,
        profilePictureUrl,
        repeatCount,
        hasSavedRule: false,
        displayDurationSec: getAlertCardDurationSec(),
        timestamp: Date.now()
    };
}

function enqueueAlertEvent(rawData = {}) {
    const payload = buildQueuedAlertPayload(rawData);
    const item = pushToServerAlertQueue(payload);

    broadcast({
        type: 'alertEvent',
        eventData: payload
    });

    return item;
}

function clearServerAlertQueue() {
    alertQueue = [];
    broadcastAlertQueueUpdate();
}

function clearScheduledLikeBroadcast() {
    if (likeBroadcastTimer) {
        clearTimeout(likeBroadcastTimer);
        likeBroadcastTimer = null;
    }
}

function resetLiveSessionStats() {
    clearScheduledLikeBroadcast();
    userLikes.clear();
    userGifts.clear();
    giftStreakTotals.clear();
    giftStreakRepeatCounts.clear();
    recentGiftEventTimestamps.clear();
    totalLikeCounter = 0;

    broadcast({ type: 'leaderboard', topLikers: [], topGifters: [], totalLikeCount: 0 });
    broadcast({ type: 'giftLeaderboard', topGifters: [] });
    broadcast({ type: 'resetLikes' });
    broadcast({ type: 'resetGifts' });
}

function cleanupConnection() {
    setStreamNotReady();
    isSimulatedLive = false;
    if (tiktokConnection) {
        try {
            tiktokConnection.removeAllListeners();
            if (typeof tiktokConnection.disconnect === 'function') {
                tiktokConnection.disconnect();
            }
        } catch (e) { }
        tiktokConnection = null;
    }
}

function disconnectConnection(reasonMessage = 'ตัดการเชื่อมต่อแล้ว') {
    cancelRecoveryTimers();
    cleanupConnection();
    isConnecting = false;
    currentStatus = { status: 'offline', message: reasonMessage };
    broadcast(currentStatus);
}

function simulateGoLive(targetUsername) {
    const cleanUser = String(targetUsername || config.username || 'demo_streamer').trim().replace(/^@+/, '') || 'demo_streamer';
    config.username = cleanUser;
    saveConfigToFile();
    broadcast({ type: 'config', config });

    cancelRecoveryTimers();
    cleanupConnection();
    isConnecting = false;
    isSimulatedLive = true;
    isStreamReady = true;
    streamReadyAt = Date.now();
    resetLiveSessionStats();

    currentStatus = {
        status: 'online',
        message: `🟢 [จำลอง] กำลังไลฟ์สดช่อง @${cleanUser}`
    };
    broadcast(currentStatus);
    return currentStatus;
}

function simulateEndLive(targetUsername) {
    const cleanUser = String(targetUsername || config.username || 'demo_streamer').trim().replace(/^@+/, '') || 'demo_streamer';
    cancelRecoveryTimers();
    cleanupConnection();
    isConnecting = false;
    isSimulatedLive = false;
    resetLiveSessionStats();

    currentStatus = {
        status: 'offline',
        message: `🔴 [จำลอง] ลงสตรีมช่อง @${cleanUser} แล้ว (รีเซ็ตสถิติแล้ว)`
    };
    broadcast(currentStatus);
    return currentStatus;
}

// ==========================================
// ⏳ ระบบตัวจับเวลาหลักบนเซิร์ฟเวอร์
// ==========================================
const DEFAULT_TIMER_SECONDS = 10 * 60;
const DEFAULT_TIMER_EXPIRED_TEXT = 'หมดเวลาแล้วน้าา!';
const DEFAULT_TIMER_FONT = 'font-default';
const DEFAULT_TIMER_SMALL_FONT_SCALE = 1;
const ALLOWED_TIMER_FONTS = ['font-default', 'font-itim', 'font-mali', 'font-sriracha', 'font-pattaya'];

function normalizeHexColor(val, fallback = '#ffffff') {
    const str = String(val || '').trim();
    if (/^#[0-9a-fA-F]{6}$/.test(str)) return str.toLowerCase();
    if (/^#[0-9a-fA-F]{3}$/.test(str)) {
        return ('#' + str.slice(1).split('').map((c) => c + c).join('')).toLowerCase();
    }
    return fallback;
}

function normalizeExpiredText(val, fallback = DEFAULT_TIMER_EXPIRED_TEXT) {
    if (typeof val !== 'string') return fallback;
    const trimmed = val.trim();
    return trimmed || fallback;
}

function normalizeTimerFont(val, fallback = DEFAULT_TIMER_FONT) {
    const clean = String(val || '').trim();
    if (ALLOWED_TIMER_FONTS.includes(clean)) return clean;
    const lower = clean.toLowerCase();
    if (!lower || lower === 'default' || lower === 'kanit' || lower === 'font-kanit') return 'font-default';
    if (lower === 'itim' || lower === 'font-itim') return 'font-itim';
    if (lower === 'mali' || lower === 'font-mali') return 'font-mali';
    if (lower === 'sriracha' || lower === 'font-sriracha') return 'font-sriracha';
    if (lower === 'pattaya' || lower === 'font-pattaya') return 'font-pattaya';
    return fallback;
}

function normalizeTimerSmallFontScale(val, fallback = DEFAULT_TIMER_SMALL_FONT_SCALE) {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(0.7, Math.min(1.6, Number(num.toFixed(2))));
}

let timerState = {
    remainingSeconds: DEFAULT_TIMER_SECONDS,
    initialSeconds: DEFAULT_TIMER_SECONDS,
    isRunning: false,
    theme: 'theme-sakura',
    size: 'size-large',
    shape: 'shape-card',
    fontFamily: DEFAULT_TIMER_FONT,
    smallFontScale: DEFAULT_TIMER_SMALL_FONT_SCALE,
    textColor: '#ffffff',
    title: 'พักแป๊บนึงน้าา ~',
    expiredText: DEFAULT_TIMER_EXPIRED_TEXT,
    decorItems: []
};

const TIMER_CONFIG_FILE = resolveDataFilePath('timer-config.json');

function saveTimerConfigToFile() {
    try {
        const snapshot = {
            title: timerState.title,
            expiredText: normalizeExpiredText(timerState.expiredText, DEFAULT_TIMER_EXPIRED_TEXT),
            theme: timerState.theme,
            size: timerState.size,
            shape: timerState.shape,
            fontFamily: normalizeTimerFont(timerState.fontFamily, DEFAULT_TIMER_FONT),
            smallFontScale: normalizeTimerSmallFontScale(timerState.smallFontScale, DEFAULT_TIMER_SMALL_FONT_SCALE),
            textColor: normalizeHexColor(timerState.textColor, '#ffffff'),
            remainingSeconds: timerState.remainingSeconds,
            initialSeconds: timerState.initialSeconds,
            decorItems: Array.isArray(timerState.decorItems) ? timerState.decorItems : []
        };
        fs.writeFileSync(TIMER_CONFIG_FILE, JSON.stringify(snapshot, null, 2));
    } catch (e) {
        console.error('⚠️ บันทึก timer-config.json ไม่สำเร็จ:', e);
    }
}

function loadTimerConfigFromFile() {
    if (!fs.existsSync(TIMER_CONFIG_FILE)) {
        saveTimerConfigToFile();
        return;
    }
    try {
        const saved = JSON.parse(fs.readFileSync(TIMER_CONFIG_FILE, 'utf-8'));
        if (saved && typeof saved === 'object') {
            timerState = {
                ...timerState,
                title: typeof saved.title === 'string' ? saved.title : timerState.title,
                expiredText: saved.expiredText !== undefined
                    ? normalizeExpiredText(saved.expiredText, DEFAULT_TIMER_EXPIRED_TEXT)
                    : timerState.expiredText,
                theme: saved.theme || timerState.theme,
                size: saved.size || timerState.size,
                shape: saved.shape || timerState.shape,
                fontFamily: normalizeTimerFont(saved.fontFamily ?? saved.font, timerState.fontFamily),
                smallFontScale: saved.smallFontScale !== undefined
                    ? normalizeTimerSmallFontScale(saved.smallFontScale, timerState.smallFontScale)
                    : timerState.smallFontScale,
                textColor: normalizeHexColor(saved.textColor, '#ffffff'),
                remainingSeconds: Number.isFinite(Number(saved.remainingSeconds))
                    ? Math.max(0, Number(saved.remainingSeconds))
                    : timerState.remainingSeconds,
                initialSeconds: Number.isFinite(Number(saved.initialSeconds))
                    ? Math.max(0, Number(saved.initialSeconds))
                    : timerState.initialSeconds,
                isRunning: false,
                decorItems: Array.isArray(saved.decorItems) ? saved.decorItems : []
            };
            console.log('⏳ โหลดการตั้งค่าตัวจับเวลาสำเร็จจาก timer-config.json');
        }
    } catch (e) {
        console.error('⚠️ โหลด timer-config.json ไม่สำเร็จ ใช้ค่าเริ่มต้นแทน');
    }
}

loadTimerConfigFromFile();

let timerInterval = null;

function broadcastTimerState() {
    broadcast({
        type: 'timerStateUpdate',
        timerState
    });
}

function stopTimerInterval() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function startTimerInterval() {
    stopTimerInterval();
    if (timerState.remainingSeconds <= 0) {
        timerState.remainingSeconds = DEFAULT_TIMER_SECONDS;
        timerState.initialSeconds = DEFAULT_TIMER_SECONDS;
    }
    if (timerState.remainingSeconds > timerState.initialSeconds) {
        timerState.initialSeconds = timerState.remainingSeconds;
    }
    timerState.isRunning = true;
    broadcastTimerState();

    timerInterval = setInterval(() => {
        if (timerState.remainingSeconds > 1) {
            timerState.remainingSeconds -= 1;
            broadcastTimerState();
        } else {
            timerState.remainingSeconds = 0;
            timerState.isRunning = false;
            stopTimerInterval();
            saveTimerConfigToFile();
            broadcastTimerState();
        }
    }, 1000);
}

function handleTimerCommand(msg) {
    switch (msg.action) {
        case 'syncFullState':
            if (msg.timerState && typeof msg.timerState === 'object') {
                timerState = {
                    ...timerState,
                    title: msg.timerState.title ?? timerState.title,
                    expiredText: msg.timerState.expiredText !== undefined
                        ? normalizeExpiredText(msg.timerState.expiredText, timerState.expiredText)
                        : timerState.expiredText,
                    theme: msg.timerState.theme ?? timerState.theme,
                    size: msg.timerState.size ?? timerState.size,
                    shape: msg.timerState.shape ?? timerState.shape,
                    fontFamily: (msg.timerState.fontFamily !== undefined || msg.timerState.font !== undefined)
                        ? normalizeTimerFont(msg.timerState.fontFamily ?? msg.timerState.font, timerState.fontFamily)
                        : timerState.fontFamily,
                    smallFontScale: msg.timerState.smallFontScale !== undefined
                        ? normalizeTimerSmallFontScale(msg.timerState.smallFontScale, timerState.smallFontScale)
                        : timerState.smallFontScale,
                    textColor: msg.timerState.textColor !== undefined
                        ? normalizeHexColor(msg.timerState.textColor, timerState.textColor)
                        : timerState.textColor,
                    remainingSeconds: msg.timerState.remainingSeconds ?? timerState.remainingSeconds,
                    initialSeconds: msg.timerState.initialSeconds ?? timerState.initialSeconds,
                    isRunning: Boolean(msg.timerState.isRunning),
                    decorItems: Array.isArray(msg.timerState.decorItems) ? msg.timerState.decorItems : timerState.decorItems
                };
                saveTimerConfigToFile();
                if (timerState.isRunning) {
                    startTimerInterval();
                } else {
                    stopTimerInterval();
                    broadcastTimerState();
                }
            }
            break;
        case 'saveConfig':
            if (msg.timerState && typeof msg.timerState === 'object') {
                timerState = {
                    ...timerState,
                    title: msg.timerState.title ?? timerState.title,
                    expiredText: msg.timerState.expiredText !== undefined
                        ? normalizeExpiredText(msg.timerState.expiredText, timerState.expiredText)
                        : timerState.expiredText,
                    theme: msg.timerState.theme ?? timerState.theme,
                    size: msg.timerState.size ?? timerState.size,
                    shape: msg.timerState.shape ?? timerState.shape,
                    fontFamily: (msg.timerState.fontFamily !== undefined || msg.timerState.font !== undefined)
                        ? normalizeTimerFont(msg.timerState.fontFamily ?? msg.timerState.font, timerState.fontFamily)
                        : timerState.fontFamily,
                    smallFontScale: msg.timerState.smallFontScale !== undefined
                        ? normalizeTimerSmallFontScale(msg.timerState.smallFontScale, timerState.smallFontScale)
                        : timerState.smallFontScale,
                    textColor: msg.timerState.textColor !== undefined
                        ? normalizeHexColor(msg.timerState.textColor, timerState.textColor)
                        : timerState.textColor,
                    remainingSeconds: msg.timerState.remainingSeconds ?? timerState.remainingSeconds,
                    initialSeconds: msg.timerState.initialSeconds ?? timerState.initialSeconds,
                    decorItems: Array.isArray(msg.timerState.decorItems) ? msg.timerState.decorItems : timerState.decorItems
                };
            }
            saveTimerConfigToFile();
            broadcastTimerState();
            break;
        case 'setFont':
        case 'setFontFamily':
            if (msg.fontFamily || msg.font) {
                timerState.fontFamily = normalizeTimerFont(msg.fontFamily || msg.font, timerState.fontFamily);
                saveTimerConfigToFile();
                broadcastTimerState();
            }
            break;
        case 'setSmallFontScale':
            if (msg.smallFontScale !== undefined) {
                timerState.smallFontScale = normalizeTimerSmallFontScale(msg.smallFontScale, timerState.smallFontScale);
                saveTimerConfigToFile();
                broadcastTimerState();
            }
            break;
        case 'setExpiredText':
            if (typeof msg.expiredText === 'string') {
                timerState.expiredText = normalizeExpiredText(msg.expiredText, DEFAULT_TIMER_EXPIRED_TEXT);
                saveTimerConfigToFile();
                broadcastTimerState();
            }
            break;
        case 'setTextColor':
            if (typeof msg.textColor === 'string') {
                timerState.textColor = normalizeHexColor(msg.textColor, '#ffffff');
                saveTimerConfigToFile();
                broadcastTimerState();
            }
            break;
        case 'start':
            startTimerInterval();
            break;
        case 'pause':
            timerState.isRunning = false;
            stopTimerInterval();
            saveTimerConfigToFile();
            broadcastTimerState();
            break;
        case 'toggle':
            if (timerState.isRunning) {
                timerState.isRunning = false;
                stopTimerInterval();
                saveTimerConfigToFile();
                broadcastTimerState();
            } else {
                startTimerInterval();
            }
            break;
        case 'reset':
            timerState.isRunning = false;
            stopTimerInterval();
            timerState.remainingSeconds = DEFAULT_TIMER_SECONDS;
            timerState.initialSeconds = DEFAULT_TIMER_SECONDS;
            saveTimerConfigToFile();
            broadcastTimerState();
            break;
        case 'clearZero':
            timerState.isRunning = false;
            stopTimerInterval();
            timerState.remainingSeconds = 0;
            timerState.initialSeconds = 0;
            saveTimerConfigToFile();
            broadcastTimerState();
            break;
        case 'adjust': {
            const delta = Number(msg.delta !== undefined ? msg.delta : (msg.deltaSeconds || 0));
            const wasFinished = timerState.remainingSeconds === 0 && !timerState.isRunning;
            const nextSec = Math.max(0, timerState.remainingSeconds + delta);
            timerState.remainingSeconds = nextSec;

            if (!timerState.isRunning) {
                timerState.initialSeconds = nextSec;
            } else if (nextSec > timerState.initialSeconds) {
                timerState.initialSeconds = nextSec;
            }

            saveTimerConfigToFile();

            if (wasFinished && delta > 0 && nextSec > 0) {
                startTimerInterval();
            } else {
                broadcastTimerState();
            }
            break;
        }
        case 'setTheme':
            if (msg.theme) {
                timerState.theme = msg.theme;
                saveTimerConfigToFile();
                broadcastTimerState();
            }
            break;
        case 'setSize':
            if (msg.size) {
                timerState.size = msg.size;
                saveTimerConfigToFile();
                broadcastTimerState();
            }
            break;
        case 'setShape':
            if (msg.shape) {
                timerState.shape = msg.shape;
                saveTimerConfigToFile();
                broadcastTimerState();
            }
            break;
        case 'setTitle':
            if (typeof msg.title === 'string') {
                timerState.title = msg.title;
                saveTimerConfigToFile();
                broadcastTimerState();
            }
            break;
        case 'setDecorItems':
            timerState.decorItems = Array.isArray(msg.decorItems) ? msg.decorItems : [];
            saveTimerConfigToFile();
            broadcastTimerState();
            break;
        case 'setDecorPriority':
            if (Array.isArray(msg.decorItems)) {
                timerState.decorItems = msg.decorItems;
            } else if (msg.id && msg.decorPriority && Array.isArray(timerState.decorItems)) {
                timerState.decorItems = timerState.decorItems.map((item) =>
                    item.id === msg.id ? { ...item, priority: msg.decorPriority } : item
                );
            }
            saveTimerConfigToFile();
            broadcastTimerState();
            break;
        case 'setDecorTransform':
            if (Array.isArray(msg.decorItems)) {
                timerState.decorItems = msg.decorItems;
            } else if (msg.id && Array.isArray(timerState.decorItems)) {
                timerState.decorItems = timerState.decorItems.map((item) =>
                    item.id === msg.id
                        ? {
                            ...item,
                            scale: Number(msg.decorScale) || 1,
                            x: Number(msg.decorX) || 0,
                            y: Number(msg.decorY) || 0
                        }
                        : item
                );
            }
            saveTimerConfigToFile();
            broadcastTimerState();
            break;
        case 'requestSync':
            broadcastTimerState();
            break;
    }
}

// ==========================================
// 🧸 ดัก Sub Stickers เข้าสู่รายชื่อของขวัญโดยตรง
// ==========================================
function ingestSubStickersIntoGiftList(sourceLabel, data = {}) {
    const userObj = data.user || data;
    const nickname = String(userObj?.nickname || userObj?.uniqueId || 'ผู้ชม').trim() || 'ผู้ชม';
    const displayId = String(userObj?.displayId || userObj?.uniqueId || nickname).trim() || nickname;
    const userKey = String(userObj?.userId || userObj?.uniqueId || userObj?.secUid || nickname);

    const rawEmotes = Array.isArray(data.emotes)
        ? data.emotes
        : (data.emote ? [data.emote] : []);

    if (rawEmotes.length === 0) return;

    const now = Date.now();
    const batchId = `${now}_${userKey}_${Math.random().toString(36).slice(2, 6)}`;
    let addedAny = false;

    const canPlayLiveStickerSound =
        isStreamReady &&
        streamReadyAt > 0 &&
        (now - streamReadyAt) >= 0;

    rawEmotes.forEach((em, idx) => {
        const emoteObj = em?.emote || em || {};
        const rawEmoteId = String(
            emoteObj.emoteId ??
            emoteObj.id ??
            em?.emoteId ??
            em?.id ??
            `emote_${idx}`
        ).trim();
        const stickerId = isSubStickerId(rawEmoteId) ? rawEmoteId : `sub_${rawEmoteId}`;
        const rawStickerName = String(
            emoteObj.name ??
            emoteObj.emoteName ??
            em?.name ??
            stickerId
        ).trim();
        const displayStickerName = formatSubStickerDisplayName(rawStickerName, stickerId);
        const stickerImage =
            emoteObj.image?.urlList?.[0] ||
            emoteObj.image?.url_list?.[0] ||
            emoteObj.imageUrl ||
            extractGiftImageUrl(emoteObj) ||
            '';

        const dedupKey = `sub_ev_${userKey}_${stickerId}`;
        const lastSeen = recentGiftEventTimestamps.get(dedupKey) || 0;
        if (now - lastSeen < 500) return;
        recentGiftEventTimestamps.set(dedupKey, now);
        setTimeout(() => recentGiftEventTimestamps.delete(dedupKey), 2000);

        const saved = recordServerKnownGift({
            id: stickerId,
            name: displayStickerName,
            coins: 0,
            image: stickerImage
        });

        if (saved) {
            addedAny = true;
            broadcast({
                type: 'knownGift',
                giftEvent: {
                    id: stickerId,
                    giftId: stickerId,
                    name: displayStickerName,
                    giftName: displayStickerName,
                    coins: 0,
                    image: stickerImage
                }
            });
        }

        const matchedRule = resolveGiftSoundRule(stickerId, displayStickerName);
        const isFirstInMessage = idx === 0;
        const shouldPlaySound = canPlayLiveStickerSound && isFirstInMessage;

        broadcast({
            type: 'subSticker',
            stickerEvent: {
                id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                batchId,
                stickerIndex: idx + 1,
                stickerTotal: rawEmotes.length,
                playSound: shouldPlaySound,
                isInitialBurst: !canPlayLiveStickerSound,
                giftId: stickerId,
                giftName: displayStickerName,
                nickname,
                uniqueId: displayId,
                image: stickerImage,
                soundRule: matchedRule || null,
                timestamp: Date.now()
            }
        });
    });

    if (addedAny) {
        broadcast({
            type: 'giftsDataUpdate',
            knownGifts: giftsDataState.knownGifts,
            giftSoundRules: giftsDataState.giftSoundRules
        });
    }
}

function getTopLikers() {
    return Array.from(userLikes.entries())
        .map(([user, info]) => ({ user, nickname: info.nickname, count: info.count, profilePictureUrl: info.profilePictureUrl || '' }))
        .sort((a, b) => b.count - a.count)
        .slice(0, config.topLimit);
}

function getTopGifters() {
    return Array.from(userGifts.entries())
        .map(([user, info]) => ({ user, nickname: info.nickname, count: info.coins, profilePictureUrl: info.profilePictureUrl || '' }))
        .sort((a, b) => b.count - a.count)
        .slice(0, config.topLimit);
}

function broadcastPreviewAlertSound(payload = {}) {
    const body = payload && typeof payload === 'object' ? payload : {};
    broadcast({
        type: 'previewGiftAlertSound',
        eventType: body.eventType || body.config?.eventType || body.eventData?.eventType || 'gift',
        config: body.config && typeof body.config === 'object' ? body.config : null,
        eventData: body.eventData && typeof body.eventData === 'object' ? body.eventData : null,
        timestamp: Date.now()
    });
}

function triggerClearAlertQueue(options = {}) {
    const clearActive = options.clearActive !== undefined ? Boolean(options.clearActive) : false;
    clearServerAlertQueue();
    broadcast({
        type: 'clearAlertQueue',
        clearActive,
        timestamp: Date.now()
    });
}

function scheduleLikeBroadcast() {
    if (likeBroadcastTimer) return;
    likeBroadcastTimer = setTimeout(() => {
        likeBroadcastTimer = null;
        broadcast({
            type: 'state',
            totalLikeCount: totalLikeCounter,
            topLikers: getTopLikers()
        });
    }, 100);
}

function triggerMockLike() {
    const mockUsers = [
        { name: 'five.exe 🌧️', id: 'mock_1' },
        { name: 'IMRAN 😎', id: 'mock_2' },
        { name: 'Bas Smile ✨', id: 'mock_3' },
        { name: 'Nong Aoom 💖', id: 'mock_4' },
        { name: 'Bankaza 🎮', id: 'mock_5' },
        { name: 'Ploy Supaporn 🌸', id: 'mock_6' },
        { name: 'Golf Rider 🏍️', id: 'mock_7' },
        { name: 'June Moji 🍡', id: 'mock_8' },
        { name: 'Ton CPU 💻', id: 'mock_9' },
        { name: 'Mew Cat 🐱', id: 'mock_10' }
    ];
    const randomUser = mockUsers[Math.floor(Math.random() * mockUsers.length)];
    const likeBatch = Math.floor(Math.random() * 15) + 1;
    totalLikeCounter += likeBatch;

    const profilePictureUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(randomUser.id)}`;
    const currentRecord = userLikes.get(randomUser.id) || { nickname: randomUser.name, count: 0, profilePictureUrl, isMock: true };
    currentRecord.nickname = randomUser.name;
    currentRecord.profilePictureUrl = profilePictureUrl;
    currentRecord.count += likeBatch;
    currentRecord.isMock = true;
    userLikes.set(randomUser.id, currentRecord);

    scheduleLikeBroadcast();
}

function triggerMockGift(body = {}) {
    const mockGifters = [
        { name: 'Rich Man 💰', id: 'mock_g1', coins: 100, giftId: '5655', giftName: 'Rose', giftImage: 'https://p16-webcast.tiktokcdn.com/img/maliva/webcast-va/eba3a9bb85c33e017f364888d9777498~tplv-obj.png' },
        { name: 'Angel 💖', id: 'mock_g2', coins: 500, giftId: '5879', giftName: 'TikTok', giftImage: '' },
        { name: 'VIP Gamer 🎮', id: 'mock_g3', coins: 50, giftId: '6064', giftName: 'GG', giftImage: '' },
        { name: 'Boss 👑', id: 'mock_g4', coins: 1000, giftId: '5658', giftName: 'Perfume', giftImage: 'https://p16-webcast.tiktokcdn.com/img/maliva/webcast-va/2842903285483755091~tplv-obj.png' },
        { name: 'Auntie Mae 🥧', id: 'mock_g5', coins: 30, giftId: '5655', giftName: 'Rose', giftImage: 'https://p16-webcast.tiktokcdn.com/img/maliva/webcast-va/eba3a9bb85c33e017f364888d9777498~tplv-obj.png' },
        { name: 'Nong Tent ⛺', id: 'mock_g6', coins: 200, giftId: '7934', giftName: 'Heart Me', giftImage: 'https://p16-webcast.tiktokcdn.com/img/maliva/webcast-va/8f478714829368186619572146990845~tplv-obj.png' },
        { name: 'Captain ⚓', id: 'mock_g7', coins: 150, giftId: '5655', giftName: 'Rose', giftImage: 'https://p16-webcast.tiktokcdn.com/img/maliva/webcast-va/eba3a9bb85c33e017f364888d9777498~tplv-obj.png' },
        { name: 'Doctor Who 🩺', id: 'mock_g8', coins: 300, giftId: '5879', giftName: 'TikTok', giftImage: '' },
        { name: 'Artist Zee 🎨', id: 'mock_g9', coins: 80, giftId: '6064', giftName: 'GG', giftImage: '' },
        { name: 'Lucky Star ⭐', id: 'mock_g10', coins: 777, giftId: '7934', giftName: 'Heart Me', giftImage: 'https://p16-webcast.tiktokcdn.com/img/maliva/webcast-va/8f478714829368186619572146990845~tplv-obj.png' }
    ];
    const randomGifter = mockGifters[Math.floor(Math.random() * mockGifters.length)];
    const repeatCount = Math.max(1, Number(body.repeatCount || 1));
    const coinVal = (Number(body.coins) || randomGifter.coins || 50) * repeatCount;
    const giftId = normalizeGiftId(body.giftId ?? randomGifter.giftId);
    const giftName = String(body.giftName || randomGifter.giftName || 'ของขวัญ').trim();
    const giftImage = extractGiftImageUrl(body) || randomGifter.giftImage || '';
    const nickname = String(body.nickname || randomGifter.name).trim();
    const userId = String(body.userId || randomGifter.id).trim();

    const profilePictureUrl =
        body.profilePictureUrl ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(userId)}`;

    const record = userGifts.get(userId) || { nickname, coins: 0, profilePictureUrl, isMock: true };
    record.nickname = nickname;
    record.profilePictureUrl = profilePictureUrl;
    record.coins += coinVal;
    record.isMock = true;
    userGifts.set(userId, record);

    const giftEvent = buildGiftAlertEventPayload({
        giftId,
        giftName,
        giftImage,
        nickname,
        uniqueId: userId,
        profilePictureUrl,
        coins: coinVal,
        repeatCount,
        isMock: true
    });

    recordServerKnownGift({
        id: giftId || giftName,
        name: giftName,
        coins: coinVal,
        image: giftEvent.giftImage
    });

    pushToServerAlertQueue(giftEvent);

    broadcast({
        type: 'knownGift',
        giftEvent: {
            id: giftId || giftName,
            giftId: giftId || giftName,
            name: giftName,
            giftName,
            coins: coinVal,
            image: giftEvent.giftImage
        }
    });

    broadcast({
        type: 'gift',
        topGifters: getTopGifters(),
        giftEvent
    });
}

function shutdownServerGracefully() {
    cancelRecoveryTimers();

    try {
        stopTimerInterval();
    } catch (_) { }

    try {
        cleanupConnection();
    } catch (_) { }

    try {
        saveConfigToFile();
        saveTimerConfigToFile();
        saveGiftsDataToFile();
    } catch (_) { }

    broadcast({ type: 'shutdown', message: 'กำลังปิดเซิร์ฟเวอร์...' });

    wss.clients.forEach((client) => {
        try {
            client.close(1000, 'Server shutting down');
        } catch (_) { }
    });

    server.close(() => {
        process.exit(0);
    });

    setTimeout(() => {
        process.exit(0);
    }, 600);
}

// ==========================================
// 🌐 เส้นทางหน้าเว็บและ REST API Routes
// ==========================================
const PAGE_ROUTES = {
    '/admin': 'public/admin/admin.html',
    '/admin.html': 'public/admin/admin.html',
    '/overlay-like': 'public/overlays/like/overlay-like.html',
    '/overlay-like.html': 'public/overlays/like/overlay-like.html',
    '/overlay-gift': 'public/overlays/gift/overlay-gift.html',
    '/overlay-gift.html': 'public/overlays/gift/overlay-gift.html',
    '/overlay-gift-alert': 'public/overlays/gift-alert/overlay-gift-alert.html',
    '/overlay-gift-alert.html': 'public/overlays/gift-alert/overlay-gift-alert.html',
    '/overlay-timer': 'public/overlays/timer/overlay-timer.html',
    '/overlay-timer.html': 'public/overlays/timer/overlay-timer.html'
};

Object.entries(PAGE_ROUTES).forEach(([routePath, relFile]) => {
    app.get(routePath, (req, res) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.sendFile(path.resolve(APP_BASE_DIR, relFile));
    });
});

app.get('/healthz', (req, res) => {
    res.status(200).json({
        ok: true,
        service: 'tiktok-overlay',
        sessionId: SERVER_SESSION_ID,
        render: IS_RENDER,
        timestamp: Date.now()
    });
});

app.get('/api/session', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    return res.json({
        ok: true,
        sessionId: SERVER_SESSION_ID,
        timestamp: Date.now()
    });
});

app.get('/api/alert-queue', (req, res) => {
    return res.json({
        ok: true,
        queue: alertQueue,
        queueCount: alertQueue.length,
        timestamp: Date.now()
    });
});

app.get('/api/gifts-data', (req, res) => {
    return res.json({
        ok: true,
        sessionId: SERVER_SESSION_ID,
        knownGifts: giftsDataState.knownGifts,
        giftSoundRules: giftsDataState.giftSoundRules
    });
});

app.post('/api/gifts-data', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    if (Array.isArray(body.knownGifts)) {
        giftsDataState.knownGifts = sanitizeKnownGiftsList(body.knownGifts);
    }
    if (body.giftItem && typeof body.giftItem === 'object') {
        recordServerKnownGift(body.giftItem);
    }
    if (body.giftSoundRules && typeof body.giftSoundRules === 'object' && !Array.isArray(body.giftSoundRules)) {
        giftsDataState.giftSoundRules = sanitizeGiftSoundRules(body.giftSoundRules);
        config.giftSoundRules = { ...giftsDataState.giftSoundRules };
    }

    saveGiftsDataToFile();
    saveConfigToFile();

    broadcast({
        type: 'giftsDataUpdate',
        knownGifts: giftsDataState.knownGifts,
        giftSoundRules: giftsDataState.giftSoundRules
    });
    broadcast({
        type: 'config',
        config: { ...config, giftSoundRules: giftsDataState.giftSoundRules }
    });

    return res.json({
        ok: true,
        knownGifts: giftsDataState.knownGifts,
        giftSoundRules: giftsDataState.giftSoundRules
    });
});

app.delete('/api/gifts-data/sub-sticker/:id', (req, res) => {
    const targetId = normalizeGiftId(decodeURIComponent(req.params.id || ''));
    if (!targetId) {
        return res.status(400).json({ ok: false, message: 'ไม่พบ ID ของ Sub Sticker' });
    }

    giftsDataState.knownGifts = giftsDataState.knownGifts.filter(
        (g) => normalizeGiftId(g.id) !== targetId
    );

    Object.keys(giftsDataState.giftSoundRules || {}).forEach((k) => {
        const r = giftsDataState.giftSoundRules[k];
        if (normalizeGiftId(k) === targetId || normalizeGiftId(r?.giftId) === targetId) {
            delete giftsDataState.giftSoundRules[k];
        }
    });

    config.giftSoundRules = { ...giftsDataState.giftSoundRules };
    saveGiftsDataToFile();
    saveConfigToFile();

    broadcast({
        type: 'giftsDataUpdate',
        knownGifts: giftsDataState.knownGifts,
        giftSoundRules: giftsDataState.giftSoundRules
    });

    return res.json({
        ok: true,
        deletedId: targetId,
        knownGifts: giftsDataState.knownGifts,
        giftSoundRules: giftsDataState.giftSoundRules
    });
});

app.delete('/api/gifts-data/known-gifts', (req, res) => {
    giftsDataState.knownGifts = [];
    saveGiftsDataToFile();
    broadcast({
        type: 'giftsDataUpdate',
        knownGifts: giftsDataState.knownGifts,
        giftSoundRules: giftsDataState.giftSoundRules
    });
    return res.json({ ok: true, knownGifts: [] });
});

app.get('/api/config', (req, res) => {
    return res.json({ ...config, sessionId: SERVER_SESSION_ID, giftSoundRules: giftsDataState.giftSoundRules });
});

app.post('/api/connect', async (req, res) => {
    const rawUser = String(req.body?.username || config.username || '').trim().replace(/^@+/, '');
    if (!rawUser) {
        return res.status(400).json({ ok: false, message: 'กรุณาระบุ Username ช่อง TikTok ก่อนครับ' });
    }

    if (!hasValidEulerApiKey()) {
        const msg = 'ไม่พบ EULER_API_KEY ใน Environment — ระบบนี้ใช้เฉพาะ Euler Stream API Key เท่านั้น';
        currentStatus = { status: 'offline', message: msg };
        broadcast(currentStatus);
        return res.status(400).json({ ok: false, status: 'offline', message: msg });
    }

    config.username = rawUser;
    saveConfigToFile();
    broadcast({ type: 'config', config });

    await startConnection(true);
    const ok = currentStatus.status === 'online' || currentStatus.status === 'checking';
    return res.status(ok ? 200 : 400).json({
        ok,
        status: currentStatus.status,
        message: currentStatus.message
    });
});

app.post('/api/disconnect', (req, res) => {
    disconnectConnection('ตัดการเชื่อมต่อแล้ว (โหมดกดเชื่อมต่อเอง)');
    return res.json({ ok: true, status: currentStatus.status, message: currentStatus.message });
});

app.post('/api/shutdown', (req, res) => {
    if (IS_RENDER) {
        return res.status(400).json({ ok: false, message: 'โหมดออนไลน์บน Render ไม่รองรับการปิดเซิร์ฟเวอร์จากหน้าเว็บ' });
    }
    res.json({ ok: true, message: 'กำลังปิดเซิร์ฟเวอร์และหน้าเว็บ...' });
    setTimeout(() => {
        shutdownServerGracefully();
    }, 120);
});

app.post('/api/simulate-go-live', (req, res) => {
    const status = simulateGoLive(req.body?.username);
    return res.json({ ok: true, ...status });
});

app.post('/api/simulate-end-live', (req, res) => {
    const status = simulateEndLive(req.body?.username);
    return res.json({ ok: true, ...status });
});

app.get('/api/block-status', async (req, res) => {
    await runManualBlockCheck();
    const payload = getBlockStatusPayload();
    return res.json({
        ok: true,
        blocked: Boolean(payload.isBlocked),
        ...payload
    });
});

app.post('/api/config', (req, res) => {
    const partial = sanitizeConfigPatch(req.body && typeof req.body === 'object' ? req.body : {});
    const oldUsername = (config.username || '').trim().replace('@', '').toLowerCase();
    config = sanitizeConfigPatch({ ...config, ...partial });
    if (partial.giftSoundRules !== undefined) {
        giftsDataState.giftSoundRules = sanitizeGiftSoundRules(partial.giftSoundRules);
        saveGiftsDataToFile();
    }
    const newUsername = (config.username || '').trim().replace('@', '').toLowerCase();
    saveConfigToFile();

    broadcast({ type: 'config', config });
    broadcast({ type: 'leaderboard', topLikers: getTopLikers(), topGifters: getTopGifters(), totalLikeCount: totalLikeCounter });
    broadcast({ type: 'giftLeaderboard', topGifters: getTopGifters() });

    if (oldUsername !== newUsername) {
        disconnectConnection(`เปลี่ยนชื่อช่องเป็น @${newUsername || '-'} แล้ว กดปุ่ม "เชื่อมต่อ" เพื่อเริ่มดึงข้อมูล`);
    }

    return res.json({ ok: true, config });
});

app.get('/api/timer-config', (req, res) => {
    return res.json({ ok: true, sessionId: SERVER_SESSION_ID, timerState });
});

app.post('/api/timer-config', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const nextState = body.timerState && typeof body.timerState === 'object' ? body.timerState : body;

    timerState = {
        ...timerState,
        title: typeof nextState.title === 'string' ? nextState.title : timerState.title,
        expiredText: nextState.expiredText !== undefined
            ? normalizeExpiredText(nextState.expiredText, timerState.expiredText)
            : timerState.expiredText,
        theme: nextState.theme || timerState.theme,
        size: nextState.size || timerState.size,
        shape: nextState.shape || timerState.shape,
        fontFamily: (nextState.fontFamily !== undefined || nextState.font !== undefined)
            ? normalizeTimerFont(nextState.fontFamily ?? nextState.font, timerState.fontFamily)
            : timerState.fontFamily,
        smallFontScale: nextState.smallFontScale !== undefined
            ? normalizeTimerSmallFontScale(nextState.smallFontScale, timerState.smallFontScale)
            : timerState.smallFontScale,
        textColor: nextState.textColor !== undefined
            ? normalizeHexColor(nextState.textColor, '#ffffff')
            : timerState.textColor,
        remainingSeconds: nextState.remainingSeconds !== undefined
            ? Math.max(0, Number(nextState.remainingSeconds) || 0)
            : timerState.remainingSeconds,
        initialSeconds: nextState.initialSeconds !== undefined
            ? Math.max(0, Number(nextState.initialSeconds) || 0)
            : timerState.initialSeconds,
        decorItems: Array.isArray(nextState.decorItems) ? nextState.decorItems : timerState.decorItems
    };

    saveTimerConfigToFile();
    broadcastTimerState();
    return res.json({ ok: true, timerState });
});

app.post('/api/timer-decor/upload', (req, res) => {
    try {
        const { fileName, dataUrl } = req.body || {};
        if (!dataUrl || typeof dataUrl !== 'string') {
            return res.status(400).json({ ok: false, message: 'ไม่พบข้อมูลไฟล์รูปภาพ' });
        }
        const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
        if (!match) {
            return res.status(400).json({ ok: false, message: 'รองรับเฉพาะไฟล์รูปภาพ PNG, JPG, WEBP หรือ GIF เท่านั้นครับ' });
        }
        const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
        const buffer = Buffer.from(match[2], 'base64');
        if (buffer.length > 8 * 1024 * 1024) {
            return res.status(400).json({ ok: false, message: 'ขนาดไฟล์รูปภาพต้องไม่เกิน 8MB ครับ' });
        }

        const safeBase = path.basename(String(fileName || 'decor'))
            .replace(/\.[^/.]+$/, '')
            .replace(/[^a-zA-Z0-9_-]/g, '_')
            .slice(0, 40) || 'decor';
        const uniqueName = `${safeBase}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.${ext}`;
        const filePath = path.join(DECOR_UPLOAD_DIR, uniqueName);
        fs.writeFileSync(filePath, buffer);

        const publicUrl = `/uploads/timer-decor/${uniqueName}`;
        return res.json({
            ok: true,
            url: publicUrl,
            name: path.basename(String(fileName || uniqueName))
        });
    } catch (err) {
        console.error('Upload timer decor error:', err);
        return res.status(500).json({ ok: false, message: 'อัปโหลดรูปตกแต่งไม่สำเร็จ' });
    }
});

app.post('/api/preview-alert-sound', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    broadcastPreviewAlertSound(body);
    return res.json({ ok: true });
});

app.post('/api/test-queue-alert', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const item = enqueueAlertEvent(body);
    return res.json({
        ok: true,
        item,
        queue: alertQueue,
        queueCount: alertQueue.length
    });
});

app.post('/api/clear-alert-queue', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    triggerClearAlertQueue({ clearActive: body.clearActive });
    return res.json({ ok: true, queue: [], queueCount: 0 });
});

app.post('/api/mock-like', (req, res) => {
    triggerMockLike();
    return res.json({ ok: true, totalLikeCount: totalLikeCounter, topLikers: getTopLikers() });
});

app.post('/api/clear-mock-like', (req, res) => {
    clearScheduledLikeBroadcast();
    for (const [key, value] of userLikes.entries()) {
        if (value.isMock) userLikes.delete(key);
    }
    broadcast({ type: 'leaderboard', topLikers: getTopLikers(), topGifters: getTopGifters(), totalLikeCount: totalLikeCounter });
    return res.json({ ok: true });
});

app.post('/api/reset-likes', (req, res) => {
    clearScheduledLikeBroadcast();
    userLikes.clear();
    totalLikeCounter = 0;
    broadcast({ type: 'leaderboard', topLikers: getTopLikers(), topGifters: getTopGifters(), totalLikeCount: totalLikeCounter });
    broadcast({ type: 'resetLikes' });
    return res.json({ ok: true });
});

app.post('/api/mock-gift', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const requestedType = ALERT_EVENT_TYPES.includes(body.eventType) ? body.eventType : null;

    if (requestedType && requestedType !== 'gift') {
        const sampleByType = {
            follow: {
                eventType: 'follow',
                nickname: 'Ploy Supaporn 🌸',
                uniqueId: 'ploy.supaporn',
                profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PloySupaporn',
                repeatCount: 1
            },
            share: {
                eventType: 'share',
                nickname: 'Bas Smile ✨',
                uniqueId: 'bas.smile',
                profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=BasSmile',
                repeatCount: 1
            },
            superfan: {
                eventType: 'superfan',
                nickname: 'Boss 👑',
                uniqueId: 'boss.vip',
                profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=BossSuperFan',
                level: 5,
                repeatCount: 1
            },
            subscribe: {
                eventType: 'subscribe',
                nickname: 'June Moji 🍡',
                uniqueId: 'june.moji',
                profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=JuneSub',
                months: 2,
                repeatCount: 1
            }
        };
        const baseEv = buildUserAlertPayload(requestedType, {
            ...sampleByType[requestedType],
            ...body
        });
        const eventData = {
            ...baseEv,
            ...sampleByType[requestedType],
            ...body,
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            eventType: requestedType,
            hasSavedRule: false,
            displayDurationSec: getAlertCardDurationSec(),
            timestamp: Date.now()
        };
        pushToServerAlertQueue(eventData);
        broadcast({ type: requestedType, [requestedType === 'superfan' ? 'superfanEvent' : `${requestedType}Event`]: eventData });
        broadcast({ type: 'alertEvent', eventData });
        return res.json({ ok: true });
    }

    triggerMockGift(body);
    return res.json({ ok: true, topGifters: getTopGifters() });
});

app.post('/api/clear-mock-gift', (req, res) => {
    for (const [key, value] of userGifts.entries()) {
        if (value.isMock) userGifts.delete(key);
    }
    broadcast({ type: 'giftLeaderboard', topGifters: getTopGifters() });
    return res.json({ ok: true });
});

app.post('/api/reset-gifts', (req, res) => {
    userGifts.clear();
    giftStreakTotals.clear();
    giftStreakRepeatCounts.clear();
    recentGiftEventTimestamps.clear();
    broadcast({ type: 'giftLeaderboard', topGifters: getTopGifters() });
    broadcast({ type: 'resetGifts' });
    return res.json({ ok: true });
});

wss.on('connection', (ws) => {
    ws.send(JSON.stringify({ type: 'sessionRestarted', sessionId: SERVER_SESSION_ID, timestamp: Date.now() }));
    ws.send(JSON.stringify({ type: 'config', sessionId: SERVER_SESSION_ID, config: { ...config, giftSoundRules: giftsDataState.giftSoundRules } }));
    ws.send(JSON.stringify({ type: 'giftsDataUpdate', sessionId: SERVER_SESSION_ID, knownGifts: giftsDataState.knownGifts, giftSoundRules: giftsDataState.giftSoundRules }));
    ws.send(JSON.stringify({ type: 'alertQueueUpdate', sessionId: SERVER_SESSION_ID, queue: alertQueue, queueCount: alertQueue.length, timestamp: Date.now() }));
    ws.send(JSON.stringify({ sessionId: SERVER_SESSION_ID, ...currentStatus }));
    ws.send(JSON.stringify({ sessionId: SERVER_SESSION_ID, ...getBlockStatusPayload() }));
    ws.send(JSON.stringify({ type: 'leaderboard', sessionId: SERVER_SESSION_ID, topLikers: getTopLikers(), topGifters: getTopGifters(), totalLikeCount: totalLikeCounter }));
    ws.send(JSON.stringify({ type: 'giftLeaderboard', sessionId: SERVER_SESSION_ID, topGifters: getTopGifters() }));
    ws.send(JSON.stringify({ type: 'timerStateUpdate', sessionId: SERVER_SESSION_ID, timerState }));

    ws.on('message', (message) => {
        try {
            const msg = JSON.parse(message);

            if (msg.type === 'timerCommand') {
                handleTimerCommand(msg);
            }

            if (msg.type === 'previewGiftAlertSound') {
                broadcastPreviewAlertSound(msg);
            }

            if (msg.type === 'enqueueAlert' && msg.eventData) {
                enqueueAlertEvent(msg.eventData);
            }

            if (msg.type === 'alertQueueSync') {
                if (Array.isArray(msg.queue)) {
                    alertQueue = msg.queue.map((item) => ({
                        ...item,
                        hasSavedRule: Boolean(item?.hasSavedRule),
                        displayDurationSec: Number.isFinite(Number(item?.displayDurationSec))
                            ? Number(item.displayDurationSec)
                            : getAlertCardDurationSec(),
                        queuedAt: item?.queuedAt || Date.now()
                    }));
                }
                broadcast({
                    type: 'alertQueueUpdate',
                    queue: alertQueue,
                    queueCount: Number.isFinite(Number(msg.queueCount))
                        ? Number(msg.queueCount)
                        : alertQueue.length,
                    timestamp: Date.now()
                });
            }

            if (msg.type === 'clearAlertQueue') {
                triggerClearAlertQueue({ clearActive: msg.clearActive });
            }

            if (msg.type === 'checkBlockStatus') {
                runManualBlockCheck();
            }

            if (msg.type === 'getBlockStatus') {
                ws.send(JSON.stringify({ sessionId: SERVER_SESSION_ID, ...getBlockStatusPayload() }));
            }

            if (msg.type === 'simulateGoLive') {
                simulateGoLive(msg.username);
            }

            if (msg.type === 'simulateEndLive') {
                simulateEndLive(msg.username);
            }

            if (msg.type === 'updateConfig') {
                const oldUsername = (config.username || '').trim().replace('@', '').toLowerCase();
                config = sanitizeConfigPatch({ ...config, ...(msg.config || {}) });
                if (msg.config && msg.config.giftSoundRules !== undefined) {
                    giftsDataState.giftSoundRules = sanitizeGiftSoundRules(msg.config.giftSoundRules);
                    saveGiftsDataToFile();
                }
                const newUsername = (config.username || '').trim().replace('@', '').toLowerCase();
                saveConfigToFile();

                broadcast({ type: 'config', config });
                broadcast({ type: 'leaderboard', topLikers: getTopLikers(), topGifters: getTopGifters(), totalLikeCount: totalLikeCounter });
                broadcast({ type: 'giftLeaderboard', topGifters: getTopGifters() });

                if (oldUsername !== newUsername) {
                    disconnectConnection(`เปลี่ยนชื่อช่องเป็น @${newUsername || '-'} แล้ว กดปุ่ม "เชื่อมต่อ" เพื่อเริ่มดึงข้อมูล`);
                }
            }

            if (msg.type === 'testAlertEvent' && msg.eventData) {
                const ev = msg.eventData;
                if (ev.eventType === 'gift') {
                    const builtGift = buildGiftAlertEventPayload(ev);
                    pushToServerAlertQueue(builtGift);
                    broadcast({ type: 'gift', topGifters: getTopGifters(), giftEvent: builtGift });
                    broadcast({ type: 'alertEvent', eventData: builtGift });
                } else {
                    const baseEv = buildUserAlertPayload(ev.eventType || 'follow', ev);
                    const normalizedEv = {
                        ...baseEv,
                        ...ev,
                        hasSavedRule: false,
                        displayDurationSec: getAlertCardDurationSec()
                    };
                    pushToServerAlertQueue(normalizedEv);
                    broadcast({ type: 'alertEvent', eventData: normalizedEv });
                }
            }

            if (msg.type === 'resetLikes') {
                clearScheduledLikeBroadcast();
                userLikes.clear();
                totalLikeCounter = 0;
                broadcast({ type: 'leaderboard', topLikers: getTopLikers(), topGifters: getTopGifters(), totalLikeCount: totalLikeCounter });
                broadcast({ type: 'resetLikes' });
            }

            if (msg.type === 'resetGifts') {
                userGifts.clear();
                giftStreakTotals.clear();
                giftStreakRepeatCounts.clear();
                recentGiftEventTimestamps.clear();
                broadcast({ type: 'giftLeaderboard', topGifters: getTopGifters() });
                broadcast({ type: 'resetGifts' });
            }

            if (msg.type === 'connect' || msg.type === 'reconnect') {
                console.log('🔌 สั่งเชื่อมต่อ TikTok Live ด้วยตนเอง...');
                startConnection(true);
            }

            if (msg.type === 'disconnect') {
                disconnectConnection('ตัดการเชื่อมต่อแล้ว (โหมดกดเชื่อมต่อเอง)');
            }

            if (msg.type === 'triggerMock') triggerMockLike();
            if (msg.type === 'triggerMockGift') triggerMockGift();

            if (msg.type === 'clearMockData') {
                if (msg.target === 'like' || !msg.target) {
                    clearScheduledLikeBroadcast();
                    for (const [key, value] of userLikes.entries()) { if (value.isMock) userLikes.delete(key); }
                    broadcast({ type: 'leaderboard', topLikers: getTopLikers(), topGifters: getTopGifters(), totalLikeCount: totalLikeCounter });
                }
                if (msg.target === 'gift' || !msg.target) {
                    for (const [key, value] of userGifts.entries()) { if (value.isMock) userGifts.delete(key); }
                    broadcast({ type: 'giftLeaderboard', topGifters: getTopGifters() });
                }
            }
        } catch (e) {
            console.error('Invalid WS message:', e);
        }
    });

    ws.on('close', () => {
        // คงเซิร์ฟเวอร์ให้รันต่อเนื่องแม้ไม่มีหน้าต่างเชื่อมต่อชั่วคราว
    });
});

let connectAttempts = 0;

async function startConnection(isManual = false, options = {}) {
    const preserveStats = Boolean(options.preserveStats);
    const fromAutoReconnect = Boolean(options.fromAutoReconnect);

    if (!isManual) {
        return;
    }

    if (isConnecting) {
        currentStatus = { status: 'checking', message: 'กำลังดำเนินการเชื่อมต่ออยู่...' };
        broadcast(currentStatus);
        return;
    }

    const cleanInput = String(config.username || '').trim().replace(/^@+/, '');
    if (!cleanInput) {
        cancelRecoveryTimers();
        cleanupConnection();
        currentStatus = { status: 'offline', message: 'กรุณาระบุ Username ช่อง TikTok ก่อนกดเชื่อมต่อ' };
        broadcast(currentStatus);
        return;
    }

    if (!hasValidEulerApiKey()) {
        cancelRecoveryTimers();
        cleanupConnection();
        currentStatus = {
            status: 'offline',
            message: 'กรุณาตั้งค่า EULER_API_KEY ใน Environment ก่อนกดเชื่อมต่อ (ใช้เฉพาะ Euler Stream API Key เท่านั้น)'
        };
        broadcast(currentStatus);
        return;
    }

    const blockState = getBlockStatusPayload();
    if (blockState.isBlocked && blockState.remainingCooldownSec > 0) {
        currentStatus = {
            status: 'offline',
            message: `ติดบล็อก/Rate Limit กรุณารออีก ${blockState.remainingCooldownSec} วินาทีก่อนกดเชื่อมต่อใหม่`
        };
        broadcast(currentStatus);
        broadcastBlockStatus();
        return;
    }

    const now = Date.now();
    const waitGap = MIN_CONNECT_GAP_MS - (now - lastConnectAttemptAt);
    if (!fromAutoReconnect && waitGap > 0) {
        const waitSec = Math.ceil(waitGap / 1000);
        currentStatus = {
            status: 'offline',
            message: `ประหยัด Rate Limit: รออีก ${waitSec} วินาทีก่อนกดเชื่อมต่ออีกครั้ง`
        };
        broadcast(currentStatus);
        return;
    }

    const isStaleStatsExpired = disconnectedAt > 0 && (now - disconnectedAt >= STALE_STATS_TTL_MS);
    const isChannelChanged =
        Boolean(autoReconnectUsername) &&
        autoReconnectUsername.toLowerCase() !== cleanInput.toLowerCase();
    const shouldResetStats = isStaleStatsExpired || (!preserveStats && isChannelChanged);

    if (!fromAutoReconnect) {
        clearAutoReconnectTimer();
        autoReconnectAttempts = 0;
    }

    isConnecting = true;
    setStreamNotReady();
    lastConnectAttemptAt = Date.now();
    connectAttempts++;
    cleanupConnection();

    if (shouldResetStats) {
        cancelRecoveryTimers();
        resetLiveSessionStats();
    }

    currentStatus = {
        status: 'checking',
        message: fromAutoReconnect
            ? `กำลังเชื่อม @${cleanInput} ใหม่รอบที่ ${autoReconnectAttempts}/${MAX_AUTO_RECONNECT_ATTEMPTS}...`
            : `กำลังเชื่อมต่อ @${cleanInput} ผ่าน Euler Stream API Key (ครั้งที่ ${connectAttempts})...`
    };
    broadcast(currentStatus);

    tiktokConnection = new TikTokLiveConnection(cleanInput, {
        processInitialData: true,
        enableExtendedGiftInfo: false,
        signApiKey: EULER_API_KEY,
        requestOptions: {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Referer': 'https://www.tiktok.com/'
            }
        }
    });

    const saveUserAvatar = (data) => {
        const u = data.user || data;
        if (!u) return;
        const key = String(u.userId || u.uniqueId || u.secUid || u.nickname);
        const pic = extractAvatarUrl(u);
        if (key && pic && avatarCache.get(key) !== pic) {
            avatarCache.set(key, pic);
            if (userLikes.has(key)) {
                userLikes.get(key).profilePictureUrl = pic;
                scheduleLikeBroadcast();
            }
            if (userGifts.has(key)) {
                userGifts.get(key).profilePictureUrl = pic;
                broadcast({ type: 'giftLeaderboard', topGifters: getTopGifters() });
            }
        }
    };

    tiktokConnection.on(WebcastEvent.MEMBER, saveUserAvatar);
    tiktokConnection.on(WebcastEvent.CHAT, (data) => {
        saveUserAvatar(data);
        if (Array.isArray(data?.emotes) && data.emotes.length > 0) {
            ingestSubStickersIntoGiftList('CHAT_EMOTE', data);
        }
    });

    if (WebcastEvent.EMOTE) {
        tiktokConnection.on(WebcastEvent.EMOTE, (data) => {
            saveUserAvatar(data);
            ingestSubStickersIntoGiftList('EMOTE', data);
        });
    }

    if (WebcastEvent.FOLLOW) {
        tiktokConnection.on(WebcastEvent.FOLLOW, (data) => {
            saveUserAvatar(data);
            const followEvent = buildUserAlertPayload('follow', data);
            pushToServerAlertQueue(followEvent);
            broadcast({ type: 'follow', followEvent });
        });
    }

    if (WebcastEvent.SHARE) {
        tiktokConnection.on(WebcastEvent.SHARE, (data) => {
            saveUserAvatar(data);
            const shareEvent = buildUserAlertPayload('share', data);
            pushToServerAlertQueue(shareEvent);
            broadcast({ type: 'share', shareEvent });
        });
    }

    if (WebcastEvent.SUPER_FAN) {
        tiktokConnection.on(WebcastEvent.SUPER_FAN, (data) => {
            saveUserAvatar(data);
            const superfanEvent = buildUserAlertPayload('superfan', data);
            pushToServerAlertQueue(superfanEvent);
            broadcast({ type: 'superfan', superfanEvent });
        });
    }

    if (WebcastEvent.SUBSCRIBE) {
        tiktokConnection.on(WebcastEvent.SUBSCRIBE, (data) => {
            saveUserAvatar(data);
            const subscribeEvent = buildUserAlertPayload('subscribe', data);
            pushToServerAlertQueue(subscribeEvent);
            broadcast({ type: 'subscribe', subscribeEvent });
        });
    }

    tiktokConnection.on(WebcastEvent.GIFT, (data) => {
        saveUserAvatar(data);
        const userObj = data.user || data;
        const nickname = userObj.nickname || userObj.uniqueId || 'ผู้ชม';
        const displayId = userObj.displayId || userObj.uniqueId || nickname;
        const userKey = String(userObj.userId || userObj.uniqueId || userObj.secUid || nickname);

        const giftId = normalizeGiftId(
            data.giftId ??
            data.gift?.id ??
            data.giftDetails?.giftId ??
            data.gift_id ??
            'gift'
        );
        const giftName = String(
            data.giftName ||
            data.gift?.name ||
            data.giftDetails?.giftName ||
            data.extendedGiftInfo?.name ||
            `Gift #${giftId}`
        ).trim();
        const giftImage = extractGiftImageUrl(data);

        const rawUnitCoins =
            data.diamondCount ??
            data.diamond_count ??
            data.gift?.diamondCount ??
            data.gift?.diamond_count ??
            data.giftDetails?.diamondCount ??
            data.giftDetails?.diamond_count ??
            data.coins ??
            1;
        const unitCoins = Math.max(0, Number(rawUnitCoins) || 0);
        const repeatCount = Math.max(1, Number(data.repeatCount || data.repeat_count || 1));

        const explicitTotalCoins = Number(data.totalDiamondCount ?? data.total_diamond_count ?? 0);
        const currentStreakCoins = explicitTotalCoins > 0
            ? explicitTotalCoins
            : unitCoins * repeatCount;

        const nowEv = Date.now();
        const isStreakableGift = Number(data.giftType) === 1 || data.repeatEnd !== undefined;
        const isStreakFinished = data.repeatEnd === 1 || data.repeatEnd === true;

        let deltaCoins = currentStreakCoins;
        let deltaRepeatCount = repeatCount;

        if (isStreakableGift) {
            const groupKey = String(data.groupId || data.repeatId || 'default');
            const streakKey = `${userKey}_${giftId}_${groupKey}`;
            const prevCoins = giftStreakTotals.get(streakKey) || 0;
            const prevRepeat = giftStreakRepeatCounts.get(streakKey) || 0;

            if (currentStreakCoins >= prevCoins) {
                deltaCoins = currentStreakCoins - prevCoins;
                giftStreakTotals.set(streakKey, currentStreakCoins);
            } else {
                deltaCoins = currentStreakCoins;
                giftStreakTotals.set(streakKey, currentStreakCoins);
            }

            if (repeatCount >= prevRepeat) {
                deltaRepeatCount = Math.max(1, repeatCount - prevRepeat);
                giftStreakRepeatCounts.set(streakKey, repeatCount);
            } else {
                deltaRepeatCount = repeatCount;
                giftStreakRepeatCounts.set(streakKey, repeatCount);
            }

            if (isStreakFinished) {
                setTimeout(() => {
                    giftStreakTotals.delete(streakKey);
                    giftStreakRepeatCounts.delete(streakKey);
                }, 8000);
            }
        } else {
            const dedupKey = `gift_${userKey}_${giftId}_${currentStreakCoins}_${repeatCount}`;
            const lastSeen = recentGiftEventTimestamps.get(dedupKey) || 0;

            if (nowEv - lastSeen < 2000) {
                deltaCoins = 0;
                deltaRepeatCount = 0;
            } else {
                recentGiftEventTimestamps.set(dedupKey, nowEv);
                setTimeout(() => recentGiftEventTimestamps.delete(dedupKey), 5000);
            }
        }

        if (deltaCoins > 0) {
            const eventDedupKey = `ev_${userKey}_${giftId}_${deltaCoins}_${deltaRepeatCount}`;
            const prevEventTs = recentGiftEventTimestamps.get(eventDedupKey) || 0;
            if (nowEv - prevEventTs < 1500) {
                deltaCoins = 0;
                deltaRepeatCount = 0;
            } else {
                recentGiftEventTimestamps.set(eventDedupKey, nowEv);
                setTimeout(() => recentGiftEventTimestamps.delete(eventDedupKey), 4000);
            }
        }

        if (deltaCoins <= 0) return;

        const profilePictureUrl =
            avatarCache.get(userKey) ||
            extractAvatarUrl(userObj) ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayId)}`;

        const record = userGifts.get(userKey) || { nickname, coins: 0, profilePictureUrl, isMock: false };
        record.nickname = nickname;
        record.profilePictureUrl = profilePictureUrl;
        record.coins += deltaCoins;
        record.isMock = false;
        userGifts.set(userKey, record);

        const giftEvent = buildGiftAlertEventPayload({
            giftId,
            giftName,
            giftImage,
            nickname,
            uniqueId: displayId,
            profilePictureUrl,
            coins: deltaCoins,
            repeatCount: deltaRepeatCount,
            isMock: false
        });

        recordServerKnownGift({
            id: giftId || giftName,
            name: giftName,
            coins: unitCoins || deltaCoins,
            image: giftEvent.giftImage
        });

        pushToServerAlertQueue(giftEvent);

        broadcast({
            type: 'knownGift',
            giftEvent: {
                id: giftId || giftName,
                giftId: giftId || giftName,
                name: giftName,
                giftName,
                coins: deltaCoins,
                image: giftEvent.giftImage
            }
        });

        broadcast({
            type: 'gift',
            topGifters: getTopGifters(),
            giftEvent
        });

        console.log(
            `[GIFT/STICKER] ${nickname} (@${displayId}) -> "${giftName}" | id=${giftId} | x${deltaRepeatCount} | coins=${deltaCoins} | giftType=${data.giftType ?? '-'} | repeatEnd=${data.repeatEnd ?? '-'}`
        );
    });

    tiktokConnection.on(WebcastEvent.LIKE, (data) => {
        const userObj = data.user || data;
        const nickname = userObj.nickname || userObj.uniqueId || 'ผู้ชม';
        const displayId = userObj.displayId || userObj.uniqueId || nickname;
        const userKey = String(userObj.userId || userObj.uniqueId || userObj.secUid || nickname);

        const profilePictureUrl = avatarCache.get(userKey) || extractAvatarUrl(userObj) || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayId)}`;
        const likeCount = Number(data.likeCount ?? data.count ?? 1);
        const totalLikeCount = Number(data.totalLikeCount ?? data.total ?? 0);
        if (totalLikeCount > totalLikeCounter) totalLikeCounter = totalLikeCount;

        const currentRecord = userLikes.get(userKey) || { nickname, count: 0, profilePictureUrl, isMock: false };
        currentRecord.nickname = nickname;
        if (profilePictureUrl) currentRecord.profilePictureUrl = profilePictureUrl;
        currentRecord.count += likeCount;
        currentRecord.isMock = false;
        userLikes.set(userKey, currentRecord);

        scheduleLikeBroadcast();
    });

    tiktokConnection.on(ControlEvent.DISCONNECTED, () => {
        isConnecting = false;
        cleanupConnection();
        if (!disconnectedAt) disconnectedAt = Date.now();
        scheduleStaleStatsCleanup();
        scheduleAutoReconnect(cleanInput);
    });

    let timeoutHandle = null;
    try {
        const connectPromise = tiktokConnection.connect();
        timeoutHandle = setTimeout(() => {
            try {
                tiktokConnection?.disconnect?.();
            } catch (_) { }
        }, 8000);

        const state = await connectPromise;
        clearTimeout(timeoutHandle);
        timeoutHandle = null;

        markStreamReadyAfterInitialBurst(1500);
        cancelRecoveryTimers();

        blockMonitor.isBlocked = false;
        blockMonitor.blockType = 'none';
        blockMonitor.message = 'ปกติ (เชื่อมต่อห้องไลฟ์สำเร็จ ไม่โดนบล็อก)';
        blockMonitor.rawError = null;
        blockMonitor.blockedAt = null;
        blockMonitor.retryAfterSec = 0;
        blockMonitor.lastCheckedAt = Date.now();
        broadcastBlockStatus();

        currentStatus = { status: 'online', message: `เชื่อมต่อ @${cleanInput} สำเร็จ (Room ID: ${state.roomId})` };
        console.log(currentStatus.message);
        broadcast(currentStatus);
        broadcast({ type: 'leaderboard', topLikers: getTopLikers(), topGifters: getTopGifters(), totalLikeCount: totalLikeCounter });
        broadcast({ type: 'giftLeaderboard', topGifters: getTopGifters() });
    } catch (err) {
        if (timeoutHandle) {
            clearTimeout(timeoutHandle);
            timeoutHandle = null;
        }
        cleanupConnection();
        const diagnosis = classifyTikTokError(err);

        blockMonitor.isBlocked = diagnosis.isBlocked;
        blockMonitor.blockType = diagnosis.blockType;
        blockMonitor.message = diagnosis.message;
        blockMonitor.rawError = String(err?.message || err);
        blockMonitor.lastCheckedAt = Date.now();

        if (!disconnectedAt) disconnectedAt = Date.now();
        scheduleStaleStatsCleanup();

        if (diagnosis.isBlocked) {
            blockMonitor.blockedAt = Date.now();
            blockMonitor.retryAfterSec = diagnosis.retryAfterSec;
            broadcastBlockStatus();
            currentStatus = {
                status: 'offline',
                message: `⚠️ ${diagnosis.message} (ยังเก็บยอดค้างไว้จนครบ 10 นาที)`
            };
            broadcast(currentStatus);
        } else {
            blockMonitor.blockedAt = null;
            blockMonitor.retryAfterSec = 0;
            broadcastBlockStatus();
            if (diagnosis.blockType === 'missing_api_key') {
                cancelRecoveryTimers();
                currentStatus = { status: 'offline', message: `⚠️ ${diagnosis.message}` };
                broadcast(currentStatus);
            } else {
                scheduleAutoReconnect(cleanInput);
            }
        }
    } finally {
        isConnecting = false;
    }
}