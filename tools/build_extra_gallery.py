# -*- coding: utf-8 -*-
"""
Build the "extra moments" polaroid gallery from a folder of photos and inject it
into sssh16th301/index.html (right before the closing section).

Usage:
    python tools/build_extra_gallery.py
    python tools/build_extra_gallery.py --source "C:\\path\\to\\photos"
    python tools/build_extra_gallery.py --title "更多日常" --kicker "MORE MOMENTS"

The generated block is delimited by:
    <!-- extra-photos:start --> ... <!-- extra-photos:end -->
so re-running replaces it instead of duplicating.
"""

from __future__ import annotations

import argparse
import html
import re
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Pillow is required: pip install pillow")

MARK_START = "<!-- extra-photos:start -->"
MARK_END = "<!-- extra-photos:end -->"
SUPPORTED = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif", ".tif", ".tiff"}

TILTS = [-1.6, 1.1, -0.7, 1.7, -1.2, 0.8, -1.9, 1.3, -0.5, 1.5, -1.0, 0.6]
FULL_EDGE = 1600
THUMB_EDGE = 720


def natural_key(path: Path):
    parts = re.split(r"(\d+)", path.name.lower())
    return [int(p) if p.isdigit() else p for p in parts]


def collect_images(source: Path) -> list[Path]:
    files = [
        p for p in source.iterdir()
        if p.is_file() and p.suffix.lower() in SUPPORTED and not p.name.startswith(".")
    ]
    return sorted(files, key=natural_key)


def flatten_rgb(img: Image.Image) -> Image.Image:
    img = ImageOps.exif_transpose(img)
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        img = img.convert("RGBA")
        bg = Image.new("RGB", img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[-1])
        return bg
    return img.convert("RGB")


