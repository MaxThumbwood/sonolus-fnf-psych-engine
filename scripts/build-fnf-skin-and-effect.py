import gzip
import json
import os
import zipfile
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FNF_ASSETS = "/home/antigravity/MaxThumbwood/Funky-Beat/assets"
SKIN_OUT = os.path.join(ROOT, "assets", "skin")
EFFECT_OUT = os.path.join(ROOT, "assets", "effect")
os.makedirs(SKIN_OUT, exist_ok=True)
os.makedirs(EFFECT_OUT, exist_ok=True)

W, H = 1024, 1024
atlas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
sprites = []

IDENTITY_TRANSFORM = {
    "x1": {"x1": 1}, "y1": {"y1": 1},
    "x2": {"x2": 1}, "y2": {"y2": 1},
    "x3": {"x3": 1}, "y3": {"y3": 1},
    "x4": {"x4": 1}, "y4": {"y4": 1},
}

def add_sprite(name, x, y, w, h):
    sprites.append({
        "name": name,
        "x": x,
        "y": y,
        "w": w,
        "h": h,
        "transform": IDENTITY_TRANSFORM,
    })

def paste_png(path, x, y, size=256, rotate_deg=0):
    im = Image.open(path).convert("RGBA")
    if rotate_deg:
        im = im.rotate(rotate_deg, resample=Image.BICUBIC, expand=False)
    if im.size != (size, size):
        im = im.resize((size, size), Image.LANCZOS)
    atlas.paste(im, (x, y), im)
    return im

# Row 0: Original FNF Colored Arrows (Left=0 Purple, Down=1 Cyan, Up=2 Green, Right=3 Red)
paste_png(os.path.join(FNF_ASSETS, "skin-fnf-0-note-0.png"), 0, 0)
add_sprite("#NOTE_HEAD_PURPLE", 2, 2, 252, 252)

paste_png(os.path.join(FNF_ASSETS, "skin-fnf-1-note-0.png"), 256, 0)
add_sprite("#NOTE_HEAD_CYAN", 258, 2, 252, 252)

paste_png(os.path.join(FNF_ASSETS, "skin-fnf-2-note-0.png"), 512, 0)
add_sprite("#NOTE_HEAD_GREEN", 514, 2, 252, 252)

paste_png(os.path.join(FNF_ASSETS, "skin-fnf-3-note-0.png"), 768, 0)
add_sprite("#NOTE_HEAD_RED", 770, 2, 252, 252)

# Row 1: Original FNF Grey Idle Receptor (pointing UP) + Confirm Arrows (all normalized to point UP for Stage rotation)
# PIL rotate() is counter-clockwise:
#   Left -> Up: -90 deg (clockwise 90)
#   Down -> Up: 180 deg
#   Up -> Up: 0 deg
#   Right -> Up: +90 deg (CCW 90)
paste_png(os.path.join(FNF_ASSETS, "skin-fnf-2-idle-0.png"), 0, 256)
add_sprite("#DIRECTIONAL_MARKER_NEUTRAL", 2, 258, 252, 252)

paste_png(os.path.join(FNF_ASSETS, "skin-fnf-0-confirm-0.png"), 256, 256, rotate_deg=-90)
add_sprite("#DIRECTIONAL_MARKER_PURPLE", 258, 258, 252, 252)

paste_png(os.path.join(FNF_ASSETS, "skin-fnf-1-confirm-0.png"), 512, 256, rotate_deg=180)
add_sprite("#DIRECTIONAL_MARKER_CYAN", 514, 258, 252, 252)

paste_png(os.path.join(FNF_ASSETS, "skin-fnf-2-confirm-0.png"), 768, 256, rotate_deg=0)
add_sprite("#DIRECTIONAL_MARKER_GREEN", 770, 258, 252, 252)

# Row 2: Right Confirm Arrow + Hurt Note Arrow + Sustain Beams & Caps
paste_png(os.path.join(FNF_ASSETS, "skin-fnf-3-confirm-0.png"), 0, 512, rotate_deg=90)
add_sprite("#DIRECTIONAL_MARKER_RED", 2, 514, 252, 252)

# Build dark-crimson Hurt Note arrow from Up arrow shape
hurt_src = Image.open(os.path.join(FNF_ASSETS, "skin-fnf-2-note-0.png")).convert("RGBA").resize((256, 256), Image.LANCZOS)
hurt_px = hurt_src.load()
for py in range(256):
    for px in range(256):
        r, g, b, a = hurt_px[px, py]
        if a > 10:
            lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255.0
            if lum > 0.72:
                hurt_px[px, py] = (255, 40, 40, a)
            else:
                hurt_px[px, py] = (int(60 + lum * 120), 12, 18, a)
atlas.paste(hurt_src, (256, 512), hurt_src)
add_sprite("#SIMULTANEOUS_MARKER_RED", 258, 514, 252, 252)

# Transparent 16x16 for #NOTE_SLOT and #NOTE_HEAD_NEUTRAL (so FNF receptors & hurt arrows stay crisp without generic circles)
add_sprite("#NOTE_SLOT", 512, 512, 16, 16)
add_sprite("#NOTE_HEAD_NEUTRAL", 512, 512, 16, 16)

# Sustain beams (64x128) and rounded end caps (64x64) in exact FNF colors
draw = ImageDraw.Draw(atlas)
sustain_specs = [
    ("PURPLE", (194, 75, 153), (242, 168, 218), 544),
    ("CYAN",   (0, 220, 255),  (180, 252, 255), 624),
    ("GREEN",  (18, 235, 10),  (175, 255, 170), 704),
    ("RED",    (249, 57, 63),  (255, 175, 180), 784),
]

