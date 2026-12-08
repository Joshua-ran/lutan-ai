import { expect, test } from "./fixtures.ts";

test("首页可用键盘直达出钓计划，不触发 API 或切换页面", async ({ page }) => {
  await page.goto("/#pretrip", { waitUntil: "networkidle" });
  const start = page.getByRole("button", { name: "填写出钓计划", exact: true });
  const demo = page.getByRole("button", { name: "先看使用示例", exact: true });
  await expect(start).toBeVisible();
  await expect(demo).toBeVisible();

  const horizontalOverflow = () => page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(await horizontalOverflow()).toBeLessThanOrEqual(1);
  const apiRequests: string[] = [];
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/api/")) apiRequests.push(path);
  });
  await start.focus();
  await start.press("Enter");
  await expect(page.locator("#pretrip-plan")).toBeFocused();
  await expect(page).toHaveURL(/#pretrip$/);
  expect(await horizontalOverflow()).toBeLessThanOrEqual(1);
  expect(apiRequests).toEqual([]);

  await demo.click();
  await expect(page.getByRole("dialog", { name: "一次只验证一个改变。" })).toBeVisible();
});
