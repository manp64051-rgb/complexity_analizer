import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Code2, History, Zap } from "lucide-react";

export default function Navbar() {
  const { pathname } = useLocation();
  const links = [
    { to:"/",       label:"Analyze", icon:<Zap size={14}/> },
    { to:"/history",label:"History", icon:<History size={14}/> },
  ];
  return (
    <header className="relative z-20 border-b border-border glass sticky top-0">
      <nav className="max-w-7xl mx-auto px-6 h-15 flex items-center justify-between" style={{height:60}}>
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/25 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
            <Code2 size={15} className="text-accent"/>
          </div>
          <span className="font-display font-bold text-lg tracking-tight">
            Code<span className="neon-text">Scope</span>
          </span>
        </Link>
        <div className="flex items-center gap-1">
          {links.map(({to,label,icon})=>{
            const active = pathname===to;
            return (
              <Link key={to} to={to}>
                <motion.div whileHover={{scale:1.02}} whileTap={{scale:.97}}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${active?"bg-accent/10 text-accent border border-accent/20":"text-muted hover:text-text hover:bg-surface"}`}>
                  {icon}{label}
                </motion.div>
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
