import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini if the key is available
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // API route for sensitivity coach
  app.post("/api/analise-sensibilidade", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(400).json({ 
          error: "A chave API do Gemini não está configurada neste ambiente. Por favor, configure-a no painel de Secrets." 
        });
      }

      if (!ai) {
        ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
      }

      const { jogo, dpi, sensibilidade, espacoMouse, tipoPegada, principalDificuldade } = req.body;

      const prompt = `Analise os seguintes dados de sensibilidade e problemas de mira de um jogador brasileiro de FPS:
Jogo principal: ${jogo}
DPI atual do mouse: ${dpi}
Sensibilidade atual no jogo: ${sensibilidade}
Espaço disponível para o mouse (mousepad / mesa): ${espacoMouse}
Tipo de pegada: ${tipoPegada || "Não especificado"}
Principal dificuldade relatada: ${principalDificuldade}

Por favor, faça um diagnóstico detalhado em português do Brasil e retorne um objeto JSON contendo:
1. "sensibilidadeRecomendada" (uma faixa ideal de sensibilidade recomendada para o jogo dele, justificando se deve subir ou descer com base na dificuldade atual).
2. "analiseProblema" (diagnóstico da principal dificuldade - ex: se está passando do alvo (overshooting) ou não alcançando (undershooting), e por quê).
3. "espacoFisicoFeedback" (conselho sobre o espaço físico dele e se a sensibilidade atual é condizente com o tamanho do mousepad).
4. "treinoSugerido" (lista com 3 exercícios práticos para treinar no jogo ou no nosso simulador de mira).
5. "dicasErgonomia" (lista com 2 a 3 dicas sobre postura, pegada do mouse ou posicionamento do antebraço).

Retorne APENAS o JSON conforme especificado.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sensibilidadeRecomendada: { type: Type.STRING },
              analiseProblema: { type: Type.STRING },
              espacoFisicoFeedback: { type: Type.STRING },
              treinoSugerido: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              dicasErgonomia: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["sensibilidadeRecomendada", "analiseProblema", "espacoFisicoFeedback", "treinoSugerido", "dicasErgonomia"]
          }
        }
      });

      const text = response.text?.trim() || "{}";
      const data = JSON.parse(text);
      res.json(data);
    } catch (error: any) {
      console.error("Erro na análise do Gemini:", error);
      res.status(500).json({ error: error.message || "Erro interno do servidor ao gerar análise." });
    }
  });

  // Serve static assets in production, hook Vite dev server in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SensiServer] Rodando na porta ${PORT} (Ambiente: ${process.env.NODE_ENV || "development"})`);
  });
}

startServer();
