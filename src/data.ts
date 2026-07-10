import { ProPlayer, GameConfig } from "./types";

export const GAMES: GameConfig[] = [
  {
    id: "valorant",
    nome: "Valorant",
    fatorValorant: 1.0,
    yaw: 0.07,
    sensPadrao: 0.4,
    dpiPadrao: 800
  },
  {
    id: "cs2",
    nome: "Counter-Strike 2 / CS:GO",
    fatorValorant: 3.1818, // cs_sens = val_sens * 3.1818
    yaw: 0.022,
    sensPadrao: 1.2,
    dpiPadrao: 800
  },
  {
    id: "apex",
    nome: "Apex Legends",
    fatorValorant: 3.1818, // same engine as Source
    yaw: 0.022,
    sensPadrao: 1.2,
    dpiPadrao: 800
  },
  {
    id: "overwatch2",
    nome: "Overwatch 2",
    fatorValorant: 10.606, // ow_sens = val_sens * 10.606
    yaw: 0.0066,
    sensPadrao: 4.0,
    dpiPadrao: 800
  },
  {
    id: "fortnite",
    nome: "Fortnite (Slider %)",
    fatorValorant: 12.5, // approximate conversion based on Fortnite config scale
    yaw: 0.555,
    sensPadrao: 8.0,
    dpiPadrao: 800
  },
  {
    id: "rainbow6",
    nome: "Rainbow Six Siege",
    fatorValorant: 12.0, // approx
    yaw: 0.0057,
    sensPadrao: 5.0,
    dpiPadrao: 800
  }
];

export const PRO_PLAYERS: ProPlayer[] = [
  // --- VALORANT ---
  {
    id: "aspas",
    nome: "Erick Santos",
    apelido: "aspas",
    jogo: "Valorant",
    time: "Leviatán (Ex-LOUD)",
    dpi: 800,
    sensibilidade: 0.4,
    edpi: 320,
    mouse: "Lamzu Atlantis OG V2",
    mousepad: "Artisan Zero Mid",
    urlAvatar: "https://images.unsplash.com/photo-1560169897-fc0cdbdfa4d5?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "sacy",
    nome: "Gustavo Rossi",
    apelido: "Sacy",
    jogo: "Valorant",
    time: "Sentinels (Ex-LOUD)",
    dpi: 800,
    sensibilidade: 0.425,
    edpi: 340,
    mouse: "Logitech G Pro X Superlight 2",
    mousepad: "Artisan Zero XSoft",
    urlAvatar: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "less",
    nome: "Felipe Basso",
    apelido: "Less",
    jogo: "Valorant",
    time: "Team Vitality (Ex-LOUD)",
    dpi: 800,
    sensibilidade: 0.35,
    edpi: 280,
    mouse: "Logitech G Pro X Superlight",
    mousepad: "Artisan Zero Soft",
    urlAvatar: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "mwzera",
    nome: "Leonardo Serrati",
    apelido: "mwzera",
    jogo: "Valorant",
    time: "FURIA Esports",
    dpi: 1600,
    sensibilidade: 0.28,
    edpi: 448,
    mouse: "Vaxee XE Wireless",
    mousepad: "Artisan Ninja FX Hayate Otsu",
    urlAvatar: "https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&q=80&w=150"
  },
  
  // --- CS2 ---
  {
    id: "fallen",
    nome: "Gabriel Toledo",
    apelido: "FalleN (O Professor)",
    jogo: "CS2",
    time: "FURIA Esports",
    dpi: 400,
    sensibilidade: 1.8,
    edpi: 720,
    mouse: "Razer DeathAdder V3 Pro",
    mousepad: "Fallen Ace (Signature)",
    urlAvatar: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "coldzera",
    nome: "Marcelo David",
    apelido: "coldzera",
    jogo: "CS2",
    time: "RED Canids (Ex-MIBR/SK)",
    dpi: 800,
    sensibilidade: 1.0,
    edpi: 800,
    mouse: "Logitech G Pro X Superlight 2",
    mousepad: "Zowie G-SR-SE Rogue",
    urlAvatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "kscerato",
    nome: "Kaike Cerato",
    apelido: "KSCERATO",
    jogo: "CS2",
    time: "FURIA Esports",
    dpi: 800,
    sensibilidade: 0.9,
    edpi: 720,
    mouse: "Logitech G Pro X Superlight 2",
    mousepad: "Vaxee PA Black",
    urlAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150"
  },

  // --- FREE FIRE (Móbile / Emulador) ---
  {
    id: "nobru",
    nome: "Bruno Goes",
    apelido: "Nobru",
    jogo: "Free Fire (Emulador)",
    time: "Fluxo",
    dpi: 960,
    sensibilidade: 95, // Sensitivity in-game slider
    edpi: 91200, // scaled custom representation
    mouse: "Razer Viper V3 Pro",
    mousepad: "Fallen Ace",
    urlAvatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "thurzin",
    nome: "Arthur Fernandes",
    apelido: "Thurzin",
    jogo: "Free Fire (Emulador)",
    time: "Noise (LOUD)",
    dpi: 1000,
    sensibilidade: 92,
    edpi: 92000,
    mouse: "Logitech G Pro X Superlight",
    mousepad: "Fallen Pantera Control",
    urlAvatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&q=80&w=150"
  },
  {
    id: "bak",
    nome: "Gabriel Lessa",
    apelido: "Bak",
    jogo: "Free Fire (Emulador)",
    time: "Fluxo (Ex-LOUD)",
    dpi: 800,
    sensibilidade: 90,
    edpi: 72000,
    mouse: "Logitech G Pro X Superlight 2",
    mousepad: "Fallen Ace Speed",
    urlAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150"
  }
];
