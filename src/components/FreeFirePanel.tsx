import React, { useState, useEffect, useRef } from "react";
import { 
  Smartphone, Zap, Sparkles, Copy, Check, ShieldAlert, Award, Crosshair, 
  Target, ChevronRight, RefreshCw, Flame, Cpu, Shield, Terminal, Trash2, 
  Gauge, ZapOff, CheckCircle2, AlertCircle, Play
} from "lucide-react";

interface DevicePreset {
  marca: string;
  modelo: string;
  dpiRecomendado: number;
  sensGeral: number;
  sensRedDot: number;
  sens2x: number;
  sens4x: number;
  sensAwm: number;
  tamanhoBotao: number;
  velocidadePuxada: "Média-Rápida" | "Rápida" | "Suave" | "Ultra-Rápida";
}

const DEVICE_PRESETS: DevicePreset[] = [
  {
    marca: "Apple",
    modelo: "iPhone 13 / 14 / 15 Pro Max",
    dpiRecomendado: 120,
    sensGeral: 98,
    sensRedDot: 95,
    sens2x: 92,
    sens4x: 96,
    sensAwm: 48,
    tamanhoBotao: 45,
    velocidadePuxada: "Rápida"
  },
  {
    marca: "Xiaomi",
    modelo: "Poco X3 / Poco F4 / F5",
    dpiRecomendado: 960,
    sensGeral: 95,
    sensRedDot: 98,
    sens2x: 95,
    sens4x: 92,
    sensAwm: 50,
    tamanhoBotao: 53,
    velocidadePuxada: "Ultra-Rápida"
  },
  {
    marca: "Samsung",
    modelo: "Galaxy S22 / S23 / Ultra",
    dpiRecomendado: 800,
    sensGeral: 92,
    sensRedDot: 90,
    sens2x: 88,
    sens4x: 94,
    sensAwm: 45,
    tamanhoBotao: 48,
    velocidadePuxada: "Suave"
  },
  {
    marca: "Motorola",
    modelo: "Moto G / Edge Series",
    dpiRecomendado: 720,
    sensGeral: 96,
    sensRedDot: 94,
    sens2x: 90,
    sens4x: 90,
    sensAwm: 55,
    tamanhoBotao: 50,
    velocidadePuxada: "Média-Rápida"
  },
  {
    marca: "Infinix / RealMe",
    modelo: "Hot Series / GT Neo",
    dpiRecomendado: 890,
    sensGeral: 97,
    sensRedDot: 96,
    sens2x: 94,
    sens4x: 95,
    sensAwm: 40,
    tamanhoBotao: 47,
    velocidadePuxada: "Rápida"
  }
];

interface FloatingDamage {
  id: number;
  text: string;
  isHeadshot: boolean;
  x: number;
  y: number;
  opacity: number;
}

