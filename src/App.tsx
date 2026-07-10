import React, { useState } from "react";
import SensiConverter from "./components/SensiConverter";
import PSACalibration from "./components/PSACalibration";
import AimTrainer from "./components/AimTrainer";
import ProPlayerCatalog from "./components/ProPlayerCatalog";
import AICoach from "./components/AICoach";
import FreeFirePanel from "./components/FreeFirePanel";
import { Crosshair, Sliders, CheckCircle2, Award, Brain, Target, Flame } from "lucide-react";

export default function App() {
  // Shared state to allow users to apply calculated sens direct to the trainer
  const [activeSens, setActiveSens] = useState<number>(0.4);
  const [activeDpi, setActiveDpi] = useState<number>(800);
  const [activeGameId, setActiveGameId] = useState<string>("valorant");

  // Tab control
  const [activeTab, setActiveTab] = useState<"converter" | "psa" | "trainer" | "coach" | "freefire">("freefire");

  const handleApplySensi = (sens: number, dpi: number, gameId: string) => {
    setActiveSens(sens);
    setActiveDpi(dpi);
    setActiveGameId(gameId);
    setActiveTab("trainer"); // automatically swap to trainer so they can practice
    
    // Smooth scroll to trainer
    setTimeout(() => {
      const el = document.getElementById("trainer-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] font-sans game-grid selection:bg-cyan-500/30 selection:text-cyan-300">
      {/* Top Header Glow */}
      <div className="absolute top-0 inset-x-0 h-80 bg-gradient-to-b from-cyan-500/5 via-transparent to-transparent pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        
        {/* App Branding & Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 border-b border-[#222] pb-8 bg-[#050505]">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-tr from-cyan-500 to-blue-700 rounded-sm rotate-45 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.15)]">
              <div className="-rotate-45">
                <Crosshair className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-display font-bold tracking-tighter text-white">
                  OMNI-AIM <span className="text-cyan-500 font-light ml-1">BR/REGION</span>
                </h1>
                <span className="text-[10px] bg-[#111] text-cyan-400 font-semibold px-2 py-0.5 rounded border border-[#222] font-mono">
                  BUILD 4.2.0
                </span>
              </div>
              <p className="text-xs text-[#888] font-mono uppercase tracking-wider mt-0.5">
                Ajuste fino de sensibilidade, conversor multi-jogo e rotinas de treino para o cenário brasileiro
              </p>
            </div>
          </div>

          {/* Quick HUD specs */}
          <div className="flex items-center gap-4 bg-[#0a0a0a] border border-[#222] px-5 py-3 rounded-md text-xs font-mono">
            <div className="border-r border-[#222] pr-4">
              <span className="text-[#666] block text-[9px] uppercase tracking-wider">Sens Carregada</span>
              <span className="text-cyan-400 font-bold text-sm">{activeSens}</span>
            </div>
            <div className="border-r border-[#222] pr-4">
              <span className="text-[#666] block text-[9px] uppercase tracking-wider">DPI Carregado</span>
              <span className="text-white font-bold text-sm">{activeDpi}</span>
            </div>
            <div>
              <span className="text-[#666] block text-[9px] uppercase tracking-wider">Jogo Atual</span>
              <span className="text-white font-bold text-sm uppercase">{activeGameId}</span>
            </div>
          </div>
        </header>

        {/* Dashboard Navigation Tabs */}
        <div className="flex flex-wrap border-b border-[#222] mb-8 gap-2 p-1 bg-[#0a0a0a] rounded-lg max-w-5xl border">
          <button
            onClick={() => setActiveTab("freefire")}
            className={`flex items-center gap-2 px-5 py-3 rounded-md text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer relative overflow-hidden ${
              activeTab === "freefire"
                ? "bg-red-950/30 text-red-500 border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
                : "text-red-400/70 hover:text-red-400 hover:bg-red-950/10"
            }`}
          >
            <Flame className={`w-3.5 h-3.5 ${activeTab === "freefire" ? "animate-pulse text-red-500" : ""}`} />
            Nexus Optimizer 2.0
            {activeTab !== "freefire" && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("converter")}
            className={`flex items-center gap-2 px-5 py-3 rounded-md text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "converter"
                ? "bg-[#111] text-cyan-400 border border-[#222] shadow-sm"
                : "text-[#666] hover:text-white hover:bg-zinc-900/20"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Conversor & Pro Sets
          </button>

          <button
            onClick={() => setActiveTab("psa")}
            className={`flex items-center gap-2 px-5 py-3 rounded-md text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "psa"
                ? "bg-[#111] text-cyan-400 border border-[#222] shadow-sm"
                : "text-[#666] hover:text-white hover:bg-zinc-900/20"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Calibrador PSA
          </button>

          <button
            onClick={() => setActiveTab("trainer")}
            className={`flex items-center gap-2 px-5 py-3 rounded-md text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "trainer"
                ? "bg-[#111] text-cyan-400 border border-[#222] shadow-sm"
                : "text-[#666] hover:text-white hover:bg-zinc-900/20"
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            Simulador de Mira
          </button>

          <button
            onClick={() => setActiveTab("coach")}
            className={`flex items-center gap-2 px-5 py-3 rounded-md text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "coach"
                ? "bg-[#111] text-cyan-400 border border-[#222] shadow-sm"
                : "text-[#666] hover:text-white hover:bg-zinc-900/20"
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            Técnico de Mira IA
          </button>
        </div>

        {/* Tab Contents */}
        <div className="space-y-8 min-h-[500px]">
          {activeTab === "freefire" && (
            <div>
              <FreeFirePanel />
            </div>
          )}

          {activeTab === "converter" && (
            <div className="space-y-8">
              {/* Sensi Converter component */}
              <SensiConverter onSelectSensi={handleApplySensi} />

              {/* Pro Player catalog component */}
              <ProPlayerCatalog onApplyProSensi={handleApplySensi} />
            </div>
          )}

          {activeTab === "psa" && (
            <div>
              <PSACalibration onApplyPerfectSens={(sens, gameId) => handleApplySensi(sens, activeDpi, gameId)} />
            </div>
          )}

          {activeTab === "trainer" && (
            <div>
              <AimTrainer
                initialSens={activeSens}
                initialDpi={activeDpi}
                initialGameId={activeGameId}
              />
            </div>
          )}

          {activeTab === "coach" && (
            <div>
              <AICoach />
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-16 border-t border-[#222] pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-[#444] font-mono uppercase">
          <div>STATUS: ENCRYPTED_STREAMS_ACTIVE</div>
          <div className="text-center sm:text-right">
            <span>BUILD: 4.2.0-BRAZIL-CORE</span>
            <span className="mx-2">|</span>
            <span>SYSTEM READY</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
