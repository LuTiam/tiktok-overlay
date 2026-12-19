const usernameInput = document.getElementById('usernameInput');
const connectBtn = document.getElementById('connectBtn');
const disconnectBtn = document.getElementById('disconnectBtn');

const overlayStyleSelect = document.getElementById('overlayStyle');
const topLimitInput = document.getElementById('topLimit');
const leaderboardTitleInput = document.getElementById('leaderboardTitle');
const likeFontFamilySelect = document.getElementById('likeFontFamily');
const likeDisplayModeSelect = document.getElementById('likeDisplayMode');
const likeOverlapAnimationSelect = document.getElementById('likeOverlapAnimation');
const likeOverlapIntervalSecInput = document.getElementById('likeOverlapIntervalSec');

const titleColorInput = document.getElementById('titleColor');
const nameColorInput = document.getElementById('nameColor');
const accentColorInput = document.getElementById('accentColor');
const bgColorInput = document.getElementById('bgColor');
const bgOpacityInput = document.getElementById('bgOpacity');
const opacityVal = document.getElementById('opacityVal');
const likeScaleInput = document.getElementById('likeScale');
const likeScaleVal = document.getElementById('likeScaleVal');

const saveBtn = document.getElementById('saveBtn');
const resetDefaultBtn = document.getElementById('resetDefaultBtn');
const mockLikeBtn = document.getElementById('mockLikeBtn');
const clearMockLikeBtn = document.getElementById('clearMockLikeBtn');
const resetLikesBtn = document.getElementById('resetLikesBtn');

const giftLeaderboardTitleInput = document.getElementById('giftLeaderboardTitle');
const giftFontFamilySelect = document.getElementById('giftFontFamily');
const showGiftLeaderboardCheckbox = document.getElementById('showGiftLeaderboard');
const giftTitleColorInput = document.getElementById('giftTitleColor');
const giftNameColorInput = document.getElementById('giftNameColor');
const giftAccentColorInput = document.getElementById('giftAccentColor');
const giftBgColorInput = document.getElementById('giftBgColor');
const giftBgOpacityInput = document.getElementById('giftBgOpacity');
const giftOpacityVal = document.getElementById('giftOpacityVal');
const giftScaleInput = document.getElementById('giftScale');
const giftScaleVal = document.getElementById('giftScaleVal');
const saveGiftConfigBtn = document.getElementById('saveGiftConfigBtn');
const mockGiftBtn = document.getElementById('mockGiftBtn');
const clearMockGiftBtn = document.getElementById('clearMockGiftBtn');
const resetGiftsBtn = document.getElementById('resetGiftsBtn');

const copyLikeLinkBtn = document.getElementById('copyLikeLinkBtn');
const copyGiftLinkBtn = document.getElementById('copyGiftLinkBtn');
const copyGiftAlertLinkBtn = document.getElementById('copyGiftAlertLinkBtn');
const copyTimerLinkBtn = document.getElementById('copyTimerLinkBtn');

const statusBar = document.getElementById('statusBar');
const statusText = document.getElementById('statusText');
const toast = document.getElementById('toast');

const blockStatusBar = document.getElementById('blockStatusBar');
const blockStatusBadge = document.getElementById('blockStatusBadge');
const blockStatusText = document.getElementById('blockStatusText');
const checkBlockBtn = document.getElementById('checkBlockBtn');

const adminTabButtons = document.querySelectorAll('.admin-tab-btn');
const adminTabPanels = document.querySelectorAll('.admin-tab-panel');

const giftAlertEventEnabledEl = document.getElementById('giftAlertEventEnabled');
const giftAlertEventEnabledLabelEl = document.getElementById('giftAlertEventEnabledLabel');
const giftAlertDurationInput = document.getElementById('giftAlertDuration');
const giftAlertScaleInput = document.getElementById('giftAlertScale');
const giftAlertScaleVal = document.getElementById('giftAlertScaleVal');
const giftAlertFontFamilySelect = document.getElementById('giftAlertFontFamily');
const giftAlertTitleColorInput = document.getElementById('giftAlertTitleColor');
const giftAlertNameColorInput = document.getElementById('giftAlertNameColor');
const giftAlertAccentColorInput = document.getElementById('giftAlertAccentColor');
const giftAlertBgColorInput = document.getElementById('giftAlertBgColor');
const giftAlertBgOpacityInput = document.getElementById('giftAlertBgOpacity');
const giftAlertOpacityVal = document.getElementById('giftAlertOpacityVal');
const giftAlertTextShadowEnabledEl = document.getElementById('giftAlertTextShadowEnabled');
const giftAlertTextShadowColorEl = document.getElementById('giftAlertTextShadowColor');
const giftAlertTextShadowBlurEl = document.getElementById('giftAlertTextShadowBlur');
const giftAlertTextShadowBlurValEl = document.getElementById('giftAlertTextShadowBlurVal');
const giftAlertSoundEnabledEl = document.getElementById('giftAlertSoundEnabled');
const giftAlertSoundEnabledLabelEl = document.getElementById('giftAlertSoundEnabledLabel');
const giftAlertSoundModeEl = document.getElementById('giftAlertSoundMode');
const giftAlertSoundModeLabelEl = document.getElementById('giftAlertSoundModeLabel');
const giftAlertSoundVolumeEl = document.getElementById('giftAlertSoundVolume');
const giftAlertSoundVolumeValEl = document.getElementById('giftAlertSoundVolumeVal');
const uploadGiftAlertSoundBtn = document.getElementById('uploadGiftAlertSoundBtn');
const giftAlertCustomSoundFileInput = document.getElementById('giftAlertCustomSoundFile');
const previewGiftAlertSoundBtn = document.getElementById('previewGiftAlertSoundBtn');
const clearGiftAlertSoundBtn = document.getElementById('clearGiftAlertSoundBtn');
const giftAlertCustomSoundNameEl = document.getElementById('giftAlertCustomSoundName');
const saveGiftAlertConfigBtn = document.getElementById('saveGiftAlertConfigBtn');
const testGiftAlertBtn = document.getElementById('testGiftAlertBtn');
let testQueueAlertBtn = document.getElementById('testQueueAlertBtn');

const giftAlertPreviewBoxEl =
  document.getElementById('giftAlertPreviewBox') ||
  document.getElementById('alertPreviewBox') ||
  document.querySelector('.alert-preview-box') ||
  document.querySelector('.gift-alert-preview');
const giftAlertQueuePanelEl = document.getElementById('giftAlertQueuePanel');
const giftAlertQueueCountEl = document.getElementById('giftAlertQueueCount');
const giftAlertQueueListEl = document.getElementById('giftAlertQueueList');
const clearGiftAlertQueueBtn = document.getElementById('clearGiftAlertQueueBtn');

const timerTitleInput = document.getElementById('timerTitleInput');
const timerExpiredTextInput = document.getElementById('timerExpiredTextInput');
const timerToggleBtn = document.getElementById('timerToggleBtn');
const timerResetBtn = document.getElementById('timerResetBtn');

const timerAdd1mBtn = document.getElementById('timerAdd1mBtn');
const timerAdd5mBtn = document.getElementById('timerAdd5mBtn');
const timerAdd10mBtn = document.getElementById('timerAdd10mBtn');
const timerAdd30mBtn = document.getElementById('timerAdd30mBtn');
const timerAdd1hBtn = document.getElementById('timerAdd1hBtn');
const timerSub1mBtn = document.getElementById('timerSub1mBtn');
const timerSub5mBtn = document.getElementById('timerSub5mBtn');
const timerSub10mBtn = document.getElementById('timerSub10mBtn');
const timerSub30mBtn = document.getElementById('timerSub30mBtn');
const timerSub1hBtn = document.getElementById('timerSub1hBtn');
const timerClearZeroBtn = document.getElementById('timerClearZeroBtn');

const timerShapeSelect = document.getElementById('timerShapeSelect');
const timerThemeSelect = document.getElementById('timerThemeSelect');
const timerSizeSelect = document.getElementById('timerSizeSelect');
const timerFontSelect = document.getElementById('timerFontSelect');
const timerSmallFontScaleRange = document.getElementById('timerSmallFontScaleRange');
const timerSmallFontScaleVal = document.getElementById('timerSmallFontScaleVal');
const timerTextColorInput = document.getElementById('timerTextColorInput');
const timerBgOpacityRange = document.getElementById('timerBgOpacityRange');
const timerBgOpacityVal = document.getElementById('timerBgOpacityVal');
const saveTimerConfigBtn = document.getElementById('saveTimerConfigBtn');
const addTimerDecorBtn = document.getElementById('addTimerDecorBtn');
const clearAllTimerDecorBtn = document.getElementById('clearAllTimerDecorBtn');
const timerDecorFileInput = document.getElementById('timerDecorFileInput');
const timerDecorListEl = document.getElementById('timerDecorList');
const timerPreviewFrameEl = document.getElementById('timerPreviewFrame');

const openDeleteSubStickerModalBtn = document.getElementById('openDeleteSubStickerModalBtn');
const deleteSubStickerModal = document.getElementById('deleteSubStickerModal');
const closeDeleteSubStickerModalBtn = document.getElementById('closeDeleteSubStickerModalBtn');
const cancelDeleteSubStickerBtn = document.getElementById('cancelDeleteSubStickerBtn');
const deleteSubStickerSearchInput = document.getElementById('deleteSubStickerSearchInput');
const deleteSubStickerList = document.getElementById('deleteSubStickerList');

const openTestSoundModalBtn = document.getElementById('openTestSoundModalBtn');
const testSoundModal = document.getElementById('testSoundModal');
const closeTestSoundModalBtn = document.getElementById('closeTestSoundModalBtn');
const cancelTestSoundModalBtn = document.getElementById('cancelTestSoundModalBtn');
const testSoundTargetNameEl = document.getElementById('testSoundTargetName');
const testSoundTargetMetaEl = document.getElementById('testSoundTargetMeta');
const playTestSoundNowBtn = document.getElementById('playTestSoundNowBtn');
const stopTestSoundBtn = document.getElementById('stopTestSoundBtn');
const testSoundModeSelect = document.getElementById('testSoundModeSelect');
const testSoundVolumeRange = document.getElementById('testSoundVolumeRange');
const testSoundVolumeValEl = document.getElementById('testSoundVolumeVal');
const testSoundFileInfoEl = document.getElementById('testSoundFileInfo');

const ALERT_STORAGE_KEY = 'tiktok_live_gift_alert_config_v1';
const KNOWN_GIFTS_STORAGE_KEY = 'tiktok_live_known_gifts_v1';
const GIFT_SOUND_RULES_STORAGE_KEY = 'tiktok_live_gift_sound_rules_v1';
const ALLOWED_SOUND_MODES = ['chime', 'sparkle', 'fanfare', 'bubble', 'arcade'];
const ALLOWED_OVERLAY_FONTS = ['font-default', 'font-itim', 'font-mali', 'font-sriracha', 'font-pattaya'];
const ALLOWED_LIKE_DISPLAY_MODES = ['like-only', 'overlap', 'gift-only'];
const ALLOWED_LIKE_OVERLAP_ANIMS = ['slide-x', 'slide-y', 'fade'];
const ALERT_EVENT_TYPES = ['gift', 'follow', 'share', 'superfan', 'subscribe'];
const MAX_ALERT_VISIBLE_CARDS = 1;

function normalizeOverlayFont(val, fallback = 'font-default') {
  const raw = String(val ?? '').trim().toLowerCase();
  if (!raw || raw === 'default' || raw === 'kanit' || raw === 'font-kanit') {
    return 'font-default';
  }
  const withPrefix = raw.startsWith('font-') ? raw : `font-${raw}`;
  if (ALLOWED_OVERLAY_FONTS.includes(withPrefix)) return withPrefix;
  return ALLOWED_OVERLAY_FONTS.includes(fallback) ? fallback : 'font-default';
}

function normalizeLikeDisplayMode(val, fallback = 'like-only') {
  const raw = String(val ?? '').trim().toLowerCase();
  if (ALLOWED_LIKE_DISPLAY_MODES.includes(raw)) return raw;
  return ALLOWED_LIKE_DISPLAY_MODES.includes(fallback) ? fallback : 'like-only';
}

function normalizeLikeOverlapAnimation(val, fallback = 'slide-x') {
  const raw = String(val ?? '').trim().toLowerCase();
  if (ALLOWED_LIKE_OVERLAP_ANIMS.includes(raw)) return raw;
  return ALLOWED_LIKE_OVERLAP_ANIMS.includes(fallback) ? fallback : 'slide-x';
}

function normalizeLikeOverlapIntervalSec(val, fallback = 8) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(3, Math.min(60, Math.round(num)));
}

const ALERT_EVENT_META = {
  gift: {
    label: 'ของขวัญ',
    enableText: 'เปิดใช้งานแจ้งเตือนเมื่อส่งของขวัญ',
    soundEnableText: 'เปิดเสียงแจ้งเตือนเมื่อส่งของขวัญ',
    soundModeLabel: 'โหมดเสียงแจ้งเตือนของขวัญ',
    defaultBadge: '🎁',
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
    customSoundName: '',
    sampleEvent: {
      eventType: 'gift',
      nickname: 'Nong Aoom 💖',
      giftName: 'Rose',
      coins: 50,
      repeatCount: 1,
      profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=NongAoom'
    }
  },
  follow: {
    label: 'ผู้ติดตาม',
    enableText: 'เปิดใช้งานแจ้งเตือนเมื่อมีผู้ติดตามใหม่',
    soundEnableText: 'เปิดเสียงแจ้งเตือนเมื่อมีผู้ติดตามใหม่',
    soundModeLabel: 'โหมดเสียงแจ้งเตือนผู้ติดตาม',
    defaultBadge: '💖',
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
    customSoundName: '',
    sampleEvent: {
      eventType: 'follow',
      nickname: 'Ploy Supaporn 🌸',
      label: 'ผู้ติดตามใหม่',
      profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PloySupaporn'
    }
  },
  share: {
    label: 'แชร์สตรีม',
    enableText: 'เปิดใช้งานแจ้งเตือนเมื่อมีคนแชร์สตรีม',
    soundEnableText: 'เปิดเสียงแจ้งเตือนเมื่อมีคนแชร์สตรีม',
    soundModeLabel: 'โหมดเสียงแจ้งเตือนแชร์สตรีม',
    defaultBadge: '🔁',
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
    customSoundName: '',
    sampleEvent: {
      eventType: 'share',
      nickname: 'Bas Smile ✨',
      label: 'แชร์สตรีมแล้ว',
      repeatCount: 1,
      profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=BasSmile'
    }
  },
  superfan: {
    label: 'แฟนตัวยง',
    enableText: 'เปิดใช้งานแจ้งเตือนแฟนตัวยง (Super Fan)',
    soundEnableText: 'เปิดเสียงแจ้งเตือนแฟนตัวยง',
    soundModeLabel: 'โหมดเสียงแจ้งเตือนแฟนตัวยง',
    defaultBadge: '🌟',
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
    customSoundName: '',
    sampleEvent: {
      eventType: 'superfan',
      nickname: 'Boss 👑',
      label: 'แฟนตัวยง',
      level: 5,
      profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=BossSuperFan'
    }
  },
  subscribe: {
    label: 'สมัครสมาชิก',
    enableText: 'เปิดใช้งานแจ้งเตือนเมื่อสมัครสมาชิกติดตามชุมชน',
    soundEnableText: 'เปิดเสียงแจ้งเตือนเมื่อสมัครสมาชิกติดตามชุมชน',
    soundModeLabel: 'โหมดเสียงแจ้งเตือนสมัครสมาชิก',
    defaultBadge: '💎',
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
    customSoundName: '',
    sampleEvent: {
      eventType: 'subscribe',
      nickname: 'June Moji 🍡',
      label: 'สมัครสมาชิกติดตามชุมชน',
      months: 2,
      profilePictureUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=JuneSub'
    }
  }
};

function createDefaultAlertEvents() {
  const map = {};
  ALERT_EVENT_TYPES.forEach((type) => {
    const m = ALERT_EVENT_META[type];
    map[type] = {
      enabled: true,
      badge: m.defaultBadge,
      defaultLabel: m.defaultLabel,
      titleColor: m.titleColor,
      nameColor: m.nameColor,
      accentColor: m.accentColor,
      bgColor: m.bgColor,
      bgOpacity: m.bgOpacity,
      soundEnabled: m.soundEnabled,
      soundMode: m.soundMode,
      soundVolume: m.soundVolume,
      customSoundData: m.customSoundData,
      customSoundName: m.customSoundName
    };
  });
  return map;
}

const defaultConfig = {
  username: 'affarain',
  overlayStyle: 'modern',
  likeDisplayMode: 'like-only',
  likeOverlapAnimation: 'slide-x',
  likeOverlapIntervalSec: 8,
  likeFontFamily: 'font-default',
  likeScale: 1,
  giftFontFamily: 'font-default',
  giftScale: 1,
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
  giftTitleColor: '#f472b6',
  giftNameColor: '#ffffff',
  giftAccentColor: '#fbbf24',
  giftBgColor: '#141518',
  giftBgOpacity: 0.88,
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
  giftAlertEvents: createDefaultAlertEvents(),
  giftSoundRules: {}
};

