import assert from "node:assert/strict";
import test from "node:test";
import type { SessionAction } from "../shared/agent.ts";
import { actionReviewLabel, latestReportedAction } from "../src/lib/agent-review.ts";

const t1 = "2026-02-01T09:15:00.000Z";
const t2 = "2026-02-01T09:20:00.000Z";
function action(id: string, feedback: SessionAction["feedback"] = "暂未尝试",
  feedback_at: string | null = null): SessionAction {
  return { id, turn_id: id, kind: "check_rig", text: id, source: "local_rule",
    created_at: t1, applied_at: null, feedback, feedback_at };
}

test("新建议不覆盖上一步明确反馈，原始记录不变", () => {
  const first = action("A", "有改善", t1), second = action("B");
  const actions = [first, second];
  const snapshot = structuredClone(actions);
  assert.equal(latestReportedAction(actions), first);
  assert.equal(actionReviewLabel(second), "待反馈");
  assert.deepEqual(actions, snapshot);
});

test("显式暂未尝试和仅尝试有别于未反馈", () => {
  const skipped = action("A", "暂未尝试", t1);
  assert.equal(latestReportedAction([skipped]), skipped);
  assert.equal(actionReviewLabel(skipped), "暂未尝试");
  assert.equal(actionReviewLabel(action("B", "已尝试", t2)), "已尝试，效果未记录");
  assert.equal(actionReviewLabel({ ...action("C", "已尝试", t2), kind: "confirm_observation" }), "已尝试确认");
});

test("按反馈时间而非建议生成顺序取最新，相同时间取后一条，空历史不推断", () => {
  const a = action("A", "没有改善", t2), b = action("B", "已尝试", t1);
  assert.equal(latestReportedAction([a,b]), a);
  assert.equal(latestReportedAction([a, { ...b, feedback_at: t2 }])?.id, "B");
  assert.equal(latestReportedAction([action("A")]), null);
  assert.equal(latestReportedAction([]), null);
});
