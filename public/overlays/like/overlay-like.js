const SESSION_STORAGE_KEY = 'tiktok_overlay_like_session_id';
const RELOAD_GUARD_KEY = 'tiktok_overlay_like_reloaded_for';
let activeServerSessionId = null;

function performHardReload(newSessionId) {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, String(newSessionId));
    sessionStorage.setItem(RELOAD_GUARD_KEY, String(newSessionId));
  } catch (_) {}

  const url = new URL(window.location.href);
  url.searchParams.set('_v', String(newSessionId));
  window.location.replace(url.toString());
}

function handleServerSession(incomingSessionId) {
  if (!incomingSessionId) return;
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
  } catch (_) {}
}

const ALLOWED_LIKE_FONTS = ['font-default', 'font-itim', 'font-mali', 'font-sriracha', 'font-pattaya'];
const ALLOWED_LIKE_DISPLAY_MODES = ['like-only', 'overlap', 'gift-only'];
const ALLOWED_LIKE_OVERLAP_ANIMS = ['slide-x', 'slide-y', 'fade'];

function normalizeLikeFontFamily(rawFont, fallback = 'font-default') {
  const clean = String(rawFont ?? '').trim().toLowerCase();
  if (!clean || clean === 'default' || clean === 'kanit' || clean === 'font-kanit') {
    return 'font-default';
  }
  const withPrefix = clean.startsWith('font-') ? clean : `font-${clean}`;
  if (ALLOWED_LIKE_FONTS.includes(withPrefix)) return withPrefix;
  return ALLOWED_LIKE_FONTS.includes(fallback) ? fallback : 'font-default';
}

function normalizeLikeDisplayMode(rawMode, fallback = 'like-only') {
  const clean = String(rawMode ?? '').trim().toLowerCase();
  if (ALLOWED_LIKE_DISPLAY_MODES.includes(clean)) return clean;
  return ALLOWED_LIKE_DISPLAY_MODES.includes(fallback) ? fallback : 'like-only';
}

function normalizeLikeOverlapAnimation(rawAnim, fallback = 'slide-x') {
  const clean = String(rawAnim ?? '').trim().toLowerCase();
  if (ALLOWED_LIKE_OVERLAP_ANIMS.includes(clean)) return clean;
  return ALLOWED_LIKE_OVERLAP_ANIMS.includes(fallback) ? fallback : 'slide-x';
}

function normalizeLikeOverlapIntervalSec(rawSec, fallback = 8) {
  const num = Number(rawSec);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(3, Math.min(60, Math.round(num)));
}

function applyLikeFontClass(fontClass) {
  const normalized = normalizeLikeFontFamily(fontClass, 'font-default');
  if (document.body) {
    ALLOWED_LIKE_FONTS.forEach((cls) => document.body.classList.remove(cls));
    document.body.classList.add(normalized);
  }
  return normalized;
}

function clampLikeScale(rawScale, fallback = 1) {
  const num = Number(rawScale);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0.5, Math.min(3, num));
}

function isSafeAvatarUrl(url) {
  const s = String(url || '').trim();
  return /^https?:\/\//i.test(s) || /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s);
}

const leaderboardBoxEl =
  document.getElementById('leaderboardBox') ||
  document.getElementById('likeLeaderboardBox') ||
  document.querySelector('.leaderboard-card, .leaderboard-box, .ranking-card');

const leaderboardListEl =
  document.getElementById('rankList') ||
  document.getElementById('leaderboardList') ||
  document.getElementById('likeLeaderboardList') ||
  document.querySelector('.rank-list, .leaderboard-list, .ranking-list');

const leaderboardTitleEl =
  document.getElementById('leaderboardTitle') ||
  document.getElementById('leaderboardTitleText') ||
  document.querySelector('.leaderboard-title');

let currentConfig = {
  fontFamily: 'font-default',
  likeScale: 1,
  overlayStyle: 'triangle',
  likeDisplayMode: 'like-only',
  likeOverlapAnimation: 'slide-x',
  likeOverlapIntervalSec: 8,
  leaderboardTitle: '❤️ อันดับกดใจ',
  giftLeaderboardTitle: '🎁 อันดับส่งเหรียญ',
  topLimit: 5,
  bgOpacity: 0.88,
  titleColor: '#f472b6',
  nameColor: '#ffffff',
  accentColor: '#ff4d6d',
  bgColor: '#141518',
  showLeaderboard: true
};