let activeAlertEventType = 'gift';
let alertEventsState = createDefaultAlertEvents();
let isSwitchingAlertEventTab = false;
let latestServerConfig = { ...defaultConfig };
let currentTimerConfig = { decorItems: [] };
let alertQueueItems = [];
let alertQueueTotalCount = 0;
let knownGiftsList = [];
let giftSoundRules = {};
let selectedGiftKey = '';
let selectedGiftName = '';
let selectedGiftImage = '';
let editingGiftRuleKey = '';
let cancelGiftRuleEditBtn = null;
let pendingGiftCustomSoundData = '';
let pendingGiftCustomSoundName = '';
let activeTestSoundPayload = {
  title: 'ทดสอบเสียง',
  subtitle: '',
  mode: 'chime',
  volume: 0.8,
  customSoundData: '',
  customSoundName: ''
};
let isGiftDropdownOpen = false;
let ws = null;
let reconnectTimer = null;
let toastTimer = null;
let autoSaveConfigTimer = null;
let autoSaveTimerConfigTimer = null;
let adminAudioCtx = null;
let adminCustomAudioEl = null;

// คิวเสียงเฉพาะ Sub Sticker ที่หน้า Admin (เล่นทีละเสียงจนจบก่อนค่อยเล่นอันถัดไป)
const SUB_STICKER_SOUND_QUEUE = [];
let isPlayingSubStickerSound = false;
let subStickerQueueTimer = null;
let subStickerActiveAudio = null;
const SUB_STICKER_GAP_MS = 180;

// ดัก Sub Sticker ที่ส่งมาติดกันในข้อความ/ชุดเดียว -> ให้ดังแค่อันแรกสุด
const SUB_STICKER_BURST_WINDOW_MS = 1200;
let lastSubStickerBurst = {
  signature: '',
  lastSeenAt: 0
};

// กันเสียง Sub Sticker ค้างตอนเพิ่งเชื่อมสตรีมหรือเพิ่งเปิดหน้า Admin
const SUB_STICKER_CONNECT_GRACE_MS = 3000;
let lastStreamStatus = '';
let streamConnectedAt = Date.now();

function markStreamConnectGraceWindow(ts = Date.now()) {
  streamConnectedAt = ts;
}

function isWithinStreamConnectGraceWindow(now = Date.now()) {
  return now - streamConnectedAt < SUB_STICKER_CONNECT_GRACE_MS;
}

const giftSoundSelectEl = document.getElementById('giftSoundGiftSelect');
const giftSoundDropdownWrapEl = document.getElementById('giftSoundDropdown');
const giftSoundDropdownTriggerEl = document.getElementById('giftSoundDropdownTrigger');
const giftSoundDropdownValueEl =
  document.getElementById('giftSoundDropdownValue') ||
  document.getElementById('giftSoundDropdownSelected');
const giftSoundDropdownMenuEl = document.getElementById('giftSoundDropdownMenu');
const giftSoundSearchInputEl = document.getElementById('giftSoundSearchInput');
const giftSoundDropdownOptionsEl = document.getElementById('giftSoundDropdownOptions');
const giftSoundCustomInputEl = document.getElementById('giftSoundCustomInput');
const giftSoundSelectedCardEl =
  document.getElementById('giftSoundSelectedCard') ||
  document.getElementById('giftSoundSelectedBanner');
const giftSoundSelectedIconEl = document.getElementById('giftSoundSelectedIcon');
const giftSoundSelectedNameEl = document.getElementById('giftSoundSelectedName');
const giftSoundSelectedMetaEl =
  document.getElementById('giftSoundSelectedMeta') ||
  document.getElementById('giftSoundSelectedSub');
const giftSoundEnabledEl =
  document.getElementById('giftSoundEnabled') ||
  document.getElementById('giftSoundRuleEnabled');
const giftSoundModeEl =
  document.getElementById('giftSoundMode') ||
  document.getElementById('giftSoundModeSelect');
const giftSoundVolumeEl =
  document.getElementById('giftSoundVolume') ||
  document.getElementById('giftSoundVolumeRange');
const giftSoundVolumeValEl = document.getElementById('giftSoundVolumeVal');
const uploadGiftSoundBtn =
  document.getElementById('uploadGiftSoundBtn') ||
  document.getElementById('giftSoundPickFileBtn');
const giftSoundCustomFileInput =
  document.getElementById('giftSoundCustomFile') ||
  document.getElementById('giftSoundFileInput');
const giftSoundCustomNameEl =
  document.getElementById('giftSoundCustomName') ||
  document.getElementById('giftSoundFileNameText');
const clearGiftSoundFileBtn = document.getElementById('clearGiftSoundFileBtn');
const saveGiftSoundRuleBtn = document.getElementById('saveGiftSoundRuleBtn');
const previewGiftSoundRuleBtn = document.getElementById('previewGiftSoundRuleBtn');
const clearAllKnownGiftsBtn = document.getElementById('clearAllKnownGiftsBtn');
const giftSoundRulesSearchEl =
  document.getElementById('giftSoundRulesSearch') ||
  document.getElementById('giftSoundRuleFilterInput');
const giftSoundRulesListEl =
  document.getElementById('giftSoundRulesList') ||
  document.getElementById('giftSoundRuleList');

function clampAlertNum(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function normalizeSoundMode(mode, fallback = 'chime') {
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

function isSubStickerItem(item) {
  const id = normalizeGiftId(item?.id ?? item?.giftId ?? '');
  return /^sub_/i.test(id);
}

function isValidGiftImageSrc(src) {
  const s = String(src || '').trim();
  return /^https?:\/\//i.test(s) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s);
}

function getGiftCoinsValue(gift) {
  const raw = gift?.coins ?? gift?.diamondCount ?? 0;
  const num = Number(String(raw ?? '0').replace(/,/g, ''));
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

function matchesGiftSearchQuery(gift, rawQuery) {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return true;

  const name = String(gift?.name ?? gift?.giftName ?? '').toLowerCase();
  const id = String(gift?.id ?? gift?.giftId ?? '').toLowerCase();
  const coins = getGiftCoinsValue(gift);
  const coinsFormatted = coins.toLocaleString();
  const coinsPlainText = `${coins} เหรียญ`.toLowerCase();
  const coinsFormattedText = `${coinsFormatted} เหรียญ`.toLowerCase();

  const cmpMatch = q.match(/^(>=|<=|>|<|=)\s*(\d+(?:,\d+)*)(?:\s*เหรียญ)?$/);
  if (cmpMatch) {
    const op = cmpMatch[1];
    const target = Number(cmpMatch[2].replace(/,/g, ''));
    if (!Number.isFinite(target)) return false;
    if (op === '>=') return coins >= target;
    if (op === '<=') return coins <= target;
    if (op === '>') return coins > target;
    if (op === '<') return coins < target;
    if (op === '=') return coins === target;
  }

  const normalizedCoinQuery = q.replace(/,/g, '').replace(/\s*เหรียญ\s*$/, '').trim();
  const matchesExactCoins =
    /^\d+$/.test(normalizedCoinQuery) && coins === Number(normalizedCoinQuery);

  return (
    name.includes(q) ||
    id.includes(q) ||
    coinsPlainText.includes(q) ||
    coinsFormattedText.includes(q) ||
    matchesExactCoins
  );
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  if (!toast || !msg) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}

function ensureAdminAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!adminAudioCtx) {
    adminAudioCtx = new AudioContextClass();
  }
  if (adminAudioCtx.state === 'suspended') {
    adminAudioCtx.resume().catch(() => {});
  }
  return adminAudioCtx;
}

function playAdminToneNote(ctx, { freq, startOffset, duration, type = 'sine', gainPeak = 0.25 }) {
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

function playAdminBuiltInSound(mode, volume) {
  const ctx = ensureAdminAudioContext();
  const vol = clampAlertNum(volume, 0, 1, 0.75);
  if (!ctx || vol <= 0) return;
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
    return;
  }

  if (mode === 'arcade') {
    [
      { freq: 987.77, offset: 0, dur: 0.07 },
      { freq: 1318.51, offset: 0.07, dur: 0.22 }
    ].forEach(({ freq, offset, dur }) => {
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
    return;
  }

  if (mode === 'sparkle') {
    playAdminToneNote(ctx, { freq: 880, startOffset: 0, duration: 0.14, type: 'triangle', gainPeak: 0.24 * vol });
    playAdminToneNote(ctx, { freq: 1174.66, startOffset: 0.07, duration: 0.16, type: 'triangle', gainPeak: 0.24 * vol });
    playAdminToneNote(ctx, { freq: 1567.98, startOffset: 0.14, duration: 0.3, type: 'sine', gainPeak: 0.28 * vol });
    return;
  }

  if (mode === 'fanfare') {
    playAdminToneNote(ctx, { freq: 523.25, startOffset: 0, duration: 0.14, type: 'triangle', gainPeak: 0.26 * vol });
    playAdminToneNote(ctx, { freq: 659.25, startOffset: 0.11, duration: 0.14, type: 'triangle', gainPeak: 0.26 * vol });
    playAdminToneNote(ctx, { freq: 783.99, startOffset: 0.22, duration: 0.16, type: 'triangle', gainPeak: 0.28 * vol });
    playAdminToneNote(ctx, { freq: 1046.5, startOffset: 0.34, duration: 0.45, type: 'sine', gainPeak: 0.32 * vol });
    return;
  }

  playAdminToneNote(ctx, { freq: 1046.5, startOffset: 0, duration: 0.24, type: 'sine', gainPeak: 0.22 * vol });
  playAdminToneNote(ctx, { freq: 1567.98, startOffset: 0.14, duration: 0.38, type: 'sine', gainPeak: 0.2 * vol });
}

function stopAdminAlertSound() {
  if (adminCustomAudioEl) {
    try {
      adminCustomAudioEl.pause();
      adminCustomAudioEl.currentTime = 0;
    } catch (_) {}
  }
}

function playAdminAlertSound({ mode = 'chime', volume = 0.75, customSoundData = '' } = {}) {
  const safeVol = clampAlertNum(volume, 0, 1, 0.75);
  stopAdminAlertSound();
  if (safeVol <= 0) return;

  if (mode === 'custom' && customSoundData) {
    try {
      if (!adminCustomAudioEl) {
        adminCustomAudioEl = new Audio();
      }
      adminCustomAudioEl.src = customSoundData;
      adminCustomAudioEl.volume = safeVol;
      adminCustomAudioEl.play().catch(() => {
        playAdminBuiltInSound('chime', safeVol);
      });
      return;
    } catch (_) {}
  }

  playAdminBuiltInSound(normalizeSoundMode(mode, 'chime'), safeVol);
}

function getBuiltInSoundDurationMs(mode) {
  switch (normalizeSoundMode(mode, 'chime')) {
    case 'bubble':
      return 160;
    case 'arcade':
      return 320;
    case 'sparkle':
      return 480;
    case 'fanfare':
      return 820;
    case 'chime':
    default:
      return 560;
  }
}

function getSubStickerBurstSignature(ev) {
  const senderKey = String(
    ev?.uniqueId || ev?.userId || ev?.nickname || ev?.sender || ev?.username || ''
  )
    .trim()
    .toLowerCase();
  const msgOrGroupKey = String(
    ev?.messageId || ev?.msgId || ev?.batchId || ev?.groupId || ev?.commentId || ''
  )
    .trim()
    .toLowerCase();
  const stickerKey =
    normalizeGiftId(ev?.stickerId || ev?.giftId || ev?.id || '') ||
    normalizeGiftNameKey(ev?.stickerName || ev?.giftName || ev?.name || '');

  if (msgOrGroupKey) {
    return `msg:${msgOrGroupKey}`;
  }
  return `sender:${senderKey}|sticker:${stickerKey}`;
}

function shouldPlaySubStickerSoundForEvent(ev) {
  const now = Date.now();

  if (isWithinStreamConnectGraceWindow(now)) {
    return false;
  }

  if (ev?.playSound === false) {
    return false;
  }

  const explicitIndex = Number(
    ev?.stickerIndex ?? ev?.index ?? ev?.itemIndex ?? ev?.batchIndex
  );
  const explicitTotal = Number(
    ev?.stickerTotal ?? ev?.totalCount ?? ev?.batchTotal ?? ev?.repeatCount ?? ev?.count
  );

  if (Number.isFinite(explicitIndex) && explicitIndex > 1) {
    return false;
  }

  const sig = getSubStickerBurstSignature(ev);
  const isSameBurst =
    sig &&
    sig === lastSubStickerBurst.signature &&
    now - lastSubStickerBurst.lastSeenAt <= SUB_STICKER_BURST_WINDOW_MS;

  lastSubStickerBurst = {
    signature: sig,
    lastSeenAt: now
  };

  if (
    Number.isFinite(explicitIndex) &&
    explicitIndex === 1 &&
    Number.isFinite(explicitTotal) &&
    explicitTotal >= 2
  ) {
    return true;
  }

  return !isSameBurst;
}

function playSingleSubStickerSoundItem(item, onDone) {
  const safeVol = clampAlertNum(item?.volume, 0, 1, 0.75);
  const mode = normalizeSoundMode(item?.mode, 'chime');
  const customSoundData = typeof item?.customSoundData === 'string' ? item.customSoundData : '';

  if (safeVol <= 0) {
    subStickerQueueTimer = setTimeout(onDone, SUB_STICKER_GAP_MS);
    return;
  }

  if (mode === 'custom' && customSoundData) {
    try {
      const audio = new Audio(customSoundData);
      subStickerActiveAudio = audio;
      audio.volume = safeVol;

      let finished = false;
      const finishOnce = () => {
        if (finished) return;
        finished = true;
        if (subStickerActiveAudio === audio) {
          subStickerActiveAudio = null;
        }
        subStickerQueueTimer = setTimeout(onDone, SUB_STICKER_GAP_MS);
      };

      audio.onended = finishOnce;
      audio.onerror = () => {
        ensureAdminAudioContext();
        playAdminBuiltInSound('chime', safeVol);
        subStickerQueueTimer = setTimeout(finishOnce, getBuiltInSoundDurationMs('chime'));
      };

      audio.play().catch(() => {
        ensureAdminAudioContext();
        playAdminBuiltInSound('chime', safeVol);
        subStickerQueueTimer = setTimeout(finishOnce, getBuiltInSoundDurationMs('chime'));
      });
      return;
    } catch (_) {}
  }

  ensureAdminAudioContext();
  playAdminBuiltInSound(mode, safeVol);
  subStickerQueueTimer = setTimeout(onDone, getBuiltInSoundDurationMs(mode) + SUB_STICKER_GAP_MS);
}

function drainSubStickerSoundQueue() {
  if (isPlayingSubStickerSound) return;
  const nextItem = SUB_STICKER_SOUND_QUEUE.shift();
  if (!nextItem) {
    isPlayingSubStickerSound = false;
    return;
  }

  isPlayingSubStickerSound = true;
  playSingleSubStickerSoundItem(nextItem, () => {
    isPlayingSubStickerSound = false;
    drainSubStickerSoundQueue();
  });
}

function enqueueSubStickerSound(soundPayload) {
  SUB_STICKER_SOUND_QUEUE.push({
    mode: soundPayload?.mode || 'chime',
    volume: clampAlertNum(soundPayload?.volume, 0, 1, 0.75),
    customSoundData: soundPayload?.customSoundData || ''
  });
  drainSubStickerSoundQueue();
}

function syncTestSoundModalUI() {
  if (!testSoundModal) return;
  const volPct = Math.round(clampAlertNum(activeTestSoundPayload.volume, 0, 1, 0.8) * 100);
  const effectiveMode =
    activeTestSoundPayload.mode === 'custom' && !activeTestSoundPayload.customSoundData
      ? 'chime'
      : normalizeSoundMode(activeTestSoundPayload.mode, 'chime');

  if (testSoundTargetNameEl) {
    testSoundTargetNameEl.textContent = activeTestSoundPayload.title || 'สติ๊กเกอร์ (Sub Sticker)';
  }
  if (testSoundTargetMetaEl) {
    testSoundTargetMetaEl.textContent =
      activeTestSoundPayload.subtitle || `โหมด: ${effectiveMode} • ความดัง: ${volPct}%`;
  }
  if (testSoundModeSelect) {
    testSoundModeSelect.value = effectiveMode;
  }
  if (testSoundVolumeRange) {
    testSoundVolumeRange.value = String(volPct);
  }
  if (testSoundVolumeValEl) {
    testSoundVolumeValEl.textContent = `${volPct}%`;
  }
  if (testSoundFileInfoEl) {
    if (activeTestSoundPayload.customSoundData) {
      testSoundFileInfoEl.textContent = `ไฟล์เสียงส่วนตัว: ${activeTestSoundPayload.customSoundName || 'Custom Audio'}`;
    } else if (activeTestSoundPayload.mode === 'custom') {
      testSoundFileInfoEl.textContent = 'ยังไม่มีไฟล์เสียงส่วนตัว — จะเล่นเสียง Chime แทนครับ';
    } else {
      testSoundFileInfoEl.textContent = 'เสียงสังเคราะห์ในระบบ (เล่นผ่านหน้า Admin ได้ทันที)';
    }
  }
}

function openTestSoundModal(payload = null, autoPlay = true) {
  if (!testSoundModal) {
    if (payload) playAdminAlertSound(payload);
    return;
  }

  if (payload && typeof payload === 'object') {
    activeTestSoundPayload = {
      title: payload.title || 'สติ๊กเกอร์ (Sub Sticker)',
      subtitle: payload.subtitle || '',
      mode: payload.mode || 'chime',
      volume: clampAlertNum(payload.volume, 0, 1, 0.8),
      customSoundData: payload.customSoundData || '',
      customSoundName: payload.customSoundName || ''
    };
  } else {
    const rawCustom = giftSoundCustomInputEl?.value?.trim() || '';
    const targetName = (selectedGiftName || rawCustom || 'สติ๊กเกอร์ (Sub Sticker)').trim();
    const targetId = (selectedGiftKey || (isNumericGiftId(rawCustom) ? rawCustom : '')).trim();
    const ruleKey = targetId || normalizeGiftNameKey(targetName);
    const existingRule = ruleKey ? giftSoundRules[ruleKey] : null;

    const mode = normalizeSoundMode(giftSoundModeEl?.value, existingRule?.mode || 'chime');
    const volume = giftSoundVolumeEl
      ? clampAlertNum(Number(giftSoundVolumeEl.value) / 100, 0, 1, 0.8)
      : clampAlertNum(existingRule?.volume, 0, 1, 0.8);
    const customSoundData = pendingGiftCustomSoundData || existingRule?.customSoundData || '';
    const customSoundName = pendingGiftCustomSoundName || existingRule?.customSoundName || '';

    activeTestSoundPayload = {
      title: targetName,
      subtitle: targetId ? `ID: ${targetId}` : 'ทดสอบเสียงของขวัญ / Sub Sticker',
      mode,
      volume,
      customSoundData,
      customSoundName
    };
  }

  syncTestSoundModalUI();
  testSoundModal.style.display = 'flex';

  if (autoPlay) {
    playAdminAlertSound(activeTestSoundPayload);
  }
}

function closeTestSoundModal() {
  stopAdminAlertSound();
  if (testSoundModal) {
    testSoundModal.style.display = 'none';
  }
}

async function triggerTestQueueAlert() {
  captureCurrentAlertEventFormIntoState(activeAlertEventType);
  const meta = ALERT_EVENT_META[activeAlertEventType] || ALERT_EVENT_META.gift;
  const sample = {
    ...(meta.sampleEvent || { eventType: 'gift', nickname: 'Queue Tester 🎁', giftName: 'Rose', coins: 100, repeatCount: 1 }),
    eventType: activeAlertEventType
  };

  try {
    await fetch('/api/test-queue-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sample)
    });
  } catch (_) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'enqueueAlert', eventData: sample }));
    }
  }
  showToast('ส่งอีเวนต์ทดสอบเข้าคิวแล้วครับ (เสียงดังที่หน้า Overlay)');
}

