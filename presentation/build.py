#!/usr/bin/env python3
"""Build las-presentation.html from deck.src.html by inlining the render images.

Usage: python3 presentation/build.py
"""
import base64
from pathlib import Path

HERE = Path(__file__).resolve().parent
PLACEHOLDERS = {
    "__RENDER__": HERE / "images" / "las-kit-render.jpg",
    "__SYSTEM__": HERE / "images" / "las-multikit-render.jpg",
}


def data_uri(path: Path) -> str:
    mime = "image/jpeg" if path.suffix.lower() in {".jpg", ".jpeg"} else f"image/{path.suffix[1:].lower()}"
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode("ascii")


def main() -> None:
    html = (HERE / "deck.src.html").read_text(encoding="utf-8")
    for token, path in PLACEHOLDERS.items():
        if token not in html:
            raise SystemExit(f"placeholder {token} missing from deck.src.html")
        html = html.replace(token, data_uri(path))
    out = HERE / "las-presentation.html"
    out.write_text(html, encoding="utf-8")
    print(f"wrote {out.relative_to(HERE.parent)} ({out.stat().st_size / 1024:.0f} KiB)")


if __name__ == "__main__":
    main()