let currentStats = {
  topLikers: []
};

let currentGiftStats = {
  topGifters: []
};

let activeBoardSource = 'like'; // 'like' | 'gift'
let overlapTimerId = null;
let overlapSwapTimeoutId = null;

const prevUserRanks = new Map();
const prevUserScores = new Map();
let hasRenderedOnce = false;

let pendingStatsFrame = null;
let queuedStatsPayload = null;
let queuedStatsAnimate = true;

function formatRankDisplay(rank) {
  if (currentConfig.overlayStyle === 'triangle') {
    return String(rank);
  }
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return String(rank);
}

const TRIANGLE_FRAME_SOURCES = {
  1: ['/overlays/wing-frames/wing_anim_top1.webm'],
  2: ['/overlays/wing-frames/wing_anim_top2.webm'],
  3: ['/overlays/wing-frames/wing_anim_top3.webm']
};

function attachTriangleFrame(frameEl, rank) {
  if (!frameEl) return;
  const sources = TRIANGLE_FRAME_SOURCES[rank];
  if (!sources || frameEl.dataset.boundRank === String(rank)) return;

  frameEl.dataset.boundRank = String(rank);
  frameEl.innerHTML = '';

  let idx = 0;
  const tryNext = () => {
    if (idx >= sources.length) {
      frameEl.innerHTML = '';
      return;
    }
    const src = sources[idx++];
    if (/\.webm$/i.test(src)) {
      const vid = document.createElement('video');
      vid.src = src;
      vid.autoplay = true;
      vid.loop = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.style.width = '100%';
      vid.style.height = '100%';
      vid.style.objectFit = 'contain';
      vid.style.display = 'block';
      vid.onerror = tryNext;
      frameEl.appendChild(vid);
    } else {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'contain';
      img.style.display = 'block';
      img.onerror = tryNext;
      frameEl.appendChild(img);
    }
  };

  tryNext();
}

function normalizeOpacity(rawAlpha, fallback = 0.88) {
  if (rawAlpha === undefined || rawAlpha === null || rawAlpha === '') return fallback;
  const num = Number(rawAlpha);
  if (!Number.isFinite(num)) return fallback;
  const normalized = num > 1 ? num / 100 : num;
  return Math.max(0, Math.min(1, normalized));
}

function hexToRgbTuple(hex) {
  const clean = String(hex || '#141518').replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return {
    r: Number.isFinite(r) ? r : 20,
    g: Number.isFinite(g) ? g : 21,
    b: Number.isFinite(b) ? b : 24
  };
}

function extractLikePayload(msg = {}) {
  const src =
    (msg.stats && typeof msg.stats === 'object' ? msg.stats : null) ||
    (msg.likeStats && typeof msg.likeStats === 'object' ? msg.likeStats : null) ||
    (msg.data && typeof msg.data === 'object' ? msg.data : null) ||
    msg;

  const rawList =
    src.topLikers ||
    src.topUsers ||
    src.leaderboard ||
    src.likers ||
    src.list ||
    src.users ||
    msg.topLikers ||
    [];

  return {
    topLikers: Array.isArray(rawList) ? rawList : []
  };
}

function extractGiftPayload(msg = {}) {
  const src =
    (msg.giftStats && typeof msg.giftStats === 'object' ? msg.giftStats : null) ||
    (msg.stats && typeof msg.stats === 'object' ? msg.stats : null) ||
    (msg.data && typeof msg.data === 'object' ? msg.data : null) ||
    msg;

  const rawList =
    src.topGifters ||
    src.topUsers ||
    src.leaderboard ||
    src.gifters ||
    src.list ||
    msg.topGifters ||
    [];

  return {
    topGifters: Array.isArray(rawList) ? rawList : []
  };
}

function getTransitionOffset(animType, dir = 1) {
  const mode = normalizeLikeOverlapAnimation(animType, 'slide-x');
  if (mode === 'slide-y') return `translateY(${dir * 18}px)`;
  if (mode === 'fade') return 'translate(0, 0)';
  return `translateX(${dir * 24}px)`;
}

function getActiveBoardData() {
  if (activeBoardSource === 'gift') {
    return {
      source: 'gift',
      title: currentConfig.giftLeaderboardTitle || '🎁 อันดับส่งเหรียญ',
      unit: '🪙',
      emptyText: 'ยังไม่มีข้อมูลการส่งเหรียญ',
      items: currentGiftStats.topGifters
    };
  }
  return {
    source: 'like',
    title: currentConfig.leaderboardTitle || '❤️ อันดับกดใจ',
    unit: '❤️',
    emptyText: 'ยังไม่มีข้อมูลการกดใจ',
    items: currentStats.topLikers
  };
}

