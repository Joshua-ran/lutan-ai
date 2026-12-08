import test from "node:test";
import assert from "node:assert/strict";
import { applyReportedFeedback, readReportedFeedback, type SessionAction } from "../shared/agent.ts";

const previous: SessionAction = {
  id: "a", turn_id: "previous", kind: "retrieve_rhythm", text: "调整回收节奏",
  created_at: "2026-12-08T10:00:00.000Z", applied_at: null,
  feedback: "已尝试", feedback_at: "2026-12-08T10:05:00.000Z", source: "server_rule",
};

test("假设、转述和疑问不能把已尝试的动作改写成失败", () => {
  const original = [previous];
  for (const question of [
    "如果还是没口怎么办？",
    "假如换过位置，仍然没口，要不要继续？",
    "我朋友说他试过，还是没口。",
    "还是没有改善吗？",
    "要不要试过再说？",
  ]) {
    assert.equal(readReportedFeedback(question).outcome, null, question);
    assert.deepEqual(applyReportedFeedback(original, question), original, question);
  }
});

test("真实反馈后跟一个提问，仍记录确实发生的尝试", () => {
  const result = applyReportedFeedback([previous], "我已经试过，没有改善，下一步怎么办？");
  assert.equal(result[0].feedback, "没有改善");
  assert.equal(applyReportedFeedback([previous], "我还没尝试")[0].feedback, "暂未尝试");
});

test("条件句不能把待核实的观察标成已确认", () => {
  const confirm = { ...previous, kind: "confirm_observation", feedback: "暂未尝试", feedback_at: null } as const;
  assert.deepEqual(applyReportedFeedback([confirm], "如果已确认搜索多个水层，还要检查吗？"), [confirm]);
  assert.equal(applyReportedFeedback([confirm], "刚才已经确认主要搜索一个水层")[0].feedback, "已尝试");
});
