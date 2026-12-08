import { test, expect } from "./fixtures.ts";
import { newAgentSession, type SessionAction } from "../../shared/agent.ts";
import { defaultInput } from "../../shared/schema.ts";
import { AGENT_SESSIONS_KEY } from "../../src/lib/agent-storage.ts";

test("现场手记把用户反馈和待反馈建议分开", async ({ page }) => {
  const session = newAgentSession(defaultInput);
  const first: SessionAction = {
    id: "a", turn_id: "t1", kind: "retrieve_rhythm", text: "放慢回收节奏",
    source: "server_rule", created_at: "2026-12-08T10:00:00.000Z", applied_at: null,
    feedback: "有改善", feedback_at: "2026-12-08T10:03:00.000Z",
  };
  const next: SessionAction = {
    ...first, id: "b", turn_id: "t2", kind: "change_layer", text: "调整搜索水层",
    created_at: "2026-12-08T10:04:00.000Z", feedback: "暂未尝试", feedback_at: null,
  };
  await page.addInitScript(({ key, saved }) => {
    localStorage.setItem(key, JSON.stringify({ schema_version: 1, sessions: [saved], current_id: saved.id }));
  }, { key: AGENT_SESSIONS_KEY, saved: { ...session, actions: [first, next] } });
  await page.goto("/#history");
  const list = page.getByRole("region", { name: "现场助手会话记录" });
  await expect(list.getByText("最近反馈：")).toContainText("有改善 · 放慢回收节奏");
  await list.getByText("现场手记", { exact: true }).click();
  await expect(list.getByRole("listitem").filter({ hasText: "调整搜索水层" })).toContainText("待反馈");
  await expect(list.getByRole("listitem").filter({ hasText: "放慢回收节奏" })).toContainText("反馈于");
  await expect(list.getByRole("button", { name: "恢复本次会话" })).toBeVisible();
});
