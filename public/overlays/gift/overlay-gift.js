const SESSION_STORAGE_KEY = 'tiktok_overlay_gift_session_id';
const RELOAD_GUARD_KEY = 'tiktok_overlay_gift_reloaded_for';
let activeServerSessionId = null;

const ALLOWED_GIFT_FONTS = ['font-default', 'font-itim', 'font-mali', 'font-sriracha', 'font-pattaya'];

const TRIANGLE_FRAME_SOURCES = {
  1: ['/overlays/wing-frames/wing_anim_top1.webm', 'wing_anim_top1.webm'],
  2: ['/overlays/wing-frames/wing_anim_top2.webm', 'wing_anim_top2.webm'],
  3: ['/overlays/wing-frames/wing_anim_top3.webm', 'wing_anim_top3.webm']
};

function normalizeGiftFont(val, fallback = 'font-default') {
  const raw = String(val ?? '').trim().toLowerCase();
  if (!raw || raw === 'default') return 'font-default';
  const withPrefix = raw.startsWith('font-') ? raw : `font-${raw}`;
  if (ALLOWED_GIFT_FONTS.includes(withPrefix)) return withPrefix;
  return ALLOWED_GIFT_FONTS.includes(fallback) ? fallback : 'font-default';
}

function clampGiftScale(val, fallback = 1) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0.5, Math.min(3, num));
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

let currentConfig = {
  showGiftLeaderboard: true,
  topLimit: 5,
  overlayStyle: 'modern',
  giftFontFamily: 'font-default',
  giftScale: 1,
  giftLeaderboardTitle: '🎁 อันดับส่งเหรียญ',
  titleColor: '#f472b6',
  nameColor: '#ffffff',
  accentColor: '#ff4d6d',
  bgColor: '#141518',
  bgOpacity: 0.88
};

let currentTopGifters = [];
const userStateMap = new Map();

function isTriangleStyle() {
  return document.body.classList.contains('style-triangle');
}

function formatRankDisplay(rank) {
  if (isTriangleStyle() && rank >= 1 && rank <= 3) {
    return '';
  }
  return String(rank);
}

function animateNumberRoll(el, fromVal, toVal, duration = 380) {
  if (!el) return;
  if (fromVal === toVal) {
    el.textContent = toVal.toLocaleString();
    return;
  }
  const startTime = performance.now();
  const diff = toVal - fromVal;

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const currentVal = Math.round(fromVal + diff * eased);
    el.textContent = currentVal.toLocaleString();
    if (progress < 1) {
      el._rafId = requestAnimationFrame(tick);
    } else {
      el.textContent = toVal.toLocaleString();
    }
  }

  if (el._rafId) cancelAnimationFrame(el._rafId);
  el._rafId = requestAnimationFrame(tick);
}

