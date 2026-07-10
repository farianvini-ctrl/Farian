import React, { useState } from "react";
import { PRO_PLAYERS } from "../data";
import { ProPlayer } from "../types";
import { Search, SlidersHorizontal, MousePointer, ShieldCheck, Gamepad2 } from "lucide-react";

interface ProPlayerCatalogProps {
  onApplyProSensi?: (sens: number, dpi: number, gameId: string) => void;
}

export default function ProPlayerCatalog({ onApplyProSensi }: ProPlayerCatalogProps) {
  const [activeFilter, setActiveFilter] = useState<string>("Todos");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const filters = ["Todos", "Valorant", "CS2", "Free Fire (Emulador)"];

  const filteredPlayers = PRO_PLAYERS.filter((player) => {
    const matchesFilter = activeFilter === "Todos" || player.jogo.includes(activeFilter);
    const matchesSearch = 
      player.apelido.toLowerCase().includes(searchTerm.toLowerCase()) ||
      player.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      player.time.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-6 shadow-xl relative overflow-hidden" id="catalog-section">
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-sm border border-cyan-500/20">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-display font-bold text-white uppercase tracking-wider">Brasil Pro Presets</h2>
            <p className="text-xs text-[#888]">Estude e teste as sensibilidades dos melhores atletas de esports do Brasil</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-xs w-full">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Pesquisar jogador ou time..."
            className="w-full bg-[#050505] text-white placeholder-[#444] border border-[#222] hover:border-zinc-700 rounded-md pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono"
          />
          <Search className="w-3.5 h-3.5 text-[#444] absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {filters.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium uppercase tracking-wider cursor-pointer transition-all ${
              activeFilter === filter
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30"
                : "bg-[#111] text-[#666] border border-[#222] hover:bg-zinc-900/40 hover:text-white"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Players Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPlayers.map((player) => (
          <div
            key={player.id}
            className="bg-[#111] rounded-md border border-[#222] p-5 hover:border-zinc-700 transition-all flex flex-col justify-between"
          >
            <div>
              {/* Profile Header */}
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={player.urlAvatar}
                  alt={player.apelido}
                  className="w-10 h-10 rounded-full object-cover border border-[#222] flex-shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display font-bold text-white truncate text-sm">
                      {player.apelido}
                    </h3>
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                  </div>
                  <p className="text-[10px] text-[#666] font-mono uppercase truncate">{player.nome}</p>
                </div>
              </div>

              {/* Badges */}
              <div className="flex gap-2 mb-4">
                <span className="text-[9px] bg-[#050505] text-[#888] px-2 py-0.5 rounded-sm border border-[#222] font-mono">
                  {player.jogo}
                </span>
                <span className="text-[9px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded-sm border border-cyan-500/15 font-mono truncate max-w-[120px]">
                  {player.time}
                </span>
              </div>

              {/* Sens Values Table */}
              <div className="grid grid-cols-3 gap-2 py-2.5 px-3 bg-[#050505] rounded-sm border border-[#222] text-center mb-4 text-xs">
                <div>
                  <span className="text-[9px] text-[#444] block font-mono uppercase">DPI</span>
                  <span className="font-mono font-bold text-white">{player.dpi}</span>
                </div>
                <div>
                  <span className="text-[9px] text-[#444] block font-mono uppercase">Sens</span>
                  <span className="font-mono font-bold text-white">{player.sensibilidade}</span>
                </div>
                <div>
                  <span className="text-[9px] text-[#444] block font-mono uppercase">eDPI</span>
                  <span className="font-mono font-bold text-cyan-400">
                    {player.edpi > 10000 ? "N/A" : player.edpi}
                  </span>
                </div>
              </div>

              {/* Gear Specifications */}
              <div className="space-y-1.5 text-[11px] text-zinc-400 mb-5 border-t border-[#222] pt-3">
                <div className="flex justify-between">
                  <span className="text-[#666] font-mono uppercase text-[9px]">Mouse:</span>
                  <span className="text-zinc-300 font-medium truncate max-w-[140px]" title={player.mouse}>
                    {player.mouse}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666] font-mono uppercase text-[9px]">Mousepad:</span>
                  <span className="text-zinc-300 font-medium truncate max-w-[140px]" title={player.mousepad}>
                    {player.mousepad}
                  </span>
                </div>
              </div>
            </div>

            {/* Action */}
            {onApplyProSensi && (
              <button
                onClick={() => {
                  let mappingGameId = "valorant";
                  if (player.jogo.includes("CS2") || player.jogo.includes("CS:GO")) {
                    mappingGameId = "cs2";
                  } else if (player.jogo.includes("Free Fire")) {
                    mappingGameId = "fortnite"; // Use a general equivalent
                  }
                  onApplyProSensi(player.sensibilidade, player.dpi, mappingGameId);
                }}
                className="w-full bg-[#111] hover:bg-cyan-500 border border-[#222] hover:text-black hover:border-cyan-400 text-white font-semibold py-2 rounded-md text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer font-mono uppercase tracking-wider"
              >
                <MousePointer className="w-3.5 h-3.5" />
                Aplicar Sensibilidade
              </button>
            )}
          </div>
        ))}

        {filteredPlayers.length === 0 && (
          <div className="col-span-full text-center py-12 text-[#666] font-mono text-xs">
            Nenhum pro player encontrado com os filtros atuais.
          </div>
        )}
      </div>
    </div>
  );
}