function ensureTestQueueAlertButton() {
  let queueBtn = document.getElementById('testQueueAlertBtn');
  if (!queueBtn) {
    const testBtn =
      testGiftAlertBtn ||
      document.getElementById('testGiftAlertBtn') ||
      Array.from(document.querySelectorAll('button')).find((b) =>
        /ทดสอบแจ้งเตือน/.test((b.textContent || '').trim())
      );
    if (!testBtn || !testBtn.parentElement) return null;

    queueBtn = document.createElement('button');
    queueBtn.id = 'testQueueAlertBtn';
    queueBtn.type = 'button';
    queueBtn.className = testBtn.className || 'btn btn-secondary';
    queueBtn.textContent = '📥 ทดสอบเข้าคิว';
    testBtn.insertAdjacentElement('afterend', queueBtn);
  }

  testQueueAlertBtn = queueBtn;
  if (!queueBtn.dataset.queueBound) {
    queueBtn.dataset.queueBound = '1';
    queueBtn.addEventListener('click', triggerTestQueueAlert);
  }
  return queueBtn;
}

function ensureAlertQueueUI() {
  if (giftAlertQueuePanelEl && giftAlertQueueCountEl && giftAlertQueueListEl) {
    return;
  }

  let anchorEl = giftAlertPreviewBoxEl;
  if (!anchorEl) {
    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, .card-title, .section-title, div'));
    const foundTitle = headings.find((el) =>
      el.children.length === 0 && /ตัวอย่าง\s*Overlay\s*แจ้งเตือนของขวัญ/i.test(el.textContent || '')
    );
    anchorEl = foundTitle?.closest('.card, .panel, .preview-card, .box') || foundTitle?.parentElement || null;
  }
  if (!anchorEl || !anchorEl.parentElement) return;

  const panel = document.createElement('div');
  panel.id = 'giftAlertQueuePanel';
  panel.className = 'alert-queue-panel';
  panel.innerHTML = `
    <div class="alert-queue-header">
      <div class="alert-queue-title-wrap">
        <span class="alert-queue-title">📋 คิวแจ้งเตือนที่รอแสดงผล</span>
        <span id="giftAlertQueueCount" class="alert-queue-badge">คิวรอ: 0</span>
      </div>
      <button id="clearGiftAlertQueueBtn" type="button" class="btn btn-danger btn-xs">🗑️ เคลียร์คิว</button>
    </div>
    <div id="giftAlertQueueList" class="alert-queue-list">
      <div class="alert-queue-empty">ไม่มีรายการรอในคิว</div>
    </div>
  `;

  anchorEl.insertAdjacentElement('afterend', panel);
}

function formatAlertQueueItemText(item) {
  if (!item || typeof item !== 'object') return 'รายการแจ้งเตือน';
  const evType = String(item.eventType || item.type || 'gift').toLowerCase();
  const meta = ALERT_EVENT_META[evType] || ALERT_EVENT_META.gift;
  const nickname = String(item.nickname || item.user || item.uniqueId || 'ผู้ชม').trim();
  const repeatCount = Math.max(1, Number(item.repeatCount ?? item.count ?? 1) || 1);
  const statusTag = item._isDisplaying ? ' [กำลังขึ้นจอ]' : '';

  if (evType === 'gift') {
    const giftName = String(item.giftName || item.name || 'ของขวัญ').trim();
    const coins = Number(item.coins ?? item.diamondCount ?? 0) || 0;
    const coinText = coins > 0 ? ` (${coins * repeatCount} เหรียญ)` : '';
    return `${meta.defaultBadge} ${nickname} • ${giftName} x${repeatCount}${coinText}${statusTag}`;
  }

  const label = String(item.label || meta.defaultLabel).trim();
  return `${meta.defaultBadge} ${nickname} • ${label}${statusTag}`;
}

function renderAlertQueueUI() {
  ensureAlertQueueUI();
  const countBadge = document.getElementById('giftAlertQueueCount') || giftAlertQueueCountEl;
  const listEl = document.getElementById('giftAlertQueueList') || giftAlertQueueListEl;
  const clearBtn = document.getElementById('clearGiftAlertQueueBtn') || clearGiftAlertQueueBtn;

  const items = Array.isArray(alertQueueItems) ? alertQueueItems : [];
  const totalCount = Math.max(items.length, Number(alertQueueTotalCount) || 0);

  if (countBadge) {
    countBadge.textContent = `คิวรอ: ${totalCount}`;
  }
  if (clearBtn) {
    clearBtn.disabled = totalCount === 0;
  }
  if (!listEl) return;

  if (!items.length) {
    listEl.innerHTML = '<div class="alert-queue-empty">ไม่มีรายการรอในคิว</div>';
    return;
  }

  listEl.innerHTML = '';
  items.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'alert-queue-item';
    row.innerHTML = `
      <span class="alert-queue-index">#${idx + 1}</span>
      <span class="alert-queue-text">${escapeHtml(formatAlertQueueItemText(item))}</span>
    `;
    listEl.appendChild(row);
  });
}

function applyAlertQueuePayload(msg) {
  if (!msg || typeof msg !== 'object') return;

  const rawList = Array.isArray(msg.queue)
    ? [...msg.queue]
    : Array.isArray(msg.queueItems)
      ? [...msg.queueItems]
      : Array.isArray(msg.pendingQueue)
        ? [...msg.pendingQueue]
        : [];

  if (msg.activeAlert && typeof msg.activeAlert === 'object') {
    const activeEntry = { ...msg.activeAlert, _isDisplaying: true };
    const alreadyInList = rawList.some((it) => it && it._isDisplaying);
    if (!alreadyInList) {
      rawList.unshift(activeEntry);
    }
  }

  alertQueueItems = rawList;

  if (msg.queueCount !== undefined) {
    alertQueueTotalCount = Math.max(alertQueueItems.length, Number(msg.queueCount) || 0);
  } else if (msg.pendingCount !== undefined) {
    alertQueueTotalCount = Math.max(alertQueueItems.length, Number(msg.pendingCount) || 0);
  } else if (msg.count !== undefined) {
    alertQueueTotalCount = Math.max(alertQueueItems.length, Number(msg.count) || 0);
  } else {
    alertQueueTotalCount = alertQueueItems.length;
  }

  renderAlertQueueUI();
}

function fetchInitialAlertQueueState() {
  fetch('/api/alert-queue')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && typeof data === 'object') {
        applyAlertQueuePayload(data);
      }
    })
    .catch(() => {});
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
      if (isValidGiftImageSrc(trimmed)) {
        return trimmed;
      }
    }
  }
  return '';
}

function dedupeGiftsCollection(items) {
  const byKey = new Map();
  const byNumericId = new Map();

  (Array.isArray(items) ? items : []).forEach((item) => {
    if (!item || typeof item !== 'object') return;
    const rawId = normalizeGiftId(item.id ?? item.giftId ?? '');
    const rawName = String(item.name ?? item.giftName ?? '').trim();
    const image = extractGiftImageUrl(item);
    const coins = getGiftCoinsValue(item);
    if (!rawId && !rawName) return;

    const isSub = /^sub_/i.test(rawId);
    const cleanId = (isNumericGiftId(rawId) || isSub) ? rawId : '';
    const nameKey = normalizeGiftNameKey(rawName);
    const key = cleanId ? `id:${cleanId}` : (nameKey ? `name:${nameKey}` : `raw:${rawId}`);

    let target = byKey.get(key) || (cleanId ? byNumericId.get(cleanId) : null);
    if (!target) {
      target = {
        id: cleanId || rawId || rawName,
        name: rawName || (cleanId ? `Gift #${cleanId}` : `Gift #${rawId}`),
        coins,
        image
      };
    } else {
      const hasBetterId = (isNumericGiftId(cleanId) || isSub) && !isNumericGiftId(target.id) && !isSubStickerItem(target);
      target = {
        id: hasBetterId ? cleanId : ((isNumericGiftId(target.id) || isSubStickerItem(target)) ? target.id : (cleanId || target.id || rawId)),
        name: (rawName && !/^gift\s*#/i.test(rawName)) ? rawName : (target.name || rawName || `Gift #${cleanId || rawId}`),
        coins: coins > 0 ? coins : (target.coins || 0),
        image: image || target.image || ''
      };
    }

    byKey.set(key, target);
    if (isNumericGiftId(target.id) || isSubStickerItem(target)) {
      byNumericId.set(String(target.id), target);
    }
  });

  const finalMap = new Map();
  Array.from(byKey.values()).forEach((entry) => {
    if (isSubStickerItem(entry)) {
      finalMap.set(`id:${entry.id}`, entry);
      return;
    }
    const nKey = normalizeGiftNameKey(entry.name);
    if (!nKey || /^gift\s*#/i.test(entry.name)) {
      finalMap.set(`id:${entry.id}`, entry);
      return;
    }
    const existing = finalMap.get(nKey);
    if (!existing) {
      finalMap.set(nKey, { ...entry });
    } else {
      const existingNumeric = isNumericGiftId(existing.id);
      const entryNumeric = isNumericGiftId(entry.id);
      finalMap.set(nKey, {
        id: entryNumeric ? entry.id : (existingNumeric ? existing.id : entry.id),
        name: entry.name || existing.name,
        coins: entry.coins > 0 ? entry.coins : existing.coins,
        image: entry.image || existing.image || ''
      });
    }
  });

  return Array.from(finalMap.values());
}

function persistKnownGiftsList() {
  try {
    localStorage.setItem(KNOWN_GIFTS_STORAGE_KEY, JSON.stringify(knownGiftsList));
  } catch (_) {}
}

function persistGiftSoundRulesLocal() {
  try {
    localStorage.setItem(GIFT_SOUND_RULES_STORAGE_KEY, JSON.stringify(giftSoundRules || {}));
  } catch (_) {}
}

function syncGiftsDataToServer({ syncKnownGifts = false, syncRules = false, toastMsg = '' } = {}) {
  persistKnownGiftsList();
  persistGiftSoundRulesLocal();

  const payload = {};
  if (syncKnownGifts) payload.knownGifts = knownGiftsList;
  if (syncRules) payload.giftSoundRules = giftSoundRules;

  fetch('/api/gifts-data', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).catch(() => {});

  if (toastMsg) showToast(toastMsg);
}

function loadKnownGiftsFromStorage() {
  let stored = [];
  try {
    const raw = localStorage.getItem(KNOWN_GIFTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) stored = parsed;
    }
  } catch (_) {}

  const ruleGifts = Object.entries(giftSoundRules || {}).map(([key, rule]) => ({
    id: rule?.giftId || key,
    name: rule?.giftName || key,
    coins: getGiftCoinsValue(rule),
    image: extractGiftImageUrl(rule)
  }));

  knownGiftsList = dedupeGiftsCollection([...stored, ...ruleGifts]);
  persistKnownGiftsList();
}

function recordKnownGift(giftItem, shouldSyncServer = true) {
  if (!giftItem) return;
  const cleanId = normalizeGiftId(giftItem.id ?? giftItem.giftId ?? '');
  const cleanName = String(giftItem.name ?? giftItem.giftName ?? '').trim();
  const imgUrl = extractGiftImageUrl(giftItem);
  if (!cleanId && !cleanName) return;

  knownGiftsList = dedupeGiftsCollection([
    {
      id: cleanId || cleanName,
      name: cleanName || (isNumericGiftId(cleanId) ? `Gift #${cleanId}` : `Gift #${cleanId}`),
      coins: getGiftCoinsValue(giftItem),
      image: imgUrl
    },
    ...knownGiftsList
  ]);
  persistKnownGiftsList();

  if (shouldSyncServer) {
    syncGiftsDataToServer({ syncKnownGifts: true });
  }
}

function getAllSubStickers() {
  const fromKnown = (knownGiftsList || []).filter((g) => isSubStickerItem(g));
  const fromRules = Object.entries(giftSoundRules || {})
    .filter(([key, rule]) => isSubStickerItem({ id: rule?.giftId || key }))
    .map(([key, rule]) => ({
      id: rule?.giftId || key,
      name: rule?.giftName || key,
      coins: getGiftCoinsValue(rule),
      image: extractGiftImageUrl(rule)
    }));

  return dedupeGiftsCollection([...fromKnown, ...fromRules]).filter((g) => isSubStickerItem(g));
}

function deleteSingleSubSticker(stickerId) {
  const targetId = normalizeGiftId(stickerId);
  if (!targetId) return;

  knownGiftsList = knownGiftsList.filter((g) => normalizeGiftId(g.id) !== targetId);

  Object.keys(giftSoundRules || {}).forEach((k) => {
    const r = giftSoundRules[k];
    if (normalizeGiftId(k) === targetId || normalizeGiftId(r?.giftId) === targetId) {
      delete giftSoundRules[k];
    }
  });

  if (selectedGiftKey && normalizeGiftId(selectedGiftKey) === targetId) {
    exitGiftRuleEditMode(true);
  } else if (editingGiftRuleKey && normalizeGiftId(editingGiftRuleKey) === targetId) {
    editingGiftRuleKey = '';
  }

  persistKnownGiftsList();
  persistGiftSoundRulesLocal();

  fetch(`/api/gifts-data/sub-sticker/${encodeURIComponent(targetId)}`, {
    method: 'DELETE'
  }).catch(() => {});

  syncGiftsDataToServer({
    syncKnownGifts: true,
    syncRules: true
  });

  renderDeleteSubStickerModalList(deleteSubStickerSearchInput?.value || '');
  renderGiftDropdownOptions(giftSoundSearchInputEl?.value || '');
  updateGiftDropdownTriggerDisplay();
  renderGiftSoundRulesList();
  updateGiftSoundRuleEditor();
  showToast('ลบ Sub Sticker เรียบร้อยแล้วครับ');
}

