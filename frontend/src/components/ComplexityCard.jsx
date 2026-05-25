import React from "react";
import { motion } from "framer-motion";
import { getComplexityColor } from "../utils/langMeta";

const BAND = ["O(1)","O(log n)","O(n)","O(n log n)","O(n²)","O(n³)","O(2ⁿ)","O(n!)"];

function pct(n="") {
  const i = BAND.findIndex(b => n.includes(b.replace("²","^2").replace("³","^3").replace("ⁿ","^n")));
  if (i>=0) return Math.round(((i+1)/BAND.length)*100);
  if (n.includes("log")) return 25;
  if (n.includes("V+E")||n.includes("V + E")) return 40;
  return 45;
}

export default function ComplexityCard({ title, icon, notation, label, explanation, delay=0 }) {
  const color = getComplexityColor(notation||"");
  return (
    <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.45,delay}}
      className="relative overflow-hidden rounded-2xl border border-border bg-surface p-6 flex flex-col gap-4"
      style={{boxShadow:`0 0 28px ${color}0d`}}>
      <div className="absolute top-0 right-0 w-36 h-36 rounded-full blur-3xl opacity-[.08] pointer-events-none" style={{background:color}}/>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:`${color}20`,border:`1px solid ${color}44`}}>
          {icon}
        </div>
        <div>
          <p className="text-xs font-mono text-muted uppercase tracking-widest">{title}</p>
          <p className="text-sm font-medium text-text/70">{label||"—"}</p>
        </div>
      </div>
      <span className="font-mono font-bold text-4xl" style={{color,textShadow:`0 0 18px ${color}55`}}>{notation||"—"}</span>
      <div className="space-y-1.5">
        <div className="flex justify-between text-[10px] text-muted font-mono"><span>Best O(1)</span><span>Worst O(n!)</span></div>
        <div className="h-1.5 rounded-full bg-border overflow-hidden">
          <motion.div initial={{width:0}} animate={{width:`${pct(notation)}%`}} transition={{duration:.85,ease:"easeOut",delay:.25}}
            className="h-full rounded-full" style={{background:`linear-gradient(90deg,#22c55e,${color})`}}/>
        </div>
      </div>
      {explanation&&<p className="text-xs text-muted leading-relaxed border-t border-border pt-3">{explanation}</p>}
    </motion.div>
  );
}
