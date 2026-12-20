"""Makes small list pictures for the blogs page (img/thumbs/*.jpg).

    python tools/make-thumbs.py

Reads assets/js/blogs-data.js (run tools/build-blog-index.mjs first so every post
has its "image"), and for each post without a thumbnail yet, crops its picture
to 4:3 and saves a 360x270 JPEG. Thumbnails no post uses any more are removed. Needs Pillow:  pip install pillow
publish.mjs runs this for you when Python and Pillow are available.
"""
import hashlib
import json
import os
import re
import sys
from urllib.parse import unquote

from PIL import Image, ImageOps

ROOT = os.getcwd()
SIZE = (360, 270)


def thumb_name(image):
    # Must match thumbName() in build-blog-index.mjs.
    return hashlib.sha1(str(image).encode("utf-8")).hexdigest()[:12]


def main():
    text = open(os.path.join(ROOT, "assets", "js", "blogs-data.js"), encoding="utf-8").read()
    posts = json.loads(re.search(r"=\s*(\[[\s\S]*\]);?\s*$", text).group(1))
    out_dir = os.path.join(ROOT, "img", "thumbs")
    os.makedirs(out_dir, exist_ok=True)
    made = 0
    wanted = set()
    for post in posts:
        image = post.get("image")
        if not image:
            continue
        target = os.path.join(out_dir, thumb_name(image) + ".jpg")
        wanted.add(os.path.basename(target))
        if os.path.exists(target):
            continue
        source = os.path.join(ROOT, *unquote(image).split("/"))
        try:
            with Image.open(source) as im:
                im = ImageOps.exif_transpose(im)
                if im.mode in ("RGBA", "LA", "P"):
                    im = im.convert("RGBA")
                    bg = Image.new("RGB", im.size, "white")
                    bg.paste(im, mask=im.split()[-1])
                    im = bg
                else:
                    im = im.convert("RGB")
                ImageOps.fit(im, SIZE, Image.LANCZOS, centering=(0.5, 0.45)).save(
                    target, "JPEG", quality=80, optimize=True, progressive=True)
                made += 1
        except Exception as exc:  # keep going; the list falls back to the full picture
            print(f"! Could not make a thumbnail for {post['title']}: {exc}", file=sys.stderr)
    removed = 0
    for name in os.listdir(out_dir):
        if name.endswith(".jpg") and name not in wanted:
            try:
                os.remove(os.path.join(out_dir, name))
                removed += 1
            except OSError:
                pass
    print(f"make-thumbs: created {made}, removed {removed} unused thumbnail(s).")


if __name__ == "__main__":
    main()
