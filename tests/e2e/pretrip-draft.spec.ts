import { test, expect } from "./fixtures.ts";
import { PRETRIP_DRAFT_KEY } from "../../src/lib/pretrip-draft.ts";

test("出钓草稿刷新可继续，且不会恢复旧许可或水情", async ({ page }) => {
  await page.goto("/#pretrip");
  await page.getByLabel("水域备注").fill("沿岸练习");
  await page.getByRole("button", { name: "鲈鱼", exact: true }).click();
  await page.getByRole("button", { name: "近期涨水", exact: true }).click();
  await page.getByRole("button", { name: "观察到降雨", exact: true }).click();
  await page.getByRole("button", { name: "我已核对官方公告，允许", exact: true }).click();
  await page.getByRole("button", { name: "保存本机草稿", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "草稿已保存在当前浏览器" })).toBeVisible();
  const raw = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), PRETRIP_DRAFT_KEY);
  expect(raw.input).toEqual({ water: "河流 / 支流", fish: "鲈鱼", alias: "沿岸练习" });
  await page.reload();
  await expect(page.getByLabel("水域备注")).toHaveValue("");
  await page.getByRole("button", { name: "继续草稿" }).click();
  await expect(page.getByLabel("水域备注")).toHaveValue("沿岸练习");
  const check = (name: string) => expect(page.getByRole("button", { name, exact: true })).toHaveAttribute("aria-pressed", "true");
  await check("鲈鱼");
  await check("尚未核实");
  await check("还不清楚");
  await check("不知道");
  await page.getByRole("button", { name: "移除草稿" }).click();
  await expect(page.getByRole("button", { name: "继续草稿" })).toHaveCount(0);
  await expect(page.getByLabel("水域备注")).toHaveValue("沿岸练习");
  await page.reload();
  await expect(page.getByRole("button", { name: "继续草稿" })).toHaveCount(0);
});
