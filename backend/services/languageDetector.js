/**
 * languageDetector.js
 * Self-contained language detection via weighted syntax fingerprinting.
 * No external APIs or libraries required.
 */

const LANGUAGES = [
  {
    name: "Python",
    tests: [
      { pattern: /^\s*def\s+\w+\s*\(/m,              weight: 15 },
      { pattern: /^\s*class\s+\w+.*:/m,               weight: 10 },
      { pattern: /\bprint\s*\(/,                       weight:  8 },
      { pattern: /\bimport\s+\w+/,                    weight:  6 },
      { pattern: /\bfrom\s+\w+\s+import\b/,           weight:  8 },
      { pattern: /\belif\b/,                           weight: 12 },
      { pattern: /:\s*\n\s+\S/m,                      weight:  6 }, // indented block
      { pattern: /\blen\s*\(/,                         weight:  7 },
      { pattern: /\brange\s*\(/,                       weight:  9 },
      { pattern: /\bself\b/,                           weight: 12 },
      { pattern: /\bTrue\b|\bFalse\b|\bNone\b/,       weight:  8 },
      { pattern: /#.*$/m,                              weight:  2 },
      { pattern: /"""|'''/,                            weight:  5 },
    ],
    negative: [/^\s*\{/, /;$/, /<\?php/, /\bfun\b/, /\bfunc\b/],
  },
  {
    name: "JavaScript",
    tests: [
      { pattern: /\bconst\b|\blet\b|\bvar\b/,         weight: 10 },
      { pattern: /=>/,                                 weight: 12 },
      { pattern: /\bconsole\.(log|error|warn)\b/,      weight: 15 },
      { pattern: /\bfunction\s*\w*\s*\(/,              weight: 10 },
      { pattern: /\bdocument\b|\bwindow\b/,            weight: 12 },
      { pattern: /\bnull\b|\bundefined\b/,             weight:  8 },
      { pattern: /\bpromise\b|\basync\b|\bawait\b/i,   weight:  8 },
      { pattern: /require\s*\(/,                       weight:  9 },
      { pattern: /module\.exports/,                    weight: 12 },
      { pattern: /\bimport\s+.*from\s+['"]/,           weight:  8 },
      { pattern: /\.forEach\b|\.map\b|\.filter\b/,     weight:  8 },
      { pattern: /===|!==|\?\?|``/,                    weight:  6 },
    ],
    negative: [/^\s*(public|private|protected)\b/m, /\bSystem\.out\b/, /\bprintln!\b/],
  },
  {
    name: "TypeScript",
    tests: [
      { pattern: /:\s*(string|number|boolean|any|void|never)\b/, weight: 18 },
      { pattern: /\binterface\s+\w+/,                 weight: 18 },
      { pattern: /\btype\s+\w+\s*=/,                  weight: 15 },
      { pattern: /<\w+>/,                              weight:  8 }, // generics
      { pattern: /\bReadonly\b|\bPartial\b|\bPick\b/,  weight: 15 },
      { pattern: /\benum\s+\w+/,                      weight: 14 },
      { pattern: /\bconst\b|\blet\b/,                 weight:  6 },
      { pattern: /=>/,                                 weight:  6 },
      { pattern: /as\s+\w+/,                          weight:  8 }, // type assertion
    ],
    negative: [/\bSystem\.out\b/, /\bprintln!\b/, /\bfun\b/],
  },
  {
    name: "Java",
    tests: [
      { pattern: /\bpublic\s+(class|interface|enum)\b/, weight: 18 },
      { pattern: /\bSystem\.out\.(print|println)\b/,    weight: 18 },
      { pattern: /\bimport\s+java\./,                   weight: 18 },
      { pattern: /\bvoid\s+\w+\s*\(/,                  weight:  8 },
      { pattern: /\bpublic\s+static\s+void\s+main\b/,  weight: 20 },
      { pattern: /\bnew\s+\w+\s*\(/,                   weight:  6 },
      { pattern: /\bArrayList|HashMap|LinkedList\b/,    weight: 12 },
      { pattern: /@Override|@SuppressWarnings/,         weight: 14 },
      { pattern: /\bextends\b|\bimplements\b/,         weight: 10 },
      { pattern: /\bthrows\s+\w+/,                     weight: 10 },
    ],
    negative: [/\bfun\b/, /\bval\b|\bvar\b.*=/, /#include/],
  },
  {
    name: "C++",
    tests: [
      { pattern: /#include\s*<[a-z_]+>/,               weight: 18 },
      { pattern: /\bstd::/,                            weight: 18 },
      { pattern: /\bcout\s*<</,                        weight: 18 },
      { pattern: /\bcin\s*>>/,                         weight: 15 },
      { pattern: /\bvector\s*</,                        weight: 14 },
      { pattern: /\bnamespace\s+std\b/,                weight: 16 },
      { pattern: /\btemplate\s*</,                      weight: 14 },
      { pattern: /\bauto\s+\w+/,                       weight:  8 },
      { pattern: /::/,                                  weight:  7 },
      { pattern: /\bnullptr\b/,                        weight: 12 },
      { pattern: /\bdelete\b|\bnew\b/,                 weight:  8 },
    ],
    negative: [/\bSystem\.out\b/, /\bpublic\s+class\b/],
  },
  {
    name: "C",
    tests: [
      { pattern: /#include\s*<(stdio|stdlib|string|math)\.h>/,  weight: 18 },
      { pattern: /\bprintf\s*\(/,                      weight: 18 },
      { pattern: /\bscanf\s*\(/,                       weight: 16 },
      { pattern: /\bmalloc\s*\(|\bfree\s*\(/,          weight: 16 },
      { pattern: /\bstruct\s+\w+/,                     weight: 10 },
      { pattern: /\bint\s+main\s*\(/,                  weight: 12 },
      { pattern: /\*\w+|\w+\s*\*/,                     weight:  6 }, // pointers
      { pattern: /\bsizeof\s*\(/,                      weight: 12 },
      { pattern: /\bNULL\b/,                           weight: 10 },
    ],
    negative: [/\bstd::/, /\bcout\b/, /\bclass\b/, /\busing namespace\b/],
  },
  {
    name: "C#",
    tests: [
      { pattern: /\busing\s+System\b/,                 weight: 18 },
      { pattern: /\bConsole\.(Write|WriteLine)\b/,     weight: 18 },
      { pattern: /\bnamespace\s+\w+/,                  weight: 14 },
      { pattern: /\bpublic\s+(class|interface|enum)\b/, weight: 12 },
      { pattern: /\bvar\s+\w+\s*=/,                   weight:  8 },
      { pattern: /\bList<|Dictionary<|HashSet</,        weight: 14 },
      { pattern: /\bLINQ\b|\.Where\(|\.Select\(/,      weight: 14 },
      { pattern: /\basync\s+Task\b/,                   weight: 14 },
      { pattern: /\[Attribute\]|\[Serializable\]/,     weight: 12 },
      { pattern: /\bstring\b.*\{.*get;/,               weight: 12 },
    ],
    negative: [/\bSystem\.out\b/, /#include/, /\bfun\b/],
  },
  {
    name: "Go",
    tests: [
      { pattern: /\bpackage\s+\w+/,                    weight: 18 },
      { pattern: /\bfunc\s+\w+\s*\(/,                  weight: 15 },
      { pattern: /\bfmt\.(Print|Println|Sprintf)\b/,   weight: 18 },
      { pattern: /\bimport\s+\(/,                      weight: 12 },
      { pattern: /:=/,                                  weight: 14 },
      { pattern: /\bgoroutine\b|\bchan\b|\bselect\b/,  weight: 18 },
      { pattern: /\bdefer\b/,                          weight: 14 },
      { pattern: /\binterface\s*\{/,                   weight: 10 },
      { pattern: /\bmake\s*\(/,                        weight:  8 },
      { pattern: /\bnil\b/,                            weight:  8 },
    ],
    negative: [/\bclass\b/, /\bvoid\b/, /\bSystem\b/],
  },
  {
    name: "Rust",
    tests: [
      { pattern: /\bfn\s+\w+\s*\(/,                   weight: 16 },
      { pattern: /\blet\s+mut\b/,                      weight: 18 },
      { pattern: /\bprintln!\s*\(/,                    weight: 18 },
      { pattern: /\buse\s+std::/,                      weight: 16 },
      { pattern: /\bimpl\s+\w+/,                       weight: 14 },
      { pattern: /\bmatch\s+\w+\s*\{/,                 weight: 14 },
      { pattern: /\bVec\s*::|HashMap\s*::/,            weight: 14 },
      { pattern: /&str\b|&mut\b|&\w+/,                 weight: 12 },
      { pattern: /\bSome\b|\bNone\b|\bResult\b/,       weight: 12 },
      { pattern: /->/,                                  weight:  8 },
    ],
    negative: [/\bclass\b/, /\bvoid\b/, /\bcout\b/],
  },
  {
    name: "Ruby",
    tests: [
      { pattern: /\bdef\s+\w+/,                        weight: 12 },
      { pattern: /\bputs\b|\bprint\b/,                  weight: 12 },
      { pattern: /\bend\b/,                             weight:  8 },
      { pattern: /\.\s*(each|map|select|reject|inject)\b/, weight: 14 },
      { pattern: /\battr_(accessor|reader|writer)\b/,   weight: 18 },
      { pattern: /\bdo\s*\|.*\|/,                       weight: 14 },
      { pattern: /\bnil\b/,                             weight:  8 },
      { pattern: /\brequire\s+['"]/,                    weight: 10 },
      { pattern: /@\w+/,                                weight:  8 }, // instance var
    ],
    negative: [/\bSystem\.out\b/, /#include/, /\bfn\b/],
  },
  {
    name: "PHP",
    tests: [
      { pattern: /<\?php/,                              weight: 25 },
      { pattern: /\$\w+/,                              weight: 16 },
      { pattern: /\becho\s+/,                           weight: 15 },
      { pattern: /\bfunction\s+\w+\s*\(\$/, weight: 14 },
      { pattern: /\barray\s*\(|=>\s*\[/,               weight: 12 },
      { pattern: /\bnull\b|\btrue\b|\bfalse\b/i,       weight:  6 },
      { pattern: /\->/,                                 weight:  8 },
    ],
    negative: [/\bvar\b|\bconst\b|\blet\b/],
  },
  {
    name: "Swift",
    tests: [
      { pattern: /\bimport\s+(UIKit|SwiftUI|Foundation)\b/, weight: 20 },
      { pattern: /\bvar\s+\w+:\s*\w+/,                 weight: 14 },
      { pattern: /\blet\s+\w+:\s*\w+/,                 weight: 14 },
      { pattern: /\bfunc\s+\w+/,                       weight: 12 },
      { pattern: /\bguard\s+let\b/,                    weight: 16 },
      { pattern: /\boptional\b|\?\./i,                 weight: 12 },
      { pattern: /\bprint\s*\(/,                       weight:  8 },
      { pattern: /->/,                                  weight:  6 },
      { pattern: /\bstruct\s+\w+\s*\{/,                weight: 10 },
    ],
    negative: [/\bSystem\.out\b/, /#include/, /\bprintln!\b/],
  },
  {
    name: "Kotlin",
    tests: [
      { pattern: /\bfun\s+\w+\s*\(/,                   weight: 18 },
      { pattern: /\bval\s+\w+/,                        weight: 14 },
      { pattern: /\bvar\s+\w+:/,                       weight: 12 },
      { pattern: /\bprintln\s*\(/,                     weight: 14 },
      { pattern: /\bdata\s+class\b/,                   weight: 18 },
      { pattern: /\bnull\b|\?\./,                      weight:  8 },
      { pattern: /\bwhen\s*\(/,                        weight: 16 },
      { pattern: /\blistOf\b|\bmapOf\b/,               weight: 16 },
      { pattern: /\boverride\s+fun\b/,                 weight: 16 },
    ],
    negative: [/\bSystem\.out\b/, /#include/, /\bfn\b/],
  },
  {
    name: "SQL",
    tests: [
      { pattern: /\bSELECT\b/i,                        weight: 18 },
      { pattern: /\bFROM\b/i,                          weight: 14 },
      { pattern: /\bWHERE\b/i,                         weight: 12 },
      { pattern: /\bINSERT\s+INTO\b/i,                 weight: 16 },
      { pattern: /\bCREATE\s+TABLE\b/i,                weight: 16 },
      { pattern: /\bJOIN\b/i,                          weight: 12 },
      { pattern: /\bGROUP\s+BY\b/i,                   weight: 14 },
    ],
    negative: [],
  },
  {
    name: "Shell",
    tests: [
      { pattern: /^#!\/bin\/(bash|sh|zsh)/m,           weight: 22 },
      { pattern: /\becho\s+/,                           weight: 10 },
      { pattern: /\$\{?\w+\}?/,                        weight:  8 },
      { pattern: /\bif\s+\[/,                          weight: 14 },
      { pattern: /\bfi\b/,                             weight: 14 },
      { pattern: /\bfor\s+\w+\s+in\b/,                weight: 12 },
      { pattern: /\|\||\&\&/,                          weight:  6 },
    ],
    negative: [/\bdef\b/, /\bclass\b/, /\bfn\b/],
  },
];

/**
 * Detect language from source code.
 * Returns { language, confidence, scores }
 */
function detectLanguage(code) {
  if (!code || !code.trim()) {
    return { language: "Unknown", confidence: 0, scores: [] };
  }

  const scores = LANGUAGES.map((lang) => {
    // Apply negative signals first
    const penalized = lang.negative.some((rx) => rx.test(code));
    if (penalized) return { language: lang.name, score: 0 };

    const score = lang.tests.reduce((acc, { pattern, weight }) => {
      return acc + (pattern.test(code) ? weight : 0);
    }, 0);

    return { language: lang.name, score };
  });

  scores.sort((a, b) => b.score - a.score);

  const top = scores[0];
  const second = scores[1];
  const total = scores.reduce((s, x) => s + x.score, 0) || 1;

  // Confidence: relative dominance of top score
  const rawConf = total > 0 ? Math.round((top.score / total) * 100) : 0;
  // Scale: low score → low confidence
  const absConf = Math.min(99, Math.round((top.score / 60) * 100));
  const confidence = Math.min(rawConf + 10, absConf, 99);

  return {
    language: top.score > 0 ? top.language : "Unknown",
    confidence: top.score > 0 ? Math.max(confidence, 40) : 0,
    scores: scores.slice(0, 5),
  };
}

module.exports = { detectLanguage };
