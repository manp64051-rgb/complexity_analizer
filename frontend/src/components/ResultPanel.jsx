import React from "react";
import { motion } from "framer-motion";
import { Clock, Database, Lightbulb, ChevronRight, GitBranch, Repeat } from "lucide-react";
import ComplexityCard from "./ComplexityCard";
import LanguageBadge from "./LanguageBadge";

export default function ResultPanel({ data }) {
  if (!data) return null;
  const { language, languageConfidence, timeComplexity, spaceComplexity, overallAnalysis, suggestions, linesOfCode, detectedPattern, loopDepth, isRecursive } = data;
  return (
    <div className="space-y-5">
      {/* Top row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LanguageBadge language={language} confidence={languageConfidence} pattern={detectedPattern}/>
        <div className="flex items-center gap-4 text-xs text-muted font-mono">
          {linesOfCode&&<span>{linesOfCode} lines</span>}
          {loopDepth>0&&<span className="flex items-center gap-1"><GitBranch size={11}/> depth {loopDepth}</span>}
          {isRecursive&&<span className="flex items-center gap-1 text-accent2"><Repeat size={11}/> recursive</span>}
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ComplexityCard title="Time Complexity"  icon={<Clock size={17} className="text-accent"/>}
          notation={timeComplexity?.notation} label={timeComplexity?.label} explanation={timeComplexity?.explanation} delay={.08}/>
        <ComplexityCard title="Space Complexity" icon={<Database size={17} className="text-accent2"/>}
          notation={spaceComplexity?.notation} label={spaceComplexity?.label} explanation={spaceComplexity?.explanation} delay={.16}/>
      </div>

      {/* Summary */}
      {overallAnalysis&&(
        <motion.div initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{delay:.24}}
          className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb size={13} className="text-accent"/>
            <h3 className="text-xs font-mono text-muted uppercase tracking-widest">Analysis Summary</h3>
          </div>
          <p className="text-sm text-text/75 leading-relaxed">{overallAnalysis}</p>
        </motion.div>
      )}

      {/* Suggestions */}
      {suggestions?.length>0&&(
        <motion.div initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{delay:.32}}
          className="rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 mb-4">
            <ChevronRight size={13} className="text-accent3"/>
            <h3 className="text-xs font-mono text-muted uppercase tracking-widest">Optimization Tips</h3>
          </div>
          <ul className="space-y-3">
            {suggestions.map((s,i)=>(
              <motion.li key={i} initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} transition={{delay:.36+i*.07}}
                className="flex items-start gap-3 text-sm text-text/75">
                <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-accent3/10 border border-accent3/25 flex items-center justify-center text-accent3 text-xs font-bold">{i+1}</span>
                {s}
              </motion.li>
            ))}
          </ul>
        </motion.div>
      )}
    </div>
  );
}
