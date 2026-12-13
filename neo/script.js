/* ============================================================
   YOUTH CLIPPED! — 青春平面 / Neo-Brutalism 雜誌拼貼風
   script.js：照片資料、卡片渲染、分類篩選、燈箱互動
   ------------------------------------------------------------
   要換成自己的照片，只要修改下面的 PHOTOS 陣列：
     id          唯一識別碼（字串）
     url         圖片網址或本地路徑（例如 "photos/01.jpg"）
     title       卡片與燈箱顯示的標題
     category    分類（需與 CATEGORIES 內的名稱一致）
     aspectRatio 長寬比，例如 "4/5"、"3/2"、"1/1"
   選填：
     caption     燈箱裡的簡短註解
     sticker     貼紙文字（NEW / 2026 / SUMMER…）
     stickerColor sun | blue | pink
     tape        true 會在卡片上方加一段膠帶
     tapeSide    "left" | "right"
   ============================================================ */

const PHOTOS = [
  { id: 'p01', url: 'https://picsum.photos/seed/youth-01/400/500', title: '下課十分鐘', category: '日常隨拍', aspectRatio: '4/5',
    caption: '鐘聲一響，走廊比教室熱鬧三倍。', sticker: 'NEW', stickerColor: 'sun', tape: true },
  { id: 'p02', url: 'https://picsum.photos/seed/youth-02/600/400', title: '操場上的夕陽', category: '日常隨拍', aspectRatio: '3/2',
    caption: '跑完最後一圈，天空剛好變成橘色。' },
  { id: 'p03', url: 'https://picsum.photos/seed/youth-03/400/400', title: '運動會預備', category: '活動紀錄', aspectRatio: '1/1',
    caption: '鳴槍前的三秒鐘，全世界都安靜了。', sticker: '2026', stickerColor: 'blue' },
  { id: 'p04', url: 'https://picsum.photos/seed/youth-04/400/500', title: '畢業倒數', category: '人像', aspectRatio: '4/5',
    caption: '黑板上的數字越來越小，我們的膽子越來越大。', tape: true, tapeSide: 'right' },
  { id: 'p05', url: 'https://picsum.photos/seed/youth-05/500/700', title: '課桌上的小宇宙', category: '日常隨拍', aspectRatio: '5/7',
    caption: '課本、飲料、還有偷偷傳的紙條。' },
  { id: 'p06', url: 'https://picsum.photos/seed/youth-06/600/450', title: '社團練舞', category: '活動紀錄', aspectRatio: '4/3',
    caption: '同一段動作跳了三十次，終於整齊。', sticker: 'HOT', stickerColor: 'pink' },
  { id: 'p07', url: 'https://picsum.photos/seed/youth-07/450/600', title: '走廊轉角', category: '人像', aspectRatio: '3/4',
    caption: '回頭的那一秒，剛好被拍下來。' },
  { id: 'p08', url: 'https://picsum.photos/seed/youth-08/600/400', title: '夏天第一口冰', category: '日常隨拍', aspectRatio: '3/2',
    caption: '融化得比下課時間還快。', sticker: 'SUMMER', stickerColor: 'sun' },
  { id: 'p09', url: 'https://picsum.photos/seed/youth-09/400/500', title: '制服日', category: '人像', aspectRatio: '4/5',
    caption: '今天大家都很難得地準時。', tape: true },
  { id: 'p10', url: 'https://picsum.photos/seed/youth-10/400/400', title: '校外教學', category: '活動紀錄', aspectRatio: '1/1',
    caption: '車上唱歌唱到老師投降。' },
  { id: 'p11', url: 'https://picsum.photos/seed/youth-11/600/450', title: '回家的路', category: '日常隨拍', aspectRatio: '4/3',
    caption: '同一條路走了三年，今天特別慢。' },
  { id: 'p12', url: 'https://picsum.photos/seed/youth-12/450/600', title: '黑板上的塗鴉', category: '日常隨拍', aspectRatio: '3/4',
    caption: '值日生看到應該會想打人。', sticker: 'LOL', stickerColor: 'pink' },
  { id: 'p13', url: 'https://picsum.photos/seed/youth-13/400/500', title: '舞台燈光', category: '活動紀錄', aspectRatio: '4/5',
    caption: '上台前手在抖，燈一亮就不抖了。', tape: true, tapeSide: 'right' },
  { id: 'p14', url: 'https://picsum.photos/seed/youth-14/500/700', title: '最好的我們', category: '人像', aspectRatio: '5/7',
    caption: '這張一定要洗出來貼在牆上。' },
  { id: 'p15', url: 'https://picsum.photos/seed/youth-15/600/400', title: '午餐時間', category: '日常隨拍', aspectRatio: '3/2',
    caption: '交換菜色是每天的固定儀式。', sticker: 'YUM', stickerColor: 'sun' },
  { id: 'p16', url: 'https://picsum.photos/seed/youth-16/400/400', title: '紀念冊拍攝', category: '活動紀錄', aspectRatio: '1/1',
    caption: '攝影師說：「看這邊，笑一個。」' },
  { id: 'p17', url: 'https://picsum.photos/seed/youth-17/450/600', title: '風吹過的早上', category: '人像', aspectRatio: '3/4',
    caption: '頭髮亂了，但這張最自然。' },
  { id: 'p18', url: 'https://picsum.photos/seed/youth-18/600/450', title: '課後輔導', category: '日常隨拍', aspectRatio: '4/3',
    caption: '題目很難，但一起就不難了。' },
  { id: 'p19', url: 'https://picsum.photos/seed/youth-19/400/500', title: '園遊會', category: '活動紀錄', aspectRatio: '4/5',
    caption: '賣完最後一杯，大家自己喝。', sticker: 'SOLD OUT', stickerColor: 'blue', tape: true },
  { id: 'p20', url: 'https://picsum.photos/seed/youth-20/500/700', title: '側臉', category: '人像', aspectRatio: '5/7',
    caption: '沒有看鏡頭的那張，通常最好看。' },
  { id: 'p21', url: 'https://picsum.photos/seed/youth-21/400/400', title: '校門口', category: '日常隨拍', aspectRatio: '1/1',
    caption: '早上七點半，永遠有人在跑。' },
  { id: 'p22', url: 'https://picsum.photos/seed/youth-22/600/400', title: '合唱比賽', category: '活動紀錄', aspectRatio: '3/2',
    caption: '練了兩個月，只唱三分鐘。', sticker: 'ENCORE', stickerColor: 'pink' },
  { id: 'p23', url: 'https://picsum.photos/seed/youth-23/450/600', title: '笑容收藏家', category: '人像', aspectRatio: '3/4',
    caption: '快門按了十次，這張笑最真。', tape: true },
  { id: 'p24', url: 'https://picsum.photos/seed/youth-24/400/500', title: '最後一堂課', category: '日常隨拍', aspectRatio: '4/5',
    caption: '沒有人說話，鐘聲卻特別大聲。', sticker: 'THE END', stickerColor: 'sun' }
];

