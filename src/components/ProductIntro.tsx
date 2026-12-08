import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, Check, LockKeyhole, MessageCircle, Play, X } from "lucide-react";
import { diagnose } from "../../shared/engine.ts";
import { defaultInput, type DiagnosisInput } from "../../shared/schema.ts";
import { PageHeading } from "./ui.tsx";
import "./product-intro-field.css";

const examples: { label: string; message: string; patch: Partial<DiagnosisInput> }[] = [
  { label: "有跟饵，没咬", message: "米诺试了半小时，看到有跟饵，但还没有咬口。", patch: { signal: "跟饵", lures: ["米诺"] } },
  { label: "试了很久没口", message: "多个拟饵和水层都试过了，超过 40 分钟，手法、换位都试过，仍然没口。", patch: { signal: "无口", duration: "40 分钟以上", layers: "多个水层", lures: ["软饵", "米诺"], adjust: "都试过" } },
  { label: "水情突然变化", message: "突然发现水位急涨，水流也明显变急了。", patch: { waterlevel: "急变", flow: "很急" } },
];

function ExampleDialog({ onClose, onStart }: { onClose: () => void; onStart: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  const example = examples[selected];
  const result = diagnose({ ...defaultInput, alias: "", legality: "用户已核实允许", waterlevel: "稳定", flow: "普通", duration: "20–40 分钟", layers: "主要一个水层", ...example.patch }, "local_rules");
  useEffect(() => {
    ref.current?.showModal();
    return () => ref.current?.close();
  }, []);
  return <dialog ref={ref} className="experience-dialog" aria-labelledby="experience-title" onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="experience-header">
      <span className="eyebrow">30 秒了解路探 AI</span>
      <button className="icon-button" aria-label="关闭使用示例" onClick={onClose}><X size={20} /></button>
    </div>
    <h2 id="experience-title">一次只验证一个改变。</h2>
    <p className="experience-disclaimer">虚构场景 · 使用当前规则实时生成，不调用模型，也不写入你的记录。示例中的许可为假设条件。</p>
    <div className="experience-choices" aria-label="选择体验场景">
      {examples.map((item, index) => <button key={item.label} className={`choice ${selected === index ? "selected" : ""}`} aria-pressed={selected === index} onClick={() => setSelected(index)}>{item.label}</button>)}
    </div>
    <div className="experience-input"><MessageCircle size={18} /><p>{example.message}</p></div>
    <div className="experience-result" aria-live="polite">
      <div className="experience-source"><span>当前规则输出</span><span>{result.risk === "normal" ? "普通场景" : "安全优先"}</span></div>
      <h3>{result.priority_action}</h3>
      <p>{result.rationale}</p>
      {result.follow_up_question && <p className="experience-question">先补充：{result.follow_up_question}</p>}
    </div>
    <div className="experience-next"><Check size={16} /><span>实际尝试后反馈结果，现场助手会接着排查；没有改善也有记录价值。</span></div>
    <button className="button primary" onClick={onStart}>进入现场助手 <ArrowRight size={16} /></button>
    <p className="hint">进入后按真实情况确认许可与水情；示例条件不会带入。</p>
  </dialog>;
}

/* An abstract shore and a hard bait, not a map or an observation of real water. */
function FieldPlate() {
  return <div className="field-plate" aria-hidden="true">
    <svg viewBox="0 0 250 235" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <pattern id="lt-field-grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#e3edd5" opacity=".20" /></pattern>
        <path id="lt-field-bank" d="M25 -65 C-24 -23 37 24 78 31 S159 62 147 94 S69 114 75 148 S169 176 199 207 S218 251 254 267" />
      </defs>
      <rect width="250" height="235" fill="#174440" />
      <rect width="250" height="235" fill="url(#lt-field-grid)" />
      <g fill="none" stroke="#76a295" strokeWidth=".85">
        {[-75,-59,-44,-29,-15,0,16,33,51,70,90].map((x) => <use href="#lt-field-bank" key={x} transform={`translate(${x} 0)`} opacity={x === 0 ? 1 : .57} />)}
      </g>
      <path d="M32 210 C-2 186 35 162 65 171 S100 187 116 169" fill="none" stroke="#e6b976" strokeWidth="1.2" strokeDasharray="3 5" />
      <g transform="translate(119 119) rotate(-18)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-56 1 Q-78 -2 -84 -17 Q-81 -2 -77 4 L-84 16 Q-68 14 -56 7 Z" fill="#8bb1a1" stroke="#ccdec7" strokeWidth="1.5" />
        <path d="M-59 3 Q-18 -30 23 -20 Q45 -16 57 -2 Q54 10 30 15 Q-8 23 -59 6 Z" fill="#e1e6be" stroke="#f6f4d8" strokeWidth="1.7" />
        <path d="M-54 3 Q-16 -25 24 -16 Q42 -12 52 -3 Q28 -10 -7 0 T-54 3Z" fill="#79a394" />
        <path d="M28 -13 Q17 0 28 12 M-46 6 Q0 14 17 9" fill="none" stroke="#789181" strokeWidth="1.4" />
        <circle cx="40" cy="-4" r="4.2" fill="#dfb567" /><circle cx="40" cy="-4" r="2.1" fill="#203d33" />
        <path d="M52 4 l13 8 -11 1 -8 -6" fill="#cfddd9" stroke="#e6eeeb" />
        <g stroke="#e2d8b0" fill="none" strokeWidth="1.65"><path d="M-24 17 v10 q0 10 -8 7 q-3 -1 -3 -6 m11 -1 q0 10 7 7 l2 -4 M14 17 v10 q0 10 -7 7 l-2 -5 m9 -2 q0 10 7 7 l2 -4" /></g>
      </g>
      <g transform="translate(216 36)" stroke="#dfdfc2" fill="none" strokeWidth="1"><path d="M0 -11 4 5 0 2 -4 5Z" fill="#d6dfc2" /><path d="M-9 11 H9" /></g>
    </svg>
    <span className="field-plate-caption">图鉴 01 <i /> 米诺</span>
  </div>;
}

export function ProductIntro({ onStart }: { onStart: () => void }) {
  const [exampleOpen, setExampleOpen] = useState(false);
  function startPlan() {
    const target = document.getElementById("pretrip-plan");
    if (!target) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }
  return <>
    <section className="field-intro" aria-label="认识路探 AI">
      <div className="field-intro-copy">
        <span className="field-overline"><span aria-hidden="true" /> 路探手记 <i /> 出钓准备</span>
        <PageHeading title="出发前，先把信息理清楚。">记下要去的水域、想找的鱼。不确定的先留空，到水边再确认。</PageHeading>
        <div className="field-actions">
          <button type="button" className="field-primary" onClick={startPlan}>填写出钓计划 <ArrowDown size={16} aria-hidden="true" /></button>
          <button type="button" className="field-direct" onClick={onStart}>直接进入现场助手 <ArrowRight size={15} aria-hidden="true" /></button>
        </div>
      </div>
      <FieldPlate />
      <div className="field-intro-foot"><span><LockKeyhole size={13} aria-hidden="true" /> 本机保存，不索取精确位置</span><button type="button" onClick={() => setExampleOpen(true)}><Play size={13} aria-hidden="true" /> 先看使用示例</button></div>
    </section>
    {exampleOpen && <ExampleDialog onClose={() => setExampleOpen(false)} onStart={() => { setExampleOpen(false); onStart(); }} />}
  </>;
}