function renderDeleteSubStickerModalList(filterText = '') {
  if (!deleteSubStickerList) return;
  const q = String(filterText || '').trim().toLowerCase();
  const stickers = getAllSubStickers().filter((s) => {
    if (!q) return true;
    return (
      String(s.name || '').toLowerCase().includes(q) ||
      String(s.id || '').toLowerCase().includes(q)
    );
  });

  deleteSubStickerList.innerHTML = '';

  if (!stickers.length) {
    deleteSubStickerList.innerHTML = `
      <div class="sub-sticker-delete-empty">
        ${q ? 'ไม่พบ Sub Sticker ที่ตรงกับคำค้นหา' : 'ยังไม่มี Sub Sticker ในระบบครับ'}
      </div>
    `;
    return;
  }

  stickers.forEach((sticker) => {
    const row = document.createElement('div');
    row.className = 'sub-sticker-delete-item';

    const left = document.createElement('div');
    left.className = 'sub-sticker-delete-left';

    const iconWrap = document.createElement('div');
    iconWrap.className = 'sub-sticker-delete-icon';
    if (sticker.image && isValidGiftImageSrc(sticker.image)) {
      const img = document.createElement('img');
      img.src = sticker.image;
      img.alt = sticker.name || 'Sub Sticker';
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => {
        iconWrap.textContent = '💎';
      };
      iconWrap.appendChild(img);
    } else {
      iconWrap.textContent = '💎';
    }

    const info = document.createElement('div');
    info.className = 'sub-sticker-delete-info';
    info.innerHTML = `
      <div class="sub-sticker-delete-name">${escapeHtml(sticker.name || sticker.id)}</div>
      <div class="sub-sticker-delete-meta">ID: ${escapeHtml(sticker.id)}</div>
    `;

    left.appendChild(iconWrap);
    left.appendChild(info);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger btn-xs';
    delBtn.textContent = 'ลบ';
    delBtn.addEventListener('click', () => {
      deleteSingleSubSticker(sticker.id);
    });

    row.appendChild(left);
    row.appendChild(delBtn);
    deleteSubStickerList.appendChild(row);
  });
}

function openDeleteSubStickerModal() {
  if (!deleteSubStickerModal) return;
  if (deleteSubStickerSearchInput) deleteSubStickerSearchInput.value = '';
  renderDeleteSubStickerModalList('');
  deleteSubStickerModal.style.display = 'flex';
  setTimeout(() => {
    deleteSubStickerSearchInput?.focus();
  }, 10);
}

function closeDeleteSubStickerModal() {
  if (!deleteSubStickerModal) return;
  deleteSubStickerModal.style.display = 'none';
}

function clearAllKnownGiftsWithConfirm() {
  if (!knownGiftsList.length) {
    showToast('ยังไม่มีรายการของขวัญในระบบครับ');
    return;
  }

  const ok = window.confirm(
    `ยืนยันล้างรายการของขวัญที่เคยเจอทั้งหมด (${knownGiftsList.length} รายการ) ใช่ไหมครับ?\n(กฎเสียงที่บันทึกไว้จะยังอยู่และดึงกลับมาเฉพาะชิ้นที่มีกฎ)`
  );
  if (!ok) return;

  knownGiftsList = [];
  selectedGiftKey = '';
  selectedGiftName = '';
  selectedGiftImage = '';
  editingGiftRuleKey = '';

  try {
    localStorage.removeItem(KNOWN_GIFTS_STORAGE_KEY);
  } catch (_) {}

  fetch('/api/gifts-data/known-gifts', { method: 'DELETE' }).catch(() => {});

  loadKnownGiftsFromStorage();
  if (knownGiftsList.length > 0) {
    syncGiftsDataToServer({ syncKnownGifts: true });
  }

  if (giftSoundCustomInputEl) giftSoundCustomInputEl.value = '';
  if (giftSoundSearchInputEl) giftSoundSearchInputEl.value = '';
  if (giftSoundSelectEl) giftSoundSelectEl.value = '';

  renderGiftDropdownOptions('');
  updateGiftDropdownTriggerDisplay();
  updateGiftSoundRuleEditor();
  renderGiftSoundRulesList();
  if (deleteSubStickerModal && deleteSubStickerModal.style.display !== 'none') {
    renderDeleteSubStickerModalList(deleteSubStickerSearchInput?.value || '');
  }

  showToast('ล้างรายการของขวัญเรียบร้อยแล้วครับ');
}

function notifySoundPlaysOnOverlay() {
  showToast('เสียงจะเล่นที่หน้า Overlay หลักครับ (ปิดเสียงในหน้า Admin แล้ว)');
}

function renderGiftIconNode(containerEl, imageUrl, fallbackText = '🎁', sizeClass = '') {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  containerEl.className = sizeClass ? `gift-icon-box ${sizeClass}` : 'gift-icon-box';

  if (imageUrl && isValidGiftImageSrc(imageUrl)) {
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = fallbackText;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.onerror = () => {
      containerEl.innerHTML = `<span class="gift-icon-fallback">${escapeHtml(fallbackText)}</span>`;
    };
    containerEl.appendChild(img);
  } else {
    containerEl.innerHTML = `<span class="gift-icon-fallback">${escapeHtml(fallbackText)}</span>`;
  }
}

function renderGiftDropdownOptions(filterText = '') {
  knownGiftsList = dedupeGiftsCollection(knownGiftsList);
  persistKnownGiftsList();

  const filtered = knownGiftsList.filter((g) => matchesGiftSearchQuery(g, filterText));

  if (giftSoundSelectEl) {
    const prevVal = giftSoundSelectEl.value;
    giftSoundSelectEl.innerHTML = '<option value="">-- เลือกของขวัญจากรายการที่เคยเจอ --</option>';
    knownGiftsList.forEach((g) => {
      const opt = document.createElement('option');
      opt.value = g.id;
      const coinSuffix = g.coins > 0 ? ` • ${g.coins.toLocaleString()} เหรียญ` : '';
      opt.textContent = isNumericGiftId(g.id)
        ? `${g.name} (ID: ${g.id})${coinSuffix}`
        : `${g.name}${coinSuffix}`;
      giftSoundSelectEl.appendChild(opt);
    });
    if (prevVal && knownGiftsList.some((g) => g.id === prevVal)) {
      giftSoundSelectEl.value = prevVal;
    }
  }

  if (!giftSoundDropdownOptionsEl) return;
  giftSoundDropdownOptionsEl.innerHTML = '';

  if (!filtered.length) {
    giftSoundDropdownOptionsEl.innerHTML = `
      <div class="gift-dropdown-empty">
        ไม่พบของขวัญที่ตรงกับคำค้นหา — พิมพ์ชื่อหรือ Gift ID ช่องขวาแล้วบันทึกได้ทันทีครับ
      </div>
    `;
    return;
  }

  filtered.forEach((g) => {
    const isSelected =
      (selectedGiftKey && normalizeGiftId(g.id) === normalizeGiftId(selectedGiftKey)) ||
      (!selectedGiftKey && selectedGiftName && normalizeGiftNameKey(g.name) === normalizeGiftNameKey(selectedGiftName));

    const itemBtn = document.createElement('button');
    itemBtn.type = 'button';
    itemBtn.className = `gift-dropdown-option gift-option-item${isSelected ? ' is-selected active' : ''}`;

    const iconWrap = document.createElement('span');
    renderGiftIconNode(iconWrap, g.image, isSubStickerItem(g) ? '💎' : '🎁', 'is-sm');

    const idPart = isNumericGiftId(g.id) ? `ID: ${g.id}` : (isSubStickerItem(g) ? 'Sub Sticker' : '');
    const coinPart = g.coins > 0 ? `${g.coins.toLocaleString()} เหรียญ` : '';
    const subText = [idPart, coinPart].filter(Boolean).join(' • ');

    const textWrap = document.createElement('span');
    textWrap.className = 'gift-dropdown-option-text gift-option-meta';
    textWrap.innerHTML = `
      <span class="gift-dropdown-option-name gift-option-name">${escapeHtml(g.name)}</span>
      ${subText ? `<span class="gift-dropdown-option-sub gift-option-id">${escapeHtml(subText)}</span>` : ''}
    `;

    itemBtn.appendChild(iconWrap);
    itemBtn.appendChild(textWrap);
    itemBtn.addEventListener('click', () => {
      editingGiftRuleKey = '';
      selectGiftTarget(g.id, g.name, g.image || '');
      closeGiftDropdown();
      renderGiftSoundRulesList();
    });

    giftSoundDropdownOptionsEl.appendChild(itemBtn);
  });
}

function updateGiftDropdownTriggerDisplay() {
  if (!giftSoundDropdownValueEl) return;
  giftSoundDropdownValueEl.innerHTML = '';

  const currentName = selectedGiftName || giftSoundCustomInputEl?.value?.trim() || '';
  const currentId = selectedGiftKey || '';
  const matched = knownGiftsList.find(
    (g) =>
      (currentId && normalizeGiftId(g.id) === normalizeGiftId(currentId)) ||
      (currentName && normalizeGiftNameKey(g.name) === normalizeGiftNameKey(currentName))
  );
  const imgUrl = selectedGiftImage || matched?.image || '';

  if (!currentName && !currentId) {
    giftSoundDropdownValueEl.innerHTML = '<span class="gift-dropdown-placeholder gift-placeholder">-- เลือกของขวัญ --</span>';
    return;
  }

  const iconWrap = document.createElement('span');
  renderGiftIconNode(iconWrap, imgUrl, isSubStickerItem({ id: currentId }) ? '💎' : '🎁', 'is-sm');

  const labelSpan = document.createElement('span');
  labelSpan.className = 'gift-dropdown-selected-label';
  const baseTitle = currentName || (isNumericGiftId(currentId) ? `Gift #${currentId}` : currentId);
  const coinHint = matched?.coins > 0 ? ` (${matched.coins.toLocaleString()} เหรียญ)` : '';
  labelSpan.textContent = `${baseTitle}${coinHint}`;

  giftSoundDropdownValueEl.appendChild(iconWrap);
  giftSoundDropdownValueEl.appendChild(labelSpan);
}

function openGiftDropdown() {
  if (!giftSoundDropdownMenuEl || !giftSoundDropdownTriggerEl) return;
  isGiftDropdownOpen = true;
  giftSoundDropdownWrapEl?.classList.add('open');
  giftSoundDropdownMenuEl.classList.add('is-open');
  giftSoundDropdownMenuEl.style.display = 'block';
  giftSoundDropdownTriggerEl.setAttribute('aria-expanded', 'true');
  renderGiftDropdownOptions(giftSoundSearchInputEl?.value || '');
  setTimeout(() => {
    giftSoundSearchInputEl?.focus();
  }, 10);
}

function closeGiftDropdown() {
  if (!giftSoundDropdownMenuEl || !giftSoundDropdownTriggerEl) return;
  isGiftDropdownOpen = false;
  giftSoundDropdownWrapEl?.classList.remove('open');
  giftSoundDropdownMenuEl.classList.remove('is-open');
  giftSoundDropdownMenuEl.style.display = '';
  giftSoundDropdownTriggerEl.setAttribute('aria-expanded', 'false');
}

function toggleGiftDropdown() {
  if (isGiftDropdownOpen) closeGiftDropdown();
  else openGiftDropdown();
}

function ensureCancelGiftEditButton() {
  if (!giftSoundSelectedCardEl) return null;
  if (!cancelGiftRuleEditBtn) {
    cancelGiftRuleEditBtn = document.createElement('button');
    cancelGiftRuleEditBtn.type = 'button';
    cancelGiftRuleEditBtn.className = 'btn btn-secondary btn-xs gift-cancel-edit-btn';
    cancelGiftRuleEditBtn.textContent = 'ยกเลิกแก้ไข';
    cancelGiftRuleEditBtn.style.display = 'none';
    cancelGiftRuleEditBtn.addEventListener('click', () => {
      exitGiftRuleEditMode(true);
    });
    giftSoundSelectedCardEl.appendChild(cancelGiftRuleEditBtn);
  }
  return cancelGiftRuleEditBtn;
}

function exitGiftRuleEditMode(clearSelection = false) {
  editingGiftRuleKey = '';
  pendingGiftCustomSoundData = '';
  pendingGiftCustomSoundName = '';
  if (giftSoundCustomFileInput) giftSoundCustomFileInput.value = '';

  if (clearSelection) {
    selectedGiftKey = '';
    selectedGiftName = '';
    selectedGiftImage = '';
    if (giftSoundSelectEl) giftSoundSelectEl.value = '';
    if (giftSoundCustomInputEl) giftSoundCustomInputEl.value = '';
    updateGiftDropdownTriggerDisplay();
    renderGiftDropdownOptions(giftSoundSearchInputEl?.value || '');
  }

  updateGiftSoundRuleEditor();
  renderGiftSoundRulesList();
}

function selectGiftTarget(giftId, giftName, giftImage = '') {
  const cleanId = normalizeGiftId(giftId);
  const cleanName = String(giftName || '').trim();
  const matched = knownGiftsList.find(
    (g) =>
      (cleanId && normalizeGiftId(g.id) === cleanId) ||
      (cleanName && normalizeGiftNameKey(g.name) === normalizeGiftNameKey(cleanName))
  );

  selectedGiftKey = (isNumericGiftId(cleanId) || isSubStickerItem({ id: cleanId }))
    ? cleanId
    : (matched && (isNumericGiftId(matched.id) || isSubStickerItem(matched)) ? matched.id : '');
  selectedGiftName = cleanName || (matched ? matched.name : (isNumericGiftId(cleanId) ? `Gift #${cleanId}` : cleanId));
  selectedGiftImage = extractGiftImageUrl({ image: giftImage }) || matched?.image || '';

  if (giftSoundSelectEl) {
    giftSoundSelectEl.value = selectedGiftKey && knownGiftsList.some((g) => g.id === selectedGiftKey) ? selectedGiftKey : '';
  }
  if (giftSoundCustomInputEl && document.activeElement !== giftSoundCustomInputEl) {
    giftSoundCustomInputEl.value = selectedGiftName || selectedGiftKey;
  }

  updateGiftDropdownTriggerDisplay();
  renderGiftDropdownOptions(giftSoundSearchInputEl?.value || '');
  updateGiftSoundRuleEditor();
}

function updateGiftSoundRuleEditor() {
  const ruleKey = selectedGiftKey || normalizeGiftNameKey(selectedGiftName);
  const existingRule = ruleKey ? giftSoundRules[ruleKey] : null;
  const isEditingExisting = Boolean(existingRule && editingGiftRuleKey === ruleKey);
  const cancelBtn = ensureCancelGiftEditButton();

  if (!giftSoundSelectedCardEl) return;

  giftSoundSelectedCardEl.classList.toggle('is-editing', isEditingExisting);
  if (cancelBtn) {
    cancelBtn.style.display = isEditingExisting ? 'inline-flex' : 'none';
  }

  if (!selectedGiftKey && !selectedGiftName) {
    giftSoundSelectedCardEl.classList.add('is-empty');
    renderGiftIconNode(giftSoundSelectedIconEl, '', '🎁');
    if (giftSoundSelectedNameEl) {
      giftSoundSelectedNameEl.innerHTML = 'ยังไม่ได้เลือกของขวัญ';
    }
    if (giftSoundSelectedMetaEl) {
      giftSoundSelectedMetaEl.textContent = 'เลือกจากรายการด้านซ้าย หรือพิมพ์ชื่อ/Gift ID ด้านขวา';
    }
    return;
  }

  giftSoundSelectedCardEl.classList.remove('is-empty');
  renderGiftIconNode(giftSoundSelectedIconEl, selectedGiftImage, isSubStickerItem({ id: selectedGiftKey }) ? '💎' : '🎁');

  const safeTitle = escapeHtml(selectedGiftName || `Gift #${selectedGiftKey}`);
  if (giftSoundSelectedNameEl) {
    giftSoundSelectedNameEl.innerHTML = isEditingExisting
      ? `${safeTitle} <span class="gift-editing-tag">✏️ โหมดแก้ไข</span>`
      : safeTitle;
  }

  if (giftSoundSelectedMetaEl) {
    const matched = knownGiftsList.find(
      (g) =>
        (selectedGiftKey && normalizeGiftId(g.id) === normalizeGiftId(selectedGiftKey)) ||
        (selectedGiftName && normalizeGiftNameKey(g.name) === normalizeGiftNameKey(selectedGiftName))
    );
    const coins = matched?.coins > 0 ? `${matched.coins.toLocaleString()} เหรียญ` : '';
    const idPart = isNumericGiftId(selectedGiftKey)
      ? `ID: ${selectedGiftKey}`
      : (isSubStickerItem({ id: selectedGiftKey }) ? 'Sub Sticker' : 'ระบุด้วยชื่อของขวัญ');
    const metaParts = [idPart, coins].filter(Boolean).join(' • ');
    const statusPart = isEditingExisting
      ? '• กำลังแก้ไขกฎเสียงที่บันทึกไว้'
      : (existingRule ? '• มีกฎเสียงบันทึกไว้แล้ว' : '• ยังไม่ได้บันทึกกฎเสียงแยก');
    giftSoundSelectedMetaEl.textContent = `${metaParts} ${statusPart}`;
  }

  if (existingRule) {
    if (giftSoundEnabledEl) giftSoundEnabledEl.checked = existingRule.enabled !== false;
    const mode = existingRule.mode === 'custom' && existingRule.customSoundData
      ? 'custom'
      : normalizeSoundMode(existingRule.mode, 'chime');
    if (giftSoundModeEl) giftSoundModeEl.value = mode;
    const vol = clampAlertNum(existingRule.volume, 0, 1, 0.8);
    if (giftSoundVolumeEl) giftSoundVolumeEl.value = String(Math.round(vol * 100));
    if (giftSoundVolumeValEl) giftSoundVolumeValEl.textContent = `${Math.round(vol * 100)}%`;
    pendingGiftCustomSoundData = existingRule.customSoundData || '';
    pendingGiftCustomSoundName = existingRule.customSoundName || '';
    if (giftSoundCustomNameEl) {
      giftSoundCustomNameEl.textContent = pendingGiftCustomSoundName || 'ยังไม่ได้เพิ่มไฟล์เสียงส่วนตัว';
    }
    if (clearGiftSoundFileBtn) {
      clearGiftSoundFileBtn.style.display = pendingGiftCustomSoundData ? '' : 'none';
    }
  } else {
    if (giftSoundEnabledEl) giftSoundEnabledEl.checked = true;
    if (giftSoundModeEl && giftSoundModeEl.value === 'custom' && !pendingGiftCustomSoundData) {
      giftSoundModeEl.value = 'chime';
    }
    const vol = giftSoundVolumeEl ? clampAlertNum(Number(giftSoundVolumeEl.value) / 100, 0, 1, 0.8) : 0.8;
    if (giftSoundVolumeValEl) giftSoundVolumeValEl.textContent = `${Math.round(vol * 100)}%`;
    if (giftSoundCustomNameEl && !pendingGiftCustomSoundName) {
      giftSoundCustomNameEl.textContent = 'ยังไม่ได้เพิ่มไฟล์เสียงส่วนตัว';
    }
    if (clearGiftSoundFileBtn) {
      clearGiftSoundFileBtn.style.display = pendingGiftCustomSoundData ? '' : 'none';
    }
  }
}

