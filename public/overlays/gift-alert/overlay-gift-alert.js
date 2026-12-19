const isPreviewMode =
  window.self !== window.top || new URLSearchParams(window.location.search).get('preview') === '1';

function isMockOrPreviewAlert(eventData = {}, options = {}) {
  return Boolean(
    isPreviewMode ||
    options?.silentPreview ||
    options?.isMock ||
    eventData?.isMock === true
  );
}

function getStageElement() {
  return document.getElementById('giftAlertStage') || document.querySelector('.gift-alert-stage');
}

const SESSION_STORAGE_KEY = 'tiktok_overlay_gift_alert_session_id';
const RELOAD_GUARD_KEY = 'tiktok_overlay_gift_alert_reloaded_for';
let activeServerSessionId = null;

function performHardReload(newSessionId) {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, String(newSessionId));
    sessionStorage.setItem(RELOAD_GUARD_KEY, String(newSessionId));
  } catch (_) { }

  const url = new URL(window.location.href);
  url.searchParams.set('_v', String(newSessionId));
  window.location.replace(url.toString());
}

function handleServerSession(incomingSessionId) {
  if (!incomingSessionId || isPreviewMode) return;
  const nextId = String(incomingSessionId);

  if (activeServerSessionId && activeServerSessionId !== nextId) {
    performHardReload(nextId);
    return;
  }

  activeServerSessionId = nextId;

  try {
    const savedSessionId = sessionStorage.getItem(SESSION_STORAGE_KEY);
    const alreadyReloadedFor = sessionStorage.getItem(RELOAD_GUARD_KEY);

    if (savedSessionId && savedSessionId !== nextId && alreadyReloadedFor !== nextId) {
      performHardReload(nextId);
      return;
    }

    sessionStorage.setItem(SESSION_STORAGE_KEY, nextId);
  } catch (_) { }
}

const ALERT_STORAGE_KEY = 'tiktok_live_gift_alert_config_v1';
const GIFT_SOUND_RULES_KEY = 'tiktok_live_gift_sound_rules_v1';
const ALLOWED_DEFAULT_SOUNDS = ['chime', 'sparkle', 'fanfare', 'bubble', 'arcade'];
const ALLOWED_ALERT_FONTS = ['font-default', 'font-itim', 'font-mali', 'font-sriracha', 'font-pattaya'];
const EVENT_TYPES = ['gift', 'follow', 'share', 'superfan', 'subscribe'];
const MAX_VISIBLE_CARDS = 1;
const MAX_SOUND_WAIT_MS = 25000;
const REPEAT_SOUND_GAP_MS = 140;

const BUILTIN_SOUND_DURATION_MS = {
  bubble: 300,
  arcade: 420,
  sparkle: 580,
  fanfare: 950,
  chime: 680
};

const DEFAULT_EVENT_PROFILES = {
  gift: {
    enabled: true,
    badge: '🎁',
    defaultLabel: 'ส่งของขวัญ',
    titleColor: '#f472b6',
    nameColor: '#ffffff',
    accentColor: '#ff4d6d',
    bgColor: '#141518',
    bgOpacity: 0.9,
    soundEnabled: true,
    soundMode: 'chime',
    soundVolume: 0.75,
    customSoundData: '',
    customSoundName: ''
  },
  follow: {
    enabled: true,
    badge: '💖',
    defaultLabel: 'ผู้ติดตามใหม่',
    titleColor: '#f472b6',
    nameColor: '#ffffff',
    accentColor: '#ec4899',
    bgColor: '#19131c',
    bgOpacity: 0.9,
    soundEnabled: true,
    soundMode: 'sparkle',
    soundVolume: 0.7,
    customSoundData: '',
    customSoundName: ''
  },
  share: {
    enabled: true,
    badge: '🔁',
    defaultLabel: 'แชร์สตรีมแล้ว',
    titleColor: '#38bdf8',
    nameColor: '#ffffff',
    accentColor: '#0ea5e9',
    bgColor: '#111824',
    bgOpacity: 0.9,
    soundEnabled: true,
    soundMode: 'chime',
    soundVolume: 0.7,
    customSoundData: '',
    customSoundName: ''
  },
  superfan: {
    enabled: true,
    badge: '🌟',
    defaultLabel: 'แฟนตัวยง',
    titleColor: '#fbbf24',
    nameColor: '#ffffff',
    accentColor: '#f59e0b',
    bgColor: '#1d1810',
    bgOpacity: 0.92,
    soundEnabled: true,
    soundMode: 'fanfare',
    soundVolume: 0.8,
    customSoundData: '',
    customSoundName: ''
  },
  subscribe: {
    enabled: true,
    badge: '💎',
    defaultLabel: 'สมัครสมาชิกติดตามชุมชน',
    titleColor: '#c084fc',
    nameColor: '#ffffff',
    accentColor: '#a855f7',
    bgColor: '#171222',
    bgOpacity: 0.92,
    soundEnabled: true,
    soundMode: 'fanfare',
    soundVolume: 0.8,
    customSoundData: '',
    customSoundName: ''
  }
};

function createInitialEventsConfig() {
  const out = {};
  EVENT_TYPES.forEach((type) => {
    out[type] = { ...DEFAULT_EVENT_PROFILES[type] };
  });
  return out;
}

function normalizeAlertFontFamily(rawFont, fallback = 'font-default') {
  const clean = String(rawFont ?? '').trim().toLowerCase();
  if (!clean || clean === 'default' || clean === 'kanit' || clean === 'font-kanit') {
    return 'font-default';
  }
  const withPrefix = clean.startsWith('font-') ? clean : `font-${clean}`;
  if (ALLOWED_ALERT_FONTS.includes(withPrefix)) return withPrefix;
  return ALLOWED_ALERT_FONTS.includes(fallback) ? fallback : 'font-default';
}

function applyAlertFontClass(fontClass) {
  const stageEl = getStageElement();
  const normalized = normalizeAlertFontFamily(fontClass, 'font-default');
  if (document.body) {
    ALLOWED_ALERT_FONTS.forEach((cls) => document.body.classList.remove(cls));
    document.body.classList.add(normalized);
  }
  if (stageEl) {
    ALLOWED_ALERT_FONTS.forEach((cls) => stageEl.classList.remove(cls));
    stageEl.classList.add(normalized);
  }
  return normalized;
}

let alertConfig = {
  fontFamily: 'font-default',
  durationSec: 4,
  maxVisible: MAX_VISIBLE_CARDS,
  scale: 1,
  titleColor: '#f472b6',
  nameColor: '#ffffff',
  accentColor: '#ff4d6d',
  bgColor: '#141518',
  bgOpacity: 0.9,
  textShadowEnabled: true,
  textShadowColor: '#000000',
  textShadowBlur: 10,
  soundEnabled: true,
  soundMode: 'chime',
  soundVolume: 0.75,
  customSoundData: '',
  customSoundName: '',
  events: createInitialEventsConfig()
};

let giftSoundRules = {};
let audioCtx = null;
const customAudioPool = {};
let sharedCustomAudioEl = null;
let audioUnlocked = false;
let pendingUnlockCallback = null;
let soundPlayToken = 0;
let lastSoundStartedAt = 0;
const MIN_SOUND_GAP_MS = 180;

