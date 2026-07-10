import React, { useState } from "react";
import { GAMES } from "../data";
import { GameConfig } from "../types";
import { Copy, Check, Info, HelpCircle } from "lucide-react";

interface SensiConverterProps {
  onSelectSensi?: (sens: number, dpi: number, gameId: string) => void;
}

export default function SensiConverter({ onSelectSensi }: SensiConverterProps) {
  const [sourceGameId, setSourceGameId] = useState<string>("valorant");
  const [sourceDpi, setSourceDpi] = useState<number>(800);
  const [sourceSens, setSourceSens] = useState<number>(0.4);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sourceGame = GAMES.find((g) => g.id === sourceGameId) || GAMES[0];

  // Convert source sensitivity to raw Valorant equivalent
  const valEquivalent = sourceSens / sourceGame.fatorValorant;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-6 shadow-xl relative overflow-hidden" id="converter-section">
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-sm border border-cyan-500/20">
          <Info className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-display font-bold text-white uppercase tracking-wider">Conversor Multi-Jogo</h2>
          <p className="text-xs text-[#888]">Converta sua sensibilidade entre os maiores jogos competitivos do mercado</p>
        </div>
      </div>

      {/* Input Form */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8 bg-[#111] p-5 rounded-md border border-[#222]">
        <div>
          <label className="block text-[10px] font-medium text-[#666] uppercase tracking-widest mb-2">Jogo de Origem</label>
          <select
            value={sourceGameId}
            onChange={(e) => {
              const selected = GAMES.find(g => g.id === e.target.value);
              if (selected) {
                setSourceGameId(e.target.value);
                setSourceSens(selected.sensPadrao);
              }
            }}
            className="w-full bg-[#050505] text-white border border-[#222] hover:border-zinc-700 rounded-md px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-colors cursor-pointer font-mono"
          >
            {GAMES.map((game) => (
              <option key={game.id} value={game.id}>
                {game.nome}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-medium text-[#666] uppercase tracking-widest mb-2">DPI do Mouse</label>
          <div className="relative">
            <input
              type="number"
              value={sourceDpi || ""}
              onChange={(e) => setSourceDpi(Math.max(1, parseInt(e.target.value) || 0))}
              placeholder="Ex: 800"
              className="w-full bg-[#050505] text-white border border-[#222] hover:border-zinc-700 rounded-md px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-colors font-mono"
            />
            <span className="absolute right-3 top-2.5 text-[10px] text-[#444] font-mono">DPI</span>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-medium text-[#666] uppercase tracking-widest mb-2">Sensibilidade Atual</label>
          <input
            type="number"
            step="0.001"
            value={sourceSens}
            onChange={(e) => setSourceSens(Math.max(0.001, parseFloat(e.target.value) || 0))}
            placeholder="Ex: 0.4"
            className="w-full bg-[#050505] text-white border border-[#222] hover:border-zinc-700 rounded-md px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-colors font-mono"
          />
        </div>
      </div>

      {/* Conversion Grid */}
      <h3 className="text-[10px] font-display font-bold uppercase tracking-[0.2em] text-cyan-500 mb-4">Resultados Equivalentes</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {GAMES.map((targetGame) => {
          // Calculate target sens
          const targetSens = parseFloat((valEquivalent * targetGame.fatorValorant).toFixed(4));
          const targetEdpi = Math.round(sourceDpi * targetSens);
          const isSource = targetGame.id === sourceGameId;

          return (
            <div
              key={targetGame.id}
              className={`p-4 rounded-md border transition-all ${
                isSource
                  ? "bg-cyan-950/20 border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.05)]"
                  : "bg-[#111] border-[#222] hover:border-zinc-700"
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-semibold text-white block truncate max-w-[150px]" title={targetGame.nome}>
                  {targetGame.nome}
                </span>
                {isSource && (
                  <span className="text-[9px] bg-cyan-500/15 text-cyan-400 font-mono px-2 py-0.5 rounded-sm border border-cyan-500/20">
                    Origem
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-2 my-3">
                <span className="text-2xl font-mono font-bold text-white">
                  {targetSens}
                </span>
                <span className="text-[10px] text-[#666] font-mono">sens</span>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-[#222]/80 text-[10px] text-[#888]">
                <span className="font-mono">eDPI: {targetEdpi}</span>
                
                <div className="flex gap-2">
                  {onSelectSensi && (
                    <button
                      onClick={() => onSelectSensi(targetSens, sourceDpi, targetGame.id)}
                      className="text-[9px] text-[#888] hover:text-cyan-400 transition-colors font-bold uppercase tracking-wider"
                    >
                      Treinar
                    </button>
                  )}
                  
                  <button
                    onClick={() => handleCopy(targetSens.toString(), targetGame.id)}
                    className="text-[#666] hover:text-white transition-colors p-1"
                    title="Copiar Sensibilidade"
                  >
                    {copiedId === targetGame.id ? (
                      <Check className="w-3.5 h-3.5 text-cyan-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 p-4 bg-[#050505] rounded-md border border-[#222] flex gap-3 text-xs text-[#888] leading-relaxed">
        <HelpCircle className="w-5 h-5 text-[#444] flex-shrink-0" />
        <div>
          <span className="text-white font-bold block mb-0.5 font-mono uppercase text-[10px] tracking-wider">Como a conversão funciona?</span>
          Cada jogo calcula os graus de rotação do mouse de maneira diferente através de sua escala de Yaw. Por exemplo, o Counter-Strike usa um multiplicador de rotação de 0.022 por contagem do mouse, enquanto o Valorant usa 0.07. Nosso conversor utiliza a taxa de Yaw precisa de cada motor de jogo para garantir que a distância física que você move o mouse na vida real resulte em rotações idênticas em qualquer jogo!
        </div>
      </div>
    </div>
  );
}
