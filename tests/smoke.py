"""Uji asap Kota Neon. Jalankan dari mana saja: python tests/smoke.py"""
import pathlib, sys
from playwright.sync_api import sync_playwright

index = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(index)
    page.wait_for_timeout(1500)
    page.click("#play")
    result = page.evaluate("""() => {
      const dt = 1 / 60;
      let bad = 0;
      for (let i = 0; i < 7200; i++) {
        update(dt); player.hp = 100;
        if (i % 60 === 0) for (const o of [player, ...cars, ...peds])
          if (!Number.isFinite(o.x + o.z) || solids.some(s => o.x > s.x0 && o.x < s.x1 && o.z > s.z0 && o.z < s.z1)) bad++;
      }
      heat = 0; player.car = null; player.x = HOME.door.x; player.z = HOME.door.z; running = true;
      interact(); const opened = houseOpen; const saved = saveAtHome(); closeHouse();
      return { bad, opened, saved, running };
    }""")
    browser.close()

print(result, errors)
ok = not errors and result["bad"] == 0 and result["opened"] and result["saved"] and result["running"]
print("LULUS" if ok else "GAGAL")
sys.exit(0 if ok else 1)