const alertQueue = [];
const recentProcessedAlertKeys = new Map();
let isProcessingAlertQueue = false;
let activeCardEl = null;
let activeAlertItem = null;
let activeCardHideTimer = null;
let activeCardRemoveTimer = null;
let activeSoundWaitTimer = null;
let activeSoundCleanup = null;
let lastSyncedQueueSignature = '';

let alertWs = null;
let alertWsReconnectTimer = null;

function clampNumber(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function normalizeEventType(rawType) {
  const clean = String(rawType || 'gift').trim().toLowerCase();
  if (clean === 'super_fan' || clean === 'super-fan' || clean === 'fan') return 'superfan';
  if (clean === 'sub' || clean === 'member' || clean === 'community') return 'subscribe';
  if (clean === 'follows') return 'follow';
  if (clean === 'shares') return 'share';
  if (clean === 'gifts') return 'gift';
  return EVENT_TYPES.includes(clean) ? clean : 'gift';
}

function normalizeMatchText(val) {
  return String(val ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function hexToRgba(hex, alpha = 0.9) {
  const clean = String(hex || '#141518').replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const safeR = Number.isFinite(r) ? r : 20;
  const safeG = Number.isFinite(g) ? g : 21;
  const safeB = Number.isFinite(b) ? b : 24;
  const safeA = clampNumber(alpha, 0, 1, 0.9);
  return `rgba(${safeR}, ${safeG}, ${safeB}, ${safeA})`;
}

function isDuplicateAlertEvent(eventData = {}) {
  const now = Date.now();
  for (const [k, expAt] of recentProcessedAlertKeys.entries()) {
    if (expAt <= now) recentProcessedAlertKeys.delete(k);
  }

  const evType = normalizeEventType(eventData.eventType || eventData.type || 'gift');
  const rawId = String(eventData.id || '').trim();
  const dedupKey = rawId
    ? `id:${evType}:${rawId}`
    : `sig:${evType}:${String(eventData.uniqueId || eventData.nickname || '')}:${String(eventData.giftId || eventData.giftName || '')}:${Number(eventData.coins || 0)}:${Number(eventData.repeatCount || 1)}`;

  const existingExp = recentProcessedAlertKeys.get(dedupKey);
  if (existingExp && existingExp > now) {
    return true;
  }

  recentProcessedAlertKeys.set(dedupKey, now + 2500);
  return false;
}

function syncAlertQueueToServer(force = false) {
  const activeSnapshot = activeAlertItem?.eventData
    ? {
      ...activeAlertItem.eventData,
      _isDisplaying: true,
      eventType: normalizeEventType(
        activeAlertItem.eventData.eventType ||
        activeAlertItem.eventData.type ||
        (activeAlertItem.eventData.giftName || activeAlertItem.eventData.coins !== undefined ? 'gift' : 'follow')
      )
    }
    : null;

  const pendingSnapshot = alertQueue.map((item) => ({
    ...(item?.eventData && typeof item.eventData === 'object' ? item.eventData : {}),
    _isDisplaying: false,
    eventType: normalizeEventType(
      item?.eventData?.eventType ||
      item?.eventData?.type ||
      (item?.eventData?.giftName || item?.eventData?.coins !== undefined ? 'gift' : 'follow')
    )
  }));

  const combinedQueue = activeSnapshot ? [activeSnapshot, ...pendingSnapshot] : pendingSnapshot;
  const sig = JSON.stringify({
    a: activeSnapshot
      ? `${activeSnapshot.eventType}|${activeSnapshot.nickname || ''}|${activeSnapshot.giftName || activeSnapshot.label || ''}|${activeSnapshot.repeatCount || 1}`
      : null,
    p: pendingSnapshot.map(
      (it) => `${it.eventType}|${it.nickname || ''}|${it.giftName || it.label || ''}|${it.repeatCount || 1}`
    )
  });

  if (!force && sig === lastSyncedQueueSignature) return;
  lastSyncedQueueSignature = sig;

  if (alertWs && alertWs.readyState === WebSocket.OPEN) {
    alertWs.send(JSON.stringify({
      type: 'alertQueueSync',
      queue: combinedQueue,
      pendingQueue: pendingSnapshot,
      queueCount: combinedQueue.length,
      pendingCount: pendingSnapshot.length,
      activeAlert: activeSnapshot,
      durationSec: clampNumber(alertConfig.durationSec, 1.5, 15, 4)
    }));
  }
}

function stopAllPlayingAlertAudio() {
  soundPlayToken += 1;
  [sharedCustomAudioEl, ...Object.values(customAudioPool)].forEach((el) => {
    try {
      if (el) {
        el.onended = null;
        el.onerror = null;
        el.onloadedmetadata = null;
        el.pause();
        el.currentTime = 0;
      }
    } catch (_) { }
  });
}

function dismissCardAndWait(card) {
  return new Promise((resolve) => {
    if (!card) {
      resolve();
      return;
    }

    card.classList.add('is-leaving');
    const finishRemove = () => {
      if (activeCardRemoveTimer) {
        clearTimeout(activeCardRemoveTimer);
        activeCardRemoveTimer = null;
      }
      if (card.isConnected) {
        card.remove();
      }
      if (activeCardEl === card) {
        activeCardEl = null;
      }
      renderPreviewHint();
      resolve();
    };

    activeCardRemoveTimer = setTimeout(finishRemove, 350);
  });
}

function clearAlertQueue(options = {}) {
  const clearActive = options.clearActive !== undefined ? Boolean(options.clearActive) : false;
  alertQueue.length = 0;

  if (clearActive) {
    clearActiveSoundWait();
    stopAllPlayingAlertAudio();
    if (activeCardHideTimer) {
      clearTimeout(activeCardHideTimer);
      activeCardHideTimer = null;
    }
    if (activeCardRemoveTimer) {
      clearTimeout(activeCardRemoveTimer);
      activeCardRemoveTimer = null;
    }
    if (activeCardEl) {
      activeCardEl.remove();
      activeCardEl = null;
    }
    activeAlertItem = null;
    isProcessingAlertQueue = false;
    renderPreviewHint();
  }

  syncAlertQueueToServer(true);
}

function persistGiftSoundRulesToStorage(rulesObj) {
  try {
    localStorage.setItem(GIFT_SOUND_RULES_KEY, JSON.stringify(rulesObj || {}));
  } catch (_) { }
}

function loadGiftSoundRulesFromStorage() {
  try {
    const raw = localStorage.getItem(GIFT_SOUND_RULES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        giftSoundRules = { ...giftSoundRules, ...parsed };
      }
    }
  } catch (_) { }
}

function ensureAudioContext() {
  if (isPreviewMode) return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => { });
  }
  if (audioCtx.state === 'running') {
    audioUnlocked = true;
  }
  return audioCtx;
}

function unlockAudioOnce() {
  if (isPreviewMode) return;
  const ctx = ensureAudioContext();
  if (!ctx || ctx.state === 'running') {
    audioUnlocked = true;
  }
  if (typeof pendingUnlockCallback === 'function') {
    const cb = pendingUnlockCallback;
    pendingUnlockCallback = null;
    cb();
  }
}

function playToneNote(ctx, { freq, startOffset, duration, type = 'sine', gainPeak = 0.25 }) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.03);
}

