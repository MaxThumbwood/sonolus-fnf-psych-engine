#!/usr/bin/env python3
"""Append user-provided character/stage images to the built-in Sonolus skin.

No source images are downloaded by this script. Only package artwork for which
one has the rights appropriate to the intended distribution.
"""
from __future__ import annotations
import argparse
import gzip
import json
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SPRITES = [
    ('gf-a.png', 'FNF_GF_A'), ('gf-b.png', 'FNF_GF_B'),
    ('bf-idle.png', 'FNF_BF_IDLE'), ('bf-left.png', 'FNF_BF_LEFT'),
    ('bf-down.png', 'FNF_BF_DOWN'), ('bf-up.png', 'FNF_BF_UP'),
    ('bf-right.png', 'FNF_BF_RIGHT'), ('dad-idle.png', 'FNF_DAD_IDLE'),
    ('dad-left.png', 'FNF_DAD_LEFT'), ('dad-down.png', 'FNF_DAD_DOWN'),
    ('dad-up.png', 'FNF_DAD_UP'), ('dad-right.png', 'FNF_DAD_RIGHT'),
]
TRANSFORM = {f'{axis}{i}': {f'{axis}{i}': 1} for i in range(1, 5) for axis in ('x', 'y')}

def build(source: Path, out: Path) -> None:
    required = ['stage.png', *(name for name, _ in SPRITES)]
    missing = [name for name in required if not (source / name).is_file()]
    if missing:
        raise ValueError('Missing required PNG files: ' + ', '.join(missing))
    base_data = json.loads(gzip.decompress((ROOT / 'assets/skin/fnf-classic-data.gz').read_bytes()))
    base = Image.open(ROOT / 'assets/skin/fnf-classic-texture.png').convert('RGBA')
    if base.width > 1024 or base.height > 1024:
        raise ValueError('The base skin no longer fits the reserved 1024x1024 region')
    names = {entry['name'] for entry in base_data['sprites']}
    if any(name in names for name in ['FNF_STAGE', *(n for _, n in SPRITES)]):
        raise ValueError('Base skin already contains stage sprites')
    atlas = Image.new('RGBA', (2048, 2048), (0, 0, 0, 0))
    atlas.paste(base, (0, 0))
    entries = list(base_data['sprites'])
    def insert(filename: str, name: str, x: int, y: int, w: int, h: int) -> None:
        image = Image.open(source / filename).convert('RGBA')
        # Contain avoids distorting source frames; transparent margins are retained.
        fitted = ImageOps.contain(image, (w, h), Image.Resampling.LANCZOS)
        cell = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        cell.alpha_composite(fitted, ((w - fitted.width) // 2, (h - fitted.height) // 2))
        atlas.paste(cell, (x, y))
        entries.append({'name': name, 'x': x, 'y': y, 'w': w, 'h': h, 'transform': TRANSFORM})
    insert('stage.png', 'FNF_STAGE', 1024, 0, 1024, 576)
    for index, (filename, name) in enumerate(SPRITES):
        insert(filename, name, 1024 + (index % 4) * 256, 608 + (index // 4) * 256, 256, 256)
    out.mkdir(parents=True, exist_ok=True)
    atlas.save(out / 'fnf-stage-texture.png', 'PNG', optimize=True)
    base_data.update(width=2048, height=2048, sprites=entries)
    (out / 'fnf-stage-data.gz').write_bytes(gzip.compress(json.dumps(base_data, separators=(',', ':')).encode(), mtime=0))
    print(f'Built {len(SPRITES) + 1} stage sprites in {out}')

def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--images', type=Path, required=True, help='Directory with prepared PNG frames')
    parser.add_argument('--output', type=Path, required=True, help='Output directory (keep private if needed)')
    args = parser.parse_args()
    try:
        build(args.images, args.output)
    except (ValueError, OSError) as exc:
        parser.exit(1, f'Error: {exc}\n')

if __name__ == '__main__':
    main()
