import { z } from "zod";
import { fishOptions, waterOptions, type Trip } from "../../shared/schema";
import type { StorageLike } from "./records";

export const PRETRIP_DRAFT_KEY = "lutan.pretrip-draft.v1";
type Input = Pick<Trip, "water" | "fish" | "alias">;
export type PretripDraft = { input: Input; savedAt: string };
type Result = { draft: PretripDraft | null; error: string | null };
const fields = z.object({ water: z.enum(waterOptions), fish: z.enum(fishOptions), alias: z.string().trim().max(36) }).strict();
const schema = z.object({ input: fields, savedAt: z.iso.datetime() }).strict();
const empty = (): Result => ({ draft: null, error: null });

export function readPretripDraft(storage?: StorageLike): Result {
  let raw: string | null;
  try { raw = (storage ?? globalThis.localStorage).getItem(PRETRIP_DRAFT_KEY); }
  catch { return { draft: null, error: "无法读取本机草稿，请检查浏览器存储权限。" }; }
  if (raw === null) return empty();
  try {
    const draft = schema.parse(JSON.parse(raw));
    return { draft, error: null };
  } catch {
    return { draft: null, error: "已有草稿格式异常，未覆盖。请先清除旧草稿。" };
  }
}

export function savePretripDraft(input: Input, storage?: StorageLike): Result {
  const old = readPretripDraft(storage);
  if (old.error) return old;
  const checked = fields.safeParse({ water: input?.water, fish: input?.fish, alias: input?.alias });
  if (!checked.success) return { draft: old.draft, error: "草稿内容无效，请检查水域、目标鱼和地点别名。" };
  const draft = { input: checked.data, savedAt: new Date().toISOString() };
  try {
    (storage ?? globalThis.localStorage).setItem(PRETRIP_DRAFT_KEY, JSON.stringify(draft));
    return { draft, error: null };
  } catch { return { draft: old.draft, error: "草稿未保存，请检查本机存储空间或权限。" }; }
}

export function clearPretripDraft(storage?: StorageLike): Result {
  try {
    (storage ?? globalThis.localStorage).removeItem(PRETRIP_DRAFT_KEY);
    return empty();
  } catch { return { draft: readPretripDraft(storage).draft, error: "草稿未清除，请检查本机存储权限。" }; }
}
