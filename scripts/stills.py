"""Take the picture of every stop that stands in where the 3D room can't run (public/stills).

    npm run dev                         (in another window)
    pip install playwright pillow
    python scripts/stills.py [url] [stop ids...]

Needs a computer with a graphics chip and Google Chrome. CHROME can point at another Chromium.
"""
import io, os, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image

url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5173/"
only = sys.argv[2:]
out = Path(__file__).parent.parent / "public" / "stills"
out.mkdir(exist_ok=True)
chrome = os.environ.get("CHROME")
with sync_playwright() as p:
    b = p.chromium.launch(**({"executable_path": chrome} if chrome else {"channel": "chrome"}), args=["--headless=new", "--use-angle=metal" if sys.platform == "darwin" else "--enable-gpu", "--enable-gpu", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1200, "height": 1200})
    pg.goto(url + "?still")
    pg.add_style_tag(content="#root > :not(#canvas-container) { display: none !important; }")
    pg.wait_for_function("document.documentElement.dataset.full", timeout=60000)
    time.sleep(5)
    ids = pg.evaluate("window.__stops")
    for i, name in enumerate(ids):
        if only and name not in only:
            continue
        pg.evaluate(f"__tour.getState().go({i})")
        time.sleep({'launches': 8.5, 'loop': 5, 'schumi': 5}.get(name, 4.2))
        Image.open(io.BytesIO(pg.screenshot())).convert("RGB").save(out / f"{name}.webp", quality=80, method=6)
        print(name, (out / f"{name}.webp").stat().st_size // 1024, "KB")
    b.close()
