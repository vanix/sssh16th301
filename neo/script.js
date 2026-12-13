/* ============================================================
   YOUTH CLIPPED! — 青春平面 / Neo-Brutalism 雜誌拼貼風
   script.js：卡片渲染、分類篩選（沒有分類就自動隱藏）、燈箱互動
   ------------------------------------------------------------
   照片資料放在 photos.js 的 window.PHOTOS。
   每筆資料可用欄位：
     id / n / title / category / aspectRatio
     url（卡片圖）、small（小圖）、full（燈箱大圖）、srcset
     caption（選填，空白就不顯示）
     sticker / stickerColor / tape / tapeSide（選填裝飾）
   ============================================================ */

const PHOTOS = Array.isArray(window.PHOTOS) ? window.PHOTOS : [];

// 有拍攝日期的照片依「新 → 舊」排序，沒日期的排在最後（維持檔名順序）。
// 想保留原始檔名順序，把下面這行改成 false 即可。
const SORT_BY_DATE = true;

const UNDATED = '未標日期';

/** 依拍攝日期排序（字串格式 YYYY.MM.DD 可直接比大小）。 */
function sortByDate(list) {
  return list.slice().sort((a, b) => {
    const da = /^\d{4}\.\d{2}\.\d{2}$/.test(a.title) ? a.title : '';
    const db = /^\d{4}\.\d{2}\.\d{2}$/.test(b.title) ? b.title : '';
    if (da && db) return db.localeCompare(da);
    if (da) return -1;
    if (db) return 1;
    return (a.n || 0) - (b.n || 0);
  });
}

// 就地排序，讓後面所有流程（卡片、篩選、燈箱）都用同一個順序
if (SORT_BY_DATE) {
  const sorted = sortByDate(PHOTOS);
  PHOTOS.length = 0;
  PHOTOS.push(...sorted);
}

const displayTitle = (photo) => photo.title || UNDATED;

const ALL = '全部';
const CATEGORIES = [ALL, ...new Set(PHOTOS.map((p) => p.category).filter(Boolean))];
const CATEGORY_COLORS = { [ALL]: 'sun', '日常隨拍': 'mint', '活動紀錄': 'blue', '人像': 'pink' };
const ROTATIONS = [-1.8, 1.2, 0, 1.6, -0.9, 2, -1.3, 0.8, -2, 1.4, -0.6, 1.9];
const STICKER_COLORS = ['sun', 'blue', 'pink'];
// 對應 style.css 的瀑布流欄數：手機 2 欄、平板 3 欄、桌機 4 欄
const IMG_SIZES = '(max-width: 820px) 45vw, (max-width: 1180px) 30vw, 23vw';

/* ── 取得頁面元素 ───────────────────────────── */
const grid = document.getElementById('galleryGrid');
const filters = document.getElementById('filters');
const resultCount = document.getElementById('resultCount');
const emptyState = document.getElementById('emptyState');

const lightbox = document.getElementById('lightbox');
const lbImage = document.getElementById('lbImage');
const lbCounter = document.getElementById('lbCounter');
const lbTitle = document.getElementById('lbTitle');
const lbCategory = document.getElementById('lbCategory');
const lbCaption = document.getElementById('lbCaption');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');

const state = {
  filter: ALL,
  visible: PHOTOS.slice(),
  index: 0,
  lastFocused: null,
  cards: new Map()
};

/* ── 小工具 ─────────────────────────────────── */
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
));

function ratioParts(photo) {
  if (photo.w > 0 && photo.h > 0) return [photo.w, photo.h];
  const [w, h] = String(photo.aspectRatio || '1/1').split('/').map(Number);
  return (w > 0 && h > 0) ? [w, h] : [1, 1];
}

/** 大字報式編號：01 / 184，超過 100 張自動變三位數。 */
function padNumber(value, total) {
  const digits = Math.max(2, String(total).length);
  return String(value).padStart(digits, '0');
}

const yearOf = (title) => (/^\d{4}/.test(title) ? title.slice(0, 4) : '');