function playBuiltInAlertSound(mode, volume) {
  if (isPreviewMode) return 0;
  const ctx = ensureAudioContext();
  if (!ctx) return BUILTIN_SOUND_DURATION_MS[mode] || 500;

  const vol = clampNumber(volume, 0, 1, 0.75);
  if (vol <= 0) return 0;

  const now = ctx.currentTime;

  if (mode === 'bubble') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.095);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.28 * vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
    return BUILTIN_SOUND_DURATION_MS.bubble;
  }

  if (mode === 'arcade') {
    const coinSteps = [
      { freq: 987.77, offset: 0, dur: 0.07 },
      { freq: 1318.51, offset: 0.07, dur: 0.22 }
    ];
    coinSteps.forEach(({ freq, offset, dur }) => {
      const start = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.15 * vol, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
    return BUILTIN_SOUND_DURATION_MS.arcade;
  }

  if (mode === 'sparkle') {
    playToneNote(ctx, { freq: 880, startOffset: 0, duration: 0.14, type: 'triangle', gainPeak: 0.24 * vol });
    playToneNote(ctx, { freq: 1174.66, startOffset: 0.07, duration: 0.16, type: 'triangle', gainPeak: 0.24 * vol });
    playToneNote(ctx, { freq: 1567.98, startOffset: 0.14, duration: 0.3, type: 'sine', gainPeak: 0.28 * vol });
    return BUILTIN_SOUND_DURATION_MS.sparkle;
  }

  if (mode === 'fanfare') {
    playToneNote(ctx, { freq: 523.25, startOffset: 0, duration: 0.14, type: 'triangle', gainPeak: 0.26 * vol });
    playToneNote(ctx, { freq: 659.25, startOffset: 0.11, duration: 0.14, type: 'triangle', gainPeak: 0.26 * vol });
    playToneNote(ctx, { freq: 783.99, startOffset: 0.22, duration: 0.16, type: 'triangle', gainPeak: 0.28 * vol });
    playToneNote(ctx, { freq: 1046.5, startOffset: 0.34, duration: 0.45, type: 'sine', gainPeak: 0.32 * vol });
    return BUILTIN_SOUND_DURATION_MS.fanfare;
  }

  playToneNote(ctx, { freq: 1046.5, startOffset: 0, duration: 0.24, type: 'sine', gainPeak: 0.22 * vol });
  playToneNote(ctx, { freq: 1567.98, startOffset: 0.14, duration: 0.38, type: 'sine', gainPeak: 0.2 * vol });
  return BUILTIN_SOUND_DURATION_MS.chime;
}

function resolveGiftSpecificRule(eventData = null) {
  if (!giftSoundRules || Object.keys(giftSoundRules).length === 0) {
    loadGiftSoundRulesFromStorage();
  }
  if (!eventData || typeof eventData !== 'object' || !giftSoundRules || typeof giftSoundRules !== 'object') {
    return null;
  }

  const nestedGift = eventData.gift || eventData.giftDetails || {};
  const idCandidates = [
    eventData.giftId,
    eventData.gift_id,
    eventData.id,
    nestedGift.id,
    nestedGift.giftId
  ]
    .map((v) => String(v ?? '').trim())
    .filter(Boolean);

  const nameCandidates = [
    eventData.giftName,
    eventData.gift_name,
    eventData.name,
    nestedGift.name,
    nestedGift.giftName
  ]
    .map(normalizeMatchText)
    .filter(Boolean);

  for (const idKey of idCandidates) {
    if (giftSoundRules[idKey] && typeof giftSoundRules[idKey] === 'object') {
      return giftSoundRules[idKey];
    }
  }

  for (const nameKey of nameCandidates) {
    if (giftSoundRules[nameKey] && typeof giftSoundRules[nameKey] === 'object') {
      return giftSoundRules[nameKey];
    }
  }

  for (const rule of Object.values(giftSoundRules)) {
    if (!rule || typeof rule !== 'object') continue;
    const ruleId = String(rule.giftId ?? '').trim();
    const ruleName = normalizeMatchText(rule.giftName);
    if (ruleId && idCandidates.includes(ruleId)) return rule;
    if (ruleName && nameCandidates.includes(ruleName)) return rule;
  }

  return null;
}

function resolveSoundSettingsForType(eventType, overrideConfig = null, eventData = null, options = {}) {
  const normalizedType = normalizeEventType(overrideConfig?.eventType || eventType);
  const directOverride =
    normalizedType === 'gift' && eventData?.soundOverride && typeof eventData.soundOverride === 'object'
      ? eventData.soundOverride
      : null;
  const giftRule = normalizedType === 'gift' ? (directOverride || resolveGiftSpecificRule(eventData)) : null;

  const baseEventCfg = alertConfig.events?.[normalizedType] || DEFAULT_EVENT_PROFILES[normalizedType] || {};
  const merged = {
    ...baseEventCfg,
    ...(giftRule || {}),
    ...(overrideConfig || {})
  };

  const soundEnabled = isMockOrPreviewAlert(eventData, options)
    ? false
    : options.forceSound
      ? true
      : giftRule && giftRule.enabled === false
        ? false
        : merged.soundEnabled !== undefined
          ? Boolean(merged.soundEnabled)
          : alertConfig.soundEnabled !== false;

  const rawMode = merged.soundMode ?? merged.mode ?? alertConfig.soundMode ?? 'chime';
  const soundMode =
    rawMode === 'custom' || ALLOWED_DEFAULT_SOUNDS.includes(rawMode) ? rawMode : 'chime';

  const soundVolume = clampNumber(
    merged.soundVolume ?? merged.volume ?? alertConfig.soundVolume,
    0,
    1,
    0.75
  );

  const customSoundData =
    merged.customSoundData !== undefined
      ? String(merged.customSoundData || '')
      : String(baseEventCfg.customSoundData || alertConfig.customSoundData || '');

  const poolKey = giftRule
    ? `gift_${giftRule.giftId || giftRule.giftName || 'rule'}`
    : normalizedType;

  return {
    poolKey,
    soundEnabled,
    soundMode,
    soundVolume,
    customSoundData
  };
}

function clearActiveSoundWait() {
  if (activeSoundWaitTimer) {
    clearTimeout(activeSoundWaitTimer);
    activeSoundWaitTimer = null;
  }
  if (typeof activeSoundCleanup === 'function') {
    activeSoundCleanup();
    activeSoundCleanup = null;
  }
}

function getGiftRepeatCount(eventType, eventData = null) {
  if (normalizeEventType(eventType) !== 'gift' || !eventData || typeof eventData !== 'object') {
    return 1;
  }
  const rawRepeat = Number(eventData.repeatCount ?? eventData.repeat_count ?? eventData.count ?? 1);
  if (!Number.isFinite(rawRepeat) || rawRepeat < 1) return 1;
  return Math.floor(rawRepeat);
}

function getCustomAudioDurationMs(settings, eventData = null) {
  if (!settings || settings.soundMode !== 'custom' || !settings.customSoundData) {
    return 0;
  }
  const normalizedType = normalizeEventType(eventData?.eventType || settings.poolKey || 'gift');
  const poolKey = settings.poolKey || normalizedType;
  const audioEl = customAudioPool[poolKey];
  if (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
    const repeatTimes = getGiftRepeatCount(normalizedType, eventData);
    return Math.ceil(audioEl.duration * 1000) * repeatTimes + REPEAT_SOUND_GAP_MS * Math.max(0, repeatTimes - 1);
  }
  return 0;
}

function getSharedCustomAudioElement() {
  if (!sharedCustomAudioEl) {
    sharedCustomAudioEl = new Audio();
    sharedCustomAudioEl.preload = 'auto';
  }
  return sharedCustomAudioEl;
}

function playSingleAlertSoundOnce(settings, poolKey, onStateChange = null, expectedToken = null) {
  [sharedCustomAudioEl, ...Object.values(customAudioPool)].forEach((el) => {
    try {
      if (el) {
        el.onended = null;
        el.onerror = null;
        el.onloadedmetadata = null;
        el.pause();
        el.currentTime = 0;
      }
    } catch (_) { }
  });

  return new Promise((resolve) => {
    let settled = false;
    let timerId = null;
    const audioEl = getSharedCustomAudioElement();

    const isStale = () => expectedToken !== null && expectedToken !== soundPlayToken;

    const armSafetyTimeout = (ms) => {
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(done, Math.max(350, ms));
    };

    const done = () => {
      if (settled) return;
      settled = true;
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
      audioEl.onended = null;
      audioEl.onerror = null;
      audioEl.onloadedmetadata = null;
      try {
        audioEl.pause();
        audioEl.currentTime = 0;
      } catch (_) { }
      resolve();
    };

    if (typeof onStateChange === 'function') {
      onStateChange({ cancel: done });
    }

    if (isPreviewMode || isStale() || !settings.soundEnabled || settings.soundVolume <= 0) {
      done();
      return;
    }

    const now = Date.now();
    if (now - lastSoundStartedAt < MIN_SOUND_GAP_MS) {
      lastSoundStartedAt = now + MIN_SOUND_GAP_MS;
    } else {
      lastSoundStartedAt = now;
    }

    if (settings.soundMode === 'custom' && settings.customSoundData) {
      try {
        customAudioPool[poolKey || 'shared'] = audioEl;
        if (audioEl.src !== settings.customSoundData) {
          audioEl.src = settings.customSoundData;
        }
        audioEl.volume = settings.soundVolume;

        audioEl.onended = () => done();
        audioEl.onerror = () => done();
        audioEl.onloadedmetadata = () => {
          if (settled || isStale()) return;
          if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
            armSafetyTimeout(Math.ceil(audioEl.duration * 1000) + 2000);
          }
        };

        armSafetyTimeout(
          Number.isFinite(audioEl.duration) && audioEl.duration > 0
            ? Math.ceil(audioEl.duration * 1000) + 2000
            : Math.max(MAX_SOUND_WAIT_MS, 60000)
        );

        const playPromise = audioEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            if (isStale() || settled) return;
            const dur = playBuiltInAlertSound('chime', settings.soundVolume);
            armSafetyTimeout(Math.max(400, dur));
          });
        }
        return;
      } catch (_) {
        const dur = playBuiltInAlertSound('chime', settings.soundVolume);
        armSafetyTimeout(Math.max(400, dur));
        return;
      }
    }

    const builtInMode = ALLOWED_DEFAULT_SOUNDS.includes(settings.soundMode)
      ? settings.soundMode
      : 'chime';
    const durMs = playBuiltInAlertSound(builtInMode, settings.soundVolume);
    armSafetyTimeout(Math.max(350, durMs));
  });
}

