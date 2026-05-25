export const LANG_META = {
  Python:     { color:"#3572A5", bg:"#3572A522", icon:"🐍" },
  JavaScript: { color:"#f7df1e", bg:"#f7df1e22", icon:"JS" },
  TypeScript: { color:"#3178c6", bg:"#3178c622", icon:"TS" },
  Java:       { color:"#b07219", bg:"#b0721922", icon:"☕" },
  "C++":      { color:"#f34b7d", bg:"#f34b7d22", icon:"C+" },
  C:          { color:"#aaaaaa", bg:"#aaaaaa22", icon:"C" },
  "C#":       { color:"#178600", bg:"#17860022", icon:"C#" },
  Rust:       { color:"#dea584", bg:"#dea58422", icon:"Rs" },
  Go:         { color:"#00ADD8", bg:"#00ADD822", icon:"Go" },
  Ruby:       { color:"#CC342D", bg:"#CC342D22", icon:"💎" },
  PHP:        { color:"#4F5D95", bg:"#4F5D9522", icon:"🐘" },
  Swift:      { color:"#F05138", bg:"#F0513822", icon:"Sw" },
  Kotlin:     { color:"#A97BFF", bg:"#A97BFF22", icon:"Kt" },
  SQL:        { color:"#e38c00", bg:"#e38c0022", icon:"Sq" },
  Shell:      { color:"#89e051", bg:"#89e05122", icon:"$_" },
  Unknown:    { color:"#00e5ff", bg:"#00e5ff22", icon:"{}" },
};

export const getLangMeta = (lang = "") => {
  const key = Object.keys(LANG_META).find(k => k.toLowerCase() === lang.toLowerCase());
  return LANG_META[key] || LANG_META.Unknown;
};

export const getComplexityColor = (n = "") => {
  if (n.includes("1)"))       return "#22c55e";
  if (n.includes("log n"))    return "#86efac";
  if (n.includes("n log"))    return "#fb923c";
  if (n.match(/n²|n\^2/))    return "#f87171";
  if (n.match(/n³|n\^3/))    return "#ef4444";
  if (n.match(/2ⁿ|2\^n/))   return "#dc2626";
  if (n.includes("n!"))       return "#991b1b";
  if (n.includes("V + E"))    return "#a78bfa";
  return "#fbbf24"; // default O(n)
};