function renderGiftSoundRulesList() {
  if (!giftSoundRulesListEl) return;
  const query = String(giftSoundRulesSearchEl?.value || '').trim().toLowerCase();
  const entries = Object.entries(giftSoundRules || {}).filter(([key, rule]) => {
    if (!rule || typeof rule !== 'object') return false;
    if (!query) return true;
    return (
      String(rule.giftName || '').toLowerCase().includes(query) ||
      String(rule.giftId || '').toLowerCase().includes(query) ||
      String(key || '').toLowerCase().includes(query)
    );
  });

  giftSoundRulesListEl.innerHTML = '';

  if (!entries.length) {
    giftSoundRulesListEl.innerHTML = '<div class="gift-rules-empty">ยังไม่มีกฎเสียงแยกตามของขวัญ</div>';
    return;
  }

  entries.forEach(([key, rule]) => {
    const isRowEditing = editingGiftRuleKey === key;
    const matched = knownGiftsList.find(
      (g) =>
        (rule.giftId && normalizeGiftId(g.id) === normalizeGiftId(rule.giftId)) ||
        (rule.giftName && normalizeGiftNameKey(g.name) === normalizeGiftNameKey(rule.giftName))
    );
    const iconUrl = extractGiftImageUrl(rule) || matched?.image || '';
    const displayName = rule.giftName || matched?.name || `Gift #${rule.giftId || key}`;
    const volPct = Math.round(clampAlertNum(rule.volume, 0, 1, 0.8) * 100);
    const modeLabel = rule.mode === 'custom'
      ? `ไฟล์เสียง: ${rule.customSoundName || 'Custom Audio'}`
      : `โหมด: ${normalizeSoundMode(rule.mode, 'chime')}`;

    const row = document.createElement('div');
    row.className = `gift-rule-item gift-sound-rule-card${isRowEditing ? ' is-editing' : ''}`;

    const iconBox = document.createElement('div');
    renderGiftIconNode(iconBox, iconUrl, isSubStickerItem({ id: rule.giftId || key }) ? '💎' : '🎁');

    const info = document.createElement('div');
    info.className = 'gift-rule-info gift-sound-rule-info';
    info.innerHTML = `
      <div class="gift-rule-title gift-sound-rule-title">
        ${escapeHtml(displayName)}
        ${isRowEditing ? '<span class="gift-editing-tag">✏️ กำลังแก้ไข</span>' : ''}
      </div>
      <div class="gift-rule-sub gift-sound-rule-meta">ID: ${escapeHtml(rule.giftId || '-')} • ${escapeHtml(modeLabel)} • ${volPct}% ${rule.enabled === false ? '• (ปิดใช้งาน)' : ''}</div>
    `;

    const actions = document.createElement('div');
    actions.className = 'gift-rule-actions row';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = `btn btn-xs ${isRowEditing ? 'btn-primary is-editing-btn' : 'btn-secondary'}`;
    editBtn.textContent = isRowEditing ? 'กำลังแก้ไข' : 'แก้ไข';
    editBtn.addEventListener('click', () => {
      if (isRowEditing) {
        exitGiftRuleEditMode(false);
        return;
      }
      editingGiftRuleKey = key;
      selectGiftTarget(rule.giftId || '', displayName, iconUrl);
      renderGiftSoundRulesList();
    });

    const testBtn = document.createElement('button');
    testBtn.type = 'button';
    testBtn.className = 'btn btn-secondary btn-xs';
    testBtn.textContent = '🔊 ทดสอบเสียง';
    testBtn.addEventListener('click', () => {
      openTestSoundModal(
        {
          title: displayName,
          subtitle: `ID: ${rule.giftId || key} • ${modeLabel} • ${volPct}%`,
          mode: rule.mode || 'chime',
          volume: clampAlertNum(rule.volume, 0, 1, 0.8),
          customSoundData: rule.customSoundData || '',
          customSoundName: rule.customSoundName || ''
        },
        true
      );
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-danger btn-xs';
    delBtn.textContent = 'ลบ';
    delBtn.addEventListener('click', () => {
      delete giftSoundRules[key];
      if (editingGiftRuleKey === key) {
        editingGiftRuleKey = '';
      }
      saveGiftSoundRulesToServer();
    });

    actions.appendChild(editBtn);
    actions.appendChild(testBtn);
    actions.appendChild(delBtn);

    row.appendChild(iconBox);
    row.appendChild(info);
    row.appendChild(actions);
    giftSoundRulesListEl.appendChild(row);
  });
}

function saveGiftSoundRulesToServer() {
  latestServerConfig = { ...latestServerConfig, giftSoundRules };
  renderGiftSoundRulesList();
  updateGiftSoundRuleEditor();
  renderGiftDropdownOptions(giftSoundSearchInputEl?.value || '');

  syncGiftsDataToServer({
    syncKnownGifts: true,
    syncRules: true,
    toastMsg: 'บันทึกกฎเสียงของขวัญลง gifts-data.json เรียบร้อยแล้วครับ'
  });
}

function getAlertEventConfig(eventType) {
  const meta = ALERT_EVENT_META[eventType] || ALERT_EVENT_META.gift;
  const raw = alertEventsState[eventType] || {};
  return {
    enabled: raw.enabled !== undefined ? Boolean(raw.enabled) : true,
    badge: typeof raw.badge === 'string' && raw.badge ? raw.badge : meta.defaultBadge,
    defaultLabel: typeof raw.defaultLabel === 'string' && raw.defaultLabel ? raw.defaultLabel : meta.defaultLabel,
    titleColor: raw.titleColor || latestServerConfig.giftAlertTitleColor || meta.titleColor,
    nameColor: raw.nameColor || latestServerConfig.giftAlertNameColor || meta.nameColor,
    accentColor: raw.accentColor || latestServerConfig.giftAlertAccentColor || meta.accentColor,
    bgColor: raw.bgColor || latestServerConfig.giftAlertBgColor || meta.bgColor,
    bgOpacity: raw.bgOpacity !== undefined ? clampAlertNum(raw.bgOpacity, 0, 1, meta.bgOpacity) : meta.bgOpacity,
    soundEnabled: raw.soundEnabled !== undefined ? Boolean(raw.soundEnabled) : true,
    soundMode: normalizeSoundMode(raw.soundMode, meta.soundMode),
    soundVolume: raw.soundVolume !== undefined ? clampAlertNum(raw.soundVolume, 0, 1, meta.soundVolume) : meta.soundVolume,
    customSoundData: typeof raw.customSoundData === 'string' ? raw.customSoundData : '',
    customSoundName: typeof raw.customSoundName === 'string' ? raw.customSoundName : ''
  };
}

function syncAlertEventFormFromState(eventType) {
  isSwitchingAlertEventTab = true;
  const meta = ALERT_EVENT_META[eventType] || ALERT_EVENT_META.gift;
  const evCfg = getAlertEventConfig(eventType);

  if (giftAlertEventEnabledEl) giftAlertEventEnabledEl.checked = evCfg.enabled;
  if (giftAlertEventEnabledLabelEl) giftAlertEventEnabledLabelEl.textContent = meta.enableText;
  if (giftAlertTitleColorInput) giftAlertTitleColorInput.value = evCfg.titleColor;
  if (giftAlertNameColorInput) giftAlertNameColorInput.value = evCfg.nameColor;
  if (giftAlertAccentColorInput) giftAlertAccentColorInput.value = evCfg.accentColor;
  if (giftAlertBgColorInput) giftAlertBgColorInput.value = evCfg.bgColor;
  if (giftAlertBgOpacityInput) giftAlertBgOpacityInput.value = String(evCfg.bgOpacity);
  if (giftAlertOpacityVal) giftAlertOpacityVal.textContent = `${Math.round(evCfg.bgOpacity * 100)}%`;

  if (giftAlertSoundEnabledEl) giftAlertSoundEnabledEl.checked = evCfg.soundEnabled;
  if (giftAlertSoundEnabledLabelEl) giftAlertSoundEnabledLabelEl.textContent = meta.soundEnableText;
  if (giftAlertSoundModeLabelEl) giftAlertSoundModeLabelEl.textContent = meta.soundModeLabel;
  if (giftAlertSoundModeEl) giftAlertSoundModeEl.value = evCfg.soundMode;
  if (giftAlertSoundVolumeEl) giftAlertSoundVolumeEl.value = String(evCfg.soundVolume);
  if (giftAlertSoundVolumeValEl) giftAlertSoundVolumeValEl.textContent = `${Math.round(evCfg.soundVolume * 100)}%`;

  if (giftAlertCustomSoundNameEl) {
    giftAlertCustomSoundNameEl.textContent = evCfg.customSoundName ? `ไฟล์: ${evCfg.customSoundName}` : '';
  }
  if (clearGiftAlertSoundBtn) {
    clearGiftAlertSoundBtn.style.display = evCfg.customSoundData ? 'inline-flex' : 'none';
  }

  document.querySelectorAll('#giftAlertEventTabs .alert-event-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.alertEvent === eventType);
  });

  isSwitchingAlertEventTab = false;
}

function captureCurrentAlertEventFormIntoState(eventType = activeAlertEventType) {
  if (isSwitchingAlertEventTab) return;
  const prev = getAlertEventConfig(eventType);
  const selectedMode = normalizeSoundMode(giftAlertSoundModeEl?.value, prev.soundMode);
  alertEventsState[eventType] = {
    ...prev,
    enabled: giftAlertEventEnabledEl ? Boolean(giftAlertEventEnabledEl.checked) : prev.enabled,
    titleColor: giftAlertTitleColorInput?.value || prev.titleColor,
    nameColor: giftAlertNameColorInput?.value || prev.nameColor,
    accentColor: giftAlertAccentColorInput?.value || prev.accentColor,
    bgColor: giftAlertBgColorInput?.value || prev.bgColor,
    bgOpacity: giftAlertBgOpacityInput ? clampAlertNum(giftAlertBgOpacityInput.value, 0, 1, prev.bgOpacity) : prev.bgOpacity,
    soundEnabled: giftAlertSoundEnabledEl ? Boolean(giftAlertSoundEnabledEl.checked) : prev.soundEnabled,
    soundMode: selectedMode,
    soundVolume: giftAlertSoundVolumeEl ? clampAlertNum(giftAlertSoundVolumeEl.value, 0, 1, prev.soundVolume) : prev.soundVolume,
    customSoundData: prev.customSoundData || '',
    customSoundName: prev.customSoundName || ''
  };
}

function applyConfigToForm(cfg) {
  if (!cfg) return;

  const normalizedLikeDisplayMode = normalizeLikeDisplayMode(
    cfg.likeDisplayMode ?? latestServerConfig.likeDisplayMode,
    'like-only'
  );
  const normalizedLikeOverlapAnim = normalizeLikeOverlapAnimation(
    cfg.likeOverlapAnimation ?? latestServerConfig.likeOverlapAnimation,
    'slide-x'
  );
  const normalizedLikeOverlapIntervalSec = normalizeLikeOverlapIntervalSec(
    cfg.likeOverlapIntervalSec ?? latestServerConfig.likeOverlapIntervalSec,
    8
  );
  const normalizedLikeFont = normalizeOverlayFont(
    cfg.likeFontFamily ?? latestServerConfig.likeFontFamily,
    'font-default'
  );
  const normalizedGiftFont = normalizeOverlayFont(
    cfg.giftFontFamily ?? latestServerConfig.giftFontFamily,
    'font-default'
  );
  const normalizedAlertFont = normalizeOverlayFont(
    cfg.giftAlertFontFamily ?? latestServerConfig.giftAlertFontFamily,
    'font-default'
  );

  latestServerConfig = {
    ...latestServerConfig,
    ...cfg,
    likeDisplayMode: normalizedLikeDisplayMode,
    likeOverlapAnimation: normalizedLikeOverlapAnim,
    likeOverlapIntervalSec: normalizedLikeOverlapIntervalSec,
    likeFontFamily: normalizedLikeFont,
    giftFontFamily: normalizedGiftFont,
    giftAlertFontFamily: normalizedAlertFont
  };

  if (cfg.giftSoundRules && typeof cfg.giftSoundRules === 'object' && !Array.isArray(cfg.giftSoundRules)) {
    giftSoundRules = { ...cfg.giftSoundRules };
    if (editingGiftRuleKey && !giftSoundRules[editingGiftRuleKey]) {
      editingGiftRuleKey = '';
    }
    persistGiftSoundRulesLocal();
    loadKnownGiftsFromStorage();
    renderGiftDropdownOptions(giftSoundSearchInputEl?.value || '');
    updateGiftDropdownTriggerDisplay();
    renderGiftSoundRulesList();
    updateGiftSoundRuleEditor();
  }

  if (usernameInput && document.activeElement !== usernameInput) {
    usernameInput.value = cfg.username || '';
  }
  if (overlayStyleSelect && cfg.overlayStyle) overlayStyleSelect.value = cfg.overlayStyle;
  if (likeDisplayModeSelect && document.activeElement !== likeDisplayModeSelect) {
    likeDisplayModeSelect.value = normalizedLikeDisplayMode;
  }
  if (likeOverlapAnimationSelect && document.activeElement !== likeOverlapAnimationSelect) {
    likeOverlapAnimationSelect.value = normalizedLikeOverlapAnim;
  }
  if (likeOverlapIntervalSecInput && document.activeElement !== likeOverlapIntervalSecInput) {
    likeOverlapIntervalSecInput.value = String(normalizedLikeOverlapIntervalSec);
  }
  if (likeFontFamilySelect && document.activeElement !== likeFontFamilySelect) {
    likeFontFamilySelect.value = normalizedLikeFont;
  }
  if (topLimitInput && cfg.topLimit !== undefined) topLimitInput.value = cfg.topLimit;
  if (leaderboardTitleInput && cfg.leaderboardTitle !== undefined) leaderboardTitleInput.value = cfg.leaderboardTitle;
  if (titleColorInput && cfg.titleColor) titleColorInput.value = cfg.titleColor;
  if (nameColorInput && cfg.nameColor) nameColorInput.value = cfg.nameColor;
  if (accentColorInput && cfg.accentColor) accentColorInput.value = cfg.accentColor;
  if (bgColorInput && cfg.bgColor) bgColorInput.value = cfg.bgColor;
  if (bgOpacityInput && cfg.bgOpacity !== undefined) {
    bgOpacityInput.value = String(cfg.bgOpacity);
    if (opacityVal) opacityVal.textContent = `${Math.round(Number(cfg.bgOpacity) * 100)}%`;
  }
  if (likeScaleInput && cfg.likeScale !== undefined) {
    const lScale = clampAlertNum(cfg.likeScale, 0.5, 3, 1);
    likeScaleInput.value = String(lScale);
    if (likeScaleVal) likeScaleVal.textContent = `${Math.round(lScale * 100)}%`;
  }

  if (giftLeaderboardTitleInput && cfg.giftLeaderboardTitle !== undefined) {
    giftLeaderboardTitleInput.value = cfg.giftLeaderboardTitle;
  }
  if (giftFontFamilySelect && document.activeElement !== giftFontFamilySelect) {
    giftFontFamilySelect.value = normalizedGiftFont;
  }
  if (showGiftLeaderboardCheckbox && cfg.showGiftLeaderboard !== undefined) {
    showGiftLeaderboardCheckbox.checked = Boolean(cfg.showGiftLeaderboard);
  }
  if (giftTitleColorInput && cfg.giftTitleColor) giftTitleColorInput.value = cfg.giftTitleColor;
  if (giftNameColorInput && cfg.giftNameColor) giftNameColorInput.value = cfg.giftNameColor;
  if (giftAccentColorInput && cfg.giftAccentColor) giftAccentColorInput.value = cfg.giftAccentColor;
  if (giftBgColorInput && cfg.giftBgColor) giftBgColorInput.value = cfg.giftBgColor;
  if (giftBgOpacityInput && cfg.giftBgOpacity !== undefined) {
    giftBgOpacityInput.value = String(giftBgOpacityInput.value);
    if (giftOpacityVal) giftOpacityVal.textContent = `${Math.round(Number(cfg.giftBgOpacity) * 100)}%`;
  }
  if (giftScaleInput && cfg.giftScale !== undefined) {
    const gScale = clampAlertNum(cfg.giftScale, 0.5, 3, 1);
    giftScaleInput.value = String(gScale);
    if (giftScaleVal) giftScaleVal.textContent = `${Math.round(gScale * 100)}%`;
  }

  if (giftAlertFontFamilySelect && document.activeElement !== giftAlertFontFamilySelect) {
    giftAlertFontFamilySelect.value = normalizedAlertFont;
  }

  const nextEvents = createDefaultAlertEvents();
  if (cfg.giftAlertEvents && typeof cfg.giftAlertEvents === 'object') {
    ALERT_EVENT_TYPES.forEach((type) => {
      if (cfg.giftAlertEvents[type]) {
        nextEvents[type] = { ...nextEvents[type], ...cfg.giftAlertEvents[type] };
      }
    });
  }
  alertEventsState = nextEvents;

  if (giftAlertDurationInput && cfg.giftAlertDuration !== undefined) {
    giftAlertDurationInput.value = cfg.giftAlertDuration;
  }
  if (giftAlertScaleInput && cfg.giftAlertScale !== undefined) {
    const sc = clampAlertNum(cfg.giftAlertScale, 0.6, 3, 1);
    giftAlertScaleInput.value = String(sc);
    if (giftAlertScaleVal) giftAlertScaleVal.textContent = `${Math.round(sc * 100)}%`;
  }
  if (giftAlertTextShadowEnabledEl && cfg.giftAlertTextShadowEnabled !== undefined) {
    giftAlertTextShadowEnabledEl.checked = Boolean(cfg.giftAlertTextShadowEnabled);
  }
  if (giftAlertTextShadowColorEl && cfg.giftAlertTextShadowColor) {
    giftAlertTextShadowColorEl.value = cfg.giftAlertTextShadowColor;
  }
  if (giftAlertTextShadowBlurEl && cfg.giftAlertTextShadowBlur !== undefined) {
    giftAlertTextShadowBlurEl.value = String(cfg.giftAlertTextShadowBlur);
    if (giftAlertTextShadowBlurValEl) giftAlertTextShadowBlurValEl.textContent = `${cfg.giftAlertTextShadowBlur}px`;
  }

  syncAlertEventFormFromState(activeAlertEventType);
}

function getGiftConfigPayloadFromInputs() {
  const rawGiftScale = giftScaleInput ? Number(giftScaleInput.value) : 1;
  const giftScale = Number.isFinite(rawGiftScale)
    ? Math.max(0.5, Math.min(3, Number(rawGiftScale.toFixed(2))))
    : 1;

  return {
    giftLeaderboardTitle: giftLeaderboardTitleInput ? giftLeaderboardTitleInput.value : '🎁 อันดับส่งเหรียญ',
    giftFontFamily: normalizeOverlayFont(giftFontFamilySelect?.value, latestServerConfig.giftFontFamily || 'font-default'),
    giftScale,
    showGiftLeaderboard: showGiftLeaderboardCheckbox ? Boolean(showGiftLeaderboardCheckbox.checked) : true,
    giftTitleColor: giftTitleColorInput ? giftTitleColorInput.value : '#f472b6',
    giftNameColor: giftNameColorInput ? giftNameColorInput.value : '#ffffff',
    giftAccentColor: giftAccentColorInput ? giftAccentColorInput.value : '#fbbf24',
    giftBgColor: giftBgColorInput ? giftBgColorInput.value : '#141518',
    giftBgOpacity: giftBgOpacityInput ? Number(giftBgOpacityInput.value) : 0.88
  };
}

function getConfigFromInputs() {
  captureCurrentAlertEventFormIntoState(activeAlertEventType);
  const rawLikeScale = likeScaleInput ? Number(likeScaleInput.value) : 1;
  const likeScale = Number.isFinite(rawLikeScale)
    ? Math.max(0.5, Math.min(3, Number(rawLikeScale.toFixed(2))))
    : 1;
  const rawScale = giftAlertScaleInput ? Number(giftAlertScaleInput.value) : 1;
  const giftAlertScale = Number.isFinite(rawScale) ? Math.max(0.6, Math.min(3, Number(rawScale.toFixed(2)))) : 1;
  const activeEv = getAlertEventConfig(activeAlertEventType);
  const giftCfg = getGiftConfigPayloadFromInputs();

  return {
    username: usernameInput ? usernameInput.value.trim().replace(/^@+/, '') : 'affarain',
    overlayStyle: overlayStyleSelect ? overlayStyleSelect.value : 'modern',
    likeDisplayMode: normalizeLikeDisplayMode(likeDisplayModeSelect?.value, latestServerConfig.likeDisplayMode || 'like-only'),
    likeOverlapAnimation: normalizeLikeOverlapAnimation(likeOverlapAnimationSelect?.value, latestServerConfig.likeOverlapAnimation || 'slide-x'),
    likeOverlapIntervalSec: normalizeLikeOverlapIntervalSec(likeOverlapIntervalSecInput?.value, latestServerConfig.likeOverlapIntervalSec || 8),
    likeFontFamily: normalizeOverlayFont(likeFontFamilySelect?.value, latestServerConfig.likeFontFamily || 'font-default'),
    likeScale,
    giftAlertFontFamily: normalizeOverlayFont(giftAlertFontFamilySelect?.value, latestServerConfig.giftAlertFontFamily || 'font-default'),
    showLikeBox: latestServerConfig.showLikeBox ?? true,
    showLeaderboard: latestServerConfig.showLeaderboard ?? true,
    topLimit: topLimitInput ? Math.max(1, Math.min(20, Number(topLimitInput.value) || 5)) : 5,
    leaderboardTitle: leaderboardTitleInput ? leaderboardTitleInput.value : '❤️ อันดับกดใจ',
    ...giftCfg,
    titleColor: titleColorInput ? titleColorInput.value : '#f472b6',
    nameColor: nameColorInput ? nameColorInput.value : '#ffffff',
    accentColor: accentColorInput ? accentColorInput.value : '#ff4d6d',
    bgColor: bgColorInput ? bgColorInput.value : '#141518',
    bgOpacity: bgOpacityInput ? Number(bgOpacityInput.value) : 0.88,
    giftAlertDuration: giftAlertDurationInput ? clampAlertNum(giftAlertDurationInput.value, 1, 30, 4) : 4,
    giftAlertMaxVisible: MAX_ALERT_VISIBLE_CARDS,
    giftAlertScale,
    giftAlertTitleColor: activeEv.titleColor,
    giftAlertNameColor: activeEv.nameColor,
    giftAlertAccentColor: activeEv.accentColor,
    giftAlertBgColor: activeEv.bgColor,
    giftAlertBgOpacity: activeEv.bgOpacity,
    giftAlertTextShadowEnabled: giftAlertTextShadowEnabledEl ? giftAlertTextShadowEnabledEl.checked : true,
    giftAlertTextShadowColor: giftAlertTextShadowColorEl ? giftAlertTextShadowColorEl.value : '#000000',
    giftAlertTextShadowBlur: giftAlertTextShadowBlurEl ? clampAlertNum(giftAlertTextShadowBlurEl.value, 0, 30, 10) : 10,
    giftAlertSoundEnabled: activeEv.soundEnabled,
    giftAlertSoundMode: activeEv.soundMode,
    giftAlertSoundVolume: activeEv.soundVolume,
    giftAlertEvents: alertEventsState,
    giftSoundRules
  };
}

function sendConfigUpdate(partialOrFull, toastMsg = 'บันทึกการตั้งค่าเรียบร้อยแล้วครับ') {
  const merged = { ...latestServerConfig, ...partialOrFull, giftSoundRules };
  latestServerConfig = merged;

  try {
    localStorage.setItem(ALERT_STORAGE_KEY, JSON.stringify({
      giftAlertFontFamily: merged.giftAlertFontFamily || 'font-default',
      giftAlertDuration: merged.giftAlertDuration,
      giftAlertMaxVisible: MAX_ALERT_VISIBLE_CARDS,
      giftAlertScale: merged.giftAlertScale,
      giftAlertTitleColor: merged.giftAlertTitleColor,
      giftAlertNameColor: merged.giftAlertNameColor,
      giftAlertAccentColor: merged.giftAlertAccentColor,
      giftAlertBgColor: merged.giftAlertBgColor,
      giftAlertBgOpacity: merged.giftAlertBgOpacity,
      giftAlertTextShadowEnabled: merged.giftAlertTextShadowEnabled,
      giftAlertTextShadowColor: merged.giftAlertTextShadowColor,
      giftAlertTextShadowBlur: merged.giftAlertTextShadowBlur,
      giftAlertSoundEnabled: merged.giftAlertSoundEnabled,
      giftAlertSoundMode: merged.giftAlertSoundMode,
      giftAlertSoundVolume: merged.giftAlertSoundVolume,
      giftAlertEvents: merged.giftAlertEvents
    }));
  } catch (_) {}

  fetch('/api/config', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(partialOrFull)
  }).catch(() => {});

  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'updateConfig', config: partialOrFull }));
  }

  if (toastMsg) showToast(toastMsg);
}

