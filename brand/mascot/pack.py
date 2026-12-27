"""Ролики для страниц: python pack.py <куда> [Имя …]. Кадры frames/<Имя> (сцена 1200 px) → <имя>.mp4 (820 px) и лёгкие -s (420 px).

H.264 играет везде, но прозрачным не бывает, поэтому кадр сложен этажами: цвет, под ним непрозрачность, у speak ещё шесть ртов 3×2 на каждый кадр.
Цвет продолжен за край персонажа: иначе при сжатии по краю был бы тёмный ореол. Собирает этажи src/assets/src/js/mascot.js пакета skeeks-brand."""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

out, names = sys.argv[1], sys.argv[2:]
FILE = {'PointDown': 'point-down', 'PointUp': 'point-up'}
SIZE = 1200
BOX = tuple(round(v * SIZE / 480) for v in (36, 14, 446, 452))  # общий прямоугольник всех роликов


def spread(im):
    """Цвет за краем — ближайший цвет персонажа, дальше ровный зелёный."""
    base = Image.new('RGB', im.size, (125, 200, 60))
    alpha = im.getchannel('A')
    share = np.asarray(alpha).astype(np.float32)[..., None] / 255
    weighed = Image.fromarray((np.asarray(im.convert('RGB')) * share).astype(np.uint8))
    for radius in (24, 12, 6, 3):
        a = alpha.filter(ImageFilter.GaussianBlur(radius))
        soft = np.asarray(weighed.filter(ImageFilter.GaussianBlur(radius))).astype(np.float32)
        color = Image.fromarray(np.clip(soft / np.maximum(np.asarray(a).astype(np.float32)[..., None] / 255, 4e-3), 0, 255).astype(np.uint8))
        base.paste(color, (0, 0), a.point(lambda v: 0 if v < 12 else min(255, v * 6)))
    solid = im.getchannel('A').point(lambda v: 255 if v > 250 else 0)
    base.paste(im.convert('RGB'), (0, 0), solid)
    return base


def frame(name, k, width):
    height = round(width * 438 / 410 / 2) * 2
    im = Image.open(f'frames/{name}/{k:02d}.png').convert('RGBA').crop(BOX)
    parts = [spread(im).resize((width, height), Image.LANCZOS), im.getchannel('A').resize((width, height), Image.LANCZOS).convert('RGB')]
    total = height * 2
    if name == 'Speak':
        cell = round(width * .3278 * 438 * .1754 / (410 * .3278) / 2) * 2
        strip = Image.new('RGB', (width, cell * 2))
        for level in range(6):
            left, right = round(level % 3 * width / 3), round((level % 3 + 1) * width / 3)
            m = Image.open(f'frames/Mouth/{k:02d}-{level}.png').convert('RGB').resize((right - left, cell), Image.LANCZOS)
            strip.paste(m, (left, level // 3 * cell))
        parts.append(strip)
        total += cell * 2
    sheet = Image.new('RGB', (width, total))
    y = 0
    for p in parts:
        sheet.paste(p, (0, y))
        y += p.height
    return sheet


def encode(name, width, tail, quality):
    sheets = [frame(name, k, width) for k in range(48)]
    raw = b''.join(s.tobytes() for s in sheets)
    size = f'{sheets[0].width}x{sheets[0].height}'
    head = ['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', size, '-r', '24', '-i', '-',
            '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an']
    path = os.path.join(out, FILE.get(name, name.lower()) + tail)
    subprocess.run(head + ['-c:v', 'libx264', '-crf', str(quality), '-preset', 'veryslow', '-profile:v', 'high', '-g', '48', '-movflags', '+faststart', path + '.mp4'], input=raw, check=True)
    print(path, size, os.path.getsize(path + '.mp4') // 1024, 'КБ', flush=True)


for name in names or ['Idle', 'Hello', 'Listen', 'Think', 'Idea', 'Speak', 'Point', 'PointDown', 'PointUp']:
    encode(name, 820, '', 20)
    encode(name, 420, '-s', 21)
