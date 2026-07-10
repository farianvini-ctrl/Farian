import React, { useState } from "react";
import { GAMES } from "../data";
import { Play, RotateCcw, ThumbsUp, ArrowRight, HelpCircle, CheckCircle } from "lucide-react";

interface PSACalibrationProps {
  onApplyPerfectSens?: (sens: number, gameId: string) => void;
}

interface PSAHistoryItem {
  step: number;
  choice: 'low' | 'high';
  min: number;
  max: number;
  current: number;
}

export default function PSACalibration({ onApplyPerfectSens }: PSACalibrationProps) {
  const [started, setStarted] = useState(false);
  const [gameId, setGameId] = useState("valorant");
  const [baseSens, setBaseSens] = useState<number>(0.4);
  const [step, setStep] = useState(1);
  const [minSens, setMinSens] = useState(0);
  const [maxSens, setMaxSens] = useState(0);
  const [currentSens, setCurrentSens] = useState(0);
  const [history, setHistory] = useState<PSAHistoryItem[]>([]);
  const [finished, setFinished] = useState(false);

  const selectedGame = GAMES.find(g => g.id === gameId) || GAMES[0];

  const handleStart = () => {
    if (baseSens <= 0) return;
    const initialMin = baseSens * 0.5;
    const initialMax = baseSens * 1.5;
    const initialCurrent = baseSens;
    
    setMinSens(initialMin);
    setMaxSens(initialMax);
    setCurrentSens(initialCurrent);
    setStep(1);
    setHistory([]);
    setStarted(true);
    setFinished(false);
  };

  const handleChoose = (choice: 'low' | 'high') => {
    const nextHistoryItem: PSAHistoryItem = {
      step,
      choice,
      min: minSens,
      max: maxSens,
      current: currentSens,
    };

    const newHistory = [...history, nextHistoryItem];
    setHistory(newHistory);

    let nextMin = minSens;
    let nextMax = maxSens;
    let nextCurrent = currentSens;

    if (choice === 'low') {
      // User preferred the lower boundary, shrink the upper boundary
      nextMax = currentSens;
      nextCurrent = parseFloat(((minSens + currentSens) / 2).toFixed(4));
    } else {
      // User preferred the higher boundary, raise the lower boundary
      nextMin = currentSens;
      nextCurrent = parseFloat(((currentSens + maxSens) / 2).toFixed(4));
    }

    // Standard PSA Method finishes after 6 iterations
    if (step >= 6) {
      setFinished(true);
      setCurrentSens(parseFloat(((nextMin + nextMax) / 2).toFixed(4)));
    } else {
      setMinSens(parseFloat(nextMin.toFixed(4)));
      setMaxSens(parseFloat(nextMax.toFixed(4)));
      setCurrentSens(nextCurrent);
      setStep(step + 1);
    }
  };

  const handleReset = () => {
    setStarted(false);
    setFinished(false);
    setStep(1);
    setHistory([]);
  };

  const currentEdpi = (dpi: number) => Math.round(dpi * currentSens);

  return (
    <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-6 shadow-xl relative overflow-hidden" id="psa-section">
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-sm border border-cyan-500/20">
          <CheckCircle className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-display font-bold text-white uppercase tracking-wider">Calibrador Método PSA</h2>
          <p className="text-xs text-[#888]">Descubra sua sensibilidade perfeita e individual através de testes comparativos bisseccionais</p>
        </div>
      </div>

      {!started ? (
        <div className="space-y-6">
          <div className="bg-[#111] p-5 rounded-md border border-[#222] leading-relaxed text-xs text-[#a0a0a0]">
            <p className="mb-3">
              O <strong>Método PSA (Perfect Sensitivity Approximation)</strong> é um algoritmo matemático utilizado por jogadores profissionais de elite para encontrar a sensibilidade que melhor se adapta aos seus reflexos musculares naturais.
            </p>
            <p>
              <strong>Como funciona:</strong> Digite sua sensibilidade atual. O calibrador irá sugerir uma versão mais baixa e uma mais alta. Você testará ambas (seja no nosso simulador de mira abaixo ou em seu jogo principal) e nos dirá qual gostou mais. Faremos isso por 6 rodadas até chegar no seu ponto ideal!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-medium text-[#666] uppercase tracking-widest mb-2">Seu Jogo Base</label>
              <select
                value={gameId}
                onChange={(e) => setGameId(e.target.value)}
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
              <label className="block text-[10px] font-medium text-[#666] uppercase tracking-widest mb-2">Sensibilidade Inicial</label>
              <input
                type="number"
                step="0.01"
                value={baseSens}
                onChange={(e) => setBaseSens(Math.max(0.01, parseFloat(e.target.value) || 0))}
                className="w-full bg-[#050505] text-white border border-[#222] hover:border-zinc-700 rounded-md px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-colors font-mono"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={handleStart}
                className="w-full bg-cyan-500 hover:bg-cyan-600 border border-cyan-400 text-black font-semibold py-2.5 px-4 rounded-md flex items-center justify-center gap-2 transition-all cursor-pointer font-mono uppercase tracking-wider text-xs shadow-[0_0_20px_rgba(6,182,212,0.15)]"
              >
                <Play className="w-4 h-4" />
                Iniciar Calibração
              </button>
            </div>
          </div>
        </div>
      ) : finished ? (
        <div className="text-center py-6">
          <div className="inline-flex p-3 bg-cyan-500/10 text-cyan-400 rounded-full border border-cyan-500/20 mb-4 animate-bounce">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-display font-bold text-white uppercase tracking-wider mb-1">Calibração Concluída!</h3>
          <p className="text-[#888] text-xs max-w-md mx-auto mb-6">
            Analisamos suas preferências e calculamos matematicamente o seu ponto ideal de sensibilidade para o jogo <strong>{selectedGame.nome}</strong>.
          </p>

          <div className="bg-[#111] max-w-sm mx-auto p-6 rounded-md border border-[#222] mb-6">
            <span className="text-[10px] uppercase tracking-widest text-[#666] font-semibold block mb-1">Sua Sensi Perfeita</span>
            <div className="text-4xl font-mono font-bold text-cyan-400 mb-2 glow-cyan">{currentSens}</div>
            <div className="text-[10px] text-[#888] leading-relaxed font-sans uppercase tracking-wider">
              Recomendamos aplicar este valor no menu de configurações do {selectedGame.nome}.
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3 max-w-sm mx-auto">
            {onApplyPerfectSens && (
              <button
                onClick={() => onApplyPerfectSens(currentSens, gameId)}
                className="bg-cyan-500 hover:bg-cyan-600 border border-cyan-400 text-black font-semibold py-2 px-4 rounded-md text-xs font-mono uppercase tracking-wider transition-all"
              >
                Aplicar no Simulador
              </button>
            )}
            <button
              onClick={handleReset}
              className="bg-[#111] hover:bg-[#222] text-[#e0e0e0] border border-[#222] font-semibold py-2 px-4 rounded-md text-xs font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Recomeçar Teste
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Progress Header */}
          <div className="flex justify-between items-center bg-[#111] px-4 py-2.5 rounded-md border border-[#222]">
            <span className="text-[10px] font-semibold text-[#666] uppercase tracking-widest font-mono">Rodada {step} de 6</span>
            <div className="w-32 bg-[#050505] h-1.5 rounded-full overflow-hidden border border-[#222]/80">
              <div 
                className="bg-cyan-500 h-full transition-all duration-300" 
                style={{ width: `${(step / 6) * 100}%` }}
              />
            </div>
          </div>

          {/* Tester Instructions */}
          <div className="p-4 bg-[#111] rounded-md border border-[#222] text-xs text-[#888] leading-relaxed">
            <span className="font-semibold text-cyan-400 block mb-1 font-mono uppercase tracking-wider">Como testar agora?</span>
            Altere a sensibilidade do seu jogo (ou use o <strong>Simulador de Mira</strong> abaixo) e jogue por 1 ou 2 minutos com cada uma das opções abaixo. Tente rastrear alvos e fazer curvas de 180°. Depois, vote na que pareceu mais confortável e controlável.
          </div>

          {/* Test Choices */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Low Option */}
            <div className="bg-[#111] p-5 rounded-md border border-[#222] hover:border-cyan-500/30 transition-all flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-cyan-400 font-semibold uppercase tracking-widest block mb-1">Opção A: Sensibilidade Baixa</span>
                <div className="text-3xl font-mono font-bold text-white mb-1">{minSens}</div>
                <p className="text-xs text-[#888] leading-relaxed mb-4">
                  Excelente para precisão em micro-ajustes e controle de mira a longas distâncias, mas exige movimentos mais amplos do braço.
                </p>
              </div>
              <button
                onClick={() => handleChoose('low')}
                className="w-full bg-[#050505] hover:bg-[#111] text-[#e0e0e0] border border-[#222] font-medium py-2 px-3 rounded-md text-xs flex items-center justify-center gap-2 transition-all cursor-pointer font-mono uppercase tracking-wider"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                Prefiro a Baixa ({minSens})
              </button>
            </div>

            {/* High Option */}
            <div className="bg-[#111] p-5 rounded-md border border-[#222] hover:border-cyan-500/30 transition-all flex flex-col justify-between">
              <div>
                <span className="text-[10px] text-cyan-400 font-semibold uppercase tracking-widest block mb-1">Opção B: Sensibilidade Alta</span>
                <div className="text-3xl font-mono font-bold text-white mb-1">{maxSens}</div>
                <p className="text-xs text-[#888] leading-relaxed mb-4">
                  Facilita curvas de 180° rápidas e acompanhamento de alvos velozes próximos, mas pode causar tremores ou falta de controle.
                </p>
              </div>
              <button
                onClick={() => handleChoose('high')}
                className="w-full bg-cyan-500 hover:bg-cyan-600 border border-cyan-400 text-black font-bold py-2 px-3 rounded-md text-xs flex items-center justify-center gap-2 transition-all cursor-pointer font-mono uppercase tracking-wider"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                Prefiro a Alta ({maxSens})
              </button>
            </div>
          </div>

          {/* Current Middle Sens Note */}
          <div className="text-center text-[10px] text-[#444] font-mono uppercase tracking-wider">
            Dica: Sua sensibilidade média recomendada neste passo é <span className="text-zinc-300 font-semibold">{currentSens}</span>.
          </div>

          {/* History Accordion */}
          {history.length > 0 && (
            <div className="border-t border-[#222] pt-4 mt-4">
              <h4 className="text-[10px] font-semibold uppercase tracking-widest text-[#666] mb-2 font-mono">Histórico de Escolhas</h4>
              <div className="space-y-1.5 max-h-32 overflow-y-auto custom-scrollbar pr-1">
                {history.map((h, i) => (
                  <div key={i} className="flex justify-between items-center text-[10px] bg-[#050505] px-3 py-1.5 rounded-sm border border-[#222] font-mono">
                    <span className="text-[#444]">Passo {h.step}:</span>
                    <span className="text-[#888]">Min: {h.min} | Max: {h.max}</span>
                    <span className={`font-semibold ${h.choice === 'low' ? 'text-cyan-400' : 'text-cyan-400/80'}`}>
                      Escolheu: {h.choice === 'low' ? 'Baixa' : 'Alta'}
                    </span>
                    <span className="text-[#666]">Prox: {h.current}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