const ALL = '全部';
const CATEGORIES = [ALL, '日常隨拍', '活動紀錄', '人像'];
const CATEGORY_COLORS = { [ALL]: 'sun', '日常隨拍': 'mint', '活動紀錄': 'blue', '人像': 'pink' };
const ROTATIONS = [-1.8, 1.2, 0, 1.6, -0.9, 2, -1.3, 0.8, -2, 1.4, -0.6, 1.9];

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

function ratioParts(ratio) {
  const [w, h] = String(ratio || '1/1').split('/').map(Number);
  return (w > 0 && h > 0) ? [w, h] : [1, 1];
}

/** picsum 的網址結尾是 /寬/高，燈箱改用放大版；本地路徑則原樣回傳。 */
function fullSizeUrl(photo) {
  const [w, h] = ratioParts(photo.aspectRatio);
  if (!/picsum\.photos/.test(photo.url)) return photo.url;
  const scale = 1600 / Math.max(w, h);
  return photo.url.replace(/\/\d+\/\d+$/, `/${Math.round(w * scale)}/${Math.round(h * scale)}`);
}

/* ── 分類按鈕 ───────────────────────────────── */
function renderFilters() {
  filters.innerHTML = CATEGORIES.map((name) => {
    const count = name === ALL ? PHOTOS.length : PHOTOS.filter((p) => p.category === name).length;
    return `<button type="button" class="filter-btn" data-filter="${escapeHtml(name)}" data-color="${CATEGORY_COLORS[name] || 'sun'}"
      aria-pressed="${name === state.filter}">${escapeHtml(name)}<span class="filter-btn__count">${count}</span></button>`;
  }).join('');
}

/* ── 卡片 ───────────────────────────────────── */
function cardHtml(photo, order) {
  const [w, h] = ratioParts(photo.aspectRatio);
  const rot = ROTATIONS[order % ROTATIONS.length];
  const tape = photo.tape ? `<span class="tape${photo.tapeSide === 'right' ? ' tape--right' : ''}" aria-hidden="true"></span>` : '';
  const sticker = photo.sticker
    ? `<span class="sticker sticker--${photo.stickerColor || 'sun'}" aria-hidden="true">${escapeHtml(photo.sticker)}</span>`
    : '';

  return `
    <article class="neo-card" role="button" tabindex="0"
      data-id="${escapeHtml(photo.id)}" data-cat="${escapeHtml(photo.category)}"
      style="--rot:${rot}deg" aria-label="放大檢視：${escapeHtml(photo.title)}">
      ${tape}
      <div class="neo-card__media" style="aspect-ratio:${w}/${h}" data-label="${escapeHtml(photo.title)}">
        <img src="${escapeHtml(photo.url)}" alt="${escapeHtml(photo.title)}"
          width="${w}" height="${h}" loading="lazy" decoding="async">
      </div>
      ${sticker}
      <div class="neo-card__body">
        <h3 class="neo-card__title">${escapeHtml(photo.title)}</h3>
        <span class="neo-card__cat">${escapeHtml(photo.category)}</span>
      </div>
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
    // 圖片載入失敗時（例如離線、CDN 被擋）留下一張有設計感的替代卡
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
        // 重新觸發進場動畫
        void card.offsetWidth;
        card.style.animationDelay = `${appearing * 32}ms`;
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

  lbImage.src = fullSizeUrl(photo);
  lbImage.alt = photo.title;
  lbCounter.textContent = `${String(state.index + 1).padStart(2, '0')} / ${String(state.visible.length).padStart(2, '0')}`;
  lbTitle.textContent = photo.title;
  lbCategory.textContent = photo.category;
  lbCaption.textContent = photo.caption || '';

  // 先預載前後各一張，翻頁更順
  [state.index + 1, state.index - 1].forEach((i) => {
    const next = state.visible[(i + state.visible.length) % state.visible.length];
    if (next && next.id !== photo.id) {
      const preload = new Image();
      preload.src = fullSizeUrl(next);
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
