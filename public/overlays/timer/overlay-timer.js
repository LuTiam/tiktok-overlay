const wrapperEl = document.getElementById('timerWrapper');
const titleEl = document.getElementById('timerTitle');
const clockEl = document.getElementById('timerClock');
const statusEl = document.getElementById('timerStatus');
const progressBarEl = document.getElementById('timerProgressBar');
const decorContainerEl = document.getElementById('timerDecorContainer');
const expiredOverlayEl = document.querySelector('.timer-expired-overlay');

const isPreviewMode =
  window.self !== window.top || new URLSearchParams(window.location.search).get('preview') === '1';

if (isPreviewMode) {
  document.body.classList.add('is-preview-mode');
}

const SESSION_STORAGE_KEY = 'tiktok_overlay_timer_session_id';
const RELOAD_GUARD_KEY = 'tiktok_overlay_timer_reloaded_for';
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
  } catch (_) {}
}

const THEMES = ['theme-sakura', 'theme-mint', 'theme-lavender', 'theme-butter', 'theme-berry'];
const SIZES = ['size-small', 'size-medium', 'size-large'];
const SHAPES = ['shape-card', 'shape-cloud', 'shape-empty'];
const FONTS = ['font-default', 'font-itim', 'font-mali', 'font-sriracha', 'font-pattaya'];
const STORAGE_KEY = 'tiktok_live_timer_state_v1';
const DEFAULT_EXPIRED_TEXT = 'หมดเวลาแล้วน้าา!';
const DEFAULT_FONT = 'font-itim';
const DEFAULT_SMALL_FONT_SCALE = 1;

function normalizeHexColor(val, fallback = '#ffffff') {
  const str = String(val || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(str)) return str.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(str)) {
    return ('#' + str.slice(1).split('').map((c) => c + c).join('')).toLowerCase();
  }
  return fallback;
}

function normalizeExpiredText(val, fallback = DEFAULT_EXPIRED_TEXT) {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed || fallback;
}

function normalizeFontFamily(val, fallback = DEFAULT_FONT) {
  const safeFallback = FONTS.includes(fallback) ? fallback : DEFAULT_FONT;
  const clean = String(val || '').trim();
  if (!clean) return safeFallback;
  if (clean === 'default' || clean === 'font-default') return 'font-default';
  if (FONTS.includes(clean)) return clean;
  const lower = clean.toLowerCase();
  if (lower === 'itim') return 'font-itim';
  if (lower === 'mali') return 'font-mali';
  if (lower === 'sriracha') return 'font-sriracha';
  if (lower === 'pattaya') return 'font-pattaya';
  return safeFallback;
}

function normalizeSmallFontScale(val, fallback = DEFAULT_SMALL_FONT_SCALE) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0.7, Math.min(1.6, Number(num.toFixed(2))));
}

let timerState = {
  title: 'พักแป๊บนึงน้าา ~',
  expiredText: DEFAULT_EXPIRED_TEXT,
  theme: 'theme-sakura',
  size: 'size-large',
  shape: 'shape-card',
  fontFamily: DEFAULT_FONT,
  smallFontScale: DEFAULT_SMALL_FONT_SCALE,
  textColor: '#ffffff',
  bgOpacity: 0.95,
  remainingSec: 600,
  totalSec: 600,
  running: false,
  targetEndTime: null,
  updatedAt: Date.now(),
  decorItems: []
};

let selectedDecorId = null;
let lastParentNotifyAt = 0;
let lastAppearanceSignature = '';
let lastDecorSignature = '';
let lastRenderedSec = null;
let isFirstTick = true;
let wasExpired = false;
let lastExpiredTextSignature = '';

function normalizeDecorItems(rawState) {
  if (!rawState || typeof rawState !== 'object') return [];
  if (Array.isArray(rawState.decorItems)) {
    return rawState.decorItems
      .map((item, idx) => ({
        id: item.id || `decor-${idx + 1}`,
        name: item.name || `รูปที่ ${idx + 1}`,
        image: item.image || '',
        scale: Number(item.scale) || 1,
        x: Number(item.x) || 0,
        y: Number(item.y) || 0,
        priority: item.priority === 'back' ? 'back' : 'front',
        order: Number.isFinite(Number(item.order)) ? Number(item.order) : idx
      }))
      .filter((item) => Boolean(item.image));
  }
  return [];
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      timerState = {
        ...timerState,
        ...parsed,
        expiredText: normalizeExpiredText(parsed.expiredText, DEFAULT_EXPIRED_TEXT),
        fontFamily: normalizeFontFamily(parsed.fontFamily ?? parsed.font, DEFAULT_FONT),
        smallFontScale: normalizeSmallFontScale(parsed.smallFontScale, DEFAULT_SMALL_FONT_SCALE),
        textColor: normalizeHexColor(parsed.textColor, '#ffffff'),
        targetEndTime: Number.isFinite(Number(parsed.targetEndTime)) ? Number(parsed.targetEndTime) : null,
        decorItems: normalizeDecorItems(parsed)
      };
    }
  } catch (_) { }
}