def save_variant(img: Image.Image, dest: Path, max_edge: int, quality: int) -> tuple[int, int]:
    out = img.copy()
    out.thumbnail((max_edge, max_edge), Image.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    out.save(dest, "JPEG", quality=quality, optimize=True, progressive=True)
    return out.size


def build_figures(entries: list[dict], start_index: int) -> str:
    chunks = []
    for i, e in enumerate(entries):
        tilt = TILTS[(start_index + i) % len(TILTS)]
        alt = html.escape(f"班級照片 {start_index + i + 1:02d}", quote=True)
        chunks.append(
            f'<figure class="extra-polaroid" style="--tilt:{tilt}deg" '
            f'data-full="assets/photos/{e["full"]}">'
            f'<img src="assets/photos/thumbs/{e["thumb"]}" alt="{alt}" '
            f'width="{e["w"]}" height="{e["h"]}" loading="lazy" decoding="async">'
            f"</figure>"
        )
    return "\n".join(chunks)


def build_block(entries: list[dict], kicker: str, title: str) -> str:
    kicker_html = html.escape(kicker)
    title_html = html.escape(title)
    figures = build_figures(entries, 0)
    count = len(entries)
    dense = " extra-gallery--dense" if count >= 9 else ""
    return f"""{MARK_START}
<section class="extra-gallery extra-gallery--pending{dense}" id="extraGallery" aria-label="更多日常">
  <div class="extra-gallery-head">
    <h2 class="extra-gallery-title">{title_html}</h2>
    <p class="extra-gallery-kicker">{kicker_html}</p>
  </div>
  <div class="extra-gallery-grid">
{figures}
  </div>
</section>
<div class="extra-lightbox" id="extraLightbox" role="dialog" aria-modal="true" aria-label="照片放大瀏覽" hidden>
  <button class="extra-lb-close" type="button" aria-label="關閉">×</button>
  <button class="extra-lb-prev" type="button" aria-label="上一張">‹</button>
  <img class="extra-lb-img" alt="">
  <button class="extra-lb-next" type="button" aria-label="下一張">›</button>
</div>
<style>
.extra-gallery{{position:relative;width:100%;margin:10px 0 0;padding:26px 2px 10px;visibility:hidden;}}
.extra-gallery--placed{{visibility:visible;}}
.extra-gallery-head{{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:0 2px 18px;}}
.extra-gallery-kicker{{margin:0;font-family:"Noto Sans TC","Noto Sans TC Placeholder",sans-serif;font-size:12px;font-weight:700;letter-spacing:.04em;color:#263f30;}}
.extra-gallery-title{{margin:0;font-family:"Great Vibes",cursive;font-size:42px;font-weight:400;line-height:1.05;color:#8f397c;}}
.extra-gallery-grid{{columns:2;column-gap:14px;}}
.extra-polaroid{{break-inside:avoid;-webkit-column-break-inside:avoid;page-break-inside:avoid;margin:0 0 16px;padding:9px 9px 40px;background:#fff;box-shadow:0 10px 22px rgba(0,0,0,.16),0 3px 8px rgba(0,0,0,.10);transform:rotate(var(--tilt,0deg));transition:transform .25s ease,box-shadow .25s ease;cursor:zoom-in;}}
.extra-polaroid img{{display:block;width:100%;height:auto;background:#ececec;}}
.extra-polaroid:hover{{transform:rotate(0deg) translateY(-3px);box-shadow:0 16px 30px rgba(0,0,0,.20),0 5px 12px rgba(0,0,0,.12);}}
.extra-polaroid:focus-within{{transform:rotate(0deg) translateY(-3px);}}
@media (min-width:810px){{.extra-gallery-grid{{columns:3;column-gap:18px;}}}}
@media (min-width:1200px){{.extra-gallery--dense .extra-gallery-grid{{columns:4;column-gap:22px;}}}}
@media (max-width:809.98px){{.extra-polaroid{{padding:7px 7px 30px;margin-bottom:12px;}}.extra-gallery-title{{font-size:36px;}}}}
.extra-lightbox{{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(20,22,19,.94);}}
.extra-lightbox[hidden]{{display:none;}}
.extra-lb-img{{max-width:94vw;max-height:88vh;width:auto;height:auto;object-fit:contain;background:#111;box-shadow:0 18px 50px rgba(0,0,0,.5);}}
.extra-lb-close,.extra-lb-prev,.extra-lb-next{{position:absolute;display:flex;align-items:center;justify-content:center;border:0;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;border-radius:999px;line-height:1;transition:background .2s;}}
.extra-lb-close:hover,.extra-lb-prev:hover,.extra-lb-next:hover{{background:rgba(255,255,255,.24);}}
.extra-lb-close{{top:16px;right:16px;width:42px;height:42px;font-size:26px;}}
.extra-lb-prev,.extra-lb-next{{top:50%;width:46px;height:46px;font-size:30px;transform:translateY(-50%);}}
.extra-lb-prev{{left:12px;}}.extra-lb-next{{right:12px;}}
body.extra-lb-open{{overflow:hidden;}}
@media (max-width:600px){{.extra-lb-prev,.extra-lb-next{{width:38px;height:38px;font-size:24px;}}.extra-lb-close{{width:38px;height:38px;font-size:22px;}}}}
</style>
<script>
(function () {{
  var section = document.getElementById('extraGallery');
  if (!section) return;
  function place() {{
    var wall = document.querySelector('[data-framer-name="青春照片牆"]');
    if (!wall || !wall.parentElement) return false;
    if (section.parentElement !== wall.parentElement || section.previousElementSibling !== wall) {{
      wall.after(section);
    }}
    section.classList.add('extra-gallery--placed');
    return true;
  }}
  function hydrated() {{
    var main = document.getElementById('main');
    if (!main) return false;
    var key = Object.keys(main).filter(function (k) {{ return k.indexOf('__reactContainer$') === 0; }})[0];
    var fiber = key && main[key];
    return !!(fiber && fiber.memoizedState && fiber.memoizedState.isDehydrated === false);
  }}
  var started = Date.now(), placed = false;
  function boot() {{
    if (!placed && hydrated() && place()) {{
      placed = true;
      var root = document.getElementById('main');
      if (window.MutationObserver && root) {{
        var scheduled = false;
        new MutationObserver(function () {{
          if (scheduled) return;
          scheduled = true;
          requestAnimationFrame(function () {{ scheduled = false; place(); }});
        }}).observe(root, {{ childList: true, subtree: true }});
      }}
      return;
    }}
    if (!placed && Date.now() - started < 15000) setTimeout(boot, 100);
  }}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}})();
</script>
<script>
(function () {{
  var box = document.getElementById('extraLightbox');
  if (!box) return;
  var img = box.querySelector('.extra-lb-img');
  var closeBtn = box.querySelector('.extra-lb-close');
  var prevBtn = box.querySelector('.extra-lb-prev');
  var nextBtn = box.querySelector('.extra-lb-next');
  var figures = Array.prototype.slice.call(document.querySelectorAll('.extra-polaroid'));
  var items = figures.map(function (f) {{
    var im = f.querySelector('img');
    return {{ full: f.getAttribute('data-full'), alt: im ? im.getAttribute('alt') : '' }};
  }});
  var index = 0;
  var lastFocus = null;

  function show(i) {{
    if (!items.length) return;
    index = (i + items.length) % items.length;
    img.src = items[index].full;
    img.alt = items[index].alt || '';
  }}
  function open(i) {{
    lastFocus = document.activeElement;
    show(i);
    box.hidden = false;
    document.body.classList.add('extra-lb-open');
    closeBtn.focus();
  }}
  function close() {{
    box.hidden = true;
    img.removeAttribute('src');
    document.body.classList.remove('extra-lb-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }}
  function isOpen() {{ return !box.hidden; }}

  figures.forEach(function (f, i) {{
    f.setAttribute('tabindex', '0');
    f.setAttribute('role', 'button');
    f.addEventListener('click', function () {{ open(i); }});
    f.addEventListener('keydown', function (e) {{
      if (e.key === 'Enter' || e.key === ' ') {{ e.preventDefault(); open(i); }}
    }});
  }});
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', function () {{ show(index - 1); }});
  nextBtn.addEventListener('click', function () {{ show(index + 1); }});
  box.addEventListener('click', function (e) {{
    if (e.target === box) close();
  }});
  document.addEventListener('keydown', function (e) {{
    if (!isOpen()) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
  }});
}})();
</script>
{MARK_END}"""


def inject(index_path: Path, block: str) -> bool:
    text = index_path.read_text(encoding="utf-8")

    # Remove any previous generated block, wherever it ended up.
    text = re.sub(re.escape(MARK_START) + r".*?" + re.escape(MARK_END) + r"\s*", "", text, count=1, flags=re.S)

    # Keep the block outside #main: Framer's hydration removes foreign nodes
    # inside its React root. A small script moves it under the photo wall once
    # hydration has finished.
    pos = text.rfind("</body>")
    if pos < 0:
        raise SystemExit("Could not find </body> to insert the gallery.")
    text = text[:pos] + block + "\n" + text[pos:]

    index_path.write_text(text, encoding="utf-8", newline="")
    return True


def main() -> None:
    repo = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", default=str(Path.home() / "Desktop" / "photo"))
    parser.add_argument("--kicker", default="更多日常 / MORE MOMENTS")
    parser.add_argument("--title", default="little moments")
    args = parser.parse_args()

    source = Path(args.source)
    if not source.is_dir():
        sys.exit(f"Source folder not found: {source}")

    images = collect_images(source)
    if not images:
        sys.exit(f"No supported photos in {source}")

    photos_dir = repo / "assets" / "photos"
    thumbs_dir = photos_dir / "thumbs"
    photos_dir.mkdir(parents=True, exist_ok=True)
    thumbs_dir.mkdir(parents=True, exist_ok=True)
    for old in list(photos_dir.glob("moment-*.jpg")) + list(thumbs_dir.glob("moment-*.jpg")):
        old.unlink()

    entries = []
    skipped = []
    width = max(2, len(str(len(images))))
    for i, src in enumerate(images, start=1):
        name = f"moment-{i:0{width}d}.jpg"
        dest = photos_dir / name
        thumb_dest = thumbs_dir / name
        try:
            with Image.open(src) as im:
                rgb = flatten_rgb(im)
                tw, th = save_variant(rgb, thumb_dest, THUMB_EDGE, 78)
                save_variant(rgb, dest, FULL_EDGE, 84)
        except Exception as exc:  # noqa: BLE001
            skipped.append((src.name, str(exc)))
            continue
        entries.append({"full": name, "thumb": name, "w": tw, "h": th})

    if not entries:
        sys.exit("None of the photos could be read. HEIC files need a Pillow HEIF plugin.")

    block = build_block(entries, args.kicker, args.title)
    inject(repo / "index.html", block)

    print(f"Added {len(entries)} photos from {source}")
    print(f"  thumbnails: {thumbs_dir}")
    print(f"  full size : {photos_dir}")
    print("  index.html updated")
    for name, err in skipped:
        print(f"  skipped {name}: {err}")


if __name__ == "__main__":
    main()
