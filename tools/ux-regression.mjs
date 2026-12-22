// Playwright checks. Supply a fresh page at the app root for each case.
// W08 uses a context where localStorage writes fail.
import assert from "node:assert/strict";

export const checks = {
  async W08(page) {
    await page.locator('#seed').fill('test-trip-2');
    await page.locator('#apply-seed').click();
    const warning = page.getByText(/저장 불가|저장하지 못/).first();
    await warning.waitFor();
    const box = await warning.boundingBox();
    assert.ok(box.y>=0 && box.y+box.height<=page.viewportSize().height,'Save failure must be visible without scrolling');
  }
};