function saveLocalState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(timerState));
  } catch (_) { }
}

function formatHMS(sec) {
  const safe = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

function getCurrentRemainingSec() {
  if (!timerState.running) {
    return Math.max(0, Number(timerState.remainingSec) || 0);
  }
  if (Number.isFinite(Number(timerState.targetEndTime)) && Number(timerState.targetEndTime) > 0) {
    return Math.max(0, Math.ceil((Number(timerState.targetEndTime) - Date.now()) / 1000));
  }
  const elapsed = Math.floor((Date.now() - (timerState.updatedAt || Date.now())) / 1000);
  return Math.max(0, (Number(timerState.remainingSec) || 0) - elapsed);
}

function formatDeltaLabel(diffSec) {
  const abs = Math.abs(Math.round(diffSec));
  const sign = diffSec > 0 ? '+' : '-';
  if (abs >= 60 && abs % 60 === 0) {
    return `${sign}${abs / 60}m`;
  }
  return `${sign}${abs}s`;
}

function triggerTimeDeltaAnimation(diffSec) {
  const isAdd = diffSec > 0;

  if (clockEl) {
    clockEl.classList.remove('is-time-added', 'is-time-subtracted');
    void clockEl.offsetWidth;
    clockEl.classList.add(isAdd ? 'is-time-added' : 'is-time-subtracted');
    clearTimeout(triggerTimeDeltaAnimation._clockTimer);
    triggerTimeDeltaAnimation._clockTimer = setTimeout(() => {
      clockEl.classList.remove('is-time-added', 'is-time-subtracted');
    }, 480);
  }

  const hostEl = clockEl?.parentElement || wrapperEl;
  if (hostEl) {
    const badge = document.createElement('span');
    badge.className = `timer-delta-badge ${isAdd ? 'is-add' : 'is-sub'}`;
    badge.textContent = formatDeltaLabel(diffSec);
    hostEl.appendChild(badge);
    setTimeout(() => {
      badge.remove();
    }, 1150);
  }
}

function triggerExpiredTextAnimation() {
  const targets = [expiredOverlayEl, statusEl].filter(Boolean);
  targets.forEach((el) => {
    el.classList.remove('is-expired-announce');
    void el.offsetWidth;
    el.classList.add('is-expired-announce');
    clearTimeout(el._expiredAnimTimer);
    el._expiredAnimTimer = setTimeout(() => {
      el.classList.remove('is-expired-announce');
    }, 640);
  });
}

function notifyParentDecorUpdate(item, force = false) {
  if (!item) return;
  const now = Date.now();
  if (!force && now - lastParentNotifyAt < 50) return;
  lastParentNotifyAt = now;

  if (window.parent && window.parent !== window) {
    window.parent.postMessage({
      type: 'timerDecorInteract',
      id: item.id,
      decorScale: Number(item.scale) || 1,
      decorX: Math.round(Number(item.x) || 0),
      decorY: Math.round(Number(item.y) || 0)
    }, '*');
  }
}

let activeDrag = null;

function updateSingleItemStyle(itemEl, item, index = 0) {
  if (!itemEl || !item) return;
  const orderIndex = Number.isFinite(Number(item.order)) ? Number(item.order) : index;
  itemEl.style.setProperty('--decor-scale', String(Number(item.scale) || 1));
  itemEl.style.setProperty('--decor-x', `${Number(item.x) || 0}px`);
  itemEl.style.setProperty('--decor-y', `${Number(item.y) || 0}px`);
  itemEl.style.setProperty('--decor-order', String(Math.max(0, orderIndex)));
  itemEl.classList.toggle('priority-back', item.priority === 'back');
  itemEl.classList.toggle('priority-front', item.priority !== 'back');
  itemEl.classList.toggle('is-selected', item.id === selectedDecorId);
}

function renderDecorItems(force = false) {
  if (!decorContainerEl) return;
  if (activeDrag) return;

  const items = Array.isArray(timerState.decorItems) ? timerState.decorItems : [];

  if (selectedDecorId && !items.some((i) => i.id === selectedDecorId)) {
    selectedDecorId = items.length ? items[items.length - 1].id : null;
  }

  const nextSig = JSON.stringify(
    items.map((it, idx) => ({
      id: it.id,
      image: it.image,
      scale: Number(it.scale) || 1,
      x: Number(it.x) || 0,
      y: Number(it.y) || 0,
      priority: it.priority === 'back' ? 'back' : 'front',
      order: Number.isFinite(Number(it.order)) ? Number(it.order) : idx,
      selected: it.id === selectedDecorId
    }))
  );

  if (!force && nextSig === lastDecorSignature) {
    return;
  }
  lastDecorSignature = nextSig;

  decorContainerEl.innerHTML = '';

  items.forEach((item, index) => {
    const itemEl = document.createElement('div');
    itemEl.className = 'timer-decor-item';
    itemEl.dataset.decorId = item.id;
    updateSingleItemStyle(itemEl, item, index);

    const imgEl = document.createElement('img');
    imgEl.className = 'timer-decor-image';
    imgEl.src = item.image;
    imgEl.alt = item.name || 'Decoration';
    imgEl.draggable = false;

    const handleEl = document.createElement('button');
    handleEl.type = 'button';
    handleEl.className = 'decor-resize-handle';
    handleEl.title = 'ลากเพื่อปรับขนาด';
    handleEl.textContent = '↘';

    handleEl.addEventListener('pointerdown', (e) => {
      if (!isPreviewMode) return;
      e.preventDefault();
      e.stopPropagation();
      selectedDecorId = item.id;
      activeDrag = {
        mode: 'resize',
        id: item.id,
        startX: e.clientX,
        startY: e.clientY,
        origX: Number(item.x) || 0,
        origY: Number(item.y) || 0,
        origScale: Number(item.scale) || 1,
        itemEl
      };
      itemEl.classList.add('is-dragging');
      decorContainerEl.querySelectorAll('.timer-decor-item').forEach((el) => {
        el.classList.toggle('is-selected', el.dataset.decorId === item.id);
      });
      handleEl.setPointerCapture?.(e.pointerId);
    });

    itemEl.addEventListener('pointerdown', (e) => {
      if (!isPreviewMode || activeDrag) return;
      if (e.target === handleEl) return;
      e.preventDefault();
      selectedDecorId = item.id;
      activeDrag = {
        mode: 'move',
        id: item.id,
        startX: e.clientX,
        startY: e.clientY,
        origX: Number(item.x) || 0,
        origY: Number(item.y) || 0,
        origScale: Number(item.scale) || 1,
        itemEl
      };
      itemEl.classList.add('is-dragging');
      decorContainerEl.querySelectorAll('.timer-decor-item').forEach((el) => {
        el.classList.toggle('is-selected', el.dataset.decorId === item.id);
      });
      itemEl.setPointerCapture?.(e.pointerId);
    });

    itemEl.appendChild(imgEl);
    itemEl.appendChild(handleEl);
    decorContainerEl.appendChild(itemEl);
  });
}

window.addEventListener('pointermove', (e) => {
  if (!activeDrag) return;
  const targetItem = timerState.decorItems.find((i) => i.id === activeDrag.id);
  if (!targetItem) return;

  const dx = e.clientX - activeDrag.startX;
  const dy = e.clientY - activeDrag.startY;

  if (activeDrag.mode === 'move') {
    targetItem.x = Math.max(-450, Math.min(450, activeDrag.origX + dx));
    targetItem.y = Math.max(-450, Math.min(450, activeDrag.origY + dy));
  } else if (activeDrag.mode === 'resize') {
    const delta = (dx + dy) * 0.006;
    targetItem.scale = Math.max(0.25, Math.min(3, Number((activeDrag.origScale + delta).toFixed(2))));
  }

  updateSingleItemStyle(activeDrag.itemEl, targetItem);
  notifyParentDecorUpdate(targetItem, false);
});

function stopDecorDrag() {
  if (!activeDrag) return;
  const targetItem = timerState.decorItems.find((i) => i.id === activeDrag.id);
  activeDrag.itemEl?.classList.remove('is-dragging');
  activeDrag = null;
  if (targetItem) {
    lastDecorSignature = '';
    saveLocalState();
    notifyParentDecorUpdate(targetItem, true);
  }
}

window.addEventListener('pointerup', stopDecorDrag);
window.addEventListener('pointercancel', stopDecorDrag);

function applyEmptyTextColor(nextShape, rawColor) {
  const color = normalizeHexColor(rawColor, '#ffffff');
  document.documentElement.style.setProperty('--timer-empty-text-color', color);
  if (wrapperEl) {
    wrapperEl.style.setProperty('--timer-empty-text-color', color);
  }

  const isEmpty = nextShape === 'shape-empty';
  [titleEl, clockEl, statusEl, expiredOverlayEl].filter(Boolean).forEach((el) => {
    const isDeltaAnimating =
      el === clockEl &&
      (el.classList.contains('is-time-added') || el.classList.contains('is-time-subtracted'));

    if (isEmpty && !isDeltaAnimating) {
      el.style.color = color;
    } else {
      el.style.removeProperty('color');
    }
  });
}

function applyAppearance() {
  if (!wrapperEl) return;

  const nextTheme = THEMES.includes(timerState.theme) ? timerState.theme : 'theme-sakura';
  const nextSize = SIZES.includes(timerState.size) ? timerState.size : 'size-large';
  const nextShape = SHAPES.includes(timerState.shape) ? timerState.shape : 'shape-card';
  const nextFont = normalizeFontFamily(timerState.fontFamily ?? timerState.font, DEFAULT_FONT);
  const nextSmallFontScale = normalizeSmallFontScale(timerState.smallFontScale, DEFAULT_SMALL_FONT_SCALE);
  const nextTitle = timerState.title || 'ตัวจับเวลา';
  const nextExpiredText = normalizeExpiredText(timerState.expiredText, DEFAULT_EXPIRED_TEXT);
  const nextOpacity = Math.max(0.1, Math.min(1, Number(timerState.bgOpacity) || 0.95));
  const nextTextColor = normalizeHexColor(timerState.textColor, '#ffffff');
  const sig = `${nextTheme}|${nextSize}|${nextShape}|${nextFont}|${nextSmallFontScale}|${nextTitle}|${nextExpiredText}|${nextOpacity}|${nextTextColor}`;

  document.documentElement.style.setProperty('--timer-bg-opacity', String(nextOpacity));
  wrapperEl.style.setProperty('--timer-bg-opacity', String(nextOpacity));
  wrapperEl.style.setProperty('--timer-small-font-scale', String(nextSmallFontScale));
  applyEmptyTextColor(nextShape, nextTextColor);

  if (sig !== lastAppearanceSignature) {
    lastAppearanceSignature = sig;
    wrapperEl.classList.remove(...THEMES, ...SIZES, ...SHAPES, ...FONTS, 'is-hiding', 'is-hidden');
    wrapperEl.classList.add(nextTheme, nextSize, nextShape, nextFont);

    if (titleEl) {
      titleEl.textContent = nextTitle;
    }
  }

  renderDecorItems(false);
}

function renderTick() {
  const rem = getCurrentRemainingSec();
  if (clockEl) {
    clockEl.textContent = formatHMS(rem);
  }

  if (!isFirstTick && lastRenderedSec !== null) {
    const diffSec = rem - lastRenderedSec;
    if (Math.abs(diffSec) >= 2) {
      triggerTimeDeltaAnimation(diffSec);
    }
  }
  lastRenderedSec = rem;
  isFirstTick = false;

  const isExpired = rem <= 0;
  const expiredMessage = normalizeExpiredText(timerState.expiredText, DEFAULT_EXPIRED_TEXT);

  if (wrapperEl) {
    wrapperEl.classList.remove('is-hiding', 'is-hidden');
    wrapperEl.classList.toggle('is-expired', isExpired);
    wrapperEl.classList.toggle('is-running', Boolean(timerState.running) && !isExpired);
  }

  if (expiredOverlayEl) {
    expiredOverlayEl.textContent = expiredMessage;
  }

  if (statusEl) {
    if (isExpired) {
      statusEl.textContent = expiredMessage;
    } else if (timerState.running) {
      statusEl.textContent = 'กำลังนับถอยหลัง...';
    } else {
      statusEl.textContent = 'หยุดชั่วคราว / พร้อมนับถอยหลัง';
    }
  }

  const nextExpiredTextSig = isExpired ? expiredMessage : '';
  if (isExpired && (!wasExpired || nextExpiredTextSig !== lastExpiredTextSignature)) {
    triggerExpiredTextAnimation();
  }
  wasExpired = isExpired;
  lastExpiredTextSignature = nextExpiredTextSig;

  applyEmptyTextColor(timerState.shape, timerState.textColor);

  const total = Math.max(1, Number(timerState.totalSec) || rem || 1);
  const pct = Math.max(0, Math.min(100, (rem / total) * 100));
  if (progressBarEl) {
    progressBarEl.style.width = `${pct}%`;
  }
}

function applyIncomingTimer(nextTimer, persist = true) {
  if (!nextTimer || typeof nextTimer !== 'object') return;
  const merged = {
    ...timerState,
    ...nextTimer,
    expiredText: nextTimer.expiredText !== undefined
      ? normalizeExpiredText(nextTimer.expiredText, timerState.expiredText)
      : timerState.expiredText,
    fontFamily: (nextTimer.fontFamily !== undefined || nextTimer.font !== undefined)
      ? normalizeFontFamily(nextTimer.fontFamily ?? nextTimer.font, timerState.fontFamily)
      : timerState.fontFamily,
    smallFontScale: nextTimer.smallFontScale !== undefined
      ? normalizeSmallFontScale(nextTimer.smallFontScale, timerState.smallFontScale)
      : timerState.smallFontScale,
    textColor: nextTimer.textColor !== undefined
      ? normalizeHexColor(nextTimer.textColor, timerState.textColor)
      : timerState.textColor,
    targetEndTime: nextTimer.targetEndTime !== undefined
      ? (Number.isFinite(Number(nextTimer.targetEndTime)) ? Number(nextTimer.targetEndTime) : null)
      : timerState.targetEndTime
  };
  if ('decorItems' in nextTimer && Array.isArray(nextTimer.decorItems)) {
    merged.decorItems = normalizeDecorItems(nextTimer);
  }
  timerState = merged;
  if (persist) {
    saveLocalState();
  }
  applyAppearance();
  renderTick();
}

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'timerSync' && data.timer) {
    applyIncomingTimer(data.timer, false);
  }
});

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY && event.newValue) {
    try {
      applyIncomingTimer(JSON.parse(event.newValue), false);
    } catch (_) { }
  }
});

