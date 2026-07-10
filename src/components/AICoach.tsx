import React, { useState } from "react";
import { AICoachResponse } from "../types";
import { Brain, Sparkles, Send, RotateCcw, AlertTriangle, ShieldCheck, Target, HeartHandshake } from "lucide-react";

export default function AICoach() {
  // Form state
  const [jogo, setJogo] = useState("Valorant");
  const [dpi, setDpi] = useState<number>(800);
  const [sensibilidade, setSensibilidade] = useState<number>(0.4);
  const [espacoMouse, setEspacoMouse] = useState("Médio (25 a 40cm) - Mousepad padrão");
  const [tipoPegada, setTipoPegada] = useState("Claw Grip (Garra)");
  const [principalDificuldade, setPrincipalDificuldade] = useState("");

  // Loading & Response state
  const [loading, setLoading] = useState(false);
  const [coachResponse, setCoachResponse] = useState<AICoachResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadingQuotes = [
    "Ajustando o DPI virtual...",
    "Analisando taxas de sobreposição de pixels...",
    "Verificando o tamanho da sua mesa...",
    "Consultando treinos de pro players brasileiros...",
    "Calculando eDPI ideal para micro-flicks...",
    "Escrevendo sua rotina de treino personalizada..."
  ];
  const [activeQuoteIndex, setActiveQuoteIndex] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!principalDificuldade.trim()) {
      setError("Por favor, relate brevemente sua maior dificuldade para que o IA Coach possa ajudar!");
      return;
    }

    setLoading(true);
    setError(null);
    setCoachResponse(null);

    // Rotate quote interval
    const quoteInterval = setInterval(() => {
      setActiveQuoteIndex((prev) => (prev + 1) % loadingQuotes.length);
    }, 2500);

    try {
      const response = await fetch("/api/analise-sensibilidade", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          jogo,
          dpi,
          sensibilidade,
          espacoMouse,
          tipoPegada,
          principalDificuldade
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Houve uma falha ao contatar o servidor.");
      }

      const data: AICoachResponse = await response.json();
      setCoachResponse(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erro inesperado ao conectar ao AI Coach. Certifique-se de que a chave do Gemini está inserida nos Secrets.");
    } finally {
      clearInterval(quoteInterval);
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCoachResponse(null);
    setPrincipalDificuldade("");
    setError(null);
  };

  return (
    <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-6 shadow-xl relative overflow-hidden" id="ai-coach-section">
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-sm border border-cyan-500/20">
          <Brain className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-display font-bold text-white uppercase tracking-wider">Treinador de Mira IA (Gemini)</h2>
          <p className="text-xs text-[#888]">Analise seus problemas de mira e obtenha um ajuste fino de sensibilidade personalizado</p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="relative mb-6">
            <div className="w-16 h-16 border-4 border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin" />
            <Sparkles className="w-6 h-6 text-cyan-400 absolute inset-0 m-auto animate-pulse" />
          </div>
          <h3 className="text-base font-display font-bold text-white uppercase tracking-wider mb-1">Seu Técnico de Mira está pensando...</h3>
          <p className="text-xs text-cyan-400 font-mono animate-pulse min-h-[20px]">
            {loadingQuotes[activeQuoteIndex]}
          </p>
        </div>
      ) : coachResponse ? (
        <div className="space-y-6">
          <div className="bg-cyan-500/10 border border-cyan-500/20 p-4 rounded-md flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-zinc-300 leading-relaxed">
              <span className="font-semibold text-cyan-400 uppercase tracking-wider">Análise concluída!</span> Com base nos seus dados de DPI, sensibilidade e dificuldade mecânica, seu técnico de mira estruturou a seguinte rotina corretiva.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Sensibility and Diagnostics */}
            <div className="space-y-5">
              {/* Sens Recomendada */}
              <div className="bg-[#111] p-5 rounded-md border border-[#222]">
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest block mb-2 font-mono">Ajuste de Sensibilidade</span>
                <p className="text-xs text-[#a0a0a0] leading-relaxed font-sans font-medium">
                  {coachResponse.sensibilidadeRecomendada}
                </p>
              </div>

              {/* Analise do Problema */}
              <div className="bg-[#111] p-5 rounded-md border border-[#222]">
                <span className="text-[10px] text-rose-400 font-bold uppercase tracking-widest block mb-2 font-mono">Diagnóstico de Mira</span>
                <p className="text-xs text-[#a0a0a0] leading-relaxed font-sans">
                  {coachResponse.analiseProblema}
                </p>
              </div>
            </div>

            {/* Space physical and training drills */}
            <div className="space-y-5">
              {/* Espaco Fisico */}
              <div className="bg-[#111] p-5 rounded-md border border-[#222]">
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest block mb-2 font-mono">Espaço Físico & Hardware</span>
                <p className="text-xs text-[#a0a0a0] leading-relaxed font-sans">
                  {coachResponse.espacoFisicoFeedback}
                </p>
              </div>

              {/* Ergonomia */}
              <div className="bg-[#111] p-5 rounded-md border border-[#222]">
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest block mb-2.5 font-mono">Dicas de Postura e Ergonomia</span>
                <ul className="space-y-2 text-xs text-[#a0a0a0]">
                  {coachResponse.dicasErgonomia.map((tip, idx) => (
                    <li key={idx} className="flex gap-2.5 items-start">
                      <HeartHandshake className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Training routines block */}
          <div className="bg-[#111] p-6 rounded-md border border-[#222]">
            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest block mb-3.5 flex items-center gap-2 font-mono">
              <Target className="w-4 h-4" />
              Rotina de Treino Corretiva Recomendada (Faça Diariamente)
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {coachResponse.treinoSugerido.map((drill, idx) => (
                <div key={idx} className="p-4 bg-[#050505] border border-[#222] rounded-md relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 right-0 w-8 h-8 bg-cyan-500/5 text-cyan-500/10 font-mono text-4xl font-black select-none pointer-events-none">
                    {idx + 1}
                  </div>
                  <p className="text-xs text-[#a0a0a0] leading-relaxed mt-2 font-medium">
                    {drill}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleReset}
              className="bg-[#111] hover:bg-[#222] text-[#e0e0e0] border border-[#222] font-semibold py-2 px-4 rounded-md text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Nova Análise com IA
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 p-3.5 rounded-md flex items-start gap-2.5 text-xs text-rose-400">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left Col */}
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-medium text-[#666] uppercase tracking-widest mb-2 font-mono">Jogo que deseja focar</label>
                <select
                  value={jogo}
                  onChange={(e) => setJogo(e.target.value)}
                  className="w-full bg-[#050505] text-white border border-[#222] hover:border-zinc-700 rounded-md px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer font-medium"
                >
                  <option value="Valorant">Valorant</option>
                  <option value="CS2">Counter-Strike 2</option>
                  <option value="Free Fire">Free Fire (Emulador)</option>
                  <option value="Apex Legends">Apex Legends</option>
                  <option value="Fortnite">Fortnite</option>
                  <option value="Overwatch 2">Overwatch 2</option>
                  <option value="Call of Duty / Warzone">Call of Duty / Warzone</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-medium text-[#666] uppercase tracking-widest mb-2 font-mono">DPI Atual</label>
                  <input
                    type="number"
                    value={dpi || ""}
                    onChange={(e) => setDpi(Math.max(1, parseInt(e.target.value) || 0))}
                    className="w-full bg-[#050505] text-white border border-[#222] hover:border-zinc-700 rounded-md px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-[#666] uppercase tracking-widest mb-2 font-mono">Sens no Jogo</label>
                  <input
                    type="number"
                    step="0.001"
                    value={sensibilidade}
                    onChange={(e) => setSensibilidade(Math.max(0.001, parseFloat(e.target.value) || 0))}
                    className="w-full bg-[#050505] text-white border border-[#222] hover:border-zinc-700 rounded-md px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-medium text-[#666] uppercase tracking-widest mb-2 font-mono">Tipo de Pegada do Mouse</label>
                <select
                  value={tipoPegada}
                  onChange={(e) => setTipoPegada(e.target.value)}
                  className="w-full bg-[#050505] text-white border border-[#222] hover:border-zinc-700 rounded-md px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer font-medium"
                >
                  <option value="Claw Grip (Garra)">Claw Grip (Garra)</option>
                  <option value="Palm Grip (Palma)">Palm Grip (Palma)</option>
                  <option value="Fingertip Grip (Ponta dos Dedos)">Fingertip Grip (Ponta dos Dedos)</option>
                  <option value="Não sei / Híbrida">Não sei / Pegada Híbrida</option>
                </select>
              </div>
            </div>

            {/* Right Col */}
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-medium text-[#666] uppercase tracking-widest mb-2 font-mono">Espaço Físico / Mousepad</label>
                <select
                  value={espacoMouse}
                  onChange={(e) => setEspacoMouse(e.target.value)}
                  className="w-full bg-[#050505] text-white border border-[#222] hover:border-zinc-700 rounded-md px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer font-medium"
                >
                  <option value="Médio (25 a 40cm) - Mousepad padrão">Médio (25 a 40cm) - Padrão</option>
                  <option value="Pequeno (menos de 25cm) - Pouco espaço na mesa">Pequeno (menos de 25cm) - Reduzido</option>
                  <option value="Grande (40 a 50cm) - Mousepad XL / Gamer">Grande (40 a 50cm) - Gamer XL</option>
                  <option value="Super Grande (mais de 90cm) - Deskpad cobrindo a mesa">Super Grande (mais de 90cm) - Deskpad</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-medium text-[#666] uppercase tracking-widest mb-2 font-mono">Descreva sua maior Dificuldade</label>
                <textarea
                  value={principalDificuldade}
                  onChange={(e) => setPrincipalDificuldade(e.target.value)}
                  rows={4}
                  placeholder="Ex: Minha mira passa muito da cabeça (overshooting) ao tentar parar nos alvos, ou sinto que tremo demais quando preciso dar micro-ajustes a longa distância."
                  className="w-full bg-[#050505] text-white placeholder-zinc-600 border border-[#222] hover:border-zinc-700 rounded-md p-3 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 leading-relaxed resize-none font-sans"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="bg-cyan-500 hover:bg-cyan-600 border border-cyan-400 text-black font-semibold py-2.5 px-6 rounded-md text-xs flex items-center gap-2 transition-all cursor-pointer font-mono uppercase tracking-wider shadow-[0_0_20px_rgba(6,182,212,0.15)]"
            >
              <Send className="w-3.5 h-3.5" />
              Enviar Dados para Técnico de Mira IA
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
