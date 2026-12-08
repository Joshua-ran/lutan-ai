import test from "node:test";
import assert from "node:assert/strict";
import { defaultInput, diagnosisInputSchema } from "../shared/schema.ts";
import { buildPretrip } from "../shared/engine.ts";
import { startFromTripRecord } from "../shared/new-trip.ts";

test("历史新计划只沿用水域、目标鱼和本机备注，不沿用旧现场或许可", () => {
  const before = diagnosisInputSchema.parse({
    water: "湖泊 / 水库", fish: "鲈鱼", alias: "老钓点",
    waterlevel: "涨水", rain: "有", legality: "用户已核实允许",
    lures: ["铁板"], clarity: "浑浊", duration: "40 分钟以上",
  });
  const snapshot = structuredClone(before);
  const next = startFromTripRecord(before);
  assert.deepEqual(next, { ...defaultInput, water: before.water, fish: before.fish, alias: before.alias });
  assert.notStrictEqual(next.lures, defaultInput.lures);
  assert.deepEqual(before, snapshot);
  assert.notEqual(buildPretrip({ water: next.water, fish: next.fish, alias: next.alias, waterlevel: next.waterlevel, rain: next.rain, legality: next.legality }).risk, "normal");
});