function applyDisplayModeVisibility() {
  const showBoard = currentConfig.showLeaderboard !== undefined
    ? Boolean(currentConfig.showLeaderboard)
    : true;
  const mode = normalizeLikeDisplayMode(currentConfig.likeDisplayMode, 'like-only');

  if (!showBoard || mode === 'gift-only') {
    if (leaderboardBoxEl) leaderboardBoxEl.style.display = 'none';
    return false;
  }

  if (leaderboardBoxEl) leaderboardBoxEl.style.display = '';
  return true;
}

function restartOverlapCycle() {
  clearInterval(overlapTimerId);
  clearTimeout(overlapSwapTimeoutId);
  overlapTimerId = null;
  overlapSwapTimeoutId = null;

  const mode = normalizeLikeDisplayMode(currentConfig.likeDisplayMode, 'like-only');
  if (mode !== 'overlap') {
    activeBoardSource = mode === 'gift-only' ? 'gift' : 'like';
    return;
  }

  const intervalMs = normalizeLikeOverlapIntervalSec(currentConfig.likeOverlapIntervalSec, 8) * 1000;
  overlapTimerId = setInterval(() => {
    if (!applyDisplayModeVisibility() || !leaderboardBoxEl) return;

    const anim = normalizeLikeOverlapAnimation(currentConfig.likeOverlapAnimation, 'slide-x');
    leaderboardBoxEl.style.transition = 'opacity 0.22s ease, transform 0.22s ease';
    leaderboardBoxEl.style.opacity = '0';
    leaderboardBoxEl.style.transform = getTransitionOffset(anim, -1);

    overlapSwapTimeoutId = setTimeout(() => {
      activeBoardSource = activeBoardSource === 'like' ? 'gift' : 'like';
      prevUserRanks.clear();
      prevUserScores.clear();
      hasRenderedOnce = false;
      renderActiveBoard({ animate: false });

      leaderboardBoxEl.style.transition = 'none';
      leaderboardBoxEl.style.transform = getTransitionOffset(anim, 1);

      requestAnimationFrame(() => {
        leaderboardBoxEl.style.transition = 'opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1), transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)';
        leaderboardBoxEl.style.opacity = '1';
        leaderboardBoxEl.style.transform = 'translate(0, 0)';
      });
    }, 220);
  }, intervalMs);
}

