import { test, expect } from "./fixtures.ts";

test("观察短语只追加到可编辑草稿，不发送、不存会话", async ({ page }) => {
  let turnRequests = 0;
  await page.route("**/api/agent/turn", (route) => {
    turnRequests++;
    return route.abort();
  });
  await page.goto("/#diagnose");
  const assistant = page.getByRole("region", { name: "AI 现场助手", exact: true });
  await assistant.getByRole("button", { name: "展开作钓条件与安全确认", exact: true }).click();
  await assistant.getByRole("button", { name: "已核对公告，允许当前方式", exact: true }).click();

  const textarea = assistant.getByLabel("现场描述或后续反馈");
  const shortcuts = assistant.getByRole("group", { name: "常见现场观察" });
  const followed = shortcuts.getByRole("button", { name: "看到跟饵", exact: true });
  const previousStorage = await page.evaluate(() => localStorage.getItem("lutan_agent_sessions_v1"));
  await expect(shortcuts).toContainText("只填入，不发送");
  await textarea.fill("试了两次铁板");
  await followed.click();
  await expect(textarea).toBeFocused();
  await expect(textarea).toHaveValue("试了两次铁板\n看到跟饵");
  await followed.click();
  await expect(textarea).toHaveValue("试了两次铁板\n看到跟饵");
  await textarea.fill("试了两次铁板，约两米深");
  await shortcuts.getByRole("button", { name: "疑似触碰", exact: true }).click();
  await expect(textarea).toHaveValue("试了两次铁板，约两米深\n疑似触碰");
  await expect(assistant.locator(".agent-message")).toHaveCount(0);
  expect(turnRequests).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem("lutan_agent_sessions_v1"))).toBe(previousStorage);
});

test("接近上限时不截断草稿或短语，正好够容纳时可追加", async ({ page }) => {
  await page.goto("/#diagnose");
  const assistant = page.getByRole("region", { name: "AI 现场助手", exact: true });
  const textarea = assistant.getByLabel("现场描述或后续反馈");
  const shortcuts = assistant.getByRole("group", { name: "常见现场观察" });
  const noBite = "目前没有鱼口";
  const button = shortcuts.getByRole("button", { name: noBite, exact: true });
  const within = "鱼".repeat(1200 - noBite.length - 1);
  await textarea.fill(within + "鱼");
  await expect(button).toBeDisabled();
  await expect(textarea).toHaveValue(within + "鱼");
  await textarea.fill(within);
  await expect(button).toBeEnabled();
  await button.click();
  await expect(textarea).toHaveValue(within + "\n" + noBite);
  await expect(assistant.getByRole("status", { name: "本轮暂不调用 AI 的原因", exact: true })).toBeVisible();
  await expect(assistant.getByRole("button", { name: "先确认作钓条件", exact: true })).toBeVisible();
});