function scheduleAutoSaveConfig(partialOrFull = null) {
  clearTimeout(autoSaveConfigTimer);
  autoSaveConfigTimer = setTimeout(() => {
    const payload = partialOrFull || getConfigFromInputs();
    sendConfigUpdate(payload, '');
  }, 400);
}

function getTimerConfigFromInputs() {
  const rawScale = timerSmallFontScaleRange ? Number(timerSmallFontScaleRange.value) : 1;
  const smallFontScale = Number.isFinite(rawScale) ? Math.max(0.7, Math.min(1.6, Number(rawScale.toFixed(2)))) : 1;
  const rawOpacity = timerBgOpacityRange ? Number(timerBgOpacityRange.value) : 0.88;
  const bgOpacity = Number.isFinite(rawOpacity) ? Math.max(0, Math.min(1, Number(rawOpacity.toFixed(2)))) : 0.88;

  return {
    title: timerTitleInput ? timerTitleInput.value : 'พักแป๊บนึงน้าา ~',
    expiredText: timerExpiredTextInput ? (timerExpiredTextInput.value.trim() || 'หมดเวลาแล้วน้าา!') : 'หมดเวลาแล้วน้าา!',
    shape: timerShapeSelect ? timerShapeSelect.value : 'shape-card',
    theme: timerThemeSelect ? timerThemeSelect.value : 'theme-sakura',
    size: timerSizeSelect ? timerSizeSelect.value : 'size-large',
    fontFamily: normalizeOverlayFont(timerFontSelect?.value, 'font-default'),
    smallFontScale,
    textColor: timerTextColorInput ? timerTextColorInput.value : '#ffffff',
    bgOpacity
  };
}

function syncTimerSmallFontScaleLabel() {
  if (!timerSmallFontScaleRange || !timerSmallFontScaleVal) return;
  const num = Number(timerSmallFontScaleRange.value);
  const safe = Number.isFinite(num) ? num : 1;
  timerSmallFontScaleVal.textContent = `${Math.round(safe * 100)}%`;
}

function syncTimerBgOpacityLabel() {
  if (!timerBgOpacityRange || !timerBgOpacityVal) return;
  const num = Number(timerBgOpacityRange.value);
  const safe = Number.isFinite(num) ? num : 0.88;
  timerBgOpacityVal.textContent = `${Math.round(safe * 100)}%`;
}

function syncTimerPreviewIframe(overrideState = null) {
  const frameWin = timerPreviewFrameEl?.contentWindow;
  if (!frameWin) return;
  const stateObj = overrideState || {
    ...(currentTimerConfig || {}),
    ...getTimerConfigFromInputs(),
    decorItems: Array.isArray(currentTimerConfig?.decorItems) ? currentTimerConfig.decorItems : []
  };
  frameWin.postMessage({
    type: 'timerSync',
    timer: {
      ...stateObj,
      running: Boolean(stateObj.isRunning ?? stateObj.running),
      remainingSec: stateObj.remainingSeconds ?? stateObj.remainingSec ?? 600,
      totalSec: stateObj.initialSeconds ?? stateObj.totalSec ?? 600
    }
  }, '*');
}

function sendTimerCommand(payload) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({
      type: 'timerCommand',
      ...payload
    }));
  }
}

function pushTimerVisualConfigToServer(action = 'saveConfig') {
  const cfg = getTimerConfigFromInputs();
  const merged = { ...(currentTimerConfig || {}), ...cfg };
  currentTimerConfig = merged;
  syncTimerPreviewIframe(merged);
  sendTimerCommand({
    action,
    timerState: cfg
  });
}

function scheduleAutoSaveTimerConfig() {
  clearTimeout(autoSaveTimerConfigTimer);
  autoSaveTimerConfigTimer = setTimeout(() => {
    const merged = { ...(currentTimerConfig || {}), ...getTimerConfigFromInputs() };
    currentTimerConfig = merged;
    syncTimerPreviewIframe(merged);
    pushTimerVisualConfigToServer('saveConfig');
    fetch('/api/timer-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timerState: merged })
    }).catch(() => {});
  }, 400);
}

