# 🔬 CodeScope v2 — Self-Contained Complexity Analyzer

**Zero external APIs. No AI keys. No network calls at runtime.**

Everything runs on your own machine: language detection, complexity analysis, MongoDB persistence.

---

## 🏗️ Stack

| Layer     | Tech                                         |
|-----------|----------------------------------------------|
| Frontend  | React 18 + Vite, Tailwind CSS, Framer Motion, CodeMirror 6 |
| Backend   | Node.js + Express (pure JS analysis engine)  |
| Database  | MongoDB 7 via Mongoose                        |
| Container | Docker + Docker Compose                       |

---

## 🚀 Start in one command

```bash
docker compose up --build
```

- **App** → http://localhost:3000  
- **API** → http://localhost:5000/api  
- **MongoDB** → localhost:27017

No API keys needed. No environment variables to configure beyond MongoDB credentials (pre-set in `.env`).

---

## 🧠 How the Analysis Engine Works

### Language Detection (`services/languageDetector.js`)
Weighted pattern fingerprinting across **15 languages**:
- Each language has 8–14 syntax patterns with individual weights
- Negative patterns penalize wrong language matches
- Returns language name + confidence score (0–99%)
- Languages: Python, JavaScript, TypeScript, Java, C++, C, C#, Go, Rust, Ruby, PHP, Swift, Kotlin, SQL, Shell

### Complexity Analysis (`services/complexityAnalyzer.js`)

**Time Complexity** — multi-stage heuristics:
1. **Algorithm pattern recognition** — named patterns take highest priority  
   (binary search, merge sort, quick sort, BFS/DFS, Fibonacci, DP, hash map lookup)
2. **Loop nesting depth** — walks the AST character-by-character measuring brace depth  
   (depth 1→O(n), depth 2→O(n²), depth 3→O(n³))
3. **Recursion detection** — extracts function names, checks for self-calls  
   (single-path→O(n), branching→O(2ⁿ), with loops→O(n log n))
4. **No control flow** → O(1)

**Space Complexity** — independent heuristics:
- Allocation detection (new, malloc, [], {})
- Data structure presence (HashMap, vector, list)
- Recursion stack depth
- 2D array / matrix patterns

---

## 📡 API

| Method   | URL                    | Description                              |
|----------|------------------------|------------------------------------------|
| `POST`   | `/api/analyze`         | Analyze code — body: `{ "code": "..." }` |
| `GET`    | `/api/history`         | Paginated history (`?page=1&limit=10`)   |
| `GET`    | `/api/history/:id`     | Single analysis by ID                    |
| `DELETE` | `/api/history/:id`     | Delete analysis                          |
| `GET`    | `/api/health`          | Health check                             |

---

## 📁 Structure

```
code-analyzer/
├── docker-compose.yml
├── .env                        ← Mongo credentials
├── backend/
│   ├── .env
│   ├── server.js
│   ├── models/Analysis.js
│   ├── controllers/
│   ├── routes/
│   └── services/
│       ├── languageDetector.js   ← 15-language fingerprinter
│       └── complexityAnalyzer.js ← Time & space engine
└── frontend/
    └── src/
        ├── pages/  (Analyze, History, Detail)
        ├── components/
        └── utils/
```