/* ── 分類按鈕（沒有分類資料時整排隱藏）───────── */
function renderFilters() {
  if (CATEGORIES.length <= 1) {
    filters.hidden = true;
    return;
  }

  filters.hidden = false;
  filters.innerHTML = CATEGORIES.map((name) => {
    const count = name === ALL ? PHOTOS.length : PHOTOS.filter((p) => p.category === name).length;
    return `<button type="button" class="filter-btn" data-filter="${escapeHtml(name)}"
      data-color="${CATEGORY_COLORS[name] || 'sun'}" aria-pressed="${name === state.filter}">
      ${escapeHtml(name)}<span class="filter-btn__count">${count}</span></button>`;
  }).join('');
}

/* ── 卡片 ───────────────────────────────────── */
function cardHtml(photo, order) {
  const [w, h] = ratioParts(photo);
  const rot = ROTATIONS[order % ROTATIONS.length];
  const title = displayTitle(photo);
  const category = photo.category || '';

  // 沒有手動指定的裝飾時，用固定節奏自動加一點拼貼感
  const showTape = photo.tape ?? (order % 9 === 2);
  const stickerText = photo.sticker || (order % 11 === 5 ? (order < 12 ? 'NEW' : (yearOf(title) || 'SNAP')) : '');
  const stickerColor = photo.stickerColor || STICKER_COLORS[order % STICKER_COLORS.length];

  const tape = showTape
    ? `<span class="tape${photo.tapeSide === 'right' ? ' tape--right' : ''}" aria-hidden="true"></span>`
    : '';
  const sticker = stickerText
    ? `<span class="sticker sticker--${stickerColor}" aria-hidden="true">${escapeHtml(stickerText)}</span>`
    : '';
  const catChip = category ? `<span class="neo-card__cat">${escapeHtml(category)}</span>` : '';
  const body = `<div class="neo-card__body">
        <h3 class="neo-card__title">${escapeHtml(title)}</h3>
        ${catChip}
      </div>`;
  const label = `放大檢視：${escapeHtml(title)}`;
  const srcset = photo.srcset ? ` srcset="${escapeHtml(photo.srcset)}" sizes="${IMG_SIZES}"` : '';

  return `
    <article class="neo-card" role="button" tabindex="0"
      data-id="${escapeHtml(photo.id)}"${category ? ` data-cat="${escapeHtml(category)}"` : ''}
      style="--rot:${rot}deg" aria-label="${label}">
      ${tape}
      <div class="neo-card__media" style="aspect-ratio:${w}/${h}" data-label="${escapeHtml(title)}">
        <img src="${escapeHtml(photo.url)}"${srcset} alt="${escapeHtml(title)}"
          width="${w}" height="${h}" loading="lazy" decoding="async">
      </div>
      ${sticker}
      ${body}
    </article>`;
}

function renderCards() {
  grid.innerHTML = PHOTOS.map(cardHtml).join('');

  grid.querySelectorAll('.neo-card').forEach((card) => {
    state.cards.set(card.dataset.id, card);
    card.addEventListener('click', () => openLightbox(card.dataset.id));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(card.dataset.id);
      }
    });
    // 圖片載入失敗時（例如離線）留下一張有設計感的替代卡
    const img = card.querySelector('img');
    img.addEventListener('error', () => {
      const media = card.querySelector('.neo-card__media');
      media.classList.add('is-fallback');
      img.remove();
    });
  });
}

