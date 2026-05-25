import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Database, ArrowRight, Trash2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { getHistory, deleteAnalysis } from "../utils/api";
import { getLangMeta } from "../utils/langMeta";

export default function HistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const load = async (p=1) => {
    setLoading(true);
    try {
      const {data} = await getHistory(p);
      setItems(data.data); setPagination(data.pagination);
    } catch { toast.error("Failed to load history."); }
    finally { setLoading(false); }
  };

  useEffect(()=>{ load(page); },[page]);

  const handleDelete = async (e,id) => {
    e.preventDefault(); e.stopPropagation();
    try { await deleteAnalysis(id); setItems(p=>p.filter(i=>i._id!==id)); toast.success("Deleted."); }
    catch { toast.error("Delete failed."); }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl gradient-text">Analysis History</h1>
          <p className="text-muted text-sm mt-1">{pagination.total??0} analyses stored in MongoDB</p>
        </div>
        <button onClick={()=>load(page)} className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm text-muted hover:text-accent hover:border-accent/30 transition-all">
          <RefreshCw size={13}/> Refresh
        </button>
      </motion.div>

      {loading ? (
        <div className="flex justify-center py-20">
          <motion.div animate={{rotate:360}} transition={{duration:1,repeat:Infinity,ease:"linear"}}
            className="w-8 h-8 rounded-full border-2 border-accent/20 border-t-accent"/>
        </div>
      ) : items.length===0 ? (
        <div className="text-center py-20 text-muted">
          <p className="font-display text-lg">No analyses yet</p>
          <p className="text-sm mt-1">Go analyze some code!</p>
        </div>
      ) : (
        <AnimatePresence>
          <div className="space-y-2.5">
            {items.map((item,i)=>{
              const meta = getLangMeta(item.language);
              return (
                <motion.div key={item._id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:.97}} transition={{delay:i*.04}}>
                  <Link to={`/history/${item._id}`}>
                    <div className="group rounded-xl border border-border bg-surface hover:border-accent/20 transition-all p-4 flex items-center gap-4 cursor-pointer">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center font-mono font-bold text-sm flex-shrink-0"
                        style={{background:meta.bg,border:`1px solid ${meta.color}44`,color:meta.color}}>{meta.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-medium text-sm" style={{color:meta.color}}>{item.language}</span>
                          {item.detectedPattern&&<span className="text-[10px] text-accent2 font-mono border border-accent2/20 rounded px-1.5">{item.detectedPattern}</span>}
                          {item.linesOfCode&&<span className="text-[11px] text-muted font-mono">{item.linesOfCode}L</span>}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted font-mono">
                          <span className="flex items-center gap-1"><Clock size={10}/>{item.timeComplexity?.notation}</span>
                          <span className="flex items-center gap-1"><Database size={10}/>{item.spaceComplexity?.notation}</span>
                        </div>
                      </div>
                      <div className="text-right text-[11px] text-muted hidden sm:block">
                        {new Date(item.createdAt).toLocaleDateString("en-IN",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})}
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={(e)=>handleDelete(e,item._id)}
                          className="p-1.5 rounded-md text-muted hover:text-red-400 hover:bg-red-400/10 transition-all opacity-0 group-hover:opacity-100">
                          <Trash2 size={12}/>
                        </button>
                        <ArrowRight size={13} className="text-muted group-hover:text-accent transition-colors"/>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      )}

      {pagination.pages>1&&(
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({length:pagination.pages},(_,i)=>i+1).map(p=>(
            <button key={p} onClick={()=>setPage(p)}
              className={`w-9 h-9 rounded-lg text-sm font-mono transition-all ${p===page?"bg-accent/10 text-accent border border-accent/30":"border border-border text-muted hover:text-text"}`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