for color_name, base_rgb, inner_rgb, sx in sustain_specs:
    # Seamless sustain body (64x128 at y=512)
    draw.rectangle([sx + 4, 512, sx + 60, 640], fill=(*base_rgb, 205))
    draw.rectangle([sx + 14, 512, sx + 50, 640], fill=(*inner_rgb, 215))
    draw.rectangle([sx + 4, 512, sx + 8, 640], fill=(255, 255, 255, 220))
    draw.rectangle([sx + 56, 512, sx + 60, 640], fill=(255, 255, 255, 220))
    add_sprite(f"#NOTE_CONNECTION_{color_name}_SEAMLESS", sx + 2, 514, 60, 124)

    # Rounded sustain tail end cap (64x64 at y=656)
    draw.rounded_rectangle([sx + 4, 656, sx + 60, 718], radius=24, fill=(*base_rgb, 225), outline=(255, 255, 255, 230), width=3)
    draw.rounded_rectangle([sx + 14, 664, sx + 50, 708], radius=16, fill=(*inner_rgb, 225))
    add_sprite(f"#NOTE_TAIL_{color_name}", sx + 2, 654, 60, 66)

# Row 3 (y=768): Stage lanes, borders, judgment line, and Psych Health Bar colors
def solid_box(name, x, y, w, h, rgba):
    draw.rectangle([x, y, x + w - 1, y + h - 1], fill=rgba)
    add_sprite(name, x + 1, y + 1, w - 2, h - 2)

solid_box("#LANE", 8, 776, 32, 32, (20, 18, 34, 150))
solid_box("#LANE_ALTERNATIVE", 48, 776, 32, 32, (34, 30, 56, 170))
solid_box("#STAGE_LEFT_BORDER", 88, 776, 16, 32, (120, 110, 175, 200))
solid_box("#STAGE_RIGHT_BORDER", 112, 776, 16, 32, (120, 110, 175, 200))
solid_box("#STAGE_MIDDLE", 136, 776, 32, 32, (10, 10, 16, 235))
solid_box("#JUDGMENT_LINE", 176, 776, 32, 16, (255, 255, 255, 110))
solid_box("#GRID_GREEN", 216, 776, 32, 32, (102, 255, 51, 255))     # Classic BF green health bar!
solid_box("#GRID_RED", 256, 776, 32, 32, (255, 24, 38, 255))       # Classic Opponent red health bar!
solid_box("#GRID_NEUTRAL", 296, 776, 32, 32, (210, 210, 230, 180))
solid_box("#GRID_YELLOW", 336, 776, 32, 32, (255, 220, 60, 220))
solid_box("#GRID_CYAN", 376, 776, 32, 32, (60, 230, 255, 220))

# Save atlas texture + gzipped SkinData JSON
tex_path = os.path.join(SKIN_OUT, "fnf-classic-texture.png")
atlas.save(tex_path, "PNG", optimize=True)

skin_data = {
    "width": W,
    "height": H,
    "interpolation": True,
    "sprites": sprites,
}
data_path = os.path.join(SKIN_OUT, "fnf-classic-data.gz")
with open(data_path, "wb") as f:
    f.write(gzip.compress(json.dumps(skin_data, separators=(",", ":")).encode("utf-8")))

# Create a crisp 256x256 4-arrow thumbnail for the FNF Classic Skin & Engine
thumb = Image.new("RGBA", (256, 256), (18, 14, 32, 255))
for idx, (tx, ty) in enumerate([(8, 8), (136, 8), (8, 136), (136, 136)]):
    im = Image.open(os.path.join(FNF_ASSETS, f"skin-fnf-{idx}-note-0.png")).convert("RGBA").resize((112, 112), Image.LANCZOS)
    thumb.paste(im, (tx, ty), im)
thumb_path = os.path.join(SKIN_OUT, "fnf-classic-thumb.png")
thumb.save(thumb_path, "PNG", optimize=True)

# Build authentic FNF / Psych Engine Effect pack (hitsound + missnote + stage)
sfx_dir = os.path.join(ROOT, "assets", "sfx")
effect_zip_path = os.path.join(EFFECT_OUT, "fnf-classic-audio.zip")
with zipfile.ZipFile(effect_zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
    zf.write(os.path.join(sfx_dir, "hitsound.mp3"), "hitsound.mp3")
    zf.write(os.path.join(sfx_dir, "missnote.mp3"), "missnote.mp3")
    zf.write(os.path.join(sfx_dir, "stage.mp3"), "stage.mp3")

effect_data = {
    "clips": [
        {"name": "#PERFECT", "filename": "hitsound.mp3"},
        {"name": "#GREAT", "filename": "hitsound.mp3"},
        {"name": "#GOOD", "filename": "hitsound.mp3"},
        {"name": "#HOLD", "filename": "hitsound.mp3"},
        {"name": "#MISS", "filename": "missnote.mp3"},
        {"name": "#STAGE", "filename": "stage.mp3"},
    ]
}
effect_data_path = os.path.join(EFFECT_OUT, "fnf-classic-data.gz")
with open(effect_data_path, "wb") as f:
    f.write(gzip.compress(json.dumps(effect_data, separators=(",", ":")).encode("utf-8")))

print("Built FNF Classic Skin:", os.path.getsize(tex_path), "B texture,", len(sprites), "sprites")
print("Built FNF Classic Effect:", os.path.getsize(effect_zip_path), "B audio zip")
