import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

const STEPS = [
  "Fingerprinting syntax patterns…",
  "Detecting programming language…",
  "Mapping control flow…",
  "Measuring loop nesting depth…",
  "Detecting recursion patterns…",
  "Computing time complexity…",
  "Computing space complexity…",
  "Generating optimization tips…",
];

export default function LoadingAnalyzer() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep(s => (s+1) % STEPS.length), 700);
    return () => clearInterval(t);
  }, []);
  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="flex flex-col items-center justify-center gap-8 py-16">
      <div className="relative w-24 h-24">
        {[0,1,2].map(i=>(
          <motion.div key={i} className="absolute inset-0 rounded-full border border-accent/25"
            style={{margin:i*8}}
            animate={{rotate:i%2===0?360:-360}}
            transition={{duration:2+i*.6,repeat:Infinity,ease:"linear"}}/>
        ))}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3.5 h-3.5 rounded-full bg-accent animate-pulse"/>
        </div>
      </div>
      <div className="text-center space-y-2">
        <motion.p key={step} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}}
          className="font-mono text-accent text-sm">{STEPS[step]}</motion.p>
        <p className="text-muted text-xs">Self-hosted static analysis engine</p>
      </div>
      <div className="flex gap-1.5">
        {STEPS.map((_,i)=>(
          <motion.div key={i} className="w-1.5 h-1.5 rounded-full"
            animate={{background:i<=step?"#00e5ff":"#1a1a2e"}} transition={{duration:.25}}/>
        ))}
      </div>
    </motion.div>
  );
}