function playAlertSoundAndWait(eventType = 'gift', overrideConfig = null, eventData = null, options = {}) {
  clearActiveSoundWait();
  soundPlayToken += 1;
  const myToken = soundPlayToken;

  if (isMockOrPreviewAlert(eventData, options)) {
    return Promise.resolve();
  }

  ensureAudioContext();

  return new Promise((resolve) => {
    let cancelled = false;
    let currentStepCancel = null;
    let gapTimer = null;

    const finishOnce = () => {
      if (cancelled) return;
      cancelled = true;
      if (gapTimer) {
        clearTimeout(gapTimer);
        gapTimer = null;
      }
      if (typeof currentStepCancel === 'function') {
        const fn = currentStepCancel;
        currentStepCancel = null;
        fn();
      }
      if (activeSoundCleanup === finishOnce) {
        activeSoundCleanup = null;
      }
      activeSoundWaitTimer = null;
      resolve();
    };

    activeSoundCleanup = finishOnce;

    const normalizedType = normalizeEventType(overrideConfig?.eventType || eventType);
    const settings = resolveSoundSettingsForType(normalizedType, overrideConfig, eventData, options);
    if (!settings.soundEnabled || settings.soundVolume <= 0 || myToken !== soundPlayToken) {
      finishOnce();
      return;
    }

    const repeatTimes = getGiftRepeatCount(normalizedType, eventData);
    const poolKey = settings.poolKey;

    (async () => {
      for (let i = 0; i < repeatTimes; i += 1) {
        if (cancelled || myToken !== soundPlayToken) break;
        await playSingleAlertSoundOnce(settings, poolKey, ({ cancel }) => {
          currentStepCancel = cancel;
        }, myToken);
        currentStepCancel = null;
        if (cancelled || myToken !== soundPlayToken) break;
        if (i < repeatTimes - 1) {
          await new Promise((resGap) => {
            gapTimer = setTimeout(() => {
              gapTimer = null;
              resGap();
            }, REPEAT_SOUND_GAP_MS);
          });
        }
      }
      finishOnce();
    })();
  });
}

function buildEventConfigFromInput(type, raw = {}, fallbackBase = {}) {
  const defaults = DEFAULT_EVENT_PROFILES[type] || DEFAULT_EVENT_PROFILES.gift;
  const base = { ...defaults, ...fallbackBase };
  const rawSoundMode = raw.soundMode ?? base.soundMode ?? 'chime';
  const normalizedSoundMode =
    rawSoundMode === 'custom' || ALLOWED_DEFAULT_SOUNDS.includes(rawSoundMode)
      ? rawSoundMode
      : 'chime';

  return {
    enabled: raw.enabled !== undefined ? Boolean(raw.enabled) : Boolean(base.enabled),
    badge: String(raw.badge || base.badge || defaults.badge),
    defaultLabel: String(raw.defaultLabel || base.defaultLabel || defaults.defaultLabel),
    titleColor: raw.titleColor || base.titleColor || defaults.titleColor,
    nameColor: raw.nameColor || base.nameColor || defaults.nameColor,
    accentColor: raw.accentColor || base.accentColor || defaults.accentColor,
    bgColor: raw.bgColor || base.bgColor || defaults.bgColor,
    bgOpacity: clampNumber(raw.bgOpacity ?? base.bgOpacity, 0, 1, defaults.bgOpacity),
    soundEnabled:
      raw.soundEnabled !== undefined ? Boolean(raw.soundEnabled) : Boolean(base.soundEnabled),
    soundMode: normalizedSoundMode,
    soundVolume: clampNumber(raw.soundVolume ?? base.soundVolume, 0, 1, defaults.soundVolume),
    customSoundData:
      raw.customSoundData !== undefined
        ? String(raw.customSoundData || '')
        : String(base.customSoundData || ''),
    customSoundName:
      raw.customSoundName !== undefined
        ? String(raw.customSoundName || '')
        : String(base.customSoundName || '')
  };
}

