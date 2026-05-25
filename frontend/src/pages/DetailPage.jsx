import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Code2 } from "lucide-react";
import toast from "react-hot-toast";
import { getAnalysisById } from "../utils/api";
import ResultPanel from "../components/ResultPanel";

export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    getAnalysisById(id)
      .then(r=>setData(r.data.data))
      .catch(()=>{ toast.error("Not found."); navigate("/history"); })
      .finally(()=>setLoading(false));
  },[id]);

  if (loading) return (
    <div className="flex justify-center py-20">
      <motion.div animate={{rotate:360}} transition={{duration:1,repeat:Infinity,ease:"linear"}}
        className="w-8 h-8 rounded-full border-2 border-accent/20 border-t-accent"/>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <motion.div initial={{opacity:0}} animate={{opacity:1}}>
        <div className="flex items-center gap-2 text-sm text-muted mb-8">
          <Link to="/history" className="hover:text-accent transition-colors flex items-center gap-1">
            <ArrowLeft size={13}/> History
          </Link>
          <span>/</span>
          <span className="text-text/50">Detail</span>
        </div>
        <ResultPanel data={data}/>
        {data?.code&&(
          <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:.5}}
            className="mt-5 rounded-2xl border border-border bg-surface overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
              <Code2 size={13} className="text-accent"/>
              <span className="text-xs font-mono text-muted">Source Code</span>
            </div>
            <pre className="p-4 text-xs font-mono text-text/60 overflow-auto max-h-72 leading-relaxed whitespace-pre-wrap">{data.code}</pre>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
