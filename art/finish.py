"""Turns a render into a card picture: a soft glow, 480x360, WebP under 15 KB."""
import io
from PIL import Image, ImageChops, ImageFilter

LIMIT = 14_900


def finish(png, webp):
    im = Image.open(png).convert("RGB").resize((480, 360), Image.LANCZOS)
    glow = im.resize((240, 180), Image.BOX).point(lambda v: max(0, v - 150) * 2).filter(ImageFilter.GaussianBlur(9))
    im = ImageChops.screen(im, glow.resize(im.size, Image.BICUBIC).point(lambda v: int(v * 0.32)))
    for quality in range(90, 4, -4):
        data = io.BytesIO()
        im.save(data, "WEBP", quality=quality, method=6)
        if data.tell() <= LIMIT:
            with open(webp, "wb") as f:
                f.write(data.getvalue())
            return data.tell()
    raise ValueError(f"{png} does not fit in {LIMIT} bytes")
