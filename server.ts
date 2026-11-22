import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health & AI availability check
  app.get('/api/ai/status', (_req, res) => {
    const hasServerKey = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY' &&
        process.env.GEMINI_API_KEY.trim() !== ''
    );
    res.json({ available: hasServerKey, model: 'gemini-4-hydrogen' });
  });

  // 1. Générateur de Thème par IA (12 à 16 cartes)
  app.post('/api/ai/generate-theme', async (req, res) => {
    try {
      const { topic, count = 14 } = req.body as { topic?: string; count?: number };
      if (!topic || typeof topic !== 'string' || topic.trim().length < 2) {
        res.status(400).json({ error: 'Sujet invalide. Veuillez entrer un thème.' });
        return;
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY non configurée sur le serveur.',
          fallbackToDemo: true,
        });
        return;
      }

      const clampedCount = Math.min(16, Math.max(12, Number(count) || 14));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Génère un pack de Tier List en français sur le thème : "${topic.trim()}".
Crée exactement ${clampedCount} éléments iconiques, variés, drôles ou clivants liés à ce thème (certains adorés, certains détestés pour créer du débat).
Chaque carte doit avoir :
- title: nom court et percutant (maximum 22 caractères)
- emoji: 1 emoji très pertinent et expressif
- color: une couleur hexadécimale sombre/saturée élégante parmi (#1e1b4b, #31102f, #112233, #142e24, #2e1d0f, #27173a, #172554, #3b0764, #1e293b, #3f1d24)
- roastS: une punchline courte (1 phrase max 110 caractères) qui chambre ou valide si le joueur met cet élément en S-Tier
- roastTrash: une punchline courte (1 phrase max 110 caractères) qui chambre si le joueur met cet élément en Poubelle`,
        config: {
          systemInstruction:
            'Tu es le créateur de thèmes de TierList Chaos sur Alphabette. Tes listes sont ultra-cultes, modernes, parlent aux jeunes et aux adultes francophones, et provoquent des débats passionnés.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              themeTitle: {
                type: Type.STRING,
                description: 'Titre propre et accrocheur du thème.',
              },
              themeEmoji: {
                type: Type.STRING,
                description: 'Un emoji résumant le thème.',
              },
              cards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    emoji: { type: Type.STRING },
                    color: { type: Type.STRING },
                    roastS: { type: Type.STRING },
                    roastTrash: { type: Type.STRING },
                  },
                  required: ['title', 'emoji', 'color', 'roastS', 'roastTrash'],
                },
              },
            },
            required: ['themeTitle', 'themeEmoji', 'cards'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur lors de la génération IA';
      res.status(500).json({ error: msg, fallbackToDemo: true });
    }
  });

  // 2. Commentateur IA en direct (Roast Engine sur un placement en S ou Poubelle)
  app.post('/api/ai/roast-move', async (req, res) => {
    try {
      const { themeTitle, itemTitle, itemEmoji, tierId, intensity, currentContext } = req.body as {
        themeTitle?: string;
        itemTitle?: string;
        itemEmoji?: string;
        tierId?: string;
        intensity?: 'sympa' | 'piquant' | 'sans_pitie';
        currentContext?: string;
      };

      if (!itemTitle || !tierId) {
        res.status(400).json({ error: 'Paramètres manquants pour le commentaire.' });
        return;
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY non configurée.',
          fallbackToDemo: true,
        });
        return;
      }

      const toneGuide =
        intensity === 'sympa'
          ? 'Bienveillant, complice, taquin mais encourageant, humour bon enfant.'
          : intensity === 'sans_pitie'
          ? 'Ultra-sarcastique, clash de cour de récré / Twitter FR, mauvaise foi assumée, punchline assassine mais jamais vulgaire ni haineuse.'
          : 'Piquant, chambreur, second degré mordant, esprit streamer français qui juge les goûts de son chat.';

      const tierName = tierId === 'Trash' ? 'POUBELLE (le pire rang)' : `Rang ${tierId}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Thème : "${themeTitle || 'Général'}".
Le joueur vient de placer "${itemEmoji || ''} ${itemTitle}" dans la catégorie : ${tierName}.
Contexte des autres cartes déjà placées : ${currentContext || 'Début du classement'}.
Intensité demandée : ${intensity || 'piquant'} (${toneGuide}).
Génère UNE SEULE punchline courte en français (max 140 caractères) qui réagit en direct à ce placement.`,
        config: {
          systemInstruction:
            'Tu es le Commentateur IA en direct de TierList Chaos. Tu tutoies le joueur, tu as de la répartie, des références pop-culture francophones, et tu ne dépasses jamais 2 phrases courtes.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              comment: {
                type: Type.STRING,
                description: 'La réplique du commentateur IA.',
              },
              reactionEmoji: {
                type: Type.STRING,
                description: 'Un emoji de réaction (ex: 💀, 🔥, 🤡, 👑, 🚨).',
              },
            },
            required: ['comment', 'reactionEmoji'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      res.json(JSON.parse(rawText));
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur Roast IA';
      res.status(500).json({ error: msg, fallbackToDemo: true });
    }
  });

  // 3. Jugement complet de la Tier List (/20 + Titre honorifique)
  app.post('/api/ai/judge-list', async (req, res) => {
    try {
      const { themeTitle, intensity, tiersSummary } = req.body as {
        themeTitle?: string;
        intensity?: 'sympa' | 'piquant' | 'sans_pitie';
        tiersSummary?: Record<string, string[]>;
      };

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY non configurée.',
          fallbackToDemo: true,
        });
        return;
      }

      const toneGuide =
        intensity === 'sympa'
          ? 'Sympa et enthousiaste (note généralement entre 13 et 19/20).'
          : intensity === 'sans_pitie'
          ? 'Impitoyable, critique gastronomique de mauvaise foi (note entre 2 et 15/20 selon l’audace).'
          : 'Piquant et juste, chambre les choix douteux mais respecte les vrais classiques (note entre 7 et 18/20).';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Juge cette Tier List complète sur le thème "${themeTitle || 'Classement'}" :
${JSON.stringify(tiersSummary, null, 2)}

Ton imposé : ${toneGuide}
Donne :
1. score: une note entière sur 20
2. title: un titre honorifique mémorable et drôle (ex: "Goûts de PNJ", "Vrai Connaisseur", "Terroriste du Bon Goût", "Chef Étoilé du Chaos", "Roi de la Street")
3. badgeEmoji: un emoji de trophée ou de clash
4. summary: un paragraphe percutant (2-3 phrases max) qui analyse la cohérence globale et épingle 1 ou 2 choix précis de la liste
5. worstTake: le choix le plus discutable de sa liste en 1 phrase courte
6. bestTake: le meilleur placement de sa liste en 1 phrase courte`,
        config: {
          systemInstruction:
            'Tu es le Juge Suprême de TierList Chaos (écosystème Alphabette). Tu analyses les classements avec humour, précision sur les items cités et punchlines mémorables.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              title: { type: Type.STRING },
              badgeEmoji: { type: Type.STRING },
              summary: { type: Type.STRING },
              worstTake: { type: Type.STRING },
              bestTake: { type: Type.STRING },
            },
            required: ['score', 'title', 'badgeEmoji', 'summary', 'worstTake', 'bestTake'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      res.json(JSON.parse(rawText));
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Erreur lors du jugement IA';
      res.status(500).json({ error: msg, fallbackToDemo: true });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TierList Chaos Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