function renderTimerDecorList() {
  if (!timerDecorListEl) return;
  const items = Array.isArray(currentTimerConfig?.decorItems) ? currentTimerConfig.decorItems : [];
  syncTimerPreviewIframe();
  if (!items.length) {
    timerDecorListEl.innerHTML = '<div style="font-size:12.5px;color:#94a3b8;">ยังไม่มีรูปตกแต่งบนตัวจับเวลา</div>';
    return;
  }
  timerDecorListEl.innerHTML = '';
  items.forEach((item, idx) => {
    const card = document.createElement('div');
    card.className = 'decor-item-card';
    card.innerHTML = `
      <div class="decor-item-info">
        <img class="decor-item-thumb" src="${escapeHtml(item.url || item.image || item.src || '')}" alt="">
        <div>
          <div class="decor-item-name">${escapeHtml(item.name || `Decor #${idx + 1}`)}</div>
          <div class="decor-item-meta">Scale: ${Math.round((item.scale || 1) * 100)}% • X: ${Math.round(item.x || 0)}, Y: ${Math.round(item.y || 0)}</div>
        </div>
      </div>
      <button type="button" class="btn btn-danger btn-xs" data-del-decor="${idx}">ลบ</button>
    `;
    card.querySelector('[data-del-decor]')?.addEventListener('click', () => {
      const nextItems = items.filter((_, i) => i !== idx);
      currentTimerConfig = { ...(currentTimerConfig || {}), decorItems: nextItems };
      sendTimerCommand({ action: 'setDecorItems', decorItems: nextItems });
      renderTimerDecorList();
    });
    timerDecorListEl.appendChild(card);
  });
}

function applyTimerStateToAdminInputs(state) {
  if (!state || typeof state !== 'object') return;
  currentTimerConfig = { ...(currentTimerConfig || {}), ...state };

  if (timerTitleInput && document.activeElement !== timerTitleInput && typeof state.title === 'string') {
    timerTitleInput.value = state.title;
  }
  if (timerExpiredTextInput && document.activeElement !== timerExpiredTextInput && typeof state.expiredText === 'string') {
    timerExpiredTextInput.value = state.expiredText;
  }
  if (timerShapeSelect && state.shape) timerShapeSelect.value = state.shape;
  if (timerThemeSelect && state.theme) timerThemeSelect.value = state.theme;
  if (timerSizeSelect && state.size) timerSizeSelect.value = state.size;
  if (timerFontSelect) {
    timerFontSelect.value = normalizeOverlayFont(state.fontFamily ?? state.font, 'font-default');
  }
  if (timerSmallFontScaleRange && state.smallFontScale !== undefined) {
    const sc = Number(state.smallFontScale);
    if (Number.isFinite(sc)) {
      timerSmallFontScaleRange.value = String(Math.max(0.7, Math.min(1.6, sc)));
      syncTimerSmallFontScaleLabel();
    }
  }
  if (timerTextColorInput && state.textColor) timerTextColorInput.value = state.textColor;
  if (timerBgOpacityRange && state.bgOpacity !== undefined) {
    const op = Number(state.bgOpacity);
    if (Number.isFinite(op)) {
      timerBgOpacityRange.value = String(Math.max(0, Math.min(1, op)));
      syncTimerBgOpacityLabel();
    }
  }
  if (timerToggleBtn) {
    timerToggleBtn.textContent = state.isRunning ? '⏸️ หยุดชั่วคราว' : '▶️ เริ่มนับ';
  }
  renderTimerDecorList();
  syncTimerPreviewIframe(currentTimerConfig);
}

function applyBlockStatusPayload(msg) {
  if (!msg) return;
  if (blockStatusText && msg.message) blockStatusText.textContent = msg.message;
  if (blockStatusBadge) {
    blockStatusBadge.textContent = msg.isBlocked ? 'BLOCKED' : 'SAFE';
    blockStatusBadge.className = `block-badge ${msg.isBlocked ? 'is-blocked' : 'is-safe'}`;
  }
  if (blockStatusBar) {
    blockStatusBar.className = `block-status-bar ${msg.isBlocked ? 'status-danger is-blocked' : 'status-safe is-safe'}`;
  }
}

function connectAdminWS() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${protocol}//${window.location.host}`);

  ws.onopen = () => {
    markStreamConnectGraceWindow();
    fetchInitialAlertQueueState();
  };

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.type === 'sessionRestarted') {
        lastStreamStatus = '';
        markStreamConnectGraceWindow();
      } else if (msg.type === 'alertQueueStatus' || msg.type === 'alertQueueUpdate' || msg.type === 'alertQueueSync') {
        applyAlertQueuePayload(msg);
      } else if (msg.type === 'giftsDataUpdate') {
        if (Array.isArray(msg.knownGifts)) {
          knownGiftsList = dedupeGiftsCollection(msg.knownGifts);
          persistKnownGiftsList();
        }
        if (msg.giftSoundRules && typeof msg.giftSoundRules === 'object' && !Array.isArray(msg.giftSoundRules)) {
          giftSoundRules = { ...msg.giftSoundRules };
          if (editingGiftRuleKey && !giftSoundRules[editingGiftRuleKey]) {
            editingGiftRuleKey = '';
          }
          persistGiftSoundRulesLocal();
        }
        renderGiftDropdownOptions(giftSoundSearchInputEl?.value || '');
        updateGiftDropdownTriggerDisplay();
        renderGiftSoundRulesList();
        updateGiftSoundRuleEditor();
        if (deleteSubStickerModal && deleteSubStickerModal.style.display !== 'none') {
          renderDeleteSubStickerModalList(deleteSubStickerSearchInput?.value || '');
        }
      } else if (msg.type === 'config' && msg.config) {
        applyConfigToForm(msg.config);
      } else if (msg.status && msg.message) {
        if (msg.status === 'online' && lastStreamStatus !== 'online') {
          markStreamConnectGraceWindow();
        }
        lastStreamStatus = msg.status;
        if (statusText) statusText.textContent = msg.message;
        if (statusBar) {
          statusBar.className = 'status-bar';
          if (msg.status === 'online') statusBar.classList.add('online');
          else if (msg.status === 'checking') statusBar.classList.add('checking');
          else statusBar.classList.add('offline');
        }
      } else if (msg.type === 'blockStatus') {
        applyBlockStatusPayload(msg);
      } else if (msg.type === 'timerStateUpdate' && msg.timerState) {
        applyTimerStateToAdminInputs(msg.timerState);
      } else if (msg.type === 'subSticker' && msg.stickerEvent) {
        const ev = msg.stickerEvent;
        recordKnownGift(
          {
            id: ev.stickerId || ev.giftId || ev.id,
            name: ev.stickerName || ev.giftName || ev.name,
            image: extractGiftImageUrl(ev)
          },
          false
        );
        renderGiftDropdownOptions(giftSoundSearchInputEl?.value || '');
        updateGiftDropdownTriggerDisplay();
        if (deleteSubStickerModal && deleteSubStickerModal.style.display !== 'none') {
          renderDeleteSubStickerModalList(deleteSubStickerSearchInput?.value || '');
        }
        if (!shouldPlaySubStickerSoundForEvent(ev)) {
          return;
        }
        const rule = ev.soundRule;
        if (!rule || rule.enabled !== false) {
          const soundMode = rule?.mode || latestServerConfig?.giftAlertSoundMode || 'chime';
          const soundVolume = rule?.volume ?? latestServerConfig?.giftAlertSoundVolume ?? 0.75;
          const customSoundData = rule?.customSoundData || '';
          enqueueSubStickerSound({
            mode: soundMode,
            volume: soundVolume,
            customSoundData
          });
        }
      } else if ((msg.type === 'gift' || msg.type === 'knownGift') && msg.giftEvent) {
        recordKnownGift(msg.giftEvent, false);
        renderGiftDropdownOptions(giftSoundSearchInputEl?.value || '');
        updateGiftDropdownTriggerDisplay();
        if (
          selectedGiftKey === normalizeGiftId(msg.giftEvent.giftId ?? msg.giftEvent.id ?? '') ||
          normalizeGiftNameKey(selectedGiftName) === normalizeGiftNameKey(msg.giftEvent.giftName ?? msg.giftEvent.name ?? '')
        ) {
          const latestImg = extractGiftImageUrl(msg.giftEvent);
          if (latestImg && !selectedGiftImage) {
            selectGiftTarget(selectedGiftKey, selectedGiftName, latestImg);
          }
        }
      }
    } catch (_) {}
  };

  ws.onclose = () => {
    reconnectTimer = setTimeout(connectAdminWS, 2000);
  };
}

function getButtonTabId(btn) {
  return btn.dataset.adminTab || btn.dataset.tab || btn.getAttribute('aria-controls') || '';
}

function switchAdminTab(tabId) {
  if (!tabId) return;
  adminTabButtons.forEach((btn) => {
    const isMatch = getButtonTabId(btn) === tabId;
    btn.classList.toggle('active', isMatch);
    btn.classList.toggle('is-active', isMatch);
  });

  adminTabPanels.forEach((panel) => {
    const panelKey = panel.dataset.tabPanel || panel.dataset.tab || panel.id || '';
    const isMatch =
      panelKey === tabId ||
      panelKey === `admin-panel-${tabId}` ||
      panelKey.endsWith(`-${tabId}`);
    panel.classList.toggle('active', isMatch);
    panel.classList.toggle('is-active', isMatch);
    panel.style.display = isMatch ? 'block' : 'none';
  });

  if (tabId === 'timer') {
    setTimeout(() => syncTimerPreviewIframe(), 40);
  }
}

function bindAutoSave() {
  const likeFields = [
    overlayStyleSelect,
    likeDisplayModeSelect,
    likeOverlapAnimationSelect,
    likeOverlapIntervalSecInput,
    likeFontFamilySelect,
    topLimitInput,
    leaderboardTitleInput,
    titleColorInput,
    nameColorInput,
    accentColorInput,
    bgColorInput,
    bgOpacityInput,
    likeScaleInput
  ];
  likeFields.forEach((el) => {
    el?.addEventListener('input', () => scheduleAutoSaveConfig(getConfigFromInputs()));
    el?.addEventListener('change', () => scheduleAutoSaveConfig(getConfigFromInputs()));
  });

  const giftFields = [
    giftLeaderboardTitleInput,
    giftFontFamilySelect,
    showGiftLeaderboardCheckbox,
    giftTitleColorInput,
    giftNameColorInput,
    giftAccentColorInput,
    giftBgColorInput,
    giftBgOpacityInput,
    giftScaleInput
  ];
  giftFields.forEach((el) => {
    el?.addEventListener('input', () => scheduleAutoSaveConfig(getGiftConfigPayloadFromInputs()));
    el?.addEventListener('change', () => scheduleAutoSaveConfig(getGiftConfigPayloadFromInputs()));
  });

  const alertFields = [
    giftAlertEventEnabledEl,
    giftAlertDurationInput,
    giftAlertScaleInput,
    giftAlertFontFamilySelect,
    giftAlertTitleColorInput,
    giftAlertNameColorInput,
    giftAlertAccentColorInput,
    giftAlertBgColorInput,
    giftAlertBgOpacityInput,
    giftAlertTextShadowEnabledEl,
    giftAlertTextShadowColorEl,
    giftAlertTextShadowBlurEl,
    giftAlertSoundEnabledEl,
    giftAlertSoundModeEl,
    giftAlertSoundVolumeEl
  ];
  alertFields.forEach((el) => {
    el?.addEventListener('input', () => scheduleAutoSaveConfig(getConfigFromInputs()));
    el?.addEventListener('change', () => scheduleAutoSaveConfig(getConfigFromInputs()));
  });

  const timerFields = [
    timerTitleInput,
    timerExpiredTextInput,
    timerShapeSelect,
    timerThemeSelect,
    timerSizeSelect,
    timerFontSelect,
    timerSmallFontScaleRange,
    timerTextColorInput,
    timerBgOpacityRange
  ];
  timerFields.forEach((el) => {
    el?.addEventListener('input', scheduleAutoSaveTimerConfig);
    el?.addEventListener('change', scheduleAutoSaveTimerConfig);
  });
}

