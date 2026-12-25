// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async H10(page) {
    // Sample the rendered control: native mobile backgrounds may override computed CSS.
    for (const id of ["#stage","#recent"]) {
      const field = page.locator(id);
      const png = await field.screenshot({scale:"css", animations:"disabled"});
      const contrast = await field.evaluate(async (el, data) => {
        const img = new Image();
        img.src = "data:image/png;base64," + data;
        await img.decode();
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.drawImage(img, 0, 0);
        // Use the most frequent interior color, excluding the arrow and border.
        const pixels = ctx.getImageData(6, 5, Math.min(256, img.width - 34), img.height - 10).data;
        const counts = new Map();
        for (let i = 0; i < pixels.length; i += 4) {
          const key = pixels.subarray(i,i+3).join(",");
          counts.set(key, (counts.get(key) || 0) + 1);
        }
        const bg = [...counts].sort((a,b) => b[1] - a[1])[0][0].split(",");
        const light = rgb => Array.from(rgb).slice(0,3).reduce((sum, n, i) => {
          const x = n / 255;
          return sum + (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4) * [.2126,.7152,.0722][i];
        }, 0);
        const ink = light(getComputedStyle(el).color.match(/\d+/g));
        const paper = light(bg);
        return (Math.max(ink, paper) + .05) / (Math.min(ink, paper) + .05);
      }, png.toString("base64"));
      assert(contrast >= 4.5, id + " contrast " + contrast.toFixed(2));
    }
  },
  async I13(page) {
    for (const code of ["ORBIT12","ORBIT25"]) {
      await page.fill("#seed", code);
      await page.click("#apply-seed");
    }
    await page.selectOption("#recent", "ORBIT12");
    await page.locator("#angle").press("ArrowRight");
    const changed = await page.inputValue("#angle");
    assert.equal(await page.inputValue("#recent"), "ORBIT12");
    await page.click("#open-recent");
    assert.equal(await page.inputValue("#seed"), "ORBIT12");
    await page.selectOption("#recent", "ORBIT25");
    await page.click("#open-recent");
    assert.equal(await page.inputValue("#angle"), changed);
  },
};
