import React, { useState, useEffect, useRef } from "react";
import { AimTrainerStats } from "../types";
import { Play, Square, Settings, RefreshCw, Crosshair, Target, Zap, Activity, ShieldAlert, Sparkles, Sliders, ShieldCheck } from "lucide-react";

interface AimTrainerProps {
  initialSens?: number;
  initialDpi?: number;
  initialGameId?: string;
}

interface AimTarget {
  id: number;
  x: number;
  y: number;
  radius: number;
  spawnTime: number;
  color: string;
  vx?: number; // for tracking mode velocities
  vy?: number;
}

interface CrosshairPreset {
  id: string;
  nome: string;
  tipo: "classic" | "freefire_red_dot" | "netflix_cinema" | "minimal_dot" | "cyber_neon";
  cor: string;
  tamanho: number;
  espessura: number;
  gap: number;
}

export default function AimTrainer({ initialSens = 0.4, initialDpi = 800, initialGameId = "valorant" }: AimTrainerProps) {
  // Config state
  const [sens, setSens] = useState(initialSens);
  const [dpi, setDpi] = useState(initialDpi);
  const [gameMode, setGameMode] = useState<"gridshot" | "reflex" | "tracking" | "diagnostico">("gridshot");
  const [controlMode, setControlMode] = useState<"classic" | "fps">("fps");

  // Custom Crosshairs presets
  const crosshairPresets: CrosshairPreset[] = [
    {
      id: "freefire_red_dot",
      nome: "Free Fire Elite Red Dot 🎯",
      tipo: "freefire_red_dot",
      cor: "#ef4444", // Vermelho vibrante FF
      tamanho: 10,
      espessura: 2,
      gap: 3
    },
    {
      id: "netflix_cinema",
      nome: "Netflix Cinema Neon 🎬",
      tipo: "netflix_cinema",
      cor: "#e50914", // Vermelho Netflix
      tamanho: 14,
      espessura: 1.5,
      gap: 5
    },
    {
      id: "classic",
      nome: "Cruz Clássica Competitiva",
      tipo: "classic",
      cor: "#10b981", // Verde esports
      tamanho: 8,
      espessura: 1.5,
      gap: 4
    },
    {
      id: "minimal_dot",
      nome: "Ponto Minimalista Pro",
      tipo: "minimal_dot",
      cor: "#38bdf8", // Azul cyan
      tamanho: 3,
      espessura: 3,
      gap: 0
    },
    {
      id: "cyber_neon",
      nome: "Cyberpunk 2077 Neon Circle",
      tipo: "cyber_neon",
      cor: "#eab308", // Amarelo cyberpunk
      tamanho: 12,
      espessura: 2,
      gap: 6
    }
  ];

  const [selectedCrosshair, setSelectedCrosshair] = useState<string>("freefire_red_dot");
  const [crosshairSize, setCrosshairSize] = useState<number>(1);
  const [crosshairColor, setCrosshairColor] = useState<string>("");

  const currentCrosshairPreset = crosshairPresets.find(c => c.id === selectedCrosshair) || crosshairPresets[0];
  const activeCrosshairColor = crosshairColor || currentCrosshairPreset.cor;

  // Game state
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [stats, setStats] = useState<AimTrainerStats & { consistency: number }>({
    score: 0,
    hits: 0,
    misses: 0,
    accuracy: 0,
    avgReactionMs: 0,
    consistency: 92
  });

  // Diagnostic sub-states
  const [diagnosticPhase, setDiagnosticPhase] = useState<"none" | "static" | "reflex" | "tracking">("none");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Core loop state variables via Refs to prevent stale closures and re-renders
  const targetsRef = useRef<AimTarget[]>([]);
  const targetIdCounter = useRef(0);
  const lastSpawnTime = useRef(0);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const scoreRef = useRef(0);
  const reactionTimesRef = useRef<number[]>([]);
  const isPointerLocked = useRef(false);

  // For measuring consistency mathematically
  const mouseVelocities = useRef<number[]>([]);
  const lastMousePos = useRef({ x: 0, y: 0, time: 0 });
  const mouseConsistencyRef = useRef<number>(95);

  // Virtual crosshair coordinates for FPS / PointerLock mode
  const virtualCrosshair = useRef({ x: 250, y: 175 });
  const pointerLockActive = useRef(false);

  // Track size
  const [canvasSize, setCanvasSize] = useState({ width: 640, height: 400 });

  // Sync incoming sensitivity/DPI updates
  useEffect(() => {
    setSens(initialSens);
  }, [initialSens]);

  useEffect(() => {
    setDpi(initialDpi);
  }, [initialDpi]);

  // Handle canvas resize
  useEffect(() => {
    if (containerRef.current) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (let entry of entries) {
          const { width } = entry.contentRect;
          const finalWidth = Math.min(width, 700);
          const finalHeight = Math.round(finalWidth * (2 / 3));
          setCanvasSize({ width: finalWidth, height: finalHeight });
        }
      });
      resizeObserver.observe(containerRef.current);
      return () => resizeObserver.disconnect();
    }
  }, []);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          // In diagnostic mode, we change phases every 10 seconds
          if (gameMode === "diagnostico") {
            const elapsed = 30 - prev;
            if (elapsed < 10) {
              setDiagnosticPhase("static");
            } else if (elapsed < 20) {
              if (diagnosticPhase !== "reflex") {
                setDiagnosticPhase("reflex");
                // Clear targets and spawn single reflex target
                targetsRef.current = [];
                spawnTarget();
              }
            } else {
              if (diagnosticPhase !== "tracking") {
                setDiagnosticPhase("tracking");
                // Clear and spawn tracking target
                targetsRef.current = [];
                spawnTarget(true);
              }
            }
          }

          if (prev <= 1) {
            endGame();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, gameMode, diagnosticPhase]);

  // Pointer lock change listener
  useEffect(() => {
    const handlePointerLockChange = () => {
      const currentElement = canvasRef.current;
      if (document.pointerLockElement === currentElement) {
        pointerLockActive.current = true;
        isPointerLocked.current = true;
      } else {
        pointerLockActive.current = false;
        isPointerLocked.current = false;
      }
    };

    document.addEventListener("pointerlockchange", handlePointerLockChange);
    return () => {
      document.removeEventListener("pointerlockchange", handlePointerLockChange);
    };
  }, []);

  // Handle mouse move for virtual crosshair & consistency tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isPlaying) return;

      const now = performance.now();
      let currentX = 0;
      let currentY = 0;

      if (controlMode === "fps" && pointerLockActive.current) {
        // FPS Sensitivity multiplier calibration
        const dpiMultiplier = dpi / 800;
        const sensitivityMultiplier = dpiMultiplier * sens * 1.5;

        const newX = virtualCrosshair.current.x + e.movementX * sensitivityMultiplier;
        const newY = virtualCrosshair.current.y + e.movementY * sensitivityMultiplier;

        // Clamp virtual crosshair to canvas bounds
        virtualCrosshair.current.x = Math.max(15, Math.min(canvasSize.width - 15, newX));
        virtualCrosshair.current.y = Math.max(15, Math.min(canvasSize.height - 15, newY));

        currentX = virtualCrosshair.current.x;
        currentY = virtualCrosshair.current.y;
      } else {
        // Classic mode uses real mouse coordinates
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        currentX = e.clientX - rect.left;
        currentY = e.clientY - rect.top;
      }

      // Calculate real-time consistency of movement
      const last = lastMousePos.current;
      if (last.time > 0) {
        const dx = currentX - last.x;
        const dy = currentY - last.y;
        const dt = now - last.time;

        if (dt > 4 && (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5)) {
          // Velocity in pixels per millisecond
          const velocity = Math.hypot(dx, dy) / dt;
          
          if (velocity > 0.05 && velocity < 10) {
            mouseVelocities.current.push(velocity);
            if (mouseVelocities.current.length > 35) {
              mouseVelocities.current.shift();
            }

            // Calculate consistency as inversely proportional to coefficient of variation (Standard Deviation / Mean)
            const len = mouseVelocities.current.length;
            const mean = mouseVelocities.current.reduce((a, b) => a + b, 0) / len;
            const variance = mouseVelocities.current.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / len;
            const stdDev = Math.sqrt(variance);

            if (mean > 0) {
              const cv = stdDev / mean; // higher CV means less consistent (erratic/jittery)
              // Map cv to consistency percentage
              const calculated = Math.max(50, Math.min(99, Math.round(100 - cv * 45)));
              mouseConsistencyRef.current = calculated;
            }
          }
        }
      }

      lastMousePos.current = { x: currentX, y: currentY, time: now };
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isPlaying, controlMode, sens, dpi, canvasSize]);

  // Game setup
  const startGame = () => {
    hitsRef.current = 0;
    missesRef.current = 0;
    scoreRef.current = 0;
    reactionTimesRef.current = [];
    targetsRef.current = [];
    targetIdCounter.current = 0;
    lastSpawnTime.current = Date.now();
    mouseVelocities.current = [];
    mouseConsistencyRef.current = 94;
    lastMousePos.current = { x: 0, y: 0, time: 0 };
    
    // Initial crosshair center
    virtualCrosshair.current = { x: canvasSize.width / 2, y: canvasSize.height / 2 };

    if (gameMode === "diagnostico") {
      setDiagnosticPhase("static");
      spawnTarget();
      spawnTarget();
      spawnTarget();
    } else if (gameMode === "gridshot") {
      spawnTarget();
      spawnTarget();
      spawnTarget();
    } else if (gameMode === "reflex") {
      spawnTarget();
    } else if (gameMode === "tracking") {
      spawnTarget(true); // tracking single target with physics
    }

    setTimeLeft(30);
    setIsPlaying(true);

    if (controlMode === "fps" && canvasRef.current) {
      canvasRef.current.requestPointerLock();
    }
  };

  const endGame = () => {
    setIsPlaying(false);
    setDiagnosticPhase("none");
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }

    const totalClicks = hitsRef.current + missesRef.current;
    const finalAccuracy = totalClicks > 0 ? Math.round((hitsRef.current / totalClicks) * 100) : 0;
    const finalAvgReaction = reactionTimesRef.current.length > 0
      ? Math.round(reactionTimesRef.current.reduce((a, b) => a + b, 0) / reactionTimesRef.current.length)
      : 0;

    setStats({
      score: scoreRef.current,
      hits: hitsRef.current,
      misses: missesRef.current,
      accuracy: finalAccuracy,
      avgReactionMs: finalAvgReaction,
      consistency: mouseConsistencyRef.current
    });
  };

  const spawnTarget = (isTrackingMode = false) => {
    const radius = isTrackingMode ? 26 : 18;
    const padding = 50;
    const x = Math.random() * (canvasSize.width - padding * 2) + padding;
    const y = Math.random() * (canvasSize.height - padding * 2) + padding;
    
    const newTarget: AimTarget = {
      id: targetIdCounter.current++,
      x,
      y,
      radius,
      spawnTime: Date.now(),
      color: isTrackingMode ? "#fbbf24" : "#ef4444", // Free Fire red target style by default
    };

    if (isTrackingMode) {
      // Give initial velocity
      const speed = 2.8 + Math.random() * 2.2;
      const angle = Math.random() * Math.PI * 2;
      newTarget.vx = Math.cos(angle) * speed;
      newTarget.vy = Math.sin(angle) * speed;
    }

    targetsRef.current.push(newTarget);
    lastSpawnTime.current = Date.now();
  };

  // Canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;

    const render = () => {
      // Clear
      ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);

      // Draw futuristic dark tech grid lines (Highly polished Sophisticated Dark aesthetic)
      ctx.strokeStyle = "rgba(6, 182, 212, 0.04)";
      ctx.lineWidth = 1;
      const gridSpacing = 40;
      for (let x = 0; x < canvasSize.width; x += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvasSize.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvasSize.height; y += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvasSize.width, y);
        ctx.stroke();
      }

      // Handle reflex target fading / timeout
      const activeGameMode = gameMode === "diagnostico" ? diagnosticPhase : gameMode;

      if (isPlaying && activeGameMode === "reflex") {
        const activeTarget = targetsRef.current[0];
        if (activeTarget) {
          const elapsed = Date.now() - activeTarget.spawnTime;
          // reflex target disappears after 850ms if not clicked
          if (elapsed > 850) {
            targetsRef.current = [];
            missesRef.current += 1;
            spawnTarget();
          }
        }
      }

      // Handle Tracking target movement and score accumulation
      if (isPlaying && activeGameMode === "tracking") {
        const activeTarget = targetsRef.current[0];
        if (activeTarget && activeTarget.vx !== undefined && activeTarget.vy !== undefined) {
          // Move
          activeTarget.x += activeTarget.vx;
          activeTarget.y += activeTarget.vy;

          // Bounce boundaries
          if (activeTarget.x - activeTarget.radius < 0 || activeTarget.x + activeTarget.radius > canvasSize.width) {
            activeTarget.vx *= -1;
          }
          if (activeTarget.y - activeTarget.radius < 0 || activeTarget.y + activeTarget.radius > canvasSize.height) {
            activeTarget.vy *= -1;
          }

          // Check if crosshair is over tracking target
          const cx = controlMode === "fps" ? virtualCrosshair.current.x : -100;
          if (controlMode === "fps" && cx > 0) {
            const dist = Math.hypot(cx - activeTarget.x, virtualCrosshair.current.y - activeTarget.y);
            if (dist <= activeTarget.radius) {
              scoreRef.current += 1.5;
              hitsRef.current += 1;
              activeTarget.color = "#10b981"; // Turns green when locked on target
            } else {
              activeTarget.color = "#fbbf24"; // Yellow tracking orb
            }
          }
        }
      }

      // Draw Targets
      targetsRef.current.forEach((t) => {
        // Drop neon shadow style for high precision gaming vibe
        ctx.shadowColor = t.color;
        ctx.shadowBlur = isPlaying ? 12 : 3;

        // Draw outer thick ring
        ctx.strokeStyle = t.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        ctx.stroke();

        // Draw outer secondary tracking dashed line
        ctx.strokeStyle = "rgba(255,255,255,0.15)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]); // clear dash

        // Draw inner concentric target circle
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius - 2, 0, Math.PI * 2);
        ctx.fill();

        // Draw inner bullseye (The direct point of headshot)
        ctx.fillStyle = t.color;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Clean shadow
        ctx.shadowBlur = 0;
      });

      // Render Crosshair (Always custom rendered for elite Netflix and Free Fire presets!)
      const shouldDrawCrosshair = isPlaying && (controlMode === "fps" || lastMousePos.current.time > 0);
      if (shouldDrawCrosshair) {
        const cx = controlMode === "fps" ? virtualCrosshair.current.x : lastMousePos.current.x;
        const cy = controlMode === "fps" ? virtualCrosshair.current.y : lastMousePos.current.y;

        const size = currentCrosshairPreset.tamanho * crosshairSize;
        const gap = currentCrosshairPreset.gap * crosshairSize;
        const thickness = currentCrosshairPreset.espessura;
        const color = activeCrosshairColor;

        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        ctx.strokeStyle = color;
        ctx.lineWidth = thickness;
        ctx.fillStyle = color;

        if (currentCrosshairPreset.tipo === "freefire_red_dot") {
          // --- THE ULTIMATE FREE FIRE ELITE RED DOT CROSSHAIR ---
          // 1. Centralized core red dot
          ctx.beginPath();
          ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
          ctx.fill();

          // 2. High Vis thin red outer circle with gaps
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, size, 0, Math.PI * 2);
          ctx.stroke();

          // 3. Small tatic claws
          ctx.lineWidth = 2;
          // North
          ctx.beginPath(); ctx.moveTo(cx, cy - size - 2); ctx.lineTo(cx, cy - size + 2); ctx.stroke();
          // South
          ctx.beginPath(); ctx.moveTo(cx, cy + size - 2); ctx.lineTo(cx, cy + size + 2); ctx.stroke();
          // East
          ctx.beginPath(); ctx.moveTo(cx + size - 2, cy); ctx.lineTo(cx + size + 2, cy); ctx.stroke();
          // West
          ctx.beginPath(); ctx.moveTo(cx - size - 2, cy); ctx.lineTo(cx - size + 2, cy); ctx.stroke();

        } else if (currentCrosshairPreset.tipo === "netflix_cinema") {
          // --- NETFLIX CINEMA NEON CROSSHAIR ---
          // Ultra premium cinema aesthetics
          // Double rings with glowing cinematic effects
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, size - 3, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(cx, cy, size + 2, 0, Math.PI * 2);
          ctx.stroke();

          // Cinematic center focal dot
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(cx, cy, 1.8, 0, Math.PI * 2);
          ctx.fill();

        } else if (currentCrosshairPreset.tipo === "classic") {
          // --- CLASSIC CROSSHAIR ---
          // North
          ctx.beginPath(); ctx.moveTo(cx, cy - gap); ctx.lineTo(cx, cy - gap - size); ctx.stroke();
          // South
          ctx.beginPath(); ctx.moveTo(cx, cy + gap); ctx.lineTo(cx, cy + gap + size); ctx.stroke();
          // East
          ctx.beginPath(); ctx.moveTo(cx + gap, cy); ctx.lineTo(cx + gap + size, cy); ctx.stroke();
          // West
          ctx.beginPath(); ctx.moveTo(cx - gap, cy); ctx.lineTo(cx - gap - size, cy); ctx.stroke();

          // Center Dot
          ctx.beginPath();
          ctx.arc(cx, cy, 1.2, 0, Math.PI * 2);
          ctx.fill();

        } else if (currentCrosshairPreset.tipo === "minimal_dot") {
          // --- MINIMAL DOT ---
          ctx.beginPath();
          ctx.arc(cx, cy, size, 0, Math.PI * 2);
          ctx.fill();

        } else if (currentCrosshairPreset.tipo === "cyber_neon") {
          // --- CYBERPUNK NEON CIRCLE ---
          ctx.lineWidth = thickness;
          // Draw dashed hexagonal or triangular segments
          ctx.beginPath();
          ctx.arc(cx, cy, size, 0, Math.PI * 0.4);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, size, Math.PI * 0.6, Math.PI * 1.0);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, size, Math.PI * 1.2, Math.PI * 1.6);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, size, Math.PI * 1.8, Math.PI * 2.2);
          ctx.stroke();

          // Core point
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.shadowBlur = 0; // reset shadow
      }

      // Draw HUD indicator showing which phase of sensitivity diagnostic we are in
      if (isPlaying && gameMode === "diagnostico") {
        ctx.fillStyle = "rgba(6,182,212,0.15)";
        ctx.strokeStyle = "rgba(6,182,212,0.4)";
        ctx.lineWidth = 1;
        ctx.fillRect(10, 10, 220, 32);
        ctx.strokeRect(10, 10, 220, 32);

        ctx.fillStyle = "#06b6d4";
        ctx.font = "bold 11px 'JetBrains Mono', monospace";
        ctx.textAlign = "left";
        const txt = `Fase IA: ${diagnosticPhase.toUpperCase()}`;
        ctx.fillText(txt, 20, 30);
      }

      // Draw state message if not playing
      if (!isPlaying) {
        ctx.fillStyle = "rgba(5, 5, 5, 0.85)";
        ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);

        // Grid lines in dark overlay
        ctx.strokeStyle = "rgba(255,255,255,0.03)";
        ctx.lineWidth = 1;
        for (let x = 0; x < canvasSize.width; x += 40) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvasSize.height); ctx.stroke();
        }

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 17px 'Space Grotesk', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(
          "Clique em 'Iniciar Treino' para abrir o Simulador",
          canvasSize.width / 2,
          canvasSize.height / 2 - 20
        );

        ctx.font = "12px 'Inter', sans-serif";
        ctx.fillStyle = "#a1a1aa";
        ctx.fillText(
          "Use a mira personalizada carregada abaixo ou altere as configurações.",
          canvasSize.width / 2,
          canvasSize.height / 2 + 10
        );

        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.fillStyle = "#06b6d4";
        ctx.fillText(
          `Sua Mira Ativa: ${currentCrosshairPreset.nome}`,
          canvasSize.width / 2,
          canvasSize.height / 2 + 45
        );
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isPlaying, gameMode, diagnosticPhase, controlMode, canvasSize, selectedCrosshair, crosshairSize, crosshairColor]);

  // Handle Classic click or FPS fire click
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isPlaying) return;

    let targetX = 0;
    let targetY = 0;

    if (controlMode === "classic") {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
    } else {
      // In FPS Mode, target coordinates are always the locked virtual crosshair
      targetX = virtualCrosshair.current.x;
      targetY = virtualCrosshair.current.y;
    }

    const activeGameMode = gameMode === "diagnostico" ? diagnosticPhase : gameMode;

    if (activeGameMode === "tracking") {
      // Click tracking just checks closeness
      const activeTarget = targetsRef.current[0];
      if (activeTarget) {
        const distance = Math.hypot(targetX - activeTarget.x, targetY - activeTarget.y);
        if (distance <= activeTarget.radius) {
          hitsRef.current += 1;
          scoreRef.current += 50;
        } else {
          missesRef.current += 1;
        }
      }
      return;
    }

    // Process hits or misses for static and reflex
    let hitIndex = -1;
    for (let i = 0; i < targetsRef.current.length; i++) {
      const t = targetsRef.current[i];
      const distance = Math.hypot(targetX - t.x, targetY - t.y);
      if (distance <= t.radius) {
        hitIndex = i;
        break;
      }
    }

    if (hitIndex !== -1) {
      // HIT!
      const hitTarget = targetsRef.current[hitIndex];
      const rxTime = Date.now() - hitTarget.spawnTime;
      reactionTimesRef.current.push(rxTime);
      hitsRef.current += 1;
      scoreRef.current += 100;

      // Remove hit target
      if (activeGameMode === "gridshot" || activeGameMode === "static") {
        targetsRef.current.splice(hitIndex, 1);
        spawnTarget(); // keep 3 targets on screen
      } else if (activeGameMode === "reflex") {
        targetsRef.current = [];
        spawnTarget(); // spawn next single reflex target
      }
    } else {
      // MISS!
      missesRef.current += 1;
      scoreRef.current = Math.max(0, scoreRef.current - 20); // deduct points
    }
  };

  // Tracking mode update for classic cursor
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isPlaying || controlMode !== "classic") return;

    const activeGameMode = gameMode === "diagnostico" ? diagnosticPhase : gameMode;
    if (activeGameMode !== "tracking") return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const activeTarget = targetsRef.current[0];
    if (activeTarget) {
      const dist = Math.hypot(mx - activeTarget.x, my - activeTarget.y);
      if (dist <= activeTarget.radius) {
        scoreRef.current += 1;
        hitsRef.current += 1;
        activeTarget.color = "#10b981";
      } else {
        activeTarget.color = "#fbbf24";
      }
    }
  };

  return (
    <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-6 shadow-2xl relative overflow-hidden" id="trainer-section">
      <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-sm border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
            <Crosshair className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-lg font-display font-bold tracking-tight text-white flex items-center gap-2 uppercase">
              PRO AIM TESTER <span className="text-cyan-500 font-light text-xs tracking-widest font-mono">ELITE BR</span>
            </h2>
            <p className="text-xs text-[#888]">Descubra sua precisão real, consistência do mouse e tempo de reação mecânica</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {!isPlaying ? (
            <button
              onClick={startGame}
              className="bg-cyan-500 hover:bg-cyan-600 border border-cyan-400 text-black font-extrabold py-2.5 px-6 rounded-md text-xs flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(6,182,212,0.25)] cursor-pointer tracking-wider uppercase font-mono"
            >
              <Play className="w-4 h-4 fill-black" />
              Iniciar Treino
            </button>
          ) : (
            <button
              onClick={endGame}
              className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold py-2.5 px-6 rounded-md text-xs flex items-center gap-2 transition-all cursor-pointer tracking-wider uppercase font-mono"
            >
              <Square className="w-4 h-4" />
              Finalizar ({timeLeft}s)
            </button>
          )}
        </div>
      </div>

      {/* Configuration Controls Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 bg-[#111] p-4 rounded-md border border-[#222]">
        <div>
          <label className="block text-[10px] font-bold text-cyan-400 uppercase tracking-widest mb-1.5 font-mono">Modo de Teste</label>
          <select
            value={gameMode}
            onChange={(e) => setGameMode(e.target.value as any)}
            disabled={isPlaying}
            className="w-full bg-[#050505] text-white border border-[#222] rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 disabled:opacity-50 cursor-pointer font-medium"
          >
            <option value="diagnostico">IA Diagnóstico Geral</option>
            <option value="gridshot">Gridshot (Três Alvos Fixos)</option>
            <option value="reflex">Reflex (Clicks Rápidos)</option>
            <option value="tracking">Tracking (Rastreamento)</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-cyan-400 uppercase tracking-widest mb-1.5 font-mono">Mecânica</label>
          <select
            value={controlMode}
            onChange={(e) => setControlMode(e.target.value as any)}
            disabled={isPlaying}
            className="w-full bg-[#050505] text-white border border-[#222] rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 disabled:opacity-50 cursor-pointer font-medium"
          >
            <option value="fps">FPS Pro (Pointer Lock)</option>
            <option value="classic">Clássico (Cursor Tradicional)</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-cyan-400 uppercase tracking-widest mb-1.5 font-mono">Sensibilidade</label>
          <input
            type="number"
            step="0.01"
            value={sens}
            onChange={(e) => setSens(Math.max(0.01, parseFloat(e.target.value) || 0))}
            disabled={isPlaying}
            className="w-full bg-[#050505] text-white border border-[#222] rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 disabled:opacity-50 font-mono"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-cyan-400 uppercase tracking-widest mb-1.5 font-mono">Mouse DPI</label>
          <input
            type="number"
            value={dpi}
            onChange={(e) => setDpi(Math.max(1, parseInt(e.target.value) || 0))}
            disabled={isPlaying}
            className="w-full bg-[#050505] text-white border border-[#222] rounded-md px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 disabled:opacity-50 font-mono"
          />
        </div>
      </div>

      {/* Main Interactive Stage Container */}
      <div 
        ref={containerRef} 
        className="relative bg-[#050505] rounded-md border border-[#222] overflow-hidden flex justify-center items-center select-none"
        style={{ minHeight: "280px" }}
      >
        <canvas
          ref={canvasRef}
          width={canvasSize.width}
          height={canvasSize.height}
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMouseMove}
          className={`bg-[#050505] cursor-none transition-all ${
            controlMode === "fps" && isPlaying ? "opacity-100" : ""
          }`}
        />

        {/* Lock target instructions popup */}
        {controlMode === "fps" && isPlaying && (
          <div className="absolute bottom-3 left-3 bg-[#0a0a0a]/90 border border-cyan-500/20 text-[10px] text-zinc-300 py-1 px-3 rounded-md flex items-center gap-1.5 pointer-events-none font-mono">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
            VETOR MIRA CAPTURADO (Aperte ESC para sair)
          </div>
        )}

        {/* Real-time phase diagnostic countdown */}
        {isPlaying && gameMode === "diagnostico" && (
          <div className="absolute top-3 right-3 bg-cyan-950/80 border border-cyan-500/30 text-[10px] text-cyan-400 font-mono py-1 px-2.5 rounded-md">
            Próxima Fase em {timeLeft % 10 === 0 ? 10 : timeLeft % 10}s
          </div>
        )}
      </div>

      {/* Statistics Performance Metrics Display */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-5">
        <div className="bg-[#111] p-3 rounded-md border border-[#222] text-center">
          <span className="text-[9px] text-[#666] uppercase tracking-widest block font-bold font-mono">SCORE GERAL</span>
          <span className="text-xl font-mono font-black text-white">{isPlaying ? scoreRef.current : stats.score}</span>
        </div>

        <div className="bg-[#111] p-3 rounded-md border border-[#222] text-center">
          <span className="text-[9px] text-[#666] uppercase tracking-widest block font-bold font-mono">HEADSHOTS / HITS</span>
          <span className="text-xl font-mono font-black text-cyan-400">{isPlaying ? hitsRef.current : stats.hits}</span>
        </div>

        <div className="bg-[#111] p-3 rounded-md border border-[#222] text-center">
          <span className="text-[9px] text-[#666] uppercase tracking-widest block font-bold font-mono">PRECISÃO REAL</span>
          <span className="text-xl font-mono font-black text-zinc-100">
            {isPlaying 
              ? (hitsRef.current + missesRef.current > 0 
                  ? Math.round((hitsRef.current / (hitsRef.current + missesRef.current)) * 100) 
                  : 0) 
              : stats.accuracy}%
          </span>
        </div>

        <div className="bg-[#111] p-3 rounded-md border border-[#222] text-center">
          <span className="text-[9px] text-[#666] uppercase tracking-widest block font-bold font-mono">REATIVIDADE</span>
          <span className="text-xl font-mono font-black text-cyan-400">
            {isPlaying 
              ? (reactionTimesRef.current.length > 0 
                  ? Math.round(reactionTimesRef.current.reduce((a, b) => a + b, 0) / reactionTimesRef.current.length) 
                  : 0) 
              : stats.avgReactionMs}ms
          </span>
        </div>

        <div className="bg-[#111] p-3 rounded-md border border-[#222] text-center col-span-2 md:col-span-1">
          <span className="text-[9px] text-[#666] uppercase tracking-widest block font-bold font-mono">CONSISTÊNCIA DE MIRA</span>
          <span className="text-xl font-mono font-black text-purple-400">
            {isPlaying ? mouseConsistencyRef.current : stats.consistency}%
          </span>
        </div>
      </div>

      {/* --- ELITE FREE FIRE & NETFLIX NEON CROSSHAIR CUSTOMIZATION CONSOLE --- */}
      <div className="mt-6 pt-6 border-t border-[#222]">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400 mb-4 flex items-center gap-2 font-mono">
          <Sparkles className="w-4 h-4" />
          CUSTOMIZADOR DE MIRAS PROFISSIONAL (NETFLIX & FREE FIRE SPECIALS)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 bg-[#111] p-5 rounded-md border border-[#222]">
          {/* Preset selector */}
          <div className="md:col-span-5 space-y-3">
            <span className="text-[10px] font-bold text-[#666] uppercase tracking-wider block font-mono">Selecionar Retículo / Mira</span>
            <div className="grid grid-cols-1 gap-2">
              {crosshairPresets.map((preset) => {
                const isActive = selectedCrosshair === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => {
                      setSelectedCrosshair(preset.id);
                      setCrosshairColor(""); // Reset custom color override to use preset default
                    }}
                    className={`text-left px-4 py-2.5 rounded-md text-xs font-medium transition-all flex justify-between items-center cursor-pointer ${
                      isActive
                        ? "bg-cyan-500/15 text-white border border-cyan-500/30"
                        : "bg-[#050505] text-[#888] border border-[#222] hover:bg-[#1a1a1a] hover:text-white"
                    }`}
                  >
                    <span>{preset.nome}</span>
                    <span 
                      className="w-3.5 h-3.5 rounded-full border border-black/40" 
                      style={{ backgroundColor: preset.cor }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color & Sliders */}
          <div className="md:col-span-7 space-y-4">
            {/* Color selection circles */}
            <div>
              <span className="text-[10px] font-bold text-[#666] uppercase tracking-wider block mb-2 font-mono">Personalizar Cor</span>
              <div className="flex gap-2.5">
                {[
                  { value: "#ef4444", label: "FF Red" },
                  { value: "#e50914", label: "Netflix Red" },
                  { value: "#10b981", label: "Neon Green" },
                  { value: "#38bdf8", label: "Vapor Cyan" },
                  { value: "#eab308", label: "Cyber Yellow" },
                  { value: "#ffffff", label: "Pure White" }
                ].map((colorItem) => (
                  <button
                    key={colorItem.value}
                    onClick={() => setCrosshairColor(colorItem.value)}
                    className={`w-7 h-7 rounded-full border transition-transform relative ${
                      activeCrosshairColor === colorItem.value 
                        ? "scale-110 ring-2 ring-cyan-500/40 border-white" 
                        : "border-zinc-700 hover:scale-105"
                    }`}
                    style={{ backgroundColor: colorItem.value }}
                    title={colorItem.label}
                  />
                ))}
              </div>
            </div>

            {/* Size Slider */}
            <div>
              <div className="flex justify-between text-[10px] font-bold text-[#666] uppercase tracking-wider mb-1.5 font-mono">
                <span>Escala do Retículo</span>
                <span className="text-cyan-400">{crosshairSize.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.1"
                value={crosshairSize}
                onChange={(e) => setCrosshairSize(parseFloat(e.target.value))}
                className="w-full accent-cyan-500 h-1 bg-[#050505] rounded-md appearance-none cursor-pointer border border-[#222]/50"
              />
            </div>

            <div className="p-3 bg-[#050505] rounded-md border border-[#222] text-[11px] text-[#888] leading-normal">
              <strong className="text-zinc-200">Dica Pro Free Fire:</strong> O design <span className="text-rose-400 font-semibold">Free Fire Elite Red Dot</span> diminui o recuo visual da arma nas distâncias curtas e de média distância. Enquanto a mira <span className="text-red-500 font-semibold">Netflix Cinema Neon</span> oferece uma borda estroboscópica dupla que mantém sua visão periférica focada na altura perfeita de headshot constante.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