function applyLikeConfig(cfg = {}) {
  const nextFont =
    cfg.likeFontFamily !== undefined || cfg.fontFamily !== undefined || cfg.font !== undefined
      ? normalizeLikeFontFamily(cfg.likeFontFamily ?? cfg.fontFamily ?? cfg.font, currentConfig.fontFamily || 'font-default')
      : normalizeLikeFontFamily(currentConfig.fontFamily || 'font-default', 'font-default');

  const rawScale = cfg.likeScale ?? cfg.scale ?? currentConfig.likeScale ?? 1;
  const safeScale = clampLikeScale(rawScale, currentConfig.likeScale ?? 1);

  const rawOpacity =
    cfg.bgOpacity !== undefined
      ? cfg.bgOpacity
      : cfg.likeBgOpacity !== undefined
        ? cfg.likeBgOpacity
        : cfg.opacity !== undefined
          ? cfg.opacity
          : currentConfig.bgOpacity;
  const safeOpacity = normalizeOpacity(rawOpacity, 0.88);

  const prevMode = normalizeLikeDisplayMode(currentConfig.likeDisplayMode, 'like-only');
  const nextMode = normalizeLikeDisplayMode(
    cfg.likeDisplayMode ?? currentConfig.likeDisplayMode,
    prevMode
  );
  const nextAnim = normalizeLikeOverlapAnimation(
    cfg.likeOverlapAnimation ?? currentConfig.likeOverlapAnimation,
    'slide-x'
  );
  const nextInterval = normalizeLikeOverlapIntervalSec(
    cfg.likeOverlapIntervalSec ?? currentConfig.likeOverlapIntervalSec,
    8
  );

  currentConfig = {
    ...currentConfig,
    ...cfg,
    likeScale: safeScale,
    fontFamily: nextFont,
    bgOpacity: safeOpacity,
    likeDisplayMode: nextMode,
    likeOverlapAnimation: nextAnim,
    likeOverlapIntervalSec: nextInterval
  };
  applyLikeFontClass(currentConfig.fontFamily);

  const root = document.documentElement;
  root.style.setProperty('--like-scale', String(currentConfig.likeScale));
  if (currentConfig.titleColor) root.style.setProperty('--title-color', currentConfig.titleColor);
  if (currentConfig.nameColor) root.style.setProperty('--name-color', currentConfig.nameColor);
  if (currentConfig.accentColor) root.style.setProperty('--accent-color', currentConfig.accentColor);

  const activeBgColor = currentConfig.bgColor || '#141518';
  const { r, g, b } = hexToRgbTuple(activeBgColor);
  root.style.setProperty('--bg-color', activeBgColor);
  root.style.setProperty('--bg-rgb', `${r}, ${g}, ${b}`);
  root.style.setProperty('--bg-alpha', String(safeOpacity));
  root.style.setProperty('--bg-rgba', `rgba(${r}, ${g}, ${b}, ${safeOpacity})`);

  document.body.classList.remove('style-modern', 'style-compact', 'style-neon', 'style-triangle', 'modern-mode');
  if (currentConfig.overlayStyle) {
    document.body.classList.add(`style-${currentConfig.overlayStyle}`);
    if (currentConfig.overlayStyle === 'modern') {
      document.body.classList.add('modern-mode');
    }
  }

  if (nextMode !== 'overlap') {
    activeBoardSource = nextMode === 'gift-only' ? 'gift' : 'like';
  }

  const modeChanged =
    prevMode !== nextMode ||
    cfg.likeOverlapIntervalSec !== undefined ||
    cfg.likeOverlapAnimation !== undefined;

  if (modeChanged || !overlapTimerId) {
    restartOverlapCycle();
  }

  applyDisplayModeVisibility();
  renderActiveBoard({ animate: false });
}

function createLikeRankItem(key) {
  const itemEl = document.createElement('div');
  itemEl.className = 'rank-item';
  itemEl.dataset.key = key;
  itemEl.innerHTML = `
    <div class="rank-user-info">
      <span class="rank-badge-circle"></span>
      <div class="user-avatar-wrap">
        <div class="user-avatar minimal-hide-avatar"></div>
        <div class="avatar-frame-overlay" aria-hidden="true"></div>
      </div>
      <span class="rank-name"></span>
    </div>
    <span class="rank-count"><span class="count-num">0</span> <span class="count-unit">❤️</span></span>
  `;
  return itemEl;
}

function updateLikeAvatar(avatarEl, name, avatarUrl) {
  if (!avatarEl) return;
  const initial = (String(name || 'ผู้ชม').trim().charAt(0) || 'U').toUpperCase();
  if (isSafeAvatarUrl(avatarUrl)) {
    if (avatarEl.dataset.avatarUrl !== avatarUrl) {
      avatarEl.dataset.avatarUrl = avatarUrl;
      avatarEl.innerHTML = '';
      const img = document.createElement('img');
      img.src = avatarUrl;
      img.referrerPolicy = 'no-referrer';
      img.alt = '';
      img.onerror = () => {
        avatarEl.dataset.avatarUrl = '';
        avatarEl.textContent = initial;
      };
      avatarEl.appendChild(img);
    }
  } else {
    avatarEl.dataset.avatarUrl = '';
    avatarEl.textContent = initial;
  }
}

function triggerItemAnim(el, className) {
  if (!el) return;
  el.classList.remove('is-new', 'rank-up');
  clearTimeout(el._animResetTimer);
  requestAnimationFrame(() => {
    el.classList.add(className);
    el._animResetTimer = setTimeout(() => {
      el.classList.remove('is-new', 'rank-up');
    }, 850);
  });
}