function trimStageToMaxVisible() {
  const stageEl = getStageElement();
  if (!stageEl) return;
  const activeCards = Array.from(stageEl.querySelectorAll('.gift-alert-card:not(.is-leaving)'));
  if (activeCards.length > MAX_VISIBLE_CARDS) {
    const overflowCount = activeCards.length - MAX_VISIBLE_CARDS;
    for (let i = 0; i < overflowCount; i += 1) {
      const targetCard = activeCards[i];
      if (targetCard?._hideTimer) clearTimeout(targetCard._hideTimer);
      if (targetCard?._removeTimer) clearTimeout(targetCard._removeTimer);
      targetCard?.remove();
    }
  }
}

function applyAlertConfig(cfg = {}) {
  if (!cfg || typeof cfg !== 'object') return;
  const stageEl = getStageElement();

  if (cfg.giftSoundRules && typeof cfg.giftSoundRules === 'object' && !Array.isArray(cfg.giftSoundRules)) {
    giftSoundRules = { ...cfg.giftSoundRules };
    persistGiftSoundRulesToStorage(giftSoundRules);
  }

  const nextFontFamily =
    cfg.giftAlertFontFamily !== undefined || cfg.fontFamily !== undefined || cfg.font !== undefined
      ? normalizeAlertFontFamily(cfg.giftAlertFontFamily ?? cfg.fontFamily ?? cfg.font, alertConfig.fontFamily || 'font-default')
      : normalizeAlertFontFamily(alertConfig.fontFamily || 'font-default', 'font-default');

  const nextSoundModeRaw = cfg.soundMode ?? cfg.giftAlertSoundMode ?? alertConfig.soundMode;
  const normalizedSoundMode =
    nextSoundModeRaw === 'custom' || ALLOWED_DEFAULT_SOUNDS.includes(nextSoundModeRaw)
      ? nextSoundModeRaw
      : 'chime';

  const prevEvents = alertConfig.events || createInitialEventsConfig();
  const nextEvents = {};

  EVENT_TYPES.forEach((type) => {
    const rawEvent =
      cfg.events && typeof cfg.events === 'object' && cfg.events[type] && typeof cfg.events[type] === 'object'
        ? { ...cfg.events[type] }
        : {};

    if (type === 'gift' && !cfg.events?.gift) {
      rawEvent.titleColor = rawEvent.titleColor ?? cfg.titleColor ?? cfg.giftAlertTitleColor;
      rawEvent.nameColor = rawEvent.nameColor ?? cfg.nameColor ?? cfg.giftAlertNameColor;
      rawEvent.accentColor = rawEvent.accentColor ?? cfg.accentColor ?? cfg.giftAlertAccentColor;
      rawEvent.bgColor = rawEvent.bgColor ?? cfg.bgColor ?? cfg.giftAlertBgColor;
      rawEvent.bgOpacity = rawEvent.bgOpacity ?? cfg.bgOpacity ?? cfg.giftAlertBgOpacity;
      rawEvent.soundEnabled = rawEvent.soundEnabled ?? cfg.soundEnabled ?? cfg.giftAlertSoundEnabled;
      rawEvent.soundMode = rawEvent.soundMode ?? cfg.soundMode ?? cfg.giftAlertSoundMode;
      rawEvent.soundVolume = rawEvent.soundVolume ?? cfg.soundVolume ?? cfg.giftAlertSoundVolume;
      rawEvent.customSoundData = rawEvent.customSoundData ?? cfg.customSoundData;
      rawEvent.customSoundName = rawEvent.customSoundName ?? cfg.customSoundName;
    }

    nextEvents[type] = buildEventConfigFromInput(type, rawEvent, prevEvents[type]);
  });

  const giftProfile = nextEvents.gift;

  alertConfig = {
    fontFamily: nextFontFamily,
    durationSec: clampNumber(cfg.durationSec ?? cfg.giftAlertDuration ?? alertConfig.durationSec, 1.5, 15, 4),
    maxVisible: MAX_VISIBLE_CARDS,
    scale: clampNumber(cfg.scale ?? cfg.giftAlertScale ?? alertConfig.scale, 0.6, 3, 1),
    titleColor: cfg.titleColor || cfg.giftAlertTitleColor || giftProfile.titleColor || '#f472b6',
    nameColor: cfg.nameColor || cfg.giftAlertNameColor || giftProfile.nameColor || '#ffffff',
    accentColor: cfg.accentColor || cfg.giftAlertAccentColor || giftProfile.accentColor || '#ff4d6d',
    bgColor: cfg.bgColor || cfg.giftAlertBgColor || giftProfile.bgColor || '#141518',
    bgOpacity: clampNumber(cfg.bgOpacity ?? cfg.giftAlertBgOpacity ?? giftProfile.bgOpacity, 0, 1, 0.9),
    textShadowEnabled:
      cfg.textShadowEnabled !== undefined
        ? Boolean(cfg.textShadowEnabled)
        : cfg.giftAlertTextShadowEnabled !== undefined
          ? Boolean(cfg.giftAlertTextShadowEnabled)
          : alertConfig.textShadowEnabled,
    textShadowColor:
      cfg.textShadowColor || cfg.giftAlertTextShadowColor || alertConfig.textShadowColor || '#000000',
    textShadowBlur: clampNumber(
      cfg.textShadowBlur ?? cfg.giftAlertTextShadowBlur ?? alertConfig.textShadowBlur,
      0,
      30,
      10
    ),
    soundEnabled:
      cfg.soundEnabled !== undefined
        ? Boolean(cfg.soundEnabled)
        : cfg.giftAlertSoundEnabled !== undefined
          ? Boolean(cfg.giftAlertSoundEnabled)
          : alertConfig.soundEnabled,
    soundMode: normalizedSoundMode,
    soundVolume: clampNumber(
      cfg.soundVolume ?? cfg.giftAlertSoundVolume ?? alertConfig.soundVolume,
      0,
      1,
      0.75
    ),
    customSoundData:
      cfg.customSoundData !== undefined
        ? String(cfg.customSoundData || '')
        : alertConfig.customSoundData || '',
    customSoundName:
      cfg.customSoundName !== undefined
        ? String(cfg.customSoundName || '')
        : alertConfig.customSoundName || '',
    events: nextEvents
  };

  applyAlertFontClass(alertConfig.fontFamily);

  const isLowOpacity = alertConfig.bgOpacity < 0.25;
  const borderAlpha = isLowOpacity ? 0 : Math.min(0.65, Math.max(0.15, alertConfig.bgOpacity * 0.65));
  const blurPx = clampNumber(alertConfig.textShadowBlur, 0, 30, 10);
  const shadowCss = alertConfig.textShadowEnabled
    ? `0 2px ${blurPx}px ${hexToRgba(alertConfig.textShadowColor, 0.9)}, 0 0 ${Math.max(4, Math.round(blurPx * 1.2))}px ${hexToRgba(alertConfig.accentColor, 0.35)}`
    : 'none';

  const root = document.documentElement;
  root.style.setProperty('--alert-scale', String(alertConfig.scale));
  root.style.setProperty('--alert-title-color', alertConfig.titleColor);
  root.style.setProperty('--alert-name-color', alertConfig.nameColor);
  root.style.setProperty('--alert-accent-color', alertConfig.accentColor);
  root.style.setProperty('--alert-bg-rgba', hexToRgba(alertConfig.bgColor, alertConfig.bgOpacity));
  root.style.setProperty(
    '--alert-border-rgba',
    borderAlpha === 0 ? 'transparent' : hexToRgba(alertConfig.accentColor, borderAlpha)
  );
  root.style.setProperty('--alert-shadow', isLowOpacity ? 'none' : '0 12px 30px rgba(0, 0, 0, 0.38)');
  root.style.setProperty('--alert-blur', isLowOpacity ? 'none' : 'blur(10px)');
  root.style.setProperty('--alert-text-shadow', shadowCss);

  stageEl?.querySelectorAll('.gift-alert-card').forEach((existingCard) => {
    const cType = existingCard.dataset.eventType || 'gift';
    const p = alertConfig.events?.[cType] || DEFAULT_EVENT_PROFILES[cType];
    const cOp = clampNumber(alertConfig.bgOpacity, 0, 1, 0.9);
    const cLow = cOp < 0.25;
    const cBorder = cLow ? 0 : Math.min(0.65, Math.max(0.15, cOp * 0.65));
    const cAccent = p?.accentColor || alertConfig.accentColor;
    existingCard.style.setProperty('--card-title-color', p?.titleColor || alertConfig.titleColor);
    existingCard.style.setProperty('--card-name-color', p?.nameColor || alertConfig.nameColor);
    existingCard.style.setProperty('--card-accent-color', cAccent);
    existingCard.style.setProperty('--card-bg-rgba', hexToRgba(p?.bgColor || alertConfig.bgColor, cOp));
    existingCard.style.setProperty('--card-border-rgba', cBorder === 0 ? 'transparent' : hexToRgba(cAccent, cBorder));
    existingCard.style.setProperty('--card-shadow', cLow ? 'none' : '0 12px 30px rgba(0, 0, 0, 0.38)');
    existingCard.style.setProperty('--card-blur', cLow ? 'none' : 'blur(10px)');
    existingCard.style.setProperty(
      '--card-text-shadow',
      alertConfig.textShadowEnabled
        ? `0 2px ${blurPx}px ${hexToRgba(alertConfig.textShadowColor, 0.9)}, 0 0 ${Math.max(4, Math.round(blurPx * 1.2))}px ${hexToRgba(cAccent, 0.35)}`
        : 'none'
    );
  });

  trimStageToMaxVisible();
}

