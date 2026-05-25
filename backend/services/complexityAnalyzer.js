/**
 * complexityAnalyzer.js
 * Fully self-contained static complexity analysis engine.
 * No external APIs, no ML — pure algorithmic heuristics.
 */

// ─── Helpers ──────────────────────────────────────────────────────────────────

function strip(code) {
  // Remove string literals to avoid false pattern matches inside them
  return code
    .replace(/"""[\s\S]*?"""/g, '""')       // Python triple-quoted
    .replace(/'''[\s\S]*?'''/g, "''")
    .replace(/"(?:[^"\\]|\\.)*"/g, '""')    // double-quoted strings
    .replace(/'(?:[^'\\]|\\.)*'/g, "''")    // single-quoted strings
    .replace(/\/\/[^\n]*/g, "")             // single-line comments
    .replace(/\/\*[\s\S]*?\*\//g, "")       // block comments
    .replace(/#[^\n]*/g, "");               // Python / Shell comments
}

// ─── Loop detection ───────────────────────────────────────────────────────────

const LOOP_OPEN = [
  /\bfor\s*\(/,        // C-style for
  /\bfor\s+\w+\s+in\b/, // Python for..in, Shell for..in
  /\bwhile\s*\(/,
  /\bdo\s*\{/,
  /\.forEach\s*\(/,
  /\.map\s*\(/,
  /\.filter\s*\(/,
  /\.reduce\s*\(/,
  /\.each\s*\{/,       // Ruby
  /\.each\s+do\b/,
];

const LOOP_CLOSE = /\}/;  // brace-based
const PYTHON_LOOP = /^\s{0,}(for|while)\s/m;

/**
 * Walk the code character-by-character and compute the maximum nesting depth
 * of loop bodies. Returns { maxDepth, loopCount }.
 */
function measureLoopNesting(raw) {
  const code = strip(raw);
  const lines = code.split("\n");

  let maxDepth = 0;
  let currentDepth = 0;
  let loopCount = 0;
  const loopStack = []; // track which open-braces belong to loops

  // ── Brace-based languages ──────────────────────────────────────────────────
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    const rest = code.slice(i);

    if (ch === "{") {
      // Check if the preceding context is a loop
      const prev = code.slice(Math.max(0, i - 200), i);
      const lastBrace = Math.max(
        prev.lastIndexOf("{"),
        prev.lastIndexOf("}")
      );
      const context = prev.slice(lastBrace + 1);
      const isLoop = LOOP_OPEN.some((rx) => rx.test(context));
      loopStack.push(isLoop);
      if (isLoop) {
        loopCount++;
        currentDepth++;
        if (currentDepth > maxDepth) maxDepth = currentDepth;
      }
    } else if (ch === "}") {
      const wasLoop = loopStack.pop();
      if (wasLoop) currentDepth = Math.max(0, currentDepth - 1);
    }
    i++;
  }

  // ── Python indentation-based ───────────────────────────────────────────────
  if (maxDepth === 0) {
    let pyMax = 0;
    let pyDepth = 0;
    let inLoop = false;
    for (const line of lines) {
      const trimmed = line.trimEnd();
      if (!trimmed.trim()) continue;
      const indent = line.match(/^(\s*)/)[1].length;
      const isLoopLine = /^\s*(for|while)\s/.test(line);
      if (isLoopLine) {
        pyDepth = Math.floor(indent / 4) + 1;
        loopCount++;
        if (pyDepth > pyMax) pyMax = pyDepth;
      }
    }
    maxDepth = pyMax;
  }

  return { maxDepth, loopCount };
}

// ─── Recursion detection ──────────────────────────────────────────────────────

function detectRecursion(raw) {
  const code = strip(raw);

  // Extract all defined function names
  const fnNames = [];

  const patterns = [
    /\bdef\s+(\w+)\s*\(/g,             // Python
    /\bfun(?:ction)?\s+(\w+)\s*\(/g,  // JS/Go/Kotlin/Swift
    /\bfn\s+(\w+)\s*\(/g,             // Rust
    /\b(?:public|private|protected|static)?\s*(?:\w+\s+)?(\w+)\s*\([^)]*\)\s*\{/g, // Java/C#/C++
  ];

  for (const rx of patterns) {
    let m;
    while ((m = rx.exec(code)) !== null) {
      if (m[1] && !["if", "while", "for", "switch", "catch"].includes(m[1])) {
        fnNames.push(m[1]);
      }
    }
  }

  for (const name of fnNames) {
    // Check if the function body contains a call to itself
    const callRx = new RegExp(`\\b${name}\\s*\\(`, "g");
    const matches = [...code.matchAll(callRx)];
    if (matches.length > 1) return { recursive: true, fnName: name };
  }

  return { recursive: false, fnName: null };
}

// ─── Algorithm pattern recognition ────────────────────────────────────────────

function detectAlgorithmPattern(raw) {
  const code = strip(raw);
  const lower = code.toLowerCase();

  // Divide-and-conquer / merge sort
  if (
    (/\bmerge\b/.test(lower) && /\bsort\b/.test(lower)) ||
    (/\bleft\b.*\bright\b/.test(lower) && /\bmid\b/.test(lower) && measureLoopNesting(raw).maxDepth >= 1)
  )
    return "merge_sort";

  // Binary search
  if (
    (/\bbinary.?search\b/i.test(code) ||
      (/\bleft\b/.test(lower) && /\bright\b/.test(lower) && /\bmid\b/.test(lower) &&
       /while/.test(lower) && measureLoopNesting(raw).maxDepth === 1))
  )
    return "binary_search";

  // Quick sort
  if (/\bquick.?sort\b/i.test(code) || (/\bpivot\b/i.test(code) && /\bpartition\b/i.test(code)))
    return "quick_sort";

  // Heap sort / heap
  if (/\bheap.?sort\b/i.test(code) || /\bheapify\b/i.test(code)) return "heap_sort";

  // Tree / graph traversal (BFS/DFS)
  if (/\bbfs\b|\bbreadth.first\b/i.test(code) || (/\bqueue\b/i.test(code) && /\bvisited\b/i.test(code)))
    return "bfs";
  if (/\bdfs\b|\bdepth.first\b/i.test(code) || (/\bstack\b/i.test(code) && /\bvisited\b/i.test(code)))
    return "dfs";

  // Fibonacci (recursive naive)
  if (/\bfibonacci\b|\bfib\b/i.test(code) && /\breturn.*fib/i.test(code)) return "fibonacci_naive";

  // Dynamic programming
  if (/\bdp\b|\bmemo\b|\bcache\b|\bmemoiz/i.test(code) && /\[\s*\]|\{\s*\}/.test(code))
    return "dp";

  // Hash map / dictionary lookup
  if (/\bHashMap\b|\bdict\b|\bMap\b|\bRecord\b/.test(code) && measureLoopNesting(raw).maxDepth <= 1)
    return "hashmap_lookup";

  return null;
}

// ─── Space complexity heuristics ─────────────────────────────────────────────

function analyzeSpace(raw, loopDepth, isRecursive, pattern) {
  const code = strip(raw);

  // Explicit O(1) signals: no allocations, in-place operations
  const hasAlloc = /new\s+\w+|malloc\s*\(|calloc\s*\(|\[\s*\]|\{\s*\}|vector\s*<|ArrayList|List\s*<|dict\s*=|HashMap/.test(code);
  const hasMatrix = /\[\s*\]\s*\[\s*\]|matrix\b|grid\b|dp\s*=\s*\[/.test(code.toLowerCase());
  const has2DArray = hasMatrix;

  if (pattern === "dp" || has2DArray)
    return { notation: "O(n²)", label: "Quadratic", explanation: "2D DP table or matrix requires n² space." };

  if (pattern === "bfs")
    return { notation: "O(n)", label: "Linear", explanation: "BFS queue can hold up to n nodes in worst case." };

  if (pattern === "dfs" || isRecursive)
    return { notation: "O(n)", label: "Linear", explanation: "Recursive call stack grows proportional to input depth (n)." };

  if (pattern === "fibonacci_naive")
    return { notation: "O(n)", label: "Linear", explanation: "Recursion stack depth grows linearly with n." };

  if (pattern === "merge_sort")
    return { notation: "O(n)", label: "Linear", explanation: "Merge sort requires auxiliary arrays totalling O(n) extra space." };

  if (pattern === "binary_search")
    return { notation: "O(1)", label: "Constant", explanation: "Binary search only uses a few pointer variables — no extra space needed." };

  if (pattern === "hashmap_lookup")
    return { notation: "O(n)", label: "Linear", explanation: "Hash map stores up to n key-value pairs." };

  if (hasAlloc && loopDepth >= 2)
    return { notation: "O(n²)", label: "Quadratic", explanation: "Nested loops that allocate data can grow space quadratically." };

  if (hasAlloc)
    return { notation: "O(n)", label: "Linear", explanation: "Data structures allocated inside the function grow proportionally to input size." };

  return { notation: "O(1)", label: "Constant", explanation: "No significant memory allocations beyond a few scalar variables." };
}

// ─── Time complexity heuristics ───────────────────────────────────────────────

const COMPLEXITY_TABLE = {
  1: { notation: "O(n)", label: "Linear",        explanation: "A single loop iterates through the input once." },
  2: { notation: "O(n²)", label: "Quadratic",    explanation: "Two nested loops result in n² iterations for input of size n." },
  3: { notation: "O(n³)", label: "Cubic",        explanation: "Three nested loops yield n³ iterations — expensive for large inputs." },
};

function analyzeTime(raw, loopDepth, loopCount, isRecursive, pattern) {
  // ── Named algorithm patterns take priority ──────────────────────────────────
  if (pattern === "binary_search")
    return { notation: "O(log n)", label: "Logarithmic", explanation: "Binary search halves the search space each iteration, giving logarithmic time." };

  if (pattern === "merge_sort")
    return { notation: "O(n log n)", label: "Linearithmic", explanation: "Merge sort divides the array log n times and does O(n) work at each level." };

  if (pattern === "quick_sort")
    return { notation: "O(n log n)", label: "Linearithmic (avg)", explanation: "Quick sort averages O(n log n) with a good pivot, but degrades to O(n²) worst-case." };

  if (pattern === "heap_sort")
    return { notation: "O(n log n)", label: "Linearithmic", explanation: "Building a heap takes O(n); extracting n elements takes O(log n) each." };

  if (pattern === "fibonacci_naive")
    return { notation: "O(2ⁿ)", label: "Exponential", explanation: "Naive recursive Fibonacci recomputes overlapping subproblems, doubling work each call." };

  if (pattern === "bfs" || pattern === "dfs")
    return { notation: "O(V + E)", label: "Linear (graph)", explanation: "Graph traversal visits every vertex V and edge E exactly once." };

  if (pattern === "dp")
    return { notation: "O(n²)", label: "Quadratic", explanation: "DP typically fills an n×n (or n-sized) table, resulting in O(n²) or O(n) time." };

  if (pattern === "hashmap_lookup")
    return { notation: "O(n)", label: "Linear", explanation: "One pass over the input with O(1) hash map lookups gives O(n) overall." };

  // ── Recursion without divide-and-conquer ────────────────────────────────────
  if (isRecursive && loopDepth === 0) {
    // Check for tail-like (single call) vs branching (two+ calls)
    const code = strip(raw);
    const callCount = (code.match(/\b\w+\s*\(/g) || []).length;
    if (callCount <= 3) {
      return { notation: "O(n)", label: "Linear", explanation: "Single-path recursion executes at most n stack frames for input size n." };
    }
    return { notation: "O(2ⁿ)", label: "Exponential", explanation: "Branching recursion without memoization doubles the call tree at each level." };
  }

  // ── Recursion + loops ───────────────────────────────────────────────────────
  if (isRecursive && loopDepth >= 1)
    return { notation: "O(n log n)", label: "Linearithmic", explanation: "Recursive divide-and-conquer with a linear pass at each level yields O(n log n)." };

  // ── No loops, no recursion ──────────────────────────────────────────────────
  if (loopCount === 0 && !isRecursive)
    return { notation: "O(1)", label: "Constant", explanation: "No loops or recursion — the code executes a fixed number of operations regardless of input size." };

  // ── Nested loops ────────────────────────────────────────────────────────────
  const depth = Math.min(loopDepth, 3);
  return COMPLEXITY_TABLE[depth] || COMPLEXITY_TABLE[3];
}

// ─── Optimization suggestions ─────────────────────────────────────────────────

function generateSuggestions(timeNotation, spaceNotation, loopDepth, isRecursive, pattern) {
  const suggestions = [];

  if (timeNotation.includes("n²") || timeNotation.includes("n³")) {
    suggestions.push("Consider replacing the inner loop with a hash set/map to reduce time complexity to O(n).");
    suggestions.push("Look for opportunities to break early (`break`/`return`) once the answer is found.");
  }

  if (timeNotation.includes("2ⁿ") || timeNotation.includes("V + E")) {
    suggestions.push("Add memoization (e.g., a dictionary or array) to cache results of overlapping subproblems.");
    suggestions.push("Consider converting the recursive solution to an iterative bottom-up DP approach.");
  }

  if (isRecursive && !pattern) {
    suggestions.push("Ensure a correct base case to prevent infinite recursion and unnecessary stack frames.");
  }

  if (spaceNotation.includes("n²")) {
    suggestions.push("Try to compress the DP table from 2D to 1D if only adjacent rows are needed.");
  }

  if (loopDepth === 1 && !isRecursive) {
    suggestions.push("Single-loop algorithms are already efficient. Consider using built-in sort or search if applicable for further micro-optimizations.");
  }

  if (timeNotation === "O(1)") {
    suggestions.push("The code already runs in constant time — excellent! Ensure edge cases (empty input, null) are handled.");
  }

  if (timeNotation.includes("log n") && !timeNotation.includes("n log n")) {
    suggestions.push("Logarithmic complexity is very efficient. Ensure the input array is sorted before calling binary search.");
  }

  if (suggestions.length === 0) {
    suggestions.push("Profile with real data to find practical hot spots — asymptotic complexity doesn't capture constants.");
    suggestions.push("Consider cache-friendly data access patterns (sequential vs. random memory access).");
  }

  // Always cap at 3
  return suggestions.slice(0, 3);
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Analyze code and return complexity report.
 * @param {string} code  Raw source code
 * @returns {object}
 */
function analyzeComplexity(code) {
  const { maxDepth, loopCount } = measureLoopNesting(code);
  const { recursive, fnName } = detectRecursion(code);
  const pattern = detectAlgorithmPattern(code);

  const timeComplexity = analyzeTime(code, maxDepth, loopCount, recursive, pattern);
  const spaceComplexity = analyzeSpace(code, maxDepth, recursive, pattern);
  const suggestions = generateSuggestions(
    timeComplexity.notation,
    spaceComplexity.notation,
    maxDepth,
    recursive,
    pattern
  );

  const linesOfCode = code.split("\n").filter((l) => l.trim().length > 0).length;

  const detectedPattern = pattern
    ? pattern.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : null;

  const overallAnalysis = buildSummary(timeComplexity, spaceComplexity, loopCount, recursive, detectedPattern, linesOfCode);

  return {
    timeComplexity,
    spaceComplexity,
    suggestions,
    overallAnalysis,
    linesOfCode,
    detectedPattern,
    loopDepth: maxDepth,
    isRecursive: recursive,
  };
}

function buildSummary(time, space, loops, recursive, pattern, loc) {
  let parts = [];

  if (pattern) parts.push(`Recognized pattern: ${pattern}.`);
  parts.push(
    `Time complexity is ${time.notation} (${time.label}) — ${time.explanation}`
  );
  parts.push(
    `Space complexity is ${space.notation} (${space.label}) — ${space.explanation}`
  );
  if (recursive) parts.push("The algorithm uses recursion.");
  if (loops > 0 && !recursive) parts.push(`Contains ${loops} loop${loops > 1 ? "s" : ""} with a maximum nesting depth of ${loops}.`);

  return parts.join(" ");
}

module.exports = { analyzeComplexity };