let timerWsReconnectTimer = null;

function connectWS() {
  if (timerWsReconnectTimer) {
    clearTimeout(timerWsReconnectTimer);
    timerWsReconnectTimer = null;
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(`${protocol}//${window.location.host}`);

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.sessionId) {
        handleServerSession(msg.sessionId);
      }

      if (msg.type === 'timerStateUpdate' && msg.timerState) {
        const nextRunning = Boolean(msg.timerState.isRunning);
        const nextRem = msg.timerState.remainingSeconds ?? getCurrentRemainingSec();
        const nextTargetEndTime = nextRunning
          ? (Number.isFinite(Number(msg.timerState.targetEndTime))
              ? Number(msg.timerState.targetEndTime)
              : Date.now() + Math.max(0, Number(nextRem) || 0) * 1000)
          : null;

        const nextUpdate = {
          title: msg.timerState.title ?? timerState.title,
          expiredText: msg.timerState.expiredText ?? timerState.expiredText,
          theme: msg.timerState.theme ?? timerState.theme,
          size: msg.timerState.size ?? timerState.size,
          shape: msg.timerState.shape ?? timerState.shape,
          fontFamily: msg.timerState.fontFamily ?? msg.timerState.font ?? timerState.fontFamily,
          smallFontScale: msg.timerState.smallFontScale ?? timerState.smallFontScale,
          textColor: msg.timerState.textColor ?? timerState.textColor,
          bgOpacity: msg.timerState.bgOpacity ?? timerState.bgOpacity,
          remainingSec: nextRem,
          totalSec: msg.timerState.initialSeconds ?? timerState.totalSec,
          running: nextRunning,
          targetEndTime: nextTargetEndTime,
          updatedAt: Number.isFinite(Number(msg.timerState.updatedAt)) ? Number(msg.timerState.updatedAt) : Date.now()
        };
        if (Array.isArray(msg.timerState.decorItems)) {
          nextUpdate.decorItems = msg.timerState.decorItems;
        }
        applyIncomingTimer(nextUpdate, true);
      }
    } catch (_) { }
  };

  ws.onclose = () => {
    timerWsReconnectTimer = setTimeout(connectWS, 1500);
  };
}

loadLocalState();
applyAppearance();
renderTick();
setInterval(renderTick, 250);
connectWS();