function renderActiveBoard(options = { animate: true }) {
  if (!applyDisplayModeVisibility()) return;
  if (!leaderboardListEl) return;

  const board = getActiveBoardData();
  const shouldAnimate = options?.animate !== false;

  if (leaderboardTitleEl) {
    leaderboardTitleEl.textContent = board.title;
  }

  const limit = Math.max(1, Math.min(20, Number(currentConfig.topLimit) || 5));
  const list = (Array.isArray(board.items) ? board.items : []).slice(0, limit);

  if (!list.length) {
    leaderboardListEl.innerHTML = `<div class="empty-text">${board.emptyText}</div>`;
    prevUserRanks.clear();
    prevUserScores.clear();
    hasRenderedOnce = true;
    return;
  }

  const emptyEl = leaderboardListEl.querySelector('.empty-text');
  if (emptyEl) emptyEl.remove();

  const prevRects = new Map();
  leaderboardListEl.querySelectorAll('.rank-item').forEach((el) => {
    prevRects.set(el.dataset.key, el.getBoundingClientRect().top);
  });

  const existingMap = new Map();
  leaderboardListEl.querySelectorAll('.rank-item').forEach((el) => {
    existingMap.set(el.dataset.key, el);
  });

  const isTriangle = currentConfig.overlayStyle === 'triangle';
  let podiumEl = null;
  let extraListEl = null;

  if (isTriangle) {
    podiumEl = document.createElement('div');
    podiumEl.className = 'triangle-podium';
    extraListEl = document.createElement('div');
    extraListEl.className = 'triangle-extra-list';
  }

  const nextRanks = new Map();
  const nextScores = new Map();
  const fragment = document.createDocumentFragment();
  const animQueue = [];

  list.forEach((user, idx) => {
    const rank = idx + 1;
    const key = String(user.user || user.userId || user.uniqueId || user.nickname || `idx-${idx}`);

    const name = String(
      user.nickname || user.uniqueId || user.username || user.user || user.name || 'ผู้ชม'
    );
    const numericScore = Number(
      user.count ?? user.coins ?? user.diamondCount ?? user.likes ?? user.likeCount ?? user.score ?? 0
    ) || 0;
    const avatar = user.profilePictureUrl || user.avatar || '';

    nextRanks.set(key, rank);
    nextScores.set(key, numericScore);

    const oldRank = prevUserRanks.get(key);
    const oldScore = prevUserScores.get(key);

    let itemEl = existingMap.get(key);
    if (!itemEl) {
      itemEl = createLikeRankItem(key);
    }

    itemEl.classList.remove('rank-1', 'rank-2', 'rank-3', 'rank-4', 'rank-5');
    itemEl.classList.add(`rank-${Math.min(rank, 5)}`);

    const badgeEl = itemEl.querySelector('.rank-badge-circle');
    const avatarEl = itemEl.querySelector('.user-avatar');
    const frameEl = itemEl.querySelector('.avatar-frame-overlay');
    const nameEl = itemEl.querySelector('.rank-name');
    const countNumEl = itemEl.querySelector('.count-num');
    const countUnitEl = itemEl.querySelector('.count-unit');

    if (badgeEl) badgeEl.textContent = formatRankDisplay(rank);
    updateLikeAvatar(avatarEl, name, avatar);
    if (isTriangle && rank <= 3) {
      attachTriangleFrame(frameEl, rank);
    }
    if (nameEl && nameEl.textContent !== name) {
      nameEl.textContent = name;
    }
    if (countNumEl) {
      countNumEl.textContent = numericScore.toLocaleString();
    }
    if (countUnitEl) {
      countUnitEl.textContent = board.unit;
    }

    if (shouldAnimate && hasRenderedOnce) {
      if (oldRank === undefined) {
        animQueue.push([itemEl, 'is-new']);
      } else if (rank < oldRank || numericScore > (oldScore ?? 0)) {
        animQueue.push([itemEl, 'rank-up']);
      }
    }

    if (isTriangle) {
      if (rank <= 3) podiumEl.appendChild(itemEl);
      else extraListEl.appendChild(itemEl);
    } else {
      fragment.appendChild(itemEl);
    }
    existingMap.delete(key);
  });

  existingMap.forEach((el) => el.remove());

  leaderboardListEl.innerHTML = '';
  if (isTriangle) {
    if (podiumEl && podiumEl.children.length > 0) fragment.appendChild(podiumEl);
    if (extraListEl && extraListEl.children.length > 0) fragment.appendChild(extraListEl);
  }
  leaderboardListEl.appendChild(fragment);

  const flipItems = [];
  if (shouldAnimate && prevRects.size > 0) {
    leaderboardListEl.querySelectorAll('.rank-item').forEach((el) => {
      const key = el.dataset.key;
      const oldTop = prevRects.get(key);
      if (oldTop === undefined) return;

      const newTop = el.getBoundingClientRect().top;
      const deltaY = oldTop - newTop;

      if (Math.abs(deltaY) > 1) {
        el.style.transition = 'none';
        el.style.transform = `translateY(${deltaY}px)`;
        el.style.zIndex = deltaY > 0 ? '2' : '1';
        flipItems.push(el);
      }
    });
  }

  requestAnimationFrame(() => {
    animQueue.forEach(([el, cls]) => triggerItemAnim(el, cls));
    flipItems.forEach((el) => {
      el.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = '';
      clearTimeout(el._flipTimer);
      el._flipTimer = setTimeout(() => {
        el.style.zIndex = '';
        el.style.transition = '';
      }, 370);
    });
  });

  prevUserRanks.clear();
  prevUserScores.clear();
  nextRanks.forEach((r, k) => prevUserRanks.set(k, r));
  nextScores.forEach((s, k) => prevUserScores.set(k, s));
  hasRenderedOnce = true;
}