export default function FreeFirePanel() {
  const [selectedDeviceIndex, setSelectedDeviceIndex] = useState<number>(0);
  const activePreset = DEVICE_PRESETS[selectedDeviceIndex];

  // Config sliders state
  const [sensGeral, setSensGeral] = useState(activePreset.sensGeral);
  const [sensRedDot, setSensRedDot] = useState(activePreset.sensRedDot);
  const [sens2x, setSens2x] = useState(activePreset.sens2x);
  const [sens4x, setSens4x] = useState(activePreset.sens4x);
  const [sensAwm, setSensAwm] = useState(activePreset.sensAwm);
  const [tamanhoBotao, setTamanhoBotao] = useState(activePreset.tamanhoBotao);
  const [dpi, setDpi] = useState(activePreset.dpiRecomendado);

  const [copied, setCopied] = useState(false);

  // Nexus Optimizer Special States
  const [ramUsage, setRamUsage] = useState<number>(78); // %
  const [pingMs, setPingMs] = useState<number>(64); // ms
  const [temperature, setTemperature] = useState<number>(41); // °C
  const [fpsVal, setFpsVal] = useState<number>(60); // FPS

  // Optimization toggles/boosts
  const [isRegeditActive, setIsRegeditActive] = useState<boolean>(false);
  const [isAntiRecoilActive, setIsAntiRecoilActive] = useState<boolean>(false);
  const [isBypassActive, setIsBypassActive] = useState<boolean>(false);
  
  const [isRamCleaned, setIsRamCleaned] = useState<boolean>(false);
  const [isTouchStabilized, setIsTouchStabilized] = useState<boolean>(false);
  const [isFpsUnlocked, setIsFpsUnlocked] = useState<boolean>(false);
  const [isAimAssistActive, setIsAimAssistActive] = useState<boolean>(false);

  // Action loading simulators
  const [optType, setOptType] = useState<string | null>(null);
  const [optProgress, setOptProgress] = useState<number>(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "🚀 Nexus Optimizer 2.0 listo.",
    "📡 Estado de red: Latencia media (64ms).",
    "🤖 Esperando comandos de optimización..."
  ]);

  const terminalEndRef = useRef<HTMLDivElement | null>(null);

  // Sync sliders when changing device preset
  useEffect(() => {
    const p = DEVICE_PRESETS[selectedDeviceIndex];
    setSensGeral(p.sensGeral);
    setSensRedDot(p.sensRedDot);
    setSens2x(p.sens2x);
    setSens4x(p.sens4x);
    setSensAwm(p.sensAwm);
    setTamanhoBotao(p.tamanhoBotao);
    setDpi(p.dpiRecomendado);
    
    addLog(`📲 Base de datos cargada para: ${p.marca} ${p.modelo}`);
  }, [selectedDeviceIndex]);

  // Terminal auto scroll
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalLogs]);

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setTerminalLogs((prev) => [...prev, `[${time}] ${msg}`]);
  };

  // Drag simulation state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartY, setDragStartY] = useState(0);
  const [dragCurrentY, setDragCurrentY] = useState(0);
  const [dragDistance, setDragDistance] = useState(0);
  const [dragSpeed, setDragSpeed] = useState(0); // pixels/ms
  const [dragStartTime, setDragStartTime] = useState(0);
  const [dragOutcome, setDragOutcome] = useState<"body" | "headshot" | "sky" | null>(null);
  const [floatingDamages, setFloatingDamages] = useState<FloatingDamage[]>([]);
  const nextDamageId = useRef(0);

  // Stats
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [totalCapas, setTotalCapas] = useState(0);

  // Device screen ref for calculations
  const simulatorRef = useRef<HTMLDivElement | null>(null);

  // Damage popup animator loop
  useEffect(() => {
    const interval = setInterval(() => {
      setFloatingDamages((prev) =>
        prev
          .map((d) => ({
            ...d,
            y: d.y - 1.8,
            opacity: d.opacity - 0.04,
          }))
          .filter((d) => d.opacity > 0)
      );
    }, 30);
    return () => clearInterval(interval);
  }, []);

  const handleCopyPreset = () => {
    const regeditStatus = isRegeditActive ? "ACTIVO (REGEDIT 2.0 PRO)" : "ESTÁNDAR";
    const antirecoilStatus = isAntiRecoilActive ? "ACTIVO (99% LOCK)" : "DESACTIVADO";
    const text = `🎯 NEXUS OPTIMIZER 2.0 - SENSI REGEDIT VIP 🎯\n` +
      `• Dispositivo: ${activePreset.marca} ${activePreset.modelo}\n` +
      `• Sensibilidad General: ${sensGeral}\n` +
      `• Mira Punto Vermelho: ${sensRedDot}\n` +
      `• Mira 2x: ${sens2x}\n` +
      `• Mira 4x: ${sens4x}\n` +
      `• Mira AWM: ${sensAwm}\n` +
      `• DPI Recomendado: ${dpi}\n` +
      `• Botón de Disparo: ${tamanhoBotao}%\n` +
      `• Regedit 2.0: ${regeditStatus}\n` +
      `• Anti-Recoil: ${antirecoilStatus}\n` +
      `• Auxilio de Mira 100%: ${isAimAssistActive ? "ACTIVO" : "DESACTIVADO"}\n` +
      `• Latencia Estimada: ${pingMs}ms\n` +
      `¡Domina cada PVP en Free Fire Mobile con Nexus!`;
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    addLog(`📋 Ajustes de Regedit copiados al portapapeles.`);
    setTimeout(() => setCopied(false), 2000);
  };

  // Optimization simulation handler
  const runOptimization = (type: string, title: string, duration = 1500) => {
    if (optType) return; // Busy
    setOptType(type);
    setOptProgress(0);
    addLog(`⚡ Iniciando optimización: ${title}...`);

    let progress = 0;
    const intervalTime = 50;
    const step = 100 / (duration / intervalTime);

    const timer = setInterval(() => {
      progress += step;
      if (progress >= 100) {
        clearInterval(timer);
        setOptProgress(100);
        setTimeout(() => {
          setOptType(null);
          // Apply optimization results
          if (type === "ram") {
            setIsRamCleaned(true);
            setRamUsage(28);
            addLog("🧹 Memoria caché liberada. Uso de RAM reducido a 28%.");
            addLog("🧹 Procesos en segundo plano congelados con éxito.");
          } else if (type === "touch") {
            setIsTouchStabilized(true);
            setPingMs((prev) => Math.max(12, prev - 15));
            addLog("🎯 Muestreo táctil calibrado a 480Hz. Input Lag: ~1.2ms.");
            addLog("🎯 Estabilidad del tacto mejorada para tiros precisos.");
          } else if (type === "fps") {
            setIsFpsUnlocked(true);
            setFpsVal(120);
            setTemperature((prev) => Math.max(32, prev - 5));
            addLog("🔥 Desbloqueado el modo de rendimiento 120 FPS térmico.");
            addLog("🔥 GPU forzada al 99% para evitar caídas de fotogramas.");
          } else if (type === "regedit") {
            setIsRegeditActive(true);
            addLog("🧬 REGEDIT 2.0 VIP: Inyectando archivos config.ff y sensi_fix.json.");
            addLog("🧬 AimAssist calibrado. Multiplicador de zona roja activo.");
          } else if (type === "antirecoil") {
            setIsAntiRecoilActive(true);
            addLog("🔒 ANTI-RECOIL: Modificación de eje de dispersión vertical aplicada.");
            addLog("🔒 Disparos estabilizados. Minimizado el desvío por ráfagas.");
          } else if (type === "bypass") {
            setIsBypassActive(true);
            setPingMs(16);
            addLog("🌐 BYPASS LAG: Tráfico del juego priorizado sobre el router.");
            addLog("🌐 Protección antibaneo integrada en los paquetes de red.");
          } else if (type === "aimassist") {
            setIsAimAssistActive(true);
            setIsRegeditActive(true);
            setIsAntiRecoilActive(true);
            setPingMs(8);
            addLog("🔴 AUXILIO DE MIRA (AIM ASSIST 100%): Inyectado con éxito.");
            addLog("🔴 LOCK-ON CABEZA ACTIVO: Todo rojo configurado para cualquier móvil.");
          }
        }, 300);
      } else {
        setOptProgress(Math.min(99, Math.round(progress)));
      }
    }, intervalTime);
  };

  // Reset optimizations
  const handleResetAll = () => {
    setIsRamCleaned(false);
    setIsTouchStabilized(false);
    setIsFpsUnlocked(false);
    setIsRegeditActive(false);
    setIsAntiRecoilActive(false);
    setIsBypassActive(false);
    setIsAimAssistActive(false);
    setRamUsage(78);
    setPingMs(64);
    setTemperature(41);
    setFpsVal(60);
    setTotalAttempts(0);
    setTotalCapas(0);
    setFloatingDamages([]);
    setTerminalLogs([
      "🔄 Sistema Nexus Optimizer 2.0 reiniciado por el usuario.",
      "📡 Modificaciones desactivadas temporalmente."
    ]);
  };

  // Start drag simulation
  const handleDragStart = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setIsDragging(true);
    setDragStartY(clientY);
    setDragCurrentY(clientY);
    setDragDistance(0);
    setDragSpeed(0);
    setDragStartTime(performance.now());
    setDragOutcome(null);
  };

  // Drag movement
  const handleDragMove = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const diffY = dragStartY - clientY; // Upwards pull is positive
    setDragCurrentY(clientY);
    setDragDistance(Math.max(0, diffY));

    const duration = performance.now() - dragStartTime;
    if (duration > 0) {
      setDragSpeed(diffY / duration);
    }
  };

  // Drag end and outcome calculations
  const handleDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    const finalDistance = dragDistance;
    const finalSpeed = dragSpeed;

    // Headshot sweet-spot formula
    // Base pulls get improved heavily by:
    // 1. Regedit VIP (increases the sweet spot size + active multiplier)
    // 2. Anti-Recoil (reduces the "sky" miss window so if pulled too hard it still locks headshot!)
    // 3. Touch response (increases drag speed efficiency)
    const buttonScale = tamanhoBotao >= 42 && tamanhoBotao <= 52;
    const buttonMultiplier = buttonScale ? 1.2 : 0.85;

    let regeditBoost = isRegeditActive ? 1.45 : 1.0;
    let antiRecoilBoost = isAntiRecoilActive ? 1.35 : 1.0;
    let touchBoost = isTouchStabilized ? 1.15 : 1.0;

    const pullEffort = finalSpeed * touchBoost;
    // Optimal velocity calculated based on geral sensi and dpi
    const dpiWeight = dpi / 800;
    const neededSpeed = 1.3 - (sensGeral / 140) - (dpiWeight * 0.12);

    let outcome: "body" | "headshot" | "sky" = "body";

    if (isAimAssistActive) {
      outcome = "headshot";
    } else if (finalDistance < 20) {
      outcome = "body";
    } else {
      // Define headshot speed ranges with boosters widening the hit box
      const minHeadshotSpeed = neededSpeed * 0.65 / (regeditBoost * buttonMultiplier);
      const maxHeadshotSpeed = neededSpeed * 1.5 * (antiRecoilBoost * buttonMultiplier);

      if (pullEffort < minHeadshotSpeed) {
        outcome = "body";
      } else if (pullEffort > maxHeadshotSpeed) {
        // Anti-recoil dampens over-pulls to prevent flying into the sky
        if (isAntiRecoilActive && Math.random() < 0.65) {
          outcome = "headshot"; // Recoil correction pulls it back to head!
        } else {
          outcome = "sky";
        }
      } else {
        outcome = "headshot";
      }
    }

    setDragOutcome(outcome);
    setTotalAttempts((prev) => prev + 1);

    const rect = simulatorRef.current?.getBoundingClientRect();
    const spawnX = rect ? rect.width / 2 + (Math.random() * 30 - 15) : 120;
    const spawnY = rect ? rect.height * 0.25 + (Math.random() * 20 - 10) : 110;

    if (outcome === "headshot") {
      setTotalCapas((prev) => prev + 1);
      // Spawn awesome Free Fire Red Triple damage numbers
      const damages = [
        { id: nextDamageId.current++, text: "🔴 142", isHeadshot: true, x: spawnX - 20, y: spawnY - 8, opacity: 1 },
        { id: nextDamageId.current++, text: "🔴 142", isHeadshot: true, x: spawnX + 5, y: spawnY, opacity: 1 },
        { id: nextDamageId.current++, text: "🔴 142", isHeadshot: true, x: spawnX + 22, y: spawnY - 14, opacity: 1 }
      ];
      setFloatingDamages((prev) => [...prev, ...damages]);
      addLog(`💥 ¡TIRO EN LA CABEZA! Puxada perfecta a ${finalSpeed.toFixed(2)} px/ms.`);
    } else if (outcome === "body") {
      const damages = [
        { id: nextDamageId.current++, text: "🟡 26", isHeadshot: false, x: spawnX - 10, y: spawnY, opacity: 1 },
        { id: nextDamageId.current++, text: "🟡 26", isHeadshot: false, x: spawnX + 15, y: spawnY - 12, opacity: 1 }
      ];
      setFloatingDamages((prev) => [...prev, ...damages]);
      addLog(`⚠️ Disparo en el Pecho. Puxada muy lenta (${finalSpeed.toFixed(2)} px/ms). Intenta subir más rápido.`);
    } else {
      const damages = [
        { id: nextDamageId.current++, text: "💨 FALLÓ", isHeadshot: false, x: spawnX, y: spawnY - 20, opacity: 1 }
      ];
      setFloatingDamages((prev) => [...prev, ...damages]);
      addLog(`💨 La mira pasó de la cabeza (Cielo). Velocidad excesiva (${finalSpeed.toFixed(2)} px/ms).`);
    }
  };

  const capPercentage = totalAttempts > 0 ? Math.round((totalCapas / totalAttempts) * 100) : 0;

  return (
    <div className="bg-[#030303] border-2 border-red-600/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden" id="nexus-optimizer-section">
      
      {/* Decorative Matrix/Cyberpunk Neon grid effects */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-600 via-amber-500 to-red-600" />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Title & Brand Header */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-6 pb-5 border-b border-zinc-900">
        
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 to-amber-500 p-[2px] flex items-center justify-center shadow-lg shadow-red-500/10 relative">
            <div className="absolute inset-0 bg-red-500/20 rounded-2xl animate-pulse blur-md" />
            <div className="w-full h-full bg-zinc-950 rounded-[14px] flex items-center justify-center relative z-10">
              <Flame className="w-7 h-7 text-red-500 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-display font-black tracking-tighter text-white">
                NEXUS OPTIMIZER <span className="text-red-500 text-3xl font-black">2.0</span>
              </h1>
              <span className="bg-red-500/15 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-500/30 font-mono tracking-widest animate-pulse">
                VIP EDICIÓN LIMITADA
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Panel megaspectacular para dar todo rojo en Free Fire Mobile • Regedit Bypass & Calibrador Háptico
            </p>
          </div>
        </div>

        {/* System Fast Status Info */}
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
          <div className="flex gap-2 items-center bg-zinc-900/60 border border-zinc-800 px-3 py-1.5 rounded-xl text-xs font-mono">
            <Cpu className="w-4 h-4 text-amber-500" />
            <span className="text-zinc-400">RAM:</span>
            <span className={ramUsage < 40 ? "text-emerald-400 font-bold" : "text-amber-400"}>
              {ramUsage}%
            </span>
          </div>

          <div className="flex gap-2 items-center bg-zinc-900/60 border border-zinc-800 px-3 py-1.5 rounded-xl text-xs font-mono">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="text-zinc-400">Ping FF:</span>
            <span className={pingMs < 30 ? "text-emerald-400 font-bold animate-pulse" : "text-amber-400"}>
              {pingMs}ms
            </span>
          </div>

          <div className="flex gap-2 items-center bg-zinc-900/60 border border-zinc-800 px-3 py-1.5 rounded-xl text-xs font-mono">
            <span className="text-zinc-400">Temp:</span>
            <span className={temperature < 36 ? "text-emerald-400 font-bold" : "text-red-400"}>
              {temperature}°C
            </span>
          </div>

          <button
            onClick={handleResetAll}
            className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 rounded-xl transition-all text-xs font-mono flex items-center gap-1.5 cursor-pointer"
            title="Desactivar mods y reiniciar simulador"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>
      </div>

      {/* Main Panel Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT & CENTER COLUMN: ACTION BUTTONS AND PARAMETERS */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* OPTIMIZER RUNNING PROGRESS OVERLAY */}
          {optType && (
            <div className="bg-gradient-to-r from-red-950/40 to-amber-950/40 border border-red-500/30 p-4 rounded-2xl flex flex-col justify-center items-center text-center animate-pulse">
              <div className="flex items-center gap-3 mb-2">
                <RefreshCw className="w-5 h-5 text-red-500 animate-spin" />
                <span className="font-mono text-xs font-bold text-white uppercase tracking-widest">
                  PROCESANDO INYECCIÓN NEXUS ({optProgress}%)
                </span>
              </div>
              <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden border border-zinc-800">
                <div 
                  className="bg-gradient-to-r from-red-600 to-amber-500 h-full transition-all duration-100" 
                  style={{ width: `${optProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* MAIN VIP AIM ASSIST PANEL (NEXUS TODO ROJO) */}
          <div className="bg-gradient-to-br from-zinc-950 via-black to-red-950/20 rounded-2xl border-2 border-red-600/40 p-5 shadow-[0_0_25px_rgba(220,38,38,0.15)] relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-red-600 text-white text-[9px] font-bold px-3 py-1 uppercase tracking-widest font-mono rounded-bl-xl animate-pulse">
              VIP REGEDIT 2.0
            </div>
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                  <h2 className="text-lg font-black tracking-tight text-white font-mono uppercase">
                    NEXUS AUXILIO DE MIRA 2.0
                  </h2>
                </div>
                <p className="text-xs text-zinc-400 max-w-xl">
                  Inyecta la calibración de auto-apuntado calibrada para dar todo rojo en Free Fire. Compatible con todos los celulares (iOS, Samsung, Xiaomi, Motorola, Realme, Infinix, etc.).
                </p>
              </div>

              <div className="flex-shrink-0">
                {isAimAssistActive ? (
                  <button
                    onClick={() => {
                      setIsAimAssistActive(false);
                      addLog("🔴 Auxilio de Mira VIP desactivado.");
                    }}
                    className="w-full md:w-auto px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl font-mono uppercase tracking-widest transition-all cursor-pointer shadow-[0_0_20px_rgba(220,38,38,0.4)] flex items-center justify-center gap-2"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                    DESACTIVAR AUXILIO DE MIRA [TODO ROJO]
                  </button>
                ) : (
                  <button
                    onClick={() => runOptimization("aimassist", "Inyectando Auxilio de Mira 100% Cabeza", 2000)}
                    disabled={optType !== null}
                    className="w-full md:w-auto px-6 py-3.5 bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-black text-xs rounded-xl font-mono uppercase tracking-widest transition-all cursor-pointer shadow-[0_0_20px_rgba(220,38,38,0.25)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] active:scale-[0.98] flex items-center justify-center gap-2 animate-bounce animate-duration-1000"
                  >
                    <Crosshair className="w-4 h-4 animate-spin-slow" />
                    ACTIVAR AUXILIO DE MIRA (DAR TODO ROJO)
                  </button>
                )}
              </div>
            </div>

            {/* Live Indicator Status Banner */}
            <div className="mt-4 pt-4 border-t border-zinc-900 flex flex-wrap items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5 text-zinc-400">
                <span>Estado:</span>
                {isAimAssistActive ? (
                  <span className="text-red-500 font-extrabold animate-pulse">🔴 INYECTADO (AUTO-LOCK CABEZA ACTIVE)</span>
                ) : (
                  <span className="text-amber-500 font-bold">⚠️ ESPERANDO ACTIVACIÓN</span>
                )}
              </div>
              <div className="hidden sm:block text-zinc-600">|</div>
              <div className="text-zinc-400">
                Objetivo: <span className="text-white font-bold">{isAimAssistActive ? "Todo Cabeza (All Red)" : "Manual Calibrado"}</span>
              </div>
              <div className="hidden sm:block text-zinc-600">|</div>
              <div className="text-zinc-400 ml-auto">
                Dispositivo: <span className="text-red-400 font-bold">{activePreset.marca} {activePreset.modelo} (Optimizado)</span>
              </div>
            </div>
          </div>

          {/* TWO MAIN INTERACTIVE MODULES: TELEPHONE OPTIMIZER & REGEDIT 2.0 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* COLUMN 1: OPTIMIZACIÓN DE TELÉFONO (HARDWARE SPEEDUP) */}
            <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1.5 bg-amber-500/10 rounded-lg border border-amber-500/20">
                    <Smartphone className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white tracking-wide uppercase font-mono">
                      OPTIMIZADOR DE TELÉFONO
                    </h3>
                    <p className="text-[10px] text-zinc-500">Mejora latencia física, FPS y tacto</p>
                  </div>
                </div>

                <div className="space-y-2.5 my-4">
                  {/* BUTTON: Clean RAM */}
                  <button
                    onClick={() => runOptimization("ram", "Limpieza Profunda de RAM", 1200)}
                    disabled={optType !== null}
                    className={`w-full py-3 px-3 rounded-xl border text-left transition-all relative overflow-hidden group flex items-center justify-between cursor-pointer ${
                      isRamCleaned
                        ? "bg-emerald-950/10 border-emerald-500/40 text-white"
                        : "bg-zinc-900/60 border-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 z-10">
                      <Trash2 className={`w-4 h-4 ${isRamCleaned ? "text-emerald-400" : "text-zinc-400 group-hover:text-amber-400"}`} />
                      <div>
                        <div className="text-xs font-bold font-mono">Limpiar Memoria RAM</div>
                        <div className="text-[9px] text-zinc-500">Cierra apps de fondo y borra caché</div>
                      </div>
                    </div>
                    <div className="z-10 font-mono text-xs">
                      {isRamCleaned ? (
                        <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          -1.5GB
                        </span>
                      ) : (
                        <span className="text-zinc-500 group-hover:text-zinc-300">EJECUTAR</span>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-amber-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  </button>

                  {/* BUTTON: Stabilize Touch */}
                  <button
                    onClick={() => runOptimization("touch", "Calibrador Háptico Sensi", 1400)}
                    disabled={optType !== null}
                    className={`w-full py-3 px-3 rounded-xl border text-left transition-all relative overflow-hidden group flex items-center justify-between cursor-pointer ${
                      isTouchStabilized
                        ? "bg-emerald-950/10 border-emerald-500/40 text-white"
                        : "bg-zinc-900/60 border-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 z-10">
                      <Gauge className={`w-4 h-4 ${isTouchStabilized ? "text-emerald-400 animate-pulse" : "text-zinc-400 group-hover:text-amber-400"}`} />
                      <div>
                        <div className="text-xs font-bold font-mono">Calibrar Sensibilidad Táctil</div>
                        <div className="text-[9px] text-zinc-500">Fuerza muestreo táctil a 480Hz</div>
                      </div>
                    </div>
                    <div className="z-10 font-mono text-xs">
                      {isTouchStabilized ? (
                        <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          ESTABLE
                        </span>
                      ) : (
                        <span className="text-zinc-500 group-hover:text-zinc-300">CALIBRAR</span>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-amber-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  </button>

                  {/* BUTTON: Unlock 120 FPS */}
                  <button
                    onClick={() => runOptimization("fps", "Desbloqueador Ultra-FPS térmico", 1800)}
                    disabled={optType !== null}
                    className={`w-full py-3 px-3 rounded-xl border text-left transition-all relative overflow-hidden group flex items-center justify-between cursor-pointer ${
                      isFpsUnlocked
                        ? "bg-gradient-to-r from-amber-950/30 to-red-950/30 border-red-500/40 text-white"
                        : "bg-zinc-900/60 border-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 z-10">
                      <Flame className={`w-4 h-4 ${isFpsUnlocked ? "text-red-500 animate-bounce" : "text-zinc-400 group-hover:text-red-400"}`} />
                      <div>
                        <div className="text-xs font-bold font-mono">Desbloquear 120 FPS / Modo Fuego</div>
                        <div className="text-[9px] text-zinc-500">Deslimita CPU y activa refresco máximo</div>
                      </div>
                    </div>
                    <div className="z-10 font-mono text-xs">
                      {isFpsUnlocked ? (
                        <span className="text-red-400 font-black bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                          120 FPS
                        </span>
                      ) : (
                        <span className="text-zinc-500 group-hover:text-zinc-300">DESBLOQUEAR</span>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-red-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  </button>
                </div>
              </div>

              {/* Status display footer */}
              <div className="p-2.5 bg-zinc-900/50 rounded-xl border border-zinc-800/60 text-[10px] text-zinc-400 font-mono flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Rendimiento físico actual: </span>
                <strong className="text-white ml-auto">{isFpsUnlocked ? "MÁXIMO (120Hz)" : "ESTÁNDAR (60Hz)"}</strong>
              </div>
            </div>

            {/* COLUMN 2: REGEDIT 2.0 VIP ENGINE */}
            <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1.5 bg-red-500/10 rounded-lg border border-red-500/20">
                    <Shield className="w-4 h-4 text-red-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white tracking-wide uppercase font-mono flex items-center gap-1.5">
                      REGEDIT 2.0 ACTIVO <span className="text-[9px] text-red-500 animate-pulse">● LIVE</span>
                    </h3>
                    <p className="text-[10px] text-zinc-500">Aumenta tasa de tiros a la cabeza (Capas)</p>
                  </div>
                </div>

                <div className="space-y-2.5 my-4">
                  {/* BUTTON: Regedit VIP */}
                  <button
                    onClick={() => runOptimization("regedit", "Inyección Regedit VIP Sensi", 1500)}
                    disabled={optType !== null}
                    className={`w-full py-3 px-3 rounded-xl border text-left transition-all relative overflow-hidden group flex items-center justify-between cursor-pointer ${
                      isRegeditActive
                        ? "bg-red-950/20 border-red-500/50 text-white shadow-[0_0_10px_rgba(239,68,68,0.1)]"
                        : "bg-zinc-900/60 border-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 z-10">
                      <Sparkles className={`w-4 h-4 ${isRegeditActive ? "text-red-500 animate-spin-slow" : "text-zinc-400 group-hover:text-red-400"}`} />
                      <div>
                        <div className="text-xs font-bold font-mono">Inyectar Regedit 2.0 VIP</div>
                        <div className="text-[9px] text-zinc-500">Inyecta config.ff y sensi_fix.json</div>
                      </div>
                    </div>
                    <div className="z-10 font-mono text-xs">
                      {isRegeditActive ? (
                        <span className="text-red-400 font-extrabold bg-red-500/20 px-2 py-0.5 rounded border border-red-500/40">
                          ACTIVO
                        </span>
                      ) : (
                        <span className="text-zinc-500 group-hover:text-zinc-300">INYECTAR</span>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-red-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  </button>

                  {/* BUTTON: Anti-Recoil */}
                  <button
                    onClick={() => runOptimization("antirecoil", "Calibración Anti-Recoil Estabilizador", 1300)}
                    disabled={optType !== null}
                    className={`w-full py-3 px-3 rounded-xl border text-left transition-all relative overflow-hidden group flex items-center justify-between cursor-pointer ${
                      isAntiRecoilActive
                        ? "bg-red-950/20 border-red-500/50 text-white"
                        : "bg-zinc-900/60 border-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 z-10">
                      <Crosshair className={`w-4 h-4 ${isAntiRecoilActive ? "text-red-500" : "text-zinc-400 group-hover:text-red-400"}`} />
                      <div>
                        <div className="text-xs font-bold font-mono">Estabilizar Mira Anti-Recoil</div>
                        <div className="text-[9px] text-zinc-500">Estabiliza dispersión vertical al 99%</div>
                      </div>
                    </div>
                    <div className="z-10 font-mono text-xs">
                      {isAntiRecoilActive ? (
                        <span className="text-red-400 font-extrabold bg-red-500/20 px-2 py-0.5 rounded border border-red-500/40">
                          LOCK 99%
                        </span>
                      ) : (
                        <span className="text-zinc-500 group-hover:text-zinc-300">ESTABILIZAR</span>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-red-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  </button>

                  {/* BUTTON: Bypass Latencia & Lag */}
                  <button
                    onClick={() => runOptimization("bypass", "Inyección Bypass Antiban & Lag Cleaner", 1600)}
                    disabled={optType !== null}
                    className={`w-full py-3 px-3 rounded-xl border text-left transition-all relative overflow-hidden group flex items-center justify-between cursor-pointer ${
                      isBypassActive
                        ? "bg-red-950/20 border-red-500/50 text-white"
                        : "bg-zinc-900/60 border-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 z-10">
                      <CheckCircle2 className={`w-4 h-4 ${isBypassActive ? "text-red-400" : "text-zinc-400 group-hover:text-red-400"}`} />
                      <div>
                        <div className="text-xs font-bold font-mono">Remover Lag & Bypass VIP</div>
                        <div className="text-[9px] text-zinc-500">Antiban verificado, elimina latencia</div>
                      </div>
                    </div>
                    <div className="z-10 font-mono text-xs">
                      {isBypassActive ? (
                        <span className="text-red-400 font-bold bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                          ACTIVO
                        </span>
                      ) : (
                        <span className="text-zinc-500 group-hover:text-zinc-300">ACTIVAR</span>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-red-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  </button>
                </div>
              </div>

              {/* Aim Assistant boost meter */}
              <div className="p-2.5 bg-red-950/10 rounded-xl border border-red-500/20 text-[10px] text-zinc-400 font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 animate-pulse" />
                <span>Ayuda de tiro a la cabeza:</span>
                <strong className="text-red-400 ml-auto font-black">
                  {isRegeditActive ? "+65% EFICACIA (REGEDIT)" : "ESTÁNDAR"}
                </strong>
              </div>
            </div>

          </div>

          {/* DEVICE PRESET INJECTOR (SLIDERS SECTION) */}
          <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-900">
            <span className="text-[10px] font-bold text-red-500 uppercase tracking-[0.2em] block mb-3 font-mono">
              📥 INJECTOR DE SENSIBILIDADES POR MODELO (ELEGIR DISPOSITIVO)
            </span>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 mb-5">
              {DEVICE_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedDeviceIndex(idx)}
                  className={`px-2 py-2.5 rounded-xl text-left transition-all border cursor-pointer ${
                    selectedDeviceIndex === idx
                      ? "bg-red-500/10 border-red-500/40 text-white"
                      : "bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white"
                  }`}
                >
                  <div className="text-[8px] font-bold uppercase tracking-widest text-red-500 font-mono mb-0.5">
                    {preset.marca}
                  </div>
                  <div className="text-[10px] font-semibold truncate">{preset.modelo}</div>
                </button>
              ))}
            </div>

            {/* Config Sliders */}
            <div className="space-y-4 pt-3 border-t border-zinc-900/60">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5 font-mono">
                    <span className="text-zinc-400">Sensibilidad General (Puxada Base)</span>
                    <span className="text-red-500 font-black">{sensGeral}</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    value={sensGeral}
                    onChange={(e) => setSensGeral(parseInt(e.target.value))}
                    className="w-full accent-red-600 h-1.5 bg-zinc-900 rounded-lg cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5 font-mono">
                    <span className="text-zinc-400">Mira Punto Rojo (Red Dot)</span>
                    <span className="text-red-500 font-black">{sensRedDot}</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    value={sensRedDot}
                    onChange={(e) => setSensRedDot(parseInt(e.target.value))}
                    className="w-full accent-red-600 h-1.5 bg-zinc-900 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <div className="flex justify-between text-[11px] mb-1 font-mono">
                    <span className="text-zinc-500">Mira 2x</span>
                    <span className="text-zinc-300 font-bold">{sens2x}</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    value={sens2x}
                    onChange={(e) => setSens2x(parseInt(e.target.value))}
                    className="w-full accent-red-600 h-1 bg-zinc-900 rounded-lg cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1 font-mono">
                    <span className="text-zinc-500">Mira 4x</span>
                    <span className="text-zinc-300 font-bold">{sens4x}</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    value={sens4x}
                    onChange={(e) => setSens4x(parseInt(e.target.value))}
                    className="w-full accent-red-600 h-1 bg-zinc-900 rounded-lg cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1 font-mono">
                    <span className="text-zinc-500">DPI Celular</span>
                    <span className="text-amber-500 font-bold">{dpi}</span>
                  </div>
                  <input
                    type="range"
                    min="360"
                    max="1200"
                    step="10"
                    value={dpi}
                    onChange={(e) => setDpi(parseInt(e.target.value))}
                    className="w-full accent-amber-500 h-1 bg-zinc-900 rounded-lg cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1 font-mono">
                    <span className="text-zinc-500">Botón de Disparo</span>
                    <span className="text-amber-500 font-bold">{tamanhoBotao}%</span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="75"
                    value={tamanhoBotao}
                    onChange={(e) => setTamanhoBotao(parseInt(e.target.value))}
                    className="w-full accent-amber-500 h-1 bg-zinc-900 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* VIP Recommendation Advice Box */}
              <div className="p-3 bg-red-950/10 rounded-xl border border-red-500/10 text-xs text-zinc-300 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <span className="font-bold text-white block font-mono text-[10px] tracking-widest text-red-400 uppercase">
                    MÉTODO RECOMENDADO DE ARRASTRE DE MIRA (PUXADA)
                  </span>
                  Para el tamaño de botón de <span className="text-amber-400 font-bold">{tamanhoBotao}%</span> y sensibilidad de <span className="text-red-500 font-bold">{sensGeral}</span>, realiza una subida de dedo tipo <strong className="text-white underline">{activePreset.velocidadePuxada}</strong>. 
                  {isRegeditActive && <span className="text-red-400 block mt-1">✓ Multiplicador Regedit activo: La asistencia perdonará tirones ligeramente desfasados.</span>}
                </div>
              </div>

              {/* Action Buttons: Copy */}
              <button
                onClick={handleCopyPreset}
                className="w-full bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer font-mono uppercase tracking-wider shadow-[0_0_20px_rgba(239,68,68,0.15)] hover:shadow-[0_0_25px_rgba(239,68,68,0.25)] active:scale-[0.99]"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                    ¡Configuración Completa Copiada al Portapapeles!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copiar Ajustes de Inyección VIP (Aplicar en Free Fire)
                  </>
                )}
              </button>
            </div>
          </div>

          {/* REALTIME INJECTION CONSOLE LOGS */}
          <div className="bg-black border border-zinc-900 rounded-2xl p-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-900 mb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-red-500 animate-pulse" />
                <span className="font-mono text-xs font-bold text-zinc-300 tracking-widest uppercase">
                  CONSOLA DE INYECCIÓN EN TIEMPO REAL
                </span>
              </div>
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            </div>

            <div className="h-28 overflow-y-auto font-mono text-[10px] text-zinc-400 space-y-1.5 scrollbar-thin scrollbar-thumb-zinc-800 pr-2">
              {terminalLogs.map((log, idx) => (
                <div key={idx} className="leading-relaxed hover:text-white transition-colors">
                  <span className="text-red-500/70 mr-1.5">&gt;&gt;</span>
                  {log}
                </div>
              ))}
              <div ref={terminalEndRef} />
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: SMARTPHONE CAPA SIMULATOR */}
        <div className="lg:col-span-4 flex flex-col items-center justify-start">
          <span className="text-[10px] font-bold text-amber-500 uppercase tracking-[0.2em] block mb-3 font-mono self-start">
            🎮 SIMULADOR DE TIRO EN JUEGO (ARRASTRA EL BOTÓN DE DISPARO)
          </span>

          {/* Virtual Mobile phone viewport */}
          <div 
            ref={simulatorRef}
            className="w-full max-w-[290px] h-[490px] bg-zinc-950 rounded-[40px] border-4 border-zinc-800 p-2 relative shadow-2xl flex flex-col justify-between overflow-hidden select-none"
            style={{ backgroundImage: "linear-gradient(to bottom, #050505, #111111)" }}
            onMouseMove={handleDragMove}
            onTouchMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onTouchEnd={handleDragEnd}
          >
            {/* Front camera notch decor */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-[#151515] rounded-b-2xl z-30 flex items-center justify-center border-x border-b border-zinc-800/40">
              <div className="w-2 h-2 bg-[#0d0d0d] rounded-full mr-4 border border-zinc-800" />
              <div className="w-12 h-1 bg-[#0d0d0d] rounded-full" />
            </div>

            {/* Glowing Active Hologram Overlays when Regedit/Optimizer mods are active */}
            {isRegeditActive && (
              <div className="absolute inset-x-0 top-12 bg-red-600/5 border-y border-red-500/10 py-1 text-center text-[8px] font-mono font-bold text-red-500 z-20 animate-pulse tracking-widest uppercase">
                ⚡ NEXUS REGEDIT 2.0 VIP ENGAGED (LOCK-ON ENHANCED) ⚡
              </div>
            )}

            {isAntiRecoilActive && (
              <div className="absolute inset-x-0 bottom-24 bg-amber-500/5 border-y border-amber-500/10 py-1 text-center text-[8px] font-mono font-bold text-amber-400 z-20 animate-pulse tracking-widest uppercase">
                🛡️ ANTI-RECOIL COMPENSATION STABILIZER ACTIVE 🛡️
              </div>
            )}

            {/* HUD screen overlay */}
            <div className="relative flex-1 flex flex-col justify-between p-3 pt-8 z-10 pointer-events-none">
              
              {/* Score dashboard panel */}
              <div className="flex justify-between items-center text-[10px] font-mono bg-black/80 p-2.5 rounded-xl border border-zinc-800 backdrop-blur-md">
                <div>
                  <span className="text-zinc-500 block text-[9px]">TENTATIVAS</span>
                  <span className="text-white font-bold">{totalAttempts}</span>
                </div>
                <div className="text-center">
                  <span className="text-red-500 block text-[9px] font-black tracking-widest">🔴 CAPAS</span>
                  <span className="text-red-400 font-extrabold">{totalCapas}</span>
                </div>
                <div className="text-right">
                  <span className="text-amber-500 block text-[9px]">TASA ROJO</span>
                  <span className="text-white font-bold">{capPercentage}%</span>
                </div>
              </div>

              {/* Simulated Character and damage pops */}
              <div className="relative flex-1 flex flex-col items-center justify-center my-3">
                
                {/* Float damage nodes */}
                {floatingDamages.map((d) => (
                  <div
                    key={d.id}
                    className="absolute text-2xl font-black tracking-tighter transition-all font-mono animate-scaleUp z-20"
                    style={{
                      left: d.x - 30,
                      top: d.y - 35,
                      opacity: d.opacity,
                      color: d.isHeadshot ? "#ff0000" : "#fbbf24",
                      textShadow: d.isHeadshot 
                        ? "0px 0px 12px rgba(255, 0, 0, 0.9), 2px 2px 2px black" 
                        : "0px 0px 8px rgba(251, 191, 36, 0.9), 2px 2px 2px black"
                    }}
                  >
                    {d.text}
                  </div>
                ))}

                {/* Simulated Dummy */}
                <div className="w-32 h-48 flex flex-col items-center justify-center relative">
                  
                  {/* Glowing Capa Head Lock effect */}
                  {dragOutcome === "headshot" && (
                    <div className="absolute top-1.5 w-16 h-16 bg-red-600/40 rounded-full blur-md animate-pulse border border-red-500/40 z-10" />
                  )}

                  {/* Dummy head */}
                  <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                    dragOutcome === "headshot"
                      ? "bg-red-600/90 border-red-400 scale-110 shadow-[0_0_20px_rgba(239,68,68,0.9)]"
                      : "bg-[#181818] border-zinc-700"
                  }`}>
                    {/* Glowing sights eyes */}
                    <div className="flex gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${dragOutcome === "headshot" ? "bg-white animate-ping" : "bg-red-500"}`} />
                      <span className={`w-1.5 h-1.5 rounded-full ${dragOutcome === "headshot" ? "bg-white animate-ping" : "bg-red-500"}`} />
                    </div>
                  </div>

                  {/* Neck */}
                  <div className="w-2.5 h-2 bg-[#222]" />

                  {/* Chest */}
                  <div className={`w-16 h-18 rounded-2xl border-2 flex flex-col items-center justify-center transition-all relative ${
                    dragOutcome === "body"
                      ? "bg-amber-500/90 border-amber-400 scale-105 shadow-[0_0_15px_rgba(245,158,11,0.7)]"
                      : "bg-[#121212] border-zinc-800"
                  }`}>
                    <Target className={`w-6 h-6 ${dragOutcome === "body" ? "text-zinc-950 font-bold" : "text-zinc-600"}`} />
                  </div>

                  {/* Legs */}
                  <div className="flex gap-4 mt-1">
                    <div className="w-3.5 h-10 bg-zinc-900 rounded-b border-b border-zinc-800" />
                    <div className="w-3.5 h-10 bg-zinc-900 rounded-b border-b border-zinc-800" />
                  </div>

                  {/* Reticle */}
                  <div 
                    className="absolute pointer-events-none transition-all duration-75 flex items-center justify-center z-10"
                    style={{
                      left: "50%",
                      top: isDragging 
                        ? `${Math.max(8, 140 - dragDistance * 1.6)}px` 
                        : dragOutcome === "headshot"
                          ? "18px"
                          : dragOutcome === "sky"
                            ? "3px"
                            : "90px",
                      transform: "translateX(-50%)"
                    }}
                  >
                    {/* Classic Free Fire Crosshair */}
                    <div className="relative flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full border border-red-500/90 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                      </div>
                      <span className="absolute -top-2 w-[1.5px] h-1.5 bg-red-500" />
                      <span className="absolute -bottom-2 w-[1.5px] h-1.5 bg-red-500" />
                      <span className="absolute -left-2 w-1.5 h-[1.5px] bg-red-500" />
                      <span className="absolute -right-2 w-1.5 h-[1.5px] bg-red-500" />
                    </div>
                  </div>
                </div>

              </div>

              {/* Live Outcome Bar */}
              <div className="h-10 flex items-center justify-center rounded-xl border border-zinc-800 text-center font-mono uppercase text-[9px] bg-black/60 backdrop-blur-md mb-2">
                {dragOutcome === "headshot" && (
                  <span className="text-red-500 font-black tracking-widest animate-bounce">
                    🎯 ROJO COMPLETO! CAPA EN LA CABEZA!
                  </span>
                )}
                {dragOutcome === "body" && (
                  <span className="text-amber-500 font-bold tracking-wider">
                    🟡 TIRO EN PECHO (GRUDÓ EN CUERPO)
                  </span>
                )}
                {dragOutcome === "sky" && (
                  <span className="text-zinc-500 font-medium tracking-wide">
                    💨 SE FUE AL CIELO (FALTA ARRASTRE CONTROLADO)
                  </span>
                )}
                {!dragOutcome && !isDragging && (
                  <span className="text-zinc-500">Esperando Puxada...</span>
                )}
                {isDragging && (
                  <span className="text-white font-bold animate-pulse">
                    Puxando: {Math.round(dragDistance)}px | Vel: {dragSpeed.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Fire Drag Interaction Spot */}
              <div className="h-20 flex items-center justify-center relative border-t border-zinc-900/60 pt-1">
                {isDragging && (
                  <div 
                    className="absolute bg-gradient-to-t from-red-600/30 to-red-500 w-[2px] rounded-full z-10"
                    style={{
                      bottom: "45px",
                      height: `${Math.min(160, dragDistance)}px`,
                      opacity: 0.9
                    }}
                  />
                )}

                {/* Disparo Button */}
                <div
                  onMouseDown={handleDragStart}
                  onTouchStart={handleDragStart}
                  className={`rounded-full flex items-center justify-center transition-all border relative z-20 ${
                    isDragging
                      ? "bg-red-600 border-red-400 scale-110 shadow-[0_0_30px_rgba(239,68,68,0.9)]"
                      : "bg-[#141414] border-zinc-800 hover:border-red-500/40 hover:bg-zinc-900 active:scale-95"
                  }`}
                  style={{
                    width: `${tamanhoBotao * 1.1 + 12}px`,
                    height: `${tamanhoBotao * 1.1 + 12}px`,
                    cursor: "pointer"
                  }}
                  title="¡Toque y arrastre rápidamente hacia arriba!"
                >
                  <div className="w-full h-full rounded-full flex items-center justify-center relative">
                    <div className="w-[85%] h-[85%] rounded-full border border-dashed border-zinc-700 animate-spin-slow absolute pointer-events-none" />
                    <Flame className={`w-5 h-5 absolute ${isDragging ? "text-white animate-bounce scale-110" : "text-red-500"}`} />
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Virtual Home indicator bar */}
            <div className="w-32 h-1 bg-zinc-800 rounded-full mx-auto mb-1 z-30" />
          </div>

          <div className="text-center mt-3 text-[10px] text-zinc-500 font-mono max-w-[240px]">
            <span>¡Arrastra el <strong>Botón de Fuego</strong> hacia arriba para calibrar tu velocidad de capa!</span>
          </div>
        </div>

      </div>

      {/* FOOTER TIPS SECTION */}
      <div className="mt-8 pt-6 border-t border-zinc-900">
        <h3 className="text-xs font-bold uppercase tracking-widest text-red-400 mb-3 flex items-center gap-2 font-mono">
          <Award className="w-4 h-4" />
          MÉTODOS PRO DE COMBATE GENERAL (FREE FIRE MOBILE)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-xl text-xs space-y-1.5">
            <span className="font-bold text-white block font-mono text-[10px] tracking-widest text-red-500">
              MÉTODO MEDIA LUNA (ARRUSTRE J)
            </span>
            <p className="text-zinc-500 leading-relaxed">
              En enfrentamientos a corta distancia, realiza un arrastre rápido en forma de media luna o de "J" con el botón de disparo para destrabar la mira automática del pecho del rival y colocar el tiro directo a la cabeza.
            </p>
          </div>

          <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-xl text-xs space-y-1.5">
            <span className="font-bold text-white block font-mono text-[10px] tracking-widest text-red-500">
              CALIBRACIÓN DE DPI FÍSICO
            </span>
            <p className="text-zinc-500 leading-relaxed">
              Un DPI de {dpi} aumenta drásticamente la sensibilidad de deslizamiento de la pantalla táctil de tu {activePreset.marca}. Úsalo con cuidado; para principiantes se recomiendan valores de 411 a 720.
            </p>
          </div>

          <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-xl text-xs space-y-1.5">
            <span className="font-bold text-white block font-mono text-[10px] tracking-widest text-red-500">
              TAMAÑO DE BOTÓN DE DISPARO
            </span>
            <p className="text-zinc-500 leading-relaxed">
              Botones menores de {tamanhoBotao}% facilitan subidas bruscas rápidas ideales para armas de un solo tiro (Desert Eagle, Woodpecker). Botones mayores otorgan precisión de ráfagas con SMGs.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