/* ── 篩選 ───────────────────────────────────── */
function applyFilter(name) {
  if (name === state.filter) return;
  state.filter = name;
  state.visible = name === ALL ? PHOTOS.slice() : PHOTOS.filter((p) => p.category === name);

  filters.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.filter === name));
  });

  const matchedIds = new Set(state.visible.map((p) => p.id));
  let appearing = 0;

  PHOTOS.forEach((photo) => {
    const card = state.cards.get(photo.id);
    if (!card) return;

    if (matchedIds.has(photo.id)) {
      const wasHidden = card.hidden;
      card.hidden = false;
      card.classList.remove('is-filtered-out');
      if (wasHidden) {
        card.classList.remove('is-entering');
        void card.offsetWidth;
        card.style.animationDelay = `${appearing * 28}ms`;
        card.classList.add('is-entering');
        appearing += 1;
      }
    } else if (!card.hidden) {
      card.classList.add('is-filtered-out');
      const current = name;
      window.setTimeout(() => {
        if (state.filter === current) card.hidden = true;
      }, 200);
    }
  });

  resultCount.textContent = `共 ${state.visible.length} 張照片${name === ALL ? '' : ` · ${name}`}`;
  emptyState.hidden = state.visible.length > 0;
  closeLightbox(true);
}

/* ── 燈箱 ───────────────────────────────────── */
function renderLightbox() {
  const photo = state.visible[state.index];
  if (!photo) return;

  lbImage.src = photo.full || photo.url;
  lbImage.alt = displayTitle(photo);
  lbCounter.textContent = `${padNumber(state.index + 1, state.visible.length)} / ${padNumber(state.visible.length, state.visible.length)}`;
  lbTitle.textContent = displayTitle(photo);
  lbTitle.hidden = false;
  lbCategory.textContent = photo.category || '';
  lbCategory.hidden = !photo.category;
  lbCaption.textContent = photo.caption || '';
  lbCaption.hidden = !photo.caption;

  // 先預載前後各一張，翻頁更順
  [state.index + 1, state.index - 1].forEach((i) => {
    const next = state.visible[(i + state.visible.length) % state.visible.length];
    if (next && next.id !== photo.id) {
      const preload = new Image();
      preload.src = next.full || next.url;
    }
  });
}

function openLightbox(id) {
  const index = state.visible.findIndex((p) => p.id === id);
  if (index === -1) return;

  state.index = index;
  state.lastFocused = document.activeElement;
  renderLightbox();
  lightbox.hidden = false;
  document.body.classList.add('is-locked');
  lbClose.focus();
}

function closeLightbox(silent = false) {
  if (lightbox.hidden) return;
  lightbox.hidden = true;
  document.body.classList.remove('is-locked');
  lbImage.removeAttribute('src');
  if (!silent && state.lastFocused && document.contains(state.lastFocused)) {
    state.lastFocused.focus({ preventScroll: true });
  }
}

function step(delta) {
  if (lightbox.hidden || state.visible.length === 0) return;
  state.index = (state.index + delta + state.visible.length) % state.visible.length;
  renderLightbox();
}

/* ── 事件綁定 ───────────────────────────────── */
filters.addEventListener('click', (event) => {
  const btn = event.target.closest('.filter-btn');
  if (btn) applyFilter(btn.dataset.filter);
});

lbClose.addEventListener('click', () => closeLightbox());
lbPrev.addEventListener('click', () => step(-1));
lbNext.addEventListener('click', () => step(1));

lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (event) => {
  if (lightbox.hidden) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeLightbox();
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    step(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    step(1);
  } else if (event.key === 'Tab') {
    // 簡單的焦點循環，避免 Tab 跑到背景頁面
    const focusables = [lbClose, lbPrev, lbNext];
    const current = focusables.indexOf(document.activeElement);
    event.preventDefault();
    focusables[(current + (event.shiftKey ? -1 : 1) + focusables.length) % focusables.length].focus();
  }
});

// 手機左右滑動切換
let touchStartX = null;
lightbox.addEventListener('touchstart', (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
lightbox.addEventListener('touchend', (event) => {
  if (touchStartX === null) return;
  const deltaX = event.changedTouches[0].clientX - touchStartX;
  touchStartX = null;
  if (Math.abs(deltaX) > 48) step(deltaX > 0 ? -1 : 1);
}, { passive: true });

/* ── 啟動 ───────────────────────────────────── */
renderFilters();
renderCards();
resultCount.textContent = `共 ${PHOTOS.length} 張照片`;