function renderLikeStats(stats = {}, options = { animate: true }) {
  const normalized = extractLikePayload(stats);
  currentStats = { topLikers: normalized.topLikers };
  if (activeBoardSource === 'like') {
    renderActiveBoard(options);
  }
}

function renderGiftStats(stats = {}, options = { animate: false }) {
  const normalized = extractGiftPayload(stats);
  currentGiftStats = { topGifters: normalized.topGifters };
  if (activeBoardSource === 'gift') {
    renderActiveBoard(options);
  }
}

function queueRenderLikeStats(stats, animate = true) {
  queuedStatsPayload = stats;
  queuedStatsAnimate = animate;
  if (pendingStatsFrame !== null) return;

  pendingStatsFrame = requestAnimationFrame(() => {
    pendingStatsFrame = null;
    const payload = queuedStatsPayload;
    const shouldAnim = queuedStatsAnimate;
    queuedStatsPayload = null;
    renderLikeStats(payload, { animate: shouldAnim });
  });
}

let likeWsReconnectTimer = null;

function connectLikeWS() {
  if (likeWsReconnectTimer) {
    clearTimeout(likeWsReconnectTimer);
    likeWsReconnectTimer = null;
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(`${protocol}//${window.location.host}`);

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (!msg || typeof msg !== 'object') return;
      if (msg.sessionId) {
        handleServerSession(msg.sessionId);
      }

      if (msg.type === 'config' && msg.config) {
        applyLikeConfig(msg.config);
      } else if (msg.type === 'init') {
        if (msg.config) applyLikeConfig(msg.config);
        const likeSrc = msg.likeStats || msg.stats || msg;
        currentStats = { topLikers: extractLikePayload(likeSrc).topLikers };
        if (msg.giftStats) {
          currentGiftStats = { topGifters: extractGiftPayload(msg.giftStats).topGifters };
        }
        renderActiveBoard({ animate: false });
      } else if (msg.type === 'resetLikes') {
        currentStats = { topLikers: [] };
        if (activeBoardSource === 'like') {
          prevUserRanks.clear();
          prevUserScores.clear();
          if (pendingStatsFrame !== null) {
            cancelAnimationFrame(pendingStatsFrame);
            pendingStatsFrame = null;
          }
          renderActiveBoard({ animate: false });
        }
      } else if (msg.type === 'resetGifts') {
        currentGiftStats = { topGifters: [] };
        if (activeBoardSource === 'gift') {
          prevUserRanks.clear();
          prevUserScores.clear();
          renderActiveBoard({ animate: false });
        }
      } else if (
        msg.type === 'like' ||
        msg.type === 'leaderboard' ||
        msg.type === 'state' ||
        msg.type === 'likeStats' ||
        msg.type === 'statsUpdate' ||
        msg.type === 'likeUpdate' ||
        msg.type === 'mockLike'
      ) {
        queueRenderLikeStats(msg, true);
      } else if (
        msg.type === 'gift' ||
        msg.type === 'giftStats' ||
        msg.type === 'giftUpdate' ||
        msg.type === 'mockGift'
      ) {
        renderGiftStats(msg, activeBoardSource === 'gift');
      }
    } catch (_) {}
  };

  ws.onerror = () => {
    try {
      ws.close();
    } catch (_) {}
  };

  ws.onclose = () => {
    likeWsReconnectTimer = setTimeout(connectLikeWS, 1500);
  };
}

applyLikeConfig(currentConfig);
renderActiveBoard({ animate: false });
connectLikeWS();