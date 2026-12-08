import assert from "node:assert/strict";
import { test } from "node:test";
import { waterOptions, fishOptions } from "../shared/schema";
import { clearPretripDraft, PRETRIP_DRAFT_KEY, readPretripDraft, savePretripDraft } from "../src/lib/pretrip-draft";
const input = { water: waterOptions[0], fish: fishOptions[0], alias: "北岸" };
function memory() {
  const entries = new Map<string,string>();
  return { entries, getItem: (k:string) => entries.get(k) ?? null,
    setItem: (k:string,v:string) => { entries.set(k,v); }, removeItem: (k:string) => { entries.delete(k); } };
}
test("draft round trip only persists explicitly whitelisted fields", () => {
  const s = memory(); assert.deepEqual(readPretripDraft(s), { draft:null, error:null });
  const trip = { ...input, rain:"live", waterlevel: "danger", legality:"unknown", latitude:38, notes:"private" };
  const saved = savePretripDraft(trip,s);
  assert.equal(saved.error,null); assert.deepEqual(saved.draft?.input,input);
  assert.deepEqual(readPretripDraft(s),saved);
  assert.deepEqual(JSON.parse(s.getItem(PRETRIP_DRAFT_KEY)!),{input, savedAt:saved.draft!.savedAt});
  assert.equal(new Date(saved.draft!.savedAt).toISOString(),saved.draft!.savedAt);
});
test("corrupt, stale or unexpected data requires explicit clear before replacement", () => {
  for (const raw of ["","{","null", JSON.stringify({input, savedAt:"yesterday"}), JSON.stringify({input:{...input,rain:true},savedAt:new Date().toISOString()})]) {
    const s=memory(); s.entries.set(PRETRIP_DRAFT_KEY,raw); s.entries.set("other","keep");
    assert.ok(readPretripDraft(s).error); assert.ok(savePretripDraft(input,s).error);
    assert.equal(s.getItem(PRETRIP_DRAFT_KEY),raw);
    assert.deepEqual(clearPretripDraft(s),{draft:null,error:null}); assert.equal(s.getItem("other"),"keep");
    assert.equal(savePretripDraft(input,s).error,null);
  }
});
test("quota errors, invalid edits and failed removal retain the last saved draft", () => {
  const s=memory(); const original=savePretripDraft(input,s);
  const bad=savePretripDraft({...input,alias:"a".repeat(37)},s);
  assert.ok(bad.error); assert.deepEqual(bad.draft,original.draft);
  const blocked=()=>{throw new Error("blocked")};
  const full={...s,setItem:blocked,removeItem:blocked};
  for (const result of [savePretripDraft({...input,alias:"other"},full),clearPretripDraft(full)]) {
    assert.ok(result.error); assert.deepEqual(result.draft,original.draft);
  }
  assert.deepEqual(readPretripDraft(s),original);
});
test("denied storage reads are not treated as an empty draft", () => {
  const s=memory(); const denied={...s,getItem:()=>{throw new Error("denied")}};
  assert.ok(readPretripDraft(denied).error); assert.ok(savePretripDraft(input,denied).error);
  assert.equal(s.entries.size,0);
});