function triggerElementBump(el, className) {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

function triggerGiftCelebration(msg = {}) {
  const giftLeaderboardBox = document.getElementById('giftLeaderboardBox') || document.body;
  const giftEvent = msg.giftEvent && typeof msg.giftEvent === 'object' ? msg.giftEvent : null;

  const rawCoins =
    giftEvent?.coins ??
    msg.coins ??
    msg.diamondCount ??
    msg.diamond_count ??
    msg.coinCount ??
    0;
  const numericCoins = Number(rawCoins) || 0;
  const coinsText = numericCoins > 0
    ? `+${numericCoins.toLocaleString()} 🪙`
    : '🪙';

  const boxEl = document.getElementById('giftLeaderboardBox');
  if (boxEl) {
    boxEl.classList.remove('gift-celebrate');
    void boxEl.offsetWidth;
    boxEl.classList.add('gift-celebrate');
    clearTimeout(triggerGiftCelebration._boxTimer);
    triggerGiftCelebration._boxTimer = setTimeout(() => {
      boxEl.classList.remove('gift-celebrate');
    }, 1100);
  }

  const badge = document.createElement('div');
  badge.className = 'gift-burst-badge';
  badge.innerHTML = `<span class="gift-burst-icon">🪙</span><span class="gift-burst-coins">${coinsText}</span>`;
  giftLeaderboardBox.appendChild(badge);

  setTimeout(() => {
    badge.remove();
  }, 1550);
}

function hexToRgba(hex, alpha = 0.88) {
  const { r, g, b } = hexToRgbTuple(hex);
  const safeAlpha = normalizeOpacity(alpha, 0.88);
  return `rgba(${r}, ${g}, ${b}, ${safeAlpha})`;
}

function applyConfig(cfg = {}) {
  currentConfig = { ...currentConfig, ...cfg };
  const root = document.documentElement;

  const titleCol = currentConfig.giftTitleColor || currentConfig.titleColor;
  const nameCol = currentConfig.giftNameColor || currentConfig.nameColor;
  const accentCol = currentConfig.giftAccentColor || currentConfig.accentColor;
  const bgCol = currentConfig.giftBgColor || currentConfig.bgColor || '#141518';
  const rawOpacity =
    cfg.giftBgOpacity !== undefined
      ? cfg.giftBgOpacity
      : cfg.bgOpacity !== undefined
        ? cfg.bgOpacity
        : cfg.opacity !== undefined
          ? cfg.opacity
          : currentConfig.giftBgOpacity ?? currentConfig.bgOpacity;
  const safeOpacity = normalizeOpacity(rawOpacity, 0.88);
  currentConfig.bgOpacity = safeOpacity;

  const styleVal = currentConfig.giftOverlayStyle || currentConfig.overlayStyle;
  const limitVal = currentConfig.giftTopLimit ?? currentConfig.topLimit;
  const scaleVal = clampGiftScale(
    currentConfig.giftScale ?? cfg.giftScale ?? cfg.scale,
    currentConfig.giftScale ?? 1
  );
  const fontCls = normalizeGiftFont(
    currentConfig.giftFontFamily ?? cfg.giftFontFamily,
    currentConfig.giftFontFamily || 'font-default'
  );
  currentConfig.giftFontFamily = fontCls;
  currentConfig.giftScale = scaleVal;

  root.style.setProperty('--gift-scale', String(scaleVal));
  if (titleCol) {
    root.style.setProperty('--title-color', titleCol);
  }
  if (nameCol) {
    root.style.setProperty('--name-color', nameCol);
  }
  if (accentCol) {
    root.style.setProperty('--accent-color', accentCol);
  }
  if (bgCol) {
    const { r, g, b } = hexToRgbTuple(bgCol);
    root.style.setProperty('--bg-color', bgCol);
    root.style.setProperty('--bg-rgb', `${r}, ${g}, ${b}`);
    root.style.setProperty('--bg-alpha', String(safeOpacity));
    root.style.setProperty('--bg-rgba', `rgba(${r}, ${g}, ${b}, ${safeOpacity})`);
  }
  if (limitVal !== undefined) {
    currentConfig.topLimit = Math.max(1, Math.min(15, Number(limitVal) || 5));
  }

  document.body.classList.remove(...ALLOWED_GIFT_FONTS);
  document.body.classList.add(fontCls);

  document.body.classList.remove('style-modern', 'style-compact', 'style-neon', 'style-triangle', 'modern-mode');
  if (styleVal) {
    document.body.classList.add(`style-${styleVal}`);
    if (styleVal === 'modern') {
      document.body.classList.add('modern-mode');
    }
  }

  const giftLeaderboardBox = document.getElementById('giftLeaderboardBox');
  if (giftLeaderboardBox) {
    giftLeaderboardBox.classList.toggle('hidden', !currentConfig.showGiftLeaderboard);
    if (styleVal === 'modern') {
      giftLeaderboardBox.classList.add('modern-mode');
    } else {
      giftLeaderboardBox.classList.remove('modern-mode');
    }
  }

  const titleEl = document.getElementById('giftLeaderboardTitle');
  if (titleEl && typeof currentConfig.giftLeaderboardTitle === 'string') {
    titleEl.textContent = currentConfig.giftLeaderboardTitle;
  }

  renderGifts(false);
}

function createRankItemElement(key) {
  const itemEl = document.createElement('div');
  itemEl.className = 'rank-item';
  itemEl.dataset.key = key;
  itemEl.innerHTML = `
    <div class="rank-user-info">
      <div class="rank-badge-circle"></div>
      <div class="user-avatar-wrap minimal-hide-avatar">
        <div class="user-avatar"></div>
        <div class="avatar-frame-overlay" aria-hidden="true"></div>
      </div>
      <div class="rank-name"></div>
    </div>
    <div class="rank-count"><span class="count-num">0</span> <span class="count-icon">🪙</span></div>
  `;
  return itemEl;
}

function updateAvatarContent(avatarEl, safeName, profilePictureUrl) {
  const initialChar = safeName.charAt(0).toUpperCase();
  const prevUrl = avatarEl.dataset.picUrl || '';
  if (profilePictureUrl && prevUrl !== profilePictureUrl) {
    avatarEl.dataset.picUrl = profilePictureUrl;
    avatarEl.innerHTML = `<img src="${profilePictureUrl}" referrerpolicy="no-referrer" alt="avatar" onerror="this.onerror=null; this.parentElement.dataset.picUrl=''; this.parentElement.textContent='${initialChar}';">`;
  } else if (!profilePictureUrl) {
    avatarEl.dataset.picUrl = '';
    avatarEl.textContent = initialChar;
  }
}

function attachVideoFrame(frameEl, sources = []) {
  if (!frameEl || !Array.isArray(sources) || sources.length === 0) return;

  const signature = sources.join('|');
  if (frameEl.dataset.srcSignature === signature && frameEl.querySelector('video')) {
    const existingVideo = frameEl.querySelector('video');
    if (existingVideo && existingVideo.paused) {
      existingVideo.play().catch(() => {});
    }
    return;
  }

  frameEl.dataset.srcSignature = signature;
  frameEl.innerHTML = '';

  const videoEl = document.createElement('video');
  videoEl.autoplay = true;
  videoEl.loop = true;
  videoEl.muted = true;
  videoEl.defaultMuted = true;
  videoEl.playsInline = true;
  videoEl.setAttribute('autoplay', '');
  videoEl.setAttribute('loop', '');
  videoEl.setAttribute('muted', '');
  videoEl.setAttribute('playsinline', '');

  let sourceIndex = 0;

  function tryNextSource() {
    if (sourceIndex >= sources.length) {
      frameEl.innerHTML = '';
      frameEl.dataset.srcSignature = '';
      return;
    }
    const nextSrc = sources[sourceIndex++];
    videoEl.src = nextSrc;
    videoEl.load();
    videoEl.play().catch(() => {});
  }

  videoEl.addEventListener('error', tryNextSource);
  videoEl.addEventListener('loadeddata', () => {
    videoEl.play().catch(() => {});
  });

  frameEl.appendChild(videoEl);
  tryNextSource();
}

function updateTriangleFrameOverlay(frameEl, rank, triangleMode) {
  if (!frameEl) return;
  if (!triangleMode || rank < 1 || rank > 3) {
    frameEl.dataset.srcSignature = '';
    frameEl.innerHTML = '';
    return;
  }
  const sources = TRIANGLE_FRAME_SOURCES[rank] || [];
  attachVideoFrame(frameEl, sources);
}

function ensureTriangleContainers(rankListEl) {
  let podiumEl = rankListEl.querySelector('.triangle-podium');
  let extraListEl = rankListEl.querySelector('.triangle-extra-list');

  if (!podiumEl) {
    podiumEl = document.createElement('div');
    podiumEl.className = 'triangle-podium';
    rankListEl.appendChild(podiumEl);
  }

  if (!extraListEl) {
    extraListEl = document.createElement('div');
    extraListEl.className = 'triangle-extra-list';
    rankListEl.appendChild(extraListEl);
  }

  return { podiumEl, extraListEl };
}

function renderGifts(animateChanges = true) {
  const giftRankList = document.getElementById('giftRankList');
  if (!giftRankList) return;

  const slicedGifts = currentTopGifters.slice(0, currentConfig.topLimit || 5);
  const triangleMode = isTriangleStyle();

  if (slicedGifts.length === 0) {
    userStateMap.clear();
    giftRankList.innerHTML = `<div class="empty-text">ยังไม่มีการส่งของขวัญ</div>`;
    return;
  }

  const emptyEl = giftRankList.querySelector('.empty-text');
  if (emptyEl) emptyEl.remove();

  const prevRects = new Map();
  giftRankList.querySelectorAll('.rank-item').forEach(el => {
    prevRects.set(el.dataset.key, el.getBoundingClientRect().top);
  });

  const activeKeys = new Set();
  const existingElements = new Map();
  giftRankList.querySelectorAll('.rank-item').forEach(el => {
    existingElements.set(el.dataset.key, el);
  });

  let podiumEl = null;
  let extraListEl = null;

  if (triangleMode) {
    const containers = ensureTriangleContainers(giftRankList);
    podiumEl = containers.podiumEl;
    extraListEl = containers.extraListEl;
  } else {
    giftRankList.querySelectorAll('.triangle-podium, .triangle-extra-list').forEach(el => {
      el.querySelectorAll('.rank-item').forEach(item => giftRankList.appendChild(item));
      el.remove();
    });
  }

  let hasExtraItems = false;

  slicedGifts.forEach((item, index) => {
    const key = String(item.user ?? item.nickname ?? index);
    activeKeys.add(key);

    const newRank = index + 1;
    const newCount = Number(item.count || 0);
    const safeName = item.nickname || 'ผู้ชม';

    const prevState = userStateMap.get(key);
    const isNewEntry = !prevState;
    const isRankChanged = prevState && newRank !== prevState.rank;
    const isRankUp = prevState && newRank < prevState.rank;
    const isCountChanged = prevState && newCount !== prevState.count;

    let itemEl = existingElements.get(key);
    if (!itemEl) {
      itemEl = createRankItemElement(key);
    }

    itemEl.classList.remove('rank-1', 'rank-2', 'rank-3', 'rank-4', 'rank-5');
    itemEl.classList.add(`rank-${newRank}`);

    const badgeEl = itemEl.querySelector('.rank-badge-circle');
    const avatarEl = itemEl.querySelector('.user-avatar');
    const frameEl = itemEl.querySelector('.avatar-frame-overlay');
    const nameEl = itemEl.querySelector('.rank-name');
    const numEl = itemEl.querySelector('.count-num');

    badgeEl.textContent = formatRankDisplay(newRank);
    updateAvatarContent(avatarEl, safeName, item.profilePictureUrl);
    updateTriangleFrameOverlay(frameEl, newRank, triangleMode);

    if (nameEl.textContent !== safeName) {
      nameEl.textContent = safeName;
    }

    if (animateChanges && isCountChanged) {
      animateNumberRoll(numEl, prevState.count, newCount, 380);
    } else {
      if (numEl._rafId) cancelAnimationFrame(numEl._rafId);
      numEl.textContent = newCount.toLocaleString();
    }

    if (animateChanges && isNewEntry && prevRects.size > 0) {
      triggerElementBump(itemEl, 'is-new');
    } else if (animateChanges && isRankChanged && isRankUp) {
      triggerElementBump(itemEl, 'rank-up');
    }

    if (triangleMode) {
      if (newRank <= 3) {
        podiumEl.appendChild(itemEl);
      } else {
        hasExtraItems = true;
        extraListEl.appendChild(itemEl);
      }
    } else {
      giftRankList.appendChild(itemEl);
    }

    userStateMap.set(key, { rank: newRank, count: newCount });
  });

  if (triangleMode && extraListEl) {
    extraListEl.classList.toggle('hidden', !hasExtraItems);
  }

  existingElements.forEach((el, key) => {
    if (!activeKeys.has(key)) {
      el.remove();
      userStateMap.delete(key);
    }
  });

  if (animateChanges && prevRects.size > 0) {
    giftRankList.querySelectorAll('.rank-item').forEach(el => {
      const key = el.dataset.key;
      const oldTop = prevRects.get(key);
      if (oldTop === undefined) return;

      const newTop = el.getBoundingClientRect().top;
      const deltaY = oldTop - newTop;

      if (Math.abs(deltaY) > 1) {
        el.style.transition = 'none';
        el.style.transform = `translateY(${deltaY}px)`;
        el.style.zIndex = deltaY > 0 ? '2' : '1';

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
            el.style.transform = '';
            setTimeout(() => {
              el.style.zIndex = '';
            }, 460);
          });
        });
      }
    });
  }
}

