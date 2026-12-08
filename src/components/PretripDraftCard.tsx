import { useEffect, useState } from "react";
import { Bookmark, FolderOpen } from "lucide-react";
import type { Trip } from "../../shared/schema.ts";
import {
  clearPretripDraft,
  readPretripDraft,
  savePretripDraft,
  type PretripDraft,
} from "../lib/pretrip-draft.ts";
import "./pretrip-draft-card.css";

type Props = { input: Trip; onRestore: (draft: PretripDraft["input"]) => void };

export function PretripDraftCard({ input, onRestore }: Props) {
  const [state, setState] = useState(readPretripDraft);
  const [message, setMessage] = useState("");
  useEffect(() => {
    function refresh() { setState(readPretripDraft()); }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  return (
    <aside className="pretrip-draft" aria-label="出钓草稿">
      <div className="pretrip-draft__copy">
        <strong><Bookmark aria-hidden="true" size={16} />本机出钓草稿</strong>
        {state.draft ? (
          <p>{state.draft.input.alias || state.draft.input.water} · 目标：{state.draft.input.fish}</p>
        ) : (
          <p>只保存水域、目标鱼和备注；不保存水情、降雨及许可。</p>
        )}
      </div>
      <div className="pretrip-draft__actions">
        {state.draft && (
          <button type="button" className="button secondary" onClick={() => {
            if (!state.draft) return;
            onRestore(state.draft.input);
            setMessage("草稿已载入，请重新核实现场条件。");
          }}><FolderOpen size={15} aria-hidden="true" />继续草稿</button>
        )}
        <button type="button" className="text-button" onClick={() => {
          const result = savePretripDraft(input);
          setState(result);
          setMessage(result.error ?? "草稿已保存在当前浏览器。");
        }}>{state.draft ? "更新本机草稿" : "保存本机草稿"}</button>
        {(state.draft || state.error) && (
          <button type="button" className="text-button" onClick={() => {
            const result = clearPretripDraft();
            setState(result);
            setMessage(result.error ?? "已移除本机草稿，当前表单不变。");
          }}>移除草稿</button>
        )}
      </div>
      {(message || state.error) && <p className="pretrip-draft__status" role="status">{message || state.error}</p>}
    </aside>
  );
}
