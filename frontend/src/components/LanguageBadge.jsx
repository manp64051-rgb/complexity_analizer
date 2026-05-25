import React from "react";
import { motion } from "framer-motion";
import { getLangMeta } from "../utils/langMeta";

export default function LanguageBadge({ language, confidence, pattern }) {
  const meta = getLangMeta(language);
  return (
    <motion.div initial={{opacity:0,scale:.93}} animate={{opacity:1,scale:1}} transition={{duration:.35}}
      className="inline-flex items-center gap-3 rounded-xl px-4 py-2.5"
      style={{background:meta.bg,border:`1px solid ${meta.color}44`,boxShadow:`0 0 18px ${meta.color}18`}}>
      <span className="font-mono font-bold text-lg w-8 text-center" style={{color:meta.color}}>{meta.icon}</span>
      <div>
        <p className="text-[10px] text-muted font-mono uppercase tracking-widest">Detected Language</p>
        <p className="font-display font-bold text-lg leading-tight" style={{color:meta.color}}>{language}</p>
      </div>
      {confidence!==undefined&&(
        <div className="ml-2 text-right border-l border-border/60 pl-3">
          <p className="text-[10px] text-muted">Confidence</p>
          <p className="font-mono font-bold text-sm" style={{color:meta.color}}>{confidence}%</p>
        </div>
      )}
      {pattern&&(
        <div className="ml-1 text-right border-l border-border/60 pl-3">
          <p className="text-[10px] text-muted">Pattern</p>
          <p className="font-mono font-bold text-xs text-accent2">{pattern}</p>
        </div>
      )}
    </motion.div>
  );
}
