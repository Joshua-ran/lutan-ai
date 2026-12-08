import { test, expect } from "./fixtures.ts";
import { diagnose } from "../../shared/engine.ts";
import { defaultInput, type DiagnosisInput } from "../../shared/schema.ts";
import { newAgentSession } from "../../shared/agent.ts";
import { createRecord, RECORDS_KEY } from "../../src/lib/records.ts";
import { AGENT_SESSIONS_KEY } from "../../src/lib/agent-storage.ts";

test("由历史新建计划时重新核实现场，并独立于旧 Agent 会话", async ({ page }) => {
  const past: DiagnosisInput = { ...defaultInput, alias: "本机测试水域", water: "湖泊 / 水库", fish: "鲈鱼",
    legality: "用户已核实允许", waterlevel: "涨水", rain: "有", lures: ["铁板"] };
  const record = createRecord(diagnose(past), { outcome: "暂未尝试", memo: "" });
  const oldSession = newAgentSession({ ...past, lures: [...past.lures] });
  await page.addInitScript(({ recordsKey, sessionKey, record, oldSession }) => {
    localStorage.setItem(recordsKey, JSON.stringify({ schema_version: 2, records: [record] }));
    localStorage.setItem(sessionKey, JSON.stringify({ schema_version: 1, current_id: oldSession.id, sessions: [oldSession] }));
  }, { recordsKey: RECORDS_KEY, sessionKey: AGENT_SESSIONS_KEY, record, oldSession });

  await page.goto("/#history");
  await page.getByRole("button", { name: "用此水域新建出钓计划" }).click();
  await expect(page).toHaveURL(/#pretrip$/);
  await expect(page.getByLabel("水域备注")).toHaveValue(past.alias);
  await expect(page.getByRole("button", { name: "鲈鱼", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "尚未核实", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("请重新核对今天的水情、降雨和垂钓许可", { exact: false })).toBeVisible();
  const before = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), AGENT_SESSIONS_KEY);
  expect(before.current_id).toBe(oldSession.id);
  const request = page.waitForRequest((item) => item.url().endsWith("/api/pretrip"));
  await page.getByRole("button", { name: "生成出钓参考卡" }).click();
  expect((await request).postDataJSON()).toMatchObject({ alias: "", legality: "未知", rain: "未知", waterlevel: "未知" });
  await expect(page.getByText("待官方核实", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "开始作钓诊断" }).click();
  await expect(page).toHaveURL(/#diagnose$/);
  const after = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), AGENT_SESSIONS_KEY);
  expect(after.current_id).toBeNull();
  expect(after.sessions).toHaveLength(1);
  expect(after.sessions.find((session: { id: string }) => session.id === oldSession.id)).toEqual(oldSession);
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).records.length, RECORDS_KEY)).toBe(1);
});
