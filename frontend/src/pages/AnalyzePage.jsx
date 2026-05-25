import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Scan, Trash2, Copy, CheckCheck } from "lucide-react";
import CodeMirror from "@uiw/react-codemirror";
import { oneDark } from "@codemirror/theme-one-dark";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { cpp } from "@codemirror/lang-cpp";
import toast from "react-hot-toast";
import { analyzeCode } from "../utils/api";
import LoadingAnalyzer from "../components/LoadingAnalyzer";
import ResultPanel from "../components/ResultPanel";

const SAMPLES = {
  "Bubble Sort (Python)":
`def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr`,

  "Binary Search (JS)":
`function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    else if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,

  "Fibonacci Naive (Java)":
`public int fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}`,

  "Merge Sort (C++)":
`void merge(vector<int>& arr, int l, int m, int r) {
    vector<int> L(arr.begin()+l, arr.begin()+m+1);
    vector<int> R(arr.begin()+m+1, arr.begin()+r+1);
    int i=0, j=0, k=l;
    while(i<L.size() && j<R.size())
        arr[k++] = (L[i]<=R[j]) ? L[i++] : R[j++];
    while(i<L.size()) arr[k++]=L[i++];
    while(j<R.size()) arr[k++]=R[j++];
}
void mergeSort(vector<int>& arr, int l, int r) {
    if(l<r){ int m=(l+r)/2; mergeSort(arr,l,m); mergeSort(arr,m+1,r); merge(arr,l,m,r); }
}`,

  "Two-Sum HashMap (Go)":
`func twoSum(nums []int, target int) []int {
    seen := make(map[int]int)
    for i, n := range nums {
        if j, ok := seen[target-n]; ok {
            return []int{j, i}
        }
        seen[n] = i
    }
    return nil
}`,

  "Triple Nested (Rust)":
`fn triple_loop(n: usize) -> i64 {
    let mut count: i64 = 0;
    for i in 0..n {
        for j in 0..n {
            for k in 0..n {
                count += (i + j + k) as i64;
            }
        }
    }
    count
}`,
};

const EXTS = [javascript(), python(), java(), cpp()];

export default function AnalyzePage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleAnalyze = useCallback(async () => {
    if (!code.trim()) return toast.error("Paste some code first!");
    setLoading(true); setResult(null);
    try {
      const { data } = await analyzeCode(code);
      setResult(data.data);
      toast.success("Analysis complete!");
    } catch (err) {
      toast.error(err?.response?.data?.error || "Analysis failed.");
    } finally { setLoading(false); }
  }, [code]);

  const handleCopy = () => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(()=>setCopied(false),1500); };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Hero */}
      <motion.div initial={{opacity:0,y:-16}} animate={{opacity:1,y:0}} transition={{duration:.55}}
        className="text-center mb-10">
        <h1 className="font-display font-extrabold text-5xl md:text-6xl tracking-tight mb-3 leading-tight">
          Code <span className="gradient-text">Complexity</span><br/>Analyzer
        </h1>
        <p className="text-muted text-lg max-w-lg mx-auto">
          Paste any code. Our self-hosted engine detects the language and breaks down time &amp; space complexity instantly.
        </p>
      </motion.div>

      {/* Samples */}
      <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.18}}
        className="flex flex-wrap gap-2 justify-center mb-8">
        {Object.keys(SAMPLES).map(k=>(
          <button key={k} onClick={()=>{setCode(SAMPLES[k]);setResult(null);}}
            className="px-3 py-1.5 text-xs font-mono rounded-lg border border-border text-muted hover:text-accent hover:border-accent/30 transition-all bg-surface">
            {k}
          </button>
        ))}
      </motion.div>

      {/* Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor */}
        <motion.div initial={{opacity:0,x:-16}} animate={{opacity:1,x:0}} transition={{duration:.45,delay:.08}} className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/60"/>
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60"/>
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/60"/>
              <span className="ml-2 text-[11px] font-mono text-muted">input.code</span>
            </div>
            <div className="flex items-center gap-3">
              {code&&<button onClick={handleCopy} className="text-xs text-muted hover:text-accent transition-colors flex items-center gap-1">
                {copied?<CheckCheck size={11}/>:<Copy size={11}/>}{copied?"Copied!":"Copy"}
              </button>}
              {code&&<button onClick={()=>{setCode("");setResult(null);}} className="text-xs text-muted hover:text-red-400 transition-colors flex items-center gap-1">
                <Trash2 size={11}/> Clear
              </button>}
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden neon-border min-h-[430px]">
            <CodeMirror value={code} onChange={setCode} theme={oneDark} extensions={EXTS}
              placeholder="// Paste any code here — Python, JS, Java, C++, Go, Rust…"
              height="430px"
              style={{fontSize:"13px",fontFamily:"'JetBrains Mono',monospace"}}
              basicSetup={{lineNumbers:true,highlightActiveLine:true,foldGutter:true}}/>
          </div>

          <motion.button whileHover={{scale:1.01}} whileTap={{scale:.98}}
            onClick={handleAnalyze} disabled={loading||!code.trim()}
            className="w-full h-12 rounded-xl font-display font-bold text-sm tracking-widest uppercase flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background:loading?"rgba(0,229,255,.06)":"linear-gradient(135deg,#00e5ff,#7c3aed)",
              color:loading?"#00e5ff":"#07070e",
              boxShadow:loading?"none":"0 0 28px rgba(0,229,255,.28)",
            }}>
            <Scan size={15}/>{loading?"Analyzing…":"Analyze Complexity"}
          </motion.button>
        </motion.div>

        {/* Results */}
        <motion.div initial={{opacity:0,x:16}} animate={{opacity:1,x:0}} transition={{duration:.45,delay:.12}} className="min-h-[480px]">
          <AnimatePresence mode="wait">
            {loading
              ? <motion.div key="load" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><LoadingAnalyzer/></motion.div>
              : result
              ? <motion.div key="result" initial={{opacity:0}} animate={{opacity:1}}><ResultPanel data={result}/></motion.div>
              : <motion.div key="empty" initial={{opacity:0}} animate={{opacity:1}}
                  className="h-full flex flex-col items-center justify-center text-center gap-4 py-20">
                  <div className="w-20 h-20 rounded-2xl border border-border bg-surface flex items-center justify-center">
                    <Scan size={30} className="text-accent/25"/>
                  </div>
                  <div>
                    <p className="font-display font-semibold text-text/40 text-lg">Ready to analyze</p>
                    <p className="text-muted text-sm mt-1">Paste code → click Analyze</p>
                  </div>
                </motion.div>
            }
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