let ws = null;
let reconnectTimer = null;

function connectWebSocket() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  ws = new WebSocket(`${protocol}//${window.location.host}`);

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.sessionId) {
        handleServerSession(data.sessionId);
      }

      const hasConfig = (data.type === 'config' || data.type === 'init') && data.config;
      if (hasConfig) {
        applyConfig(data.config, false);
      }

      const shouldAnimate = data.type === 'gift' || data.type === 'giftLeaderboard';
      if (Array.isArray(data.topGifters)) {
        currentTopGifters = data.topGifters;
        renderGifts(shouldAnimate);
      } else if (hasConfig) {
        renderGifts(false);
      }

      if (data.type === 'gift') {
        triggerGiftCelebration(data);
      }
      if (data.type === 'resetGifts') {
        currentTopGifters = [];
        userStateMap.clear();
        renderGifts(false);
      }
    } catch (e) {}
  };

  ws.onclose = () => {
    reconnectTimer = setTimeout(connectWebSocket, 1500);
  };

  ws.onerror = () => {
    try {
      ws.close();
    } catch (_) {}
  };
}

connectWebSocket();

window.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'previewConfig') applyConfig(event.data.config);
  if (event.data.type === 'resetPreviewGifts') {
    currentTopGifters = [];
    userStateMap.clear();
    renderGifts(false);
  }
});

applyConfig(currentConfig);