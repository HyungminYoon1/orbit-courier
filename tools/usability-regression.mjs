// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async K05(page) {
    await page.evaluate(() => {
      const key = "orbit-courier-v2";
      const state = JSON.parse(localStorage.getItem(key));
      state.recent[0].plan.angle = 30;
      localStorage.setItem(key, JSON.stringify(state));
      window.confirm = () => {
        state.recent[0].plan.power = 123;
        setTimeout(() => localStorage.setItem(key, JSON.stringify(state)), 0);
        return false;
      };
    });
    await page.fill("#angle","40");
    await page.waitForFunction(() => document.querySelector("#angle").value === "30");
    assert.equal(await page.inputValue("#power"),"123","Cancel must reload other fields too");
    await page.reload();
    assert.equal(await page.inputValue("#angle"),"30");
    assert.equal(await page.inputValue("#power"),"123");
  },
  async J03(page) {
    const key = "orbit-courier-v2";
    await page.locator("#angle").press("ArrowRight");
    await page.waitForFunction(k => !!localStorage.getItem(k), key);
    await page.click("details:has(#clear) summary");
    // Change the underlying snapshot during confirmation without a timing race.
    const updated = await page.evaluate(k => {
      const raw = localStorage.getItem(k) + " ";
      window.confirm = () => {
        localStorage.setItem(k, raw);
        window.confirm = () => true;
        return true;
      };
      return raw;
    }, key);
    const clear = page.locator("#clear");
    await clear.click();
    await page.waitForFunction(k => localStorage.getItem(k) === null || /삭제를 (취소|중단)/.test(document.body.innerText), key);
    assert.equal(await page.evaluate(k => localStorage.getItem(k), key), updated);
    await clear.click();
    await page.waitForFunction(k => localStorage.getItem(k) === null, key);
  },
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
