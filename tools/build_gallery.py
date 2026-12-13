# -*- coding: utf-8 -*-
r"""
Build the polaroid photo wall from a folder of photos and inject it into
index.html.

Usage:
    python tools/build_gallery.py
    python tools/build_gallery.py --source "C:\path\to\photos"

Put new photos in the source folder (default: Desktop\photo), run the script,
then commit + push. Re-running replaces the gallery instead of duplicating it.

The generated block is delimited by:
    <!-- gallery:start --> ... <!-- gallery:end -->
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

try:  # optional: lets the script read HEIC/HEIF straight from iPhone exports
    import pillow_heif

    pillow_heif.register_heif_opener()
except ImportError:
    pass

MARK_START = "<!-- gallery:start -->"
MARK_END = "<!-- gallery:end -->"
SUPPORTED = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif", ".tif", ".tiff", ".heic", ".heif"}
TILTS = [-1.6, 1.1, -0.7, 1.7, -1.2, 0.8, -1.9, 1.3, -0.5, 1.5, -1.0, 0.6]
FLOAT_AMPS = [6.0, 5.0, 7.0, 5.5, 6.5, 5.0, 6.8, 5.4, 6.2, 4.8, 7.0, 5.8]
FLOAT_DURS = [5.2, 6.4, 5.6, 6.8, 4.9, 6.6, 5.4, 6.2, 5.8, 6.9, 5.1, 6.5]
FULL_EDGE = 1600
THUMB_EDGE = 720
THUMB_SMALL_EDGE = 360
# Matches the CSS: 3 columns on desktop (card max-width 340px), 2 on phones.
IMG_SIZES = "(max-width: 720px) 45vw, (max-width: 1080px) 30vw, 340px"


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


def build_block(entries: list[dict]) -> str:
    figs = []
    for i, e in enumerate(entries):
        tilt = TILTS[i % len(TILTS)]
        amp = FLOAT_AMPS[i % len(FLOAT_AMPS)]
        dur = FLOAT_DURS[i % len(FLOAT_DURS)]
        delay = -round((i * 1.13 + 0.6) % 8.0, 2)
        alt = html.escape(f"班級照片 {i + 1:02d}", quote=True)
        figs.append(
            f'      <figure class="polaroid" style="--tilt:{tilt}deg; --float-amp:{amp:g}px; --float-duration:{dur:g}s; --float-delay:{delay:g}s" data-full="assets/photos/{e["full"]}">'
            f'<img src="assets/photos/thumbs/{e["thumb"]}"'
            f' srcset="assets/photos/thumbs-sm/{e["small"]} {e["sw"]}w, assets/photos/thumbs/{e["thumb"]} {e["w"]}w"'
            f' sizes="{IMG_SIZES}"'
            f' alt="{alt}" width="{e["w"]}" height="{e["h"]}" loading="lazy" decoding="async">'
            f"</figure>"
        )
    figures = "\n".join(figs)
    count = len(entries)
    return f"""{MARK_START}
    <section class="gallery" aria-label="班級照片">
      <div class="wall">
        <div class="wall-grid" data-count="{count}">
{figures}
        </div>
      </div>
    </section>
{MARK_END}"""


def inject(index_path: Path, block: str, count: int) -> None:
    text = index_path.read_text(encoding="utf-8")
    if MARK_START not in text or MARK_END not in text:
        raise SystemExit("Could not find gallery markers in index.html.")
    text = re.sub(
        re.escape(MARK_START) + r".*?" + re.escape(MARK_END),
        lambda _m: block,
        text,
        count=1,
        flags=re.S,
    )
    index_path.write_text(text, encoding="utf-8", newline="")


def main() -> None:
    repo = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", default=str(Path.home() / "Desktop" / "photo"))
    args = parser.parse_args()

    source = Path(args.source)
    if not source.is_dir():
        sys.exit(f"Source folder not found: {source}")

    images = collect_images(source)
    if not images:
        sys.exit(f"No supported photos in {source}")

    photos_dir = repo / "assets" / "photos"
    thumbs_dir = photos_dir / "thumbs"
    small_dir = photos_dir / "thumbs-sm"
    photos_dir.mkdir(parents=True, exist_ok=True)
    thumbs_dir.mkdir(parents=True, exist_ok=True)
    small_dir.mkdir(parents=True, exist_ok=True)
    for folder in (photos_dir, thumbs_dir, small_dir):
        for pattern in ("photo-*.jpg", "moment-*.jpg"):
            for old in folder.glob(pattern):
                old.unlink()

    entries = []
    skipped = []
    width = max(2, len(str(len(images))))
    for i, src in enumerate(images, start=1):
        name = f"photo-{i:0{width}d}.jpg"
        try:
            with Image.open(src) as im:
                rgb = flatten_rgb(im)
                sw, sh = save_variant(rgb, small_dir / name, THUMB_SMALL_EDGE, 76)
                tw, th = save_variant(rgb, thumbs_dir / name, THUMB_EDGE, 78)
                save_variant(rgb, photos_dir / name, FULL_EDGE, 84)
        except Exception as exc:  # noqa: BLE001
            skipped.append((src.name, str(exc)))
            continue
        entries.append({"full": name, "thumb": name, "small": name, "sw": sw, "w": tw, "h": th})

    if not entries:
        sys.exit("No photos could be read.")

    inject(repo / "index.html", build_block(entries), len(entries))
    print(f"Added {len(entries)} photos from {source}")
    for name, err in skipped:
        print(f"  skipped {name}: {err}")


if __name__ == "__main__":
    main()
