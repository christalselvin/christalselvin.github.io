import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    exe = os.getenv("BROWSER_BIN")
    browser = p.chromium.launch(**({"executable_path": exe} if exe else {"channel": "chrome"}))
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(Path("index.html").resolve().as_uri())
    page.set_default_timeout(3000)
    page.emulate_media(reduced_motion="reduce")
    for width in (320, 360, 768, 830, 1366):
        page.set_viewport_size({"width": width, "height": 860})
        assert page.locator(".project").count() == 8
        page.locator("nav a").first.click()
        assert page.url.endswith("#work")
        for i, project in enumerate(page.locator(".project").all()):
            project.locator("button").click()
            title = page.locator("#current").inner_text()
            assert title and title == project.locator("h3 a").inner_text().strip()
            assert page.locator("#pick").input_value() == str(i)
            assert page.locator("#source").get_attribute("href") == project.locator("a").get_attribute("href")
            assert page.locator("#play").inner_text().endswith("Play")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
            for j in range(4):
                assert page.locator(".stage").nth(j).get_attribute("aria-current") == "true"
                assert page.locator("#explain").inner_text()
                page.locator("#next").click()
        page.locator("#pick").select_option("4")
        page.locator("#workflow").screenshot(path=f"workflow-{width}.png")
        page.screenshot(path=f"portfolio-{width}.png", full_page=True)
        print(width, "passed")
    page.emulate_media(reduced_motion="no-preference")
    page.locator("#demo").click()
    page.locator(".stage").nth(1).locator("strong").wait_for()
    page.wait_for_function("document.querySelectorAll('.past').length === 1", timeout=8000)
    page.locator("#play").click()
    assert not page.locator("body.running").count()
    page.locator(".stage").last.click()
    assert "Replay" in page.locator("#play").inner_text()
    assert not errors, errors
    browser.close()
