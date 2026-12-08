import type { SessionAction } from "../../shared/agent.ts";

// A newly generated action has a default feedback value but no user report.
export function latestReportedAction(actions: readonly SessionAction[]): SessionAction | null {
  let latest: SessionAction | null = null;
  for (const action of actions) {
    if (action.feedback_at && (!latest?.feedback_at ||
        Date.parse(action.feedback_at) >= Date.parse(latest.feedback_at))) latest = action;
  }
  return latest;
}

export function actionReviewLabel(action: SessionAction): string {
  if (!action.feedback_at) return "待反馈";
  if (action.kind === "confirm_observation" && action.feedback === "已尝试") return "已尝试确认";
  return action.feedback === "已尝试" ? "已尝试，效果未记录" : action.feedback;
}
