import React from "react";
import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import AnalyzePage from "./pages/AnalyzePage";
import HistoryPage from "./pages/HistoryPage";
import DetailPage from "./pages/DetailPage";
import ParticleBackground from "./components/ParticleBackground";

export default function App() {
  return (
    <div className="min-h-screen bg-bg text-text font-body relative overflow-x-hidden">
      <ParticleBackground />
      <Navbar />
      <main className="relative z-10">
        <Routes>
          <Route path="/"          element={<AnalyzePage />} />
          <Route path="/history"   element={<HistoryPage />} />
          <Route path="/history/:id" element={<DetailPage />} />
        </Routes>
      </main>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: { background:"#0f0f1a", color:"#dde1f0", border:"1px solid #1a1a2e", fontFamily:"'DM Sans',sans-serif" },
          success: { iconTheme:{ primary:"#00e5ff", secondary:"#0f0f1a" } },
          error:   { iconTheme:{ primary:"#f87171", secondary:"#0f0f1a" } },
        }}
      />
    </div>
  );
}