function renderPreviewHint() {
  const stageEl = getStageElement();
  if (!stageEl || !isPreviewMode) return;
  const hasAnyCard = stageEl.querySelectorAll('.gift-alert-card').length > 0;
  const existingHint = stageEl.querySelector('[data-preview-hint="1"]');
  if (hasAnyCard) {
    existingHint?.remove();
    return;
  }
  if (!existingHint) {
    const hint = document.createElement('div');
    hint.className = 'gift-alert-empty';
    hint.dataset.previewHint = '1';
    hint.textContent = 'กดปุ่มทดสอบแจ้งเตือนเพื่อดูตัวอย่างการ์ดแจ้งเตือน';
    stageEl.appendChild(hint);
  }
}

function removePreviewHint() {
  getStageElement()?.querySelector('[data-preview-hint="1"]')?.remove();
}

function buildCardPresentation(eventData = {}) {
  const eventType = normalizeEventType(
    eventData.eventType || eventData.type || (eventData.giftName || eventData.coins !== undefined || eventData.diamondCount !== undefined ? 'gift' : 'follow')
  );
  const profile = alertConfig.events?.[eventType] || DEFAULT_EVENT_PROFILES[eventType];
  const senderName = String(eventData.nickname || eventData.user || eventData.uniqueId || 'ผู้ชม').trim() || 'ผู้ชม';
  const repeatCount = Math.max(1, Number(eventData.repeatCount || eventData.count || 1));

  if (eventType === 'gift') {
    const giftName = String(eventData.giftName || eventData.label || profile.defaultLabel || 'ของขวัญ').trim() || 'ของขวัญ';
    const coins = Math.max(0, Number(eventData.coins ?? eventData.diamondCount ?? 0) || 0);
    return {
      eventType,
      profile,
      senderName,
      badge: eventData.badge || profile.badge || '🎁',
      mainText: repeatCount > 1 ? `${giftName} x${repeatCount}` : giftName,
      subBadgeText: `+${coins.toLocaleString()} 🪙`
    };
  }

  if (eventType === 'follow') {
    return {
      eventType,
      profile,
      senderName,
      badge: eventData.badge || profile.badge || '💖',
      mainText: String(eventData.label || profile.defaultLabel || 'ผู้ติดตามใหม่').trim(),
      subBadgeText: '✨ FOLLOW'
    };
  }

  if (eventType === 'share') {
    const shareLabel = String(eventData.label || profile.defaultLabel || 'แชร์สตรีมแล้ว').trim();
    return {
      eventType,
      profile,
      senderName,
      badge: eventData.badge || profile.badge || '🔁',
      mainText: repeatCount > 1 ? `${shareLabel} x${repeatCount}` : shareLabel,
      subBadgeText: repeatCount > 1 ? `↗️ แชร์ x${repeatCount}` : '↗️ แชร์สตรีม'
    };
  }

  if (eventType === 'superfan') {
    const fanLabel = String(eventData.label || eventData.levelText || profile.defaultLabel || 'แฟนตัวยง').trim();
    const levelNum = Number(eventData.level || eventData.fanLevel || 0);
    return {
      eventType,
      profile,
      senderName,
      badge: eventData.badge || profile.badge || '🌟',
      mainText: levelNum > 0 ? `${fanLabel} Lv.${levelNum}` : fanLabel,
      subBadgeText: '⭐ SUPER FAN'
    };
  }

  const subLabel = String(eventData.label || eventData.tierName || profile.defaultLabel || 'สมัครสมาชิกติดตามชุมชน').trim();
  const months = Number(eventData.months || eventData.subMonths || 0);
  return {
    eventType,
    profile,
    senderName,
    badge: eventData.badge || profile.badge || '💎',
    mainText: months > 0 ? `${subLabel} (${months} เดือน)` : subLabel,
    subBadgeText: '💎 COMMUNITY SUB'
  };
}

