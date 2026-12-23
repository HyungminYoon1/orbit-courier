// Run each check from the app root in a fresh Playwright browser context.
import assert from "node:assert/strict";

export const checks = {
  async F12(page) {
    const input=page.locator("#seed"), notice=page.locator("#notice");
    for (const id of ["new-route","open-recent","continue","apply-seed"]){
      await input.fill("wrong code");
      await page.locator("#apply-seed").click();
      assert.match(await notice.textContent(),/하이픈/);
      if(id==="apply-seed")await input.fill("QA-431");
      await page.locator("#"+id).click();
      assert.doesNotMatch(await notice.textContent(),/하이픈/);
      assert.match(await input.inputValue(),/^[A-Za-z0-9-]+$/);
    }
    await page.reload();
    assert.equal(await input.inputValue(),"QA-431");
  },
};
