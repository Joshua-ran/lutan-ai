import { defaultInput, type DiagnosisInput } from "./schema.ts";

export function startFromTripRecord(previous: DiagnosisInput): DiagnosisInput {
  // History is evidence about the previous trip, not observation or permission today.
  return {
    ...defaultInput,
    water: previous.water,
    fish: previous.fish,
    alias: previous.alias,
    lures: [],
  };
}