function createCardElement(presentation, eventData) {
  const { senderName, badge, mainText, subBadgeText, profile, eventType } = presentation;
  const initialChar = (senderName.charAt(0) || 'U').toUpperCase();
  const avatarUrl =
    eventData.profilePictureUrl ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(senderName)}`;

  const card = document.createElement('div');
  card.className = 'gift-alert-card';
  card.dataset.eventType = eventType;

  const cardOpacity = clampNumber(alertConfig.bgOpacity, 0, 1, 0.9);
  const cardLowOpacity = cardOpacity < 0.25;
  const cardBorderAlpha = cardLowOpacity ? 0 : Math.min(0.65, Math.max(0.15, cardOpacity * 0.65));
  const cardTitleColor = profile?.titleColor || alertConfig.titleColor;
  const cardNameColor = profile?.nameColor || alertConfig.nameColor;
  const cardAccentColor = profile?.accentColor || alertConfig.accentColor;
  const cardBgColor = profile?.bgColor || alertConfig.bgColor;
  const blurPx = clampNumber(alertConfig.textShadowBlur, 0, 30, 10);
  const cardTextShadow = alertConfig.textShadowEnabled
    ? `0 2px ${blurPx}px ${hexToRgba(alertConfig.textShadowColor, 0.9)}, 0 0 ${Math.max(4, Math.round(blurPx * 1.2))}px ${hexToRgba(cardAccentColor, 0.35)}`
    : 'none';

  card.style.setProperty('--card-title-color', cardTitleColor);
  card.style.setProperty('--card-name-color', cardNameColor);
  card.style.setProperty('--card-accent-color', cardAccentColor);
  card.style.setProperty('--card-bg-rgba', hexToRgba(cardBgColor, cardOpacity));
  card.style.setProperty(
    '--card-border-rgba',
    cardBorderAlpha === 0 ? 'transparent' : hexToRgba(cardAccentColor, cardBorderAlpha)
  );
  card.style.setProperty('--card-shadow', cardLowOpacity ? 'none' : '0 12px 30px rgba(0, 0, 0, 0.38)');
  card.style.setProperty('--card-blur', cardLowOpacity ? 'none' : 'blur(10px)');
  card.style.setProperty('--card-text-shadow', cardTextShadow);

  const avatarWrap = document.createElement('div');
  avatarWrap.className = 'gift-alert-avatar-wrap';

  const avatarEl = document.createElement('div');
  avatarEl.className = 'gift-alert-avatar';
  const img = document.createElement('img');
  img.src = avatarUrl;
  img.alt = senderName;
  img.referrerPolicy = 'no-referrer';
  img.onerror = () => {
    img.remove();
    avatarEl.textContent = initialChar;
  };
  avatarEl.appendChild(img);

  const badgeEl = document.createElement('div');
  badgeEl.className = 'gift-alert-badge';
  badgeEl.textContent = badge;

  avatarWrap.appendChild(avatarEl);
  avatarWrap.appendChild(badgeEl);

  const bodyEl = document.createElement('div');
  bodyEl.className = 'gift-alert-body';

  const nameEl = document.createElement('div');
  nameEl.className = 'gift-alert-sender';
  nameEl.textContent = senderName;

  const subEl = document.createElement('div');
  subEl.className = 'gift-alert-sub';

  const labelTextEl = document.createElement('span');
  labelTextEl.className = 'gift-alert-gift-name';
  labelTextEl.textContent = mainText;

  const pillEl = document.createElement('span');
  pillEl.className = 'gift-alert-coins';
  pillEl.textContent = subBadgeText;

  subEl.appendChild(labelTextEl);
  subEl.appendChild(pillEl);
  bodyEl.appendChild(nameEl);
  bodyEl.appendChild(subEl);

  card.appendChild(avatarWrap);
  card.appendChild(bodyEl);

  return card;
}

async function processNextAlertInQueue() {
  const stageEl = getStageElement();
  if (isProcessingAlertQueue) return;
  if (!alertQueue.length) {
    activeAlertItem = null;
    renderPreviewHint();
    syncAlertQueueToServer(true);
    return;
  }

  isProcessingAlertQueue = true;

  try {
    while (alertQueue.length > 0) {
      const nextItem = alertQueue.shift();
      if (!nextItem || !stageEl) continue;

      const { eventData, options } = nextItem;
      const presentation = buildCardPresentation(eventData);
      const isBypassEnabledCheck = Boolean(options?.ignoreEnabled);

      if (presentation.profile && presentation.profile.enabled === false && !isBypassEnabledCheck) {
        syncAlertQueueToServer();
        continue;
      }

      if (activeCardEl && activeCardEl.isConnected) {
        await dismissCardAndWait(activeCardEl);
      }

      activeAlertItem = nextItem;
      syncAlertQueueToServer(true);

      removePreviewHint();
      const card = createCardElement(presentation, eventData);
      activeCardEl = card;
      stageEl.appendChild(card);

      const baseShowMs = clampNumber(alertConfig.durationSec, 1.5, 15, 4) * 1000;
      const shouldPlaySound = options?.playSound !== false && !isMockOrPreviewAlert(eventData, options);

      const soundDonePromise = (shouldPlaySound
        ? playAlertSoundAndWait(presentation.eventType, null, eventData, options)
        : Promise.resolve()
      ).then(() => {
        if (activeAlertItem === nextItem) {
          activeAlertItem = null;
          syncAlertQueueToServer(true);
        }
      });

      const resolvedSoundSettings = resolveSoundSettingsForType(presentation.eventType, null, eventData, options);
      const customDurationMs = shouldPlaySound
        ? getCustomAudioDurationMs(resolvedSoundSettings, eventData)
        : 0;
      const minShowMs = Math.max(baseShowMs, customDurationMs);

      const minShowPromise = new Promise((resolve) => {
        activeCardHideTimer = setTimeout(() => {
          activeCardHideTimer = null;
          resolve();
        }, minShowMs);
      });

      await Promise.all([minShowPromise, soundDonePromise]);
      await dismissCardAndWait(card);
    }
  } finally {
    isProcessingAlertQueue = false;
    activeAlertItem = null;
    renderPreviewHint();
    syncAlertQueueToServer(true);
  }
}

function showAlertEvent(eventData = {}, options = {}) {
  const stageEl = getStageElement();
  if (!stageEl) return;
  if (!options?.allowDuplicate && isDuplicateAlertEvent(eventData)) {
    return;
  }
  const normalizedOptions = {
    ...(options || {}),
    silentPreview: isMockOrPreviewAlert(eventData, options)
  };
  alertQueue.push({ eventData, options: normalizedOptions });
  syncAlertQueueToServer();
  processNextAlertInQueue();
}

function showGiftAlert(giftEvent = {}, options = {}) {
  showAlertEvent({ ...giftEvent, eventType: 'gift' }, options);
}

applyAlertFontClass(alertConfig.fontFamily);

try {
  const saved = localStorage.getItem(ALERT_STORAGE_KEY);
  if (saved) applyAlertConfig(JSON.parse(saved));
} catch (_) { }

loadGiftSoundRulesFromStorage();
renderPreviewHint();

fetch('/api/gifts-data')
  .then((r) => r.json())
  .then((data) => {
    if (data?.sessionId) {
      handleServerSession(data.sessionId);
    }
    if (data?.ok && data.giftSoundRules && typeof data.giftSoundRules === 'object' && !Array.isArray(data.giftSoundRules)) {
      giftSoundRules = { ...giftSoundRules, ...data.giftSoundRules };
      persistGiftSoundRulesToStorage(giftSoundRules);
    }
  })
  .catch(() => { });

window.addEventListener('pointerdown', unlockAudioOnce, { passive: true });
window.addEventListener('keydown', unlockAudioOnce, { passive: true });

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'giftAlertConfig' && data.config) {
    applyAlertConfig(data.config);
  }
  if (data.type === 'testGiftAlert' && data.giftEvent) {
    showGiftAlert({ ...data.giftEvent, isMock: true }, { ignoreEnabled: true, allowDuplicate: true, silentPreview: true, isMock: true });
  }
  if (data.type === 'testAlertEvent' && data.eventData) {
    showAlertEvent({ ...data.eventData, isMock: true }, { ignoreEnabled: true, allowDuplicate: true, silentPreview: true, isMock: true });
  }
  if (data.type === 'enqueueAlert' && data.eventData) {
    if (!isMockOrPreviewAlert(data.eventData, data)) {
      unlockAudioOnce();
    }
    showAlertEvent(data.eventData, { ignoreEnabled: true });
  }
  if (data.type === 'clearAlertQueue') {
    clearAlertQueue({ clearActive: Boolean(data.clearActive) });
  }
  if (data.type === 'previewGiftAlertSound') {
    if (isPreviewMode) return;
    unlockAudioOnce();
    const targetType = normalizeEventType(data.eventType || data.config?.eventType || data.eventData?.eventType || 'gift');
    playAlertSoundAndWait(targetType, data.config || null, data.eventData || null, { forceSound: true });
  }
});

window.addEventListener('storage', (event) => {
  if (event.key === ALERT_STORAGE_KEY && event.newValue) {
    try {
      applyAlertConfig(JSON.parse(event.newValue));
    } catch (_) { }
  }
  if (event.key === GIFT_SOUND_RULES_KEY && event.newValue) {
    try {
      const parsedRules = JSON.parse(event.newValue);
      if (parsedRules && typeof parsedRules === 'object') {
        giftSoundRules = { ...parsedRules };
      }
    } catch (_) { }
  }
});

function connectGiftAlertWS() {
  if (alertWsReconnectTimer) {
    clearTimeout(alertWsReconnectTimer);
    alertWsReconnectTimer = null;
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  alertWs = new WebSocket(`${protocol}//${window.location.host}`);

  alertWs.onopen = () => {
    if (activeAlertItem || alertQueue.length > 0) {
      syncAlertQueueToServer(true);
    }
  };

  alertWs.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.sessionId) {
        handleServerSession(msg.sessionId);
      }

      if (msg.type === 'previewGiftAlertSound') {
        if (isPreviewMode) return;
        unlockAudioOnce();
        const targetType = normalizeEventType(msg.eventType || msg.config?.eventType || msg.eventData?.eventType || 'gift');
        playAlertSoundAndWait(targetType, msg.config || null, msg.eventData || null, { forceSound: true });
        return;
      }

      if (msg.type === 'clearAlertQueue') {
        clearAlertQueue({ clearActive: Boolean(msg.clearActive) });
        return;
      }

      if (msg.type === 'enqueueAlert' && msg.eventData) {
        showAlertEvent(msg.eventData, { ignoreEnabled: true });
        return;
      }

      if (msg.type === 'giftsDataUpdate') {
        if (msg.giftSoundRules && typeof msg.giftSoundRules === 'object' && !Array.isArray(msg.giftSoundRules)) {
          giftSoundRules = { ...msg.giftSoundRules };
          persistGiftSoundRulesToStorage(giftSoundRules);
        }
      }

      if (msg.type === 'alertQueueUpdate') {
        // ใช้สำหรับซิงก์สถานะคิวกับฝั่งเซิร์ฟเวอร์/Admin เท่านั้น ไม่ต้องเรียก showAlertEvent ซ้ำ
        return;
      }

      if (msg.type === 'config' && msg.config) {
        if (msg.config.giftSoundRules && typeof msg.config.giftSoundRules === 'object') {
          giftSoundRules = { ...msg.config.giftSoundRules };
          persistGiftSoundRulesToStorage(giftSoundRules);
        }

        const hasDedicatedGiftAlertFields =
          msg.config.giftAlertFontFamily !== undefined ||
          msg.config.fontFamily !== undefined ||
          msg.config.giftAlertDuration !== undefined ||
          msg.config.giftAlertMaxVisible !== undefined ||
          msg.config.giftAlertScale !== undefined ||
          msg.config.giftAlertBgOpacity !== undefined ||
          msg.config.giftAlertTitleColor !== undefined ||
          msg.config.giftAlertNameColor !== undefined ||
          msg.config.giftAlertAccentColor !== undefined ||
          msg.config.giftAlertBgColor !== undefined ||
          msg.config.giftAlertTextShadowEnabled !== undefined ||
          msg.config.giftAlertTextShadowColor !== undefined ||
          msg.config.giftAlertTextShadowBlur !== undefined ||
          msg.config.giftAlertSoundEnabled !== undefined ||
          msg.config.giftAlertSoundMode !== undefined ||
          msg.config.giftAlertSoundVolume !== undefined ||
          msg.config.giftAlertEvents !== undefined ||
          msg.config.giftSoundRules !== undefined;

        if (hasDedicatedGiftAlertFields) {
          applyAlertConfig({
            fontFamily: msg.config.giftAlertFontFamily ?? msg.config.fontFamily,
            durationSec: msg.config.giftAlertDuration,
            maxVisible: MAX_VISIBLE_CARDS,
            scale: msg.config.giftAlertScale,
            bgOpacity: msg.config.giftAlertBgOpacity,
            titleColor: msg.config.giftAlertTitleColor,
            nameColor: msg.config.giftAlertNameColor,
            accentColor: msg.config.giftAlertAccentColor,
            bgColor: msg.config.giftAlertBgColor,
            textShadowEnabled: msg.config.giftAlertTextShadowEnabled,
            textShadowColor: msg.config.giftAlertTextShadowColor,
            textShadowBlur: msg.config.giftAlertTextShadowBlur,
            soundEnabled: msg.config.giftAlertSoundEnabled,
            soundMode: msg.config.giftAlertSoundMode,
            soundVolume: msg.config.giftAlertSoundVolume,
            events: msg.config.giftAlertEvents,
            giftSoundRules: msg.config.giftSoundRules
          });
        }
        return;
      }

      if (msg.type === 'gift' && msg.giftEvent) {
        if (!isMockOrPreviewAlert(msg.giftEvent)) {
          ensureAudioContext();
        }
        showAlertEvent({ ...msg.giftEvent, eventType: 'gift' });
        return;
      }

      if (msg.type === 'follow' && (msg.followEvent || msg.userEvent || msg.data)) {
        const payload = msg.followEvent || msg.userEvent || msg.data;
        showAlertEvent({ ...payload, eventType: 'follow' });
        return;
      }

      if (msg.type === 'share' && (msg.shareEvent || msg.userEvent || msg.data)) {
        const payload = msg.shareEvent || msg.userEvent || msg.data;
        showAlertEvent({ ...payload, eventType: 'share' });
        return;
      }

      if (msg.type === 'superfan' && (msg.superfanEvent || msg.userEvent || msg.data)) {
        const payload = msg.superfanEvent || msg.userEvent || msg.data;
        showAlertEvent({ ...payload, eventType: 'superfan' });
        return;
      }

      if (msg.type === 'subscribe' && (msg.subscribeEvent || msg.userEvent || msg.data)) {
        const payload = msg.subscribeEvent || msg.userEvent || msg.data;
        showAlertEvent({ ...payload, eventType: 'subscribe' });
        return;
      }

      if (msg.type === 'alertEvent' && msg.eventData) {
        showAlertEvent(msg.eventData);
        return;
      }
    } catch (_) { }
  };

  alertWs.onclose = () => {
    alertWsReconnectTimer = setTimeout(connectGiftAlertWS, 1500);
  };
}

connectGiftAlertWS();