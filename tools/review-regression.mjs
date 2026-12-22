// Run each check with a fresh Playwright page at the app root.
import assert from "node:assert/strict";

export const checks = {
  async R01(page) {
    const second = await page.context().newPage();
    second.on("dialog", d => d.accept());
    await page.locator("#seed").fill("flight-one");
    await page.locator("#seed").press("Enter");
    await second.goto(page.url());
    await page.bringToFront();
    await page.locator("#reference").click();
    await page.locator("#playback").selectOption({ label: "4×" });
    await page.locator("#launch").click();
    await page.locator("#outcome").waitFor({ timeout: 45000 });
    await page.reload();
    const best = await page.locator("#best").innerText();
    assert.equal(best, "1135");
    await second.bringToFront();
    await second.locator("#angle").press("ArrowRight");
    const angle = await second.locator("#angle").inputValue();
    await page.bringToFront();
    await page.reload();
    assert.equal(await page.locator("#best").innerText(), best);
    assert.match(await page.locator("#progress-copy").innerText(), /2 \/ 6/);
    assert.equal(await page.locator("#stage option").nth(1).isDisabled(), false);
    assert.equal(await page.locator("#angle").inputValue(), angle);
    page.removeAllListeners("dialog");
    page.once("dialog", d => d.accept());
    await page.locator("details:has(#clear) > summary").click();
    await page.locator("#clear").click();
    await second.locator("#angle").press("ArrowLeft");
    await second.close();
    await page.reload();
    assert.match(await page.locator("#progress-copy").innerText(), /1 \/ 6/);
    assert.equal(await page.locator("#best").innerText(), "—");
  },
  async R07(page) {
    await page.locator('#space').first().focus();
    await page.evaluate(() => {
      window.consumed = [];
      window.addEventListener("keydown", event => {
        if (event.key === "ArrowLeft" || event.code === "KeyR") window.consumed.push(event.defaultPrevented);
      });
    });
    await page.keyboard.press("Alt+ArrowLeft");
    await page.keyboard.press("Control+ArrowLeft");
    await page.keyboard.press("Meta+ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    assert.deepEqual(await page.evaluate(() => window.consumed), [false, false, false, true]);
  },
};