function bindEvents() {
  window.addEventListener('pointerdown', ensureAdminAudioContext, { passive: true });
  window.addEventListener('keydown', ensureAdminAudioContext, { passive: true });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (testSoundModal && testSoundModal.style.display !== 'none') {
        closeTestSoundModal();
      }
      if (deleteSubStickerModal && deleteSubStickerModal.style.display !== 'none') {
        closeDeleteSubStickerModal();
      }
    }
  });

  window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object' || data.type !== 'timerDecorInteract') return;
    const items = Array.isArray(currentTimerConfig?.decorItems) ? currentTimerConfig.decorItems : [];
    let changed = false;
    const nextItems = items.map((item) => {
      if (item.id !== data.id) return item;
      changed = true;
      return {
        ...item,
        x: data.decorX !== undefined ? Number(data.decorX) || 0 : item.x,
        y: data.decorY !== undefined ? Number(data.decorY) || 0 : item.y,
        scale: data.decorScale !== undefined ? Number(data.decorScale) || 1 : item.scale
      };
    });
    if (!changed) return;
    currentTimerConfig = { ...(currentTimerConfig || {}), decorItems: nextItems };
    renderTimerDecorList();
    sendTimerCommand({ action: 'setDecorItems', decorItems: nextItems });
  });

  timerPreviewFrameEl?.addEventListener('load', () => {
    syncTimerPreviewIframe();
  });

  adminTabButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      switchAdminTab(getButtonTabId(btn));
    });
  });

  const linkPairs = [
    [copyLikeLinkBtn, '/overlay-like.html', 'คัดลอกลิงก์ Overlay กดใจแล้ว'],
    [copyGiftLinkBtn, '/overlay-gift.html', 'คัดลอกลิงก์ Overlay เหรียญแล้ว'],
    [copyGiftAlertLinkBtn, '/overlay-gift-alert.html', 'คัดลอกลิงก์ Overlay แจ้งเตือนของขวัญแล้ว'],
    [copyTimerLinkBtn, '/overlay-timer.html', 'คัดลอกลิงก์ Overlay ตัวจับเวลาแล้ว']
  ];
  linkPairs.forEach(([btn, pathName, msg]) => {
    btn?.addEventListener('click', async () => {
      const fullUrl = `${window.location.origin}${pathName}`;
      try {
        await navigator.clipboard.writeText(fullUrl);
      } catch (_) {
        const tmp = document.createElement('textarea');
        tmp.value = fullUrl;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      showToast(msg);
    });
  });

  connectBtn?.addEventListener('click', async () => {
    markStreamConnectGraceWindow();
    const targetUser = usernameInput?.value?.trim().replace(/^@+/, '') || '';
    if (!targetUser) {
      showToast('กรุณากรอก Username ช่อง TikTok ก่อนครับ');
      return;
    }
    try {
      const res = await fetch('/api/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: targetUser })
      });
      const data = await res.json();
      if (data?.message) showToast(data.message);
    } catch (_) {
      showToast('เชื่อมต่อไม่สำเร็จ ตรวจสอบว่า server.js รันอยู่หรือไม่');
    }
  });

  disconnectBtn?.addEventListener('click', async () => {
    try {
      const res = await fetch('/api/disconnect', { method: 'POST' });
      const data = await res.json();
      if (data?.message) showToast(data.message);
    } catch (_) {}
  });

  checkBlockBtn?.addEventListener('click', async () => {
    try {
      const res = await fetch('/api/block-status');
      const data = await res.json();
      applyBlockStatusPayload(data);
      if (data?.message) showToast(data.message);
    } catch (_) {}
  });

  bgOpacityInput?.addEventListener('input', () => {
    if (opacityVal) opacityVal.textContent = `${Math.round(Number(bgOpacityInput.value) * 100)}%`;
  });

  likeScaleInput?.addEventListener('input', () => {
    if (likeScaleVal) likeScaleVal.textContent = `${Math.round(Number(likeScaleInput.value) * 100)}%`;
  });

  saveBtn?.addEventListener('click', () => {
    const cfg = getConfigFromInputs();
    sendConfigUpdate(cfg, 'บันทึกการตั้งค่ากดใจเรียบร้อยแล้วครับ');
  });

  resetDefaultBtn?.addEventListener('click', () => {
    const { giftSoundRules: _ignoredRules, ...defaultWithoutRules } = defaultConfig;
    const resetCfg = {
      ...defaultWithoutRules,
      username: usernameInput?.value?.trim() || defaultConfig.username,
      giftSoundRules
    };
    applyConfigToForm(resetCfg);
    sendConfigUpdate(defaultWithoutRules, 'คืนค่าเริ่มต้นเรียบร้อยแล้วครับ (คงกฎเสียงเดิมไว้)');
  });

  mockLikeBtn?.addEventListener('click', async () => {
    await fetch('/api/mock-like', { method: 'POST' }).catch(() => {});
  });

  clearMockLikeBtn?.addEventListener('click', async () => {
    await fetch('/api/clear-mock-like', { method: 'POST' }).catch(() => {});
    showToast('ล้างยอดจำลองกดใจแล้ว');
  });

  resetLikesBtn?.addEventListener('click', async () => {
    await fetch('/api/reset-likes', { method: 'POST' }).catch(() => {});
    showToast('รีเซ็ตยอดกดใจแล้ว');
  });

  giftBgOpacityInput?.addEventListener('input', () => {
    if (giftOpacityVal) giftOpacityVal.textContent = `${Math.round(Number(giftBgOpacityInput.value) * 100)}%`;
  });

  giftScaleInput?.addEventListener('input', () => {
    if (giftScaleVal) giftScaleVal.textContent = `${Math.round(Number(giftScaleInput.value) * 100)}%`;
  });

  saveGiftConfigBtn?.addEventListener('click', () => {
    sendConfigUpdate(getGiftConfigPayloadFromInputs(), 'บันทึกการตั้งค่าเหรียญเรียบร้อยแล้วครับ');
  });

  mockGiftBtn?.addEventListener('click', async () => {
    await fetch('/api/mock-gift', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType: 'gift' })
    }).catch(() => {});
  });

  clearMockGiftBtn?.addEventListener('click', async () => {
    await fetch('/api/clear-mock-gift', { method: 'POST' }).catch(() => {});
    showToast('ล้างยอดจำลองเหรียญแล้ว');
  });

  resetGiftsBtn?.addEventListener('click', async () => {
    await fetch('/api/reset-gifts', { method: 'POST' }).catch(() => {});
    showToast('รีเซ็ตยอดเหรียญแล้ว');
  });

  document.querySelectorAll('#giftAlertEventTabs .alert-event-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      captureCurrentAlertEventFormIntoState(activeAlertEventType);
      activeAlertEventType = tab.dataset.alertEvent || 'gift';
      syncAlertEventFormFromState(activeAlertEventType);
    });
  });

  giftAlertScaleInput?.addEventListener('input', () => {
    if (giftAlertScaleVal) {
      giftAlertScaleVal.textContent = `${Math.round(Number(giftAlertScaleInput.value) * 100)}%`;
    }
  });

  giftAlertBgOpacityInput?.addEventListener('input', () => {
    if (giftAlertOpacityVal) {
      giftAlertOpacityVal.textContent = `${Math.round(Number(giftAlertBgOpacityInput.value) * 100)}%`;
    }
  });

  giftAlertTextShadowBlurEl?.addEventListener('input', () => {
    if (giftAlertTextShadowBlurValEl) {
      giftAlertTextShadowBlurValEl.textContent = `${giftAlertTextShadowBlurEl.value}px`;
    }
  });

  giftAlertSoundVolumeEl?.addEventListener('input', () => {
    if (giftAlertSoundVolumeValEl) {
      giftAlertSoundVolumeValEl.textContent = `${Math.round(Number(giftAlertSoundVolumeEl.value) * 100)}%`;
    }
  });

  [
    giftAlertEventEnabledEl,
    giftAlertTitleColorInput,
    giftAlertNameColorInput,
    giftAlertAccentColorInput,
    giftAlertBgColorInput,
    giftAlertBgOpacityInput,
    giftAlertSoundEnabledEl,
    giftAlertSoundModeEl,
    giftAlertSoundVolumeEl
  ].forEach((el) => {
    el?.addEventListener('change', () => {
      captureCurrentAlertEventFormIntoState(activeAlertEventType);
      if (el === giftAlertSoundModeEl && giftAlertSoundModeEl.value === 'custom') {
        const cur = getAlertEventConfig(activeAlertEventType);
        if (!cur.customSoundData) {
          showToast('ยังไม่ได้อัปโหลดไฟล์เสียงส่วนตัวสำหรับประเภทนี้ครับ');
        }
      }
    });
  });

  uploadGiftAlertSoundBtn?.addEventListener('click', () => giftAlertCustomSoundFileInput?.click());
  giftAlertCustomSoundFileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const prev = getAlertEventConfig(activeAlertEventType);
      alertEventsState[activeAlertEventType] = {
        ...prev,
        customSoundData: dataUrl,
        customSoundName: file.name,
        soundMode: 'custom'
      };
      if (giftAlertSoundModeEl) giftAlertSoundModeEl.value = 'custom';
      if (giftAlertCustomSoundNameEl) giftAlertCustomSoundNameEl.textContent = `ไฟล์: ${file.name}`;
      if (clearGiftAlertSoundBtn) clearGiftAlertSoundBtn.style.display = 'inline-flex';
      scheduleAutoSaveConfig(getConfigFromInputs());
      showToast(`โหลดไฟล์เสียง ${file.name} และบันทึกอัตโนมัติแล้วครับ`);
    };
    reader.readAsDataURL(file);
  });

  clearGiftAlertSoundBtn?.addEventListener('click', () => {
    const prev = getAlertEventConfig(activeAlertEventType);
    alertEventsState[activeAlertEventType] = {
      ...prev,
      customSoundData: '',
      customSoundName: '',
      soundMode: 'chime'
    };
    if (giftAlertCustomSoundFileInput) giftAlertCustomSoundFileInput.value = '';
    if (giftAlertSoundModeEl) giftAlertSoundModeEl.value = 'chime';
    if (giftAlertCustomSoundNameEl) giftAlertCustomSoundNameEl.textContent = '';
    if (clearGiftAlertSoundBtn) clearGiftAlertSoundBtn.style.display = 'none';
    scheduleAutoSaveConfig(getConfigFromInputs());
  });

  previewGiftAlertSoundBtn?.addEventListener('click', () => {
    notifySoundPlaysOnOverlay();
  });

  saveGiftAlertConfigBtn?.addEventListener('click', () => {
    const cfg = getConfigFromInputs();
    sendConfigUpdate({
      giftAlertFontFamily: cfg.giftAlertFontFamily,
      giftAlertDuration: cfg.giftAlertDuration,
      giftAlertMaxVisible: cfg.giftAlertMaxVisible,
      giftAlertScale: cfg.giftAlertScale,
      giftAlertTitleColor: cfg.giftAlertTitleColor,
      giftAlertNameColor: cfg.giftAlertNameColor,
      giftAlertAccentColor: cfg.giftAlertAccentColor,
      giftAlertBgColor: cfg.giftAlertBgColor,
      giftAlertBgOpacity: cfg.giftAlertBgOpacity,
      giftAlertTextShadowEnabled: cfg.giftAlertTextShadowEnabled,
      giftAlertTextShadowColor: cfg.giftAlertTextShadowColor,
      giftAlertTextShadowBlur: cfg.giftAlertTextShadowBlur,
      giftAlertSoundEnabled: cfg.giftAlertSoundEnabled,
      giftAlertSoundMode: cfg.giftAlertSoundMode,
      giftAlertSoundVolume: cfg.giftAlertSoundVolume,
      giftAlertEvents: cfg.giftAlertEvents
    }, 'บันทึกการตั้งค่าแจ้งเตือนเรียบร้อยแล้วครับ');
  });

  testGiftAlertBtn?.addEventListener('click', async () => {
    captureCurrentAlertEventFormIntoState(activeAlertEventType);
    const meta = ALERT_EVENT_META[activeAlertEventType] || ALERT_EVENT_META.gift;
    const sample = { ...(meta.sampleEvent || { eventType: 'gift', nickname: 'ผู้ชมทดสอบ', giftName: 'Rose', coins: 50, repeatCount: 1 }) };

    await fetch('/api/mock-gift', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sample)
    }).catch(() => {});

    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'testAlertEvent', eventData: sample }));
    }
  });

  if (testQueueAlertBtn && !testQueueAlertBtn.dataset.queueBound) {
    testQueueAlertBtn.dataset.queueBound = '1';
    testQueueAlertBtn.addEventListener('click', triggerTestQueueAlert);
  }

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('#clearGiftAlertQueueBtn');
    if (!btn) return;
    alertQueueItems = [];
    alertQueueTotalCount = 0;
    renderAlertQueueUI();

    await fetch('/api/clear-alert-queue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clearActive: true })
    }).catch(() => {});
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'clearAlertQueue', clearActive: true }));
    }
    showToast('เคลียร์คิวแจ้งเตือนเรียบร้อยแล้วครับ');
  });

  const timerDeltas = [
    [timerAdd1mBtn, 60],
    [timerAdd5mBtn, 300],
    [timerAdd10mBtn, 600],
    [timerAdd30mBtn, 1800],
    [timerAdd1hBtn, 3600],
    [timerSub1mBtn, -60],
    [timerSub5mBtn, -300],
    [timerSub10mBtn, -600],
    [timerSub30mBtn, -1800],
    [timerSub1hBtn, -3600]
  ];
  timerDeltas.forEach(([btn, delta]) => {
    btn?.addEventListener('click', () => sendTimerCommand({ action: 'adjust', delta }));
  });

  timerToggleBtn?.addEventListener('click', () => sendTimerCommand({ action: 'toggle' }));

  timerResetBtn?.addEventListener('click', () => {
    sendTimerCommand({ action: 'reset' });
    showToast('รีเซ็ตตัวจับเวลาเป็น 10:00 แล้วครับ');
  });

  timerClearZeroBtn?.addEventListener('click', () => {
    sendTimerCommand({ action: 'clearZero' });
    showToast('ล้างเวลาเป็น 00:00:00 แล้วครับ');
  });

  timerSmallFontScaleRange?.addEventListener('input', () => {
    syncTimerSmallFontScaleLabel();
    pushTimerVisualConfigToServer('setSmallFontScale');
  });

  timerBgOpacityRange?.addEventListener('input', () => {
    syncTimerBgOpacityLabel();
    pushTimerVisualConfigToServer('saveConfig');
  });

  [
    timerShapeSelect,
    timerThemeSelect,
    timerSizeSelect,
    timerFontSelect,
    timerTextColorInput,
    timerTitleInput,
    timerExpiredTextInput
  ].forEach((el) => {
    el?.addEventListener('change', () => pushTimerVisualConfigToServer('saveConfig'));
  });

  saveTimerConfigBtn?.addEventListener('click', async () => {
    const merged = { ...(currentTimerConfig || {}), ...getTimerConfigFromInputs() };
    currentTimerConfig = merged;
    await fetch('/api/timer-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timerState: merged })
    }).catch(() => {});
    sendTimerCommand({ action: 'saveConfig', timerState: merged });
    syncTimerPreviewIframe(merged);
    showToast('บันทึกการตั้งค่าตัวจับเวลาเรียบร้อยแล้วครับ');
  });

  addTimerDecorBtn?.addEventListener('click', () => timerDecorFileInput?.click());
  timerDecorFileInput?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const nextDecor = [...(currentTimerConfig?.decorItems || [])];

    for (const file of files) {
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/timer-decor/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name, dataUrl })
      });
      const data = await res.json();
      if (data?.ok && data.url) {
        nextDecor.push({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          url: data.url,
          image: data.url,
          scale: 1,
          x: 0,
          y: 0,
          priority: 'front'
        });
      }
    }

    currentTimerConfig = { ...(currentTimerConfig || {}), decorItems: nextDecor };
    sendTimerCommand({ action: 'setDecorItems', decorItems: nextDecor });
    renderTimerDecorList();
    if (timerDecorFileInput) timerDecorFileInput.value = '';
    showToast('เพิ่มรูปตกแต่งบนตัวจับเวลาแล้วครับ');
  });

  clearAllTimerDecorBtn?.addEventListener('click', () => {
    currentTimerConfig = { ...(currentTimerConfig || {}), decorItems: [] };
    sendTimerCommand({ action: 'setDecorItems', decorItems: [] });
    renderTimerDecorList();
    showToast('ลบรูปตกแต่งทั้งหมดแล้วครับ');
  });

  giftSoundDropdownTriggerEl?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleGiftDropdown();
  });

  giftSoundSearchInputEl?.addEventListener('input', () => {
    renderGiftDropdownOptions(giftSoundSearchInputEl.value);
  });

  document.addEventListener('click', (e) => {
    if (isGiftDropdownOpen && giftSoundDropdownMenuEl && giftSoundDropdownTriggerEl) {
      if (!giftSoundDropdownMenuEl.contains(e.target) && !giftSoundDropdownTriggerEl.contains(e.target)) {
        closeGiftDropdown();
      }
    }
  });

  giftSoundCustomInputEl?.addEventListener('input', () => {
    const val = giftSoundCustomInputEl.value.trim();
    const matched = knownGiftsList.find(
      (g) => normalizeGiftId(g.id) === normalizeGiftId(val) || normalizeGiftNameKey(g.name) === normalizeGiftNameKey(val)
    );
    if (matched) {
      selectedGiftKey = (isNumericGiftId(matched.id) || isSubStickerItem(matched)) ? matched.id : '';
      selectedGiftName = matched.name;
      selectedGiftImage = matched.image || '';
    } else {
      selectedGiftKey = isNumericGiftId(val) ? val : '';
      selectedGiftName = val;
      selectedGiftImage = '';
    }
    const nextRuleKey = selectedGiftKey || normalizeGiftNameKey(selectedGiftName);
    if (editingGiftRuleKey && editingGiftRuleKey !== nextRuleKey) {
      editingGiftRuleKey = '';
      renderGiftSoundRulesList();
    }
    updateGiftDropdownTriggerDisplay();
    updateGiftSoundRuleEditor();
  });

  giftSoundVolumeEl?.addEventListener('input', () => {
    if (giftSoundVolumeValEl) {
      giftSoundVolumeValEl.textContent = `${giftSoundVolumeEl.value}%`;
    }
  });

  uploadGiftSoundBtn?.addEventListener('click', () => giftSoundCustomFileInput?.click());
  giftSoundCustomFileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      pendingGiftCustomSoundData = String(reader.result || '');
      pendingGiftCustomSoundName = file.name;
      if (giftSoundCustomNameEl) giftSoundCustomNameEl.textContent = file.name;
      if (giftSoundModeEl) giftSoundModeEl.value = 'custom';
      if (clearGiftSoundFileBtn) clearGiftSoundFileBtn.style.display = '';
      showToast(`โหลดไฟล์เสียง ${file.name} แล้ว กด "บันทึกเสียงของขวัญนี้" เพื่อใช้งานครับ`);
    };
    reader.readAsDataURL(file);
  });

  clearGiftSoundFileBtn?.addEventListener('click', () => {
    pendingGiftCustomSoundData = '';
    pendingGiftCustomSoundName = '';
    if (giftSoundCustomFileInput) giftSoundCustomFileInput.value = '';
    if (giftSoundCustomNameEl) giftSoundCustomNameEl.textContent = 'ยังไม่ได้เพิ่มไฟล์เสียงส่วนตัว';
    if (giftSoundModeEl && giftSoundModeEl.value === 'custom') giftSoundModeEl.value = 'chime';
    clearGiftSoundFileBtn.style.display = 'none';
  });

  saveGiftSoundRuleBtn?.addEventListener('click', () => {
    const rawCustom = giftSoundCustomInputEl?.value?.trim() || '';
    const giftName = (selectedGiftName || rawCustom).trim();
    const giftId = (selectedGiftKey || (isNumericGiftId(rawCustom) ? rawCustom : '')).trim();
    if (!giftName && !giftId) {
      showToast('กรุณาเลือกหรือกรอกชื่อ / Gift ID ของขวัญก่อนครับ');
      return;
    }

    const ruleKey = giftId || normalizeGiftNameKey(giftName);
    const desiredMode = normalizeSoundMode(giftSoundModeEl?.value, 'chime');
    const customData = pendingGiftCustomSoundData || giftSoundRules[ruleKey]?.customSoundData || '';
    const customName = pendingGiftCustomSoundName || giftSoundRules[ruleKey]?.customSoundName || '';

    if (desiredMode === 'custom' && !customData) {
      showToast('กรุณาอัปโหลดไฟล์เสียงก่อนเลือกโหมดเสียงส่วนตัวครับ');
      return;
    }

    const volume = giftSoundVolumeEl ? clampAlertNum(Number(giftSoundVolumeEl.value) / 100, 0, 1, 0.8) : 0.8;
    const enabled = giftSoundEnabledEl ? giftSoundEnabledEl.checked : true;

    const ruleObj = {
      giftId,
      giftName: giftName || `Gift #${giftId}`,
      image: selectedGiftImage || '',
      enabled,
      mode: desiredMode,
      volume,
      customSoundData: desiredMode === 'custom' ? customData : '',
      customSoundName: desiredMode === 'custom' ? customName : ''
    };

    giftSoundRules[ruleKey] = ruleObj;
    editingGiftRuleKey = '';
    recordKnownGift({ id: giftId, name: ruleObj.giftName, image: ruleObj.image }, false);
    saveGiftSoundRulesToServer();
  });

  previewGiftSoundRuleBtn?.addEventListener('click', () => {
    notifySoundPlaysOnOverlay();
  });

  openTestSoundModalBtn?.addEventListener('click', () => {
    openTestSoundModal(null, true);
  });

  closeTestSoundModalBtn?.addEventListener('click', closeTestSoundModal);
  cancelTestSoundModalBtn?.addEventListener('click', closeTestSoundModal);
  testSoundModal?.addEventListener('click', (e) => {
    if (e.target === testSoundModal) {
      closeTestSoundModal();
    }
  });

  playTestSoundNowBtn?.addEventListener('click', () => {
    playAdminAlertSound(activeTestSoundPayload);
  });

  stopTestSoundBtn?.addEventListener('click', stopAdminAlertSound);

  testSoundModeSelect?.addEventListener('change', () => {
    activeTestSoundPayload.mode = normalizeSoundMode(testSoundModeSelect.value, 'chime');
    syncTestSoundModalUI();
    playAdminAlertSound(activeTestSoundPayload);
  });

  testSoundVolumeRange?.addEventListener('input', () => {
    activeTestSoundPayload.volume = clampAlertNum(Number(testSoundVolumeRange.value) / 100, 0, 1, 0.8);
    syncTestSoundModalUI();
  });

  openDeleteSubStickerModalBtn?.addEventListener('click', openDeleteSubStickerModal);
  closeDeleteSubStickerModalBtn?.addEventListener('click', closeDeleteSubStickerModal);
  cancelDeleteSubStickerBtn?.addEventListener('click', closeDeleteSubStickerModal);
  deleteSubStickerModal?.addEventListener('click', (e) => {
    if (e.target === deleteSubStickerModal) {
      closeDeleteSubStickerModal();
    }
  });
  deleteSubStickerSearchInput?.addEventListener('input', () => {
    renderDeleteSubStickerModalList(deleteSubStickerSearchInput.value);
  });

  clearAllKnownGiftsBtn?.addEventListener('click', clearAllKnownGiftsWithConfirm);

  giftSoundRulesSearchEl?.addEventListener('input', renderGiftSoundRulesList);

  bindAutoSave();
}

function initAdmin() {
  markStreamConnectGraceWindow();

  try {
    const rawRules = localStorage.getItem(GIFT_SOUND_RULES_STORAGE_KEY);
    if (rawRules) {
      const parsedRules = JSON.parse(rawRules);
      if (parsedRules && typeof parsedRules === 'object' && !Array.isArray(parsedRules)) {
        giftSoundRules = parsedRules;
      }
    }
  } catch (_) {}

  const activeBtn = document.querySelector('.admin-tab-btn.active') || adminTabButtons[0];
  switchAdminTab(activeBtn ? getButtonTabId(activeBtn) : 'like');

  if (giftSoundCustomInputEl && !selectedGiftName && !selectedGiftKey) {
    const initVal = giftSoundCustomInputEl.value.trim();
    if (initVal) {
      selectedGiftKey = isNumericGiftId(initVal) ? initVal : '';
      selectedGiftName = initVal;
    }
  }

  ensureTestQueueAlertButton();
  ensureAlertQueueUI();
  renderAlertQueueUI();

  loadKnownGiftsFromStorage();
  renderGiftDropdownOptions('');
  updateGiftDropdownTriggerDisplay();
  renderGiftSoundRulesList();
  updateGiftSoundRuleEditor();
  syncTimerSmallFontScaleLabel();
  syncTimerBgOpacityLabel();
  bindEvents();
  connectAdminWS();
  fetchInitialAlertQueueState();

  fetch('/api/config')
    .then((r) => r.json())
    .then((cfg) => {
      if (cfg && typeof cfg === 'object') applyConfigToForm(cfg);
    })
    .catch(() => {});

  fetch('/api/gifts-data')
    .then((r) => r.json())
    .then((data) => {
      if (!data?.ok) return;
      if (Array.isArray(data.knownGifts) && data.knownGifts.length > 0) {
        knownGiftsList = dedupeGiftsCollection([...data.knownGifts, ...knownGiftsList]);
        persistKnownGiftsList();
      }
      if (data.giftSoundRules && typeof data.giftSoundRules === 'object' && !Array.isArray(data.giftSoundRules)) {
        giftSoundRules = { ...giftSoundRules, ...data.giftSoundRules };
        persistGiftSoundRulesLocal();
      }
      renderGiftDropdownOptions(giftSoundSearchInputEl?.value || '');
      updateGiftDropdownTriggerDisplay();
      renderGiftSoundRulesList();
      updateGiftSoundRuleEditor();
    })
    .catch(() => {});

  fetch('/api/timer-config')
    .then((r) => r.json())
    .then((data) => {
      if (data?.ok && data.timerState) applyTimerStateToAdminInputs(data.timerState);
    })
    .catch(() => {});
}

initAdmin();