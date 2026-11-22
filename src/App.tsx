import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Flame,
  Gavel,
  Plus,
  RotateCcw,
  Share2,
  Shuffle,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Users,
  Wand2,
} from 'lucide-react';
import { AlphabetteDoubleHeader } from './components/AlphabetteDoubleHeader';
import {
  PRESET_PACKS,
  TIER_DEFINITIONS,
  generateDemoJudgment,
  generateDemoRoastComment,
  generateDemoThemePack,
} from './data/presetPacks';
import {
  ChallengePayload,
  PlacementZone,
  RoastComment,
  RoastIntensity,
  ThemePack,
  TierCard,
  TierId,
  TierJudgment,
} from './types/tierlist';
import {
  computeCompatibilityScore,
  decodeChallengeFromParam,
  encodeChallengeToUrl,
  exportTierListToPng,
} from './utils/shareAndExport';

const QUICK_AI_IDEAS = [
  'Les snacks de distributeur',
  'Les excuses de retard au lycée',
  'Les persos de Naruto',
];

export default function App() {
  // Theme & Accessibility states controlled by the Alphabette Double Header
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('alphabette_theme_dark');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [isBigMode, setIsBigMode] = useState<boolean>(false);
  const [isSimpleMode, setIsSimpleMode] = useState<boolean>(false);

  // AI Mode: 'auto' uses server Gemini API with graceful fallback to demo; 'demo' forces instant pre-written/procedural responses
  const [aiMode, setAiMode] = useState<'auto' | 'demo'>('auto');
  const [serverAiAvailable, setServerAiAvailable] = useState<boolean>(true);

  // Active Theme Pack & Cards
  const [activePack, setActivePack] = useState<ThemePack>(PRESET_PACKS[0]);
  const [placements, setPlacements] = useState<Record<string, TierId>>({});

  // Mobile-First Tap-to-Place & Drag-and-Drop state
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [dragOverZone, setDragOverZone] = useState<PlacementZone | null>(null);

  // Custom AI Theme Generator
  const [customTopic, setCustomTopic] = useState<string>('');
  const [isGeneratingTheme, setIsGeneratingTheme] = useState<boolean>(false);

  // Custom single card adder
  const [showAddCardForm, setShowAddCardForm] = useState<boolean>(false);
  const [newCardTitle, setNewCardTitle] = useState<string>('');
  const [newCardEmoji, setNewCardEmoji] = useState<string>('🔥');

  // Roast Engine state
  const [intensity, setIntensity] = useState<RoastIntensity>('piquant');
  const [roastFeed, setRoastFeed] = useState<RoastComment[]>([
    {
      id: 'welcome-roast',
      cardTitle: 'Prêt à clasher',
      cardEmoji: '🎙️',
      tierId: 'S',
      intensity: 'piquant',
      comment:
        'Touchez une carte puis touchez une ligne (ou glissez-déposez). Dès que vous placez un élément en S-Tier ou en Poubelle, je prends le micro !',
      reactionEmoji: '🔥',
      timestamp: 'En direct',
      source: 'demo',
    },
  ]);
  const [isRoastingMove, setIsRoastingMove] = useState<boolean>(false);

  // Full Tier List Judgment (/20)
  const [judgment, setJudgment] = useState<TierJudgment | null>(null);
  const [isJudgingList, setIsJudgingList] = useState<boolean>(false);

  // Challenge Friend Mode (URL Base64 sharing without database)
  const [incomingChallenge, setIncomingChallenge] = useState<ChallengePayload | null>(null);
  const [isChallengeCompareMode, setIsChallengeCompareMode] = useState<boolean>(false);
  const [viewingFriendBoard, setViewingFriendBoard] = useState<boolean>(false);
  const [shareAuthorName, setShareAuthorName] = useState<string>('Anonyme');
  const [copiedChallengeUrl, setCopiedChallengeUrl] = useState<boolean>(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('alphabette_theme_dark', String(isDark));
    } catch {
      // ignore
    }
  }, [isDark]);

  // Check Server Gemini status & inspect URL for ?challenge=... on mount
  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => r.json())
      .then((data) => {
        if (typeof data?.available === 'boolean') {
          setServerAiAvailable(data.available);
        }
      })
      .catch(() => {
        setServerAiAvailable(false);
      });

    const params = new URLSearchParams(window.location.search);
    const rawChallenge = params.get('challenge');
    if (rawChallenge) {
      const decoded = decodeChallengeFromParam(rawChallenge);
      if (decoded) {
        const reconstructedCards: TierCard[] = decoded.cards.map((c) => ({
          id: c.id,
          title: c.t,
          emoji: c.e,
          color: c.c,
        }));
        setIncomingChallenge(decoded);
        setActivePack({
          id: 'challenge-pack',
          title: decoded.themeTitle,
          emoji: decoded.themeEmoji || '⚔️',
          category: `Défi envoyé par ${decoded.author}`,
          cards: reconstructedCards,
        });
        setPlacements(decoded.placements);
        setViewingFriendBoard(true);
        setIsChallengeCompareMode(true);
      }
    }
  }, []);

  // Cards remaining in the unplaced pool
  const unplacedCards = useMemo(() => {
    const activeMap = viewingFriendBoard && incomingChallenge ? incomingChallenge.placements : placements;
    return activePack.cards.filter((c) => !activeMap[c.id]);
  }, [activePack.cards, placements, viewingFriendBoard, incomingChallenge]);

  const placedCount = useMemo(() => {
    return Object.keys(placements).length;
  }, [placements]);

  // Compatibility score if a friend's challenge is active
  const compatibilityResult = useMemo(() => {
    if (!incomingChallenge) return null;
    return computeCompatibilityScore(
      activePack.cards,
      placements,
      incomingChallenge.placements,
      incomingChallenge.author
    );
  }, [incomingChallenge, activePack.cards, placements]);

  // Selected card object for Tap-to-place banner
  const selectedCard = useMemo(() => {
    if (!selectedCardId) return null;
    return activePack.cards.find((c) => c.id === selectedCardId) || null;
  }, [selectedCardId, activePack.cards]);

  // Trigger Live Roast Commentary when a card is placed in S or Trash (or on demand)
  const triggerLiveRoast = useCallback(
    async (card: TierCard, tierId: TierId, nextPlacements: Record<string, TierId>) => {
      // By specification: "Dès qu'un élément est placé en S-Tier ou en Poubelle, une bulle de commentaire IA réagit pour chambrer le choix."
      if (tierId !== 'S' && tierId !== 'Trash') {
        return;
      }

      const timestamp = new Date().toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      });

      if (aiMode === 'demo' || !serverAiAvailable) {
        const demoRoast = generateDemoRoastComment(card, tierId, intensity);
        setRoastFeed((prev) => [
          {
            id: `roast-${Date.now()}`,
            cardTitle: card.title,
            cardEmoji: card.emoji,
            tierId,
            intensity,
            comment: demoRoast.comment,
            reactionEmoji: demoRoast.reactionEmoji,
            timestamp,
            source: 'demo',
          },
          ...prev.slice(0, 5),
        ]);
        return;
      }

      setIsRoastingMove(true);
      try {
        const contextItems = activePack.cards
          .filter((c) => nextPlacements[c.id])
          .map((c) => `${c.title}:${nextPlacements[c.id]}`)
          .slice(0, 8)
          .join(', ');

        const response = await fetch('/api/ai/roast-move', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            themeTitle: activePack.title,
            itemTitle: card.title,
            itemEmoji: card.emoji,
            tierId,
            intensity,
            currentContext: contextItems,
          }),
        });

        if (!response.ok) {
          throw new Error('Fallback to demo');
        }
        const data = await response.json();
        setRoastFeed((prev) => [
          {
            id: `roast-${Date.now()}`,
            cardTitle: card.title,
            cardEmoji: card.emoji,
            tierId,
            intensity,
            comment: data.comment || generateDemoRoastComment(card, tierId, intensity).comment,
            reactionEmoji: data.reactionEmoji || (tierId === 'S' ? '🔥' : '💀'),
            timestamp,
            source: 'ai',
          },
          ...prev.slice(0, 5),
        ]);
      } catch {
        const demoRoast = generateDemoRoastComment(card, tierId, intensity);
        setRoastFeed((prev) => [
          {
            id: `roast-${Date.now()}`,
            cardTitle: card.title,
            cardEmoji: card.emoji,
            tierId,
            intensity,
            comment: demoRoast.comment,
            reactionEmoji: demoRoast.reactionEmoji,
            timestamp,
            source: 'demo',
          },
          ...prev.slice(0, 5),
        ]);
      } finally {
        setIsRoastingMove(false);
      }
    },
    [aiMode, serverAiAvailable, intensity, activePack]
  );

  // Move a card to a Tier or back to the Pool
  const placeCard = useCallback(
    (cardId: string, destination: PlacementZone) => {
      if (viewingFriendBoard) {
        // Switch automatically to user's own board if they try to move a card while viewing friend's board
        setViewingFriendBoard(false);
      }

      const card = activePack.cards.find((c) => c.id === cardId);
      if (!card) return;

      setPlacements((prev) => {
        const next = { ...prev };
        if (destination === 'Pool') {
          delete next[cardId];
        } else {
          next[cardId] = destination;
          triggerLiveRoast(card, destination, next);
        }
        return next;
      });

      setSelectedCardId(null);
      setJudgment(null);
    },
    [activePack.cards, triggerLiveRoast, viewingFriendBoard]
  );

  // Switch Preset Theme Pack
  const handleSelectPack = (pack: ThemePack) => {
    setActivePack(pack);
    setPlacements({});
    setSelectedCardId(null);
    setJudgment(null);
    setIncomingChallenge(null);
    setIsChallengeCompareMode(false);
    setViewingFriendBoard(false);
    // Clean challenge param from URL if present
    if (window.location.search.includes('challenge=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    setRoastFeed([
      {
        id: `pack-${Date.now()}`,
        cardTitle: pack.title,
        cardEmoji: pack.emoji,
        tierId: 'S',
        intensity,
        comment: `Pack "${pack.title}" chargé ! Voyons voir si tu as des goûts de roi ou de PNJ...`,
        reactionEmoji: pack.emoji,
        timestamp: 'Maintenant',
        source: 'demo',
      },
    ]);
  };

  // Generate Custom Theme via AI or Demo Mode
  const handleGenerateCustomTheme = async (topicOverride?: string) => {
    const targetTopic = (topicOverride ?? customTopic).trim();
    if (!targetTopic) return;

    setIsGeneratingTheme(true);
    setSelectedCardId(null);
    setJudgment(null);
    setIncomingChallenge(null);
    setIsChallengeCompareMode(false);
    setViewingFriendBoard(false);

    if (aiMode === 'demo' || !serverAiAvailable) {
      const demoPack = generateDemoThemePack(targetTopic);
      setActivePack(demoPack);
      setPlacements({});
      setCustomTopic('');
      setRoastFeed([
        {
          id: `gen-${Date.now()}`,
          cardTitle: demoPack.title,
          cardEmoji: demoPack.emoji,
          tierId: 'S',
          intensity,
          comment: `Thème "${demoPack.title}" généré avec ${demoPack.cards.length} cartes ! Place ton premier S-Tier pour lancer les hostilités.`,
          reactionEmoji: '✨',
          timestamp: 'Maintenant',
          source: 'demo',
        },
      ]);
      setIsGeneratingTheme(false);
      return;
    }

    try {
      const response = await fetch('/api/ai/generate-theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: targetTopic, count: 14 }),
      });

      if (!response.ok) {
        throw new Error('Fallback to demo generator');
      }

      const data = await response.json();
      const generatedCards: TierCard[] = (data.cards || []).map(
        (
          c: { title: string; emoji: string; color: string; roastS?: string; roastTrash?: string },
          idx: number
        ) => ({
          id: `ai-card-${idx + 1}-${Date.now()}`,
          title: c.title || `Élément ${idx + 1}`,
          emoji: c.emoji || '🔥',
          color: c.color || '#1e1b4b',
          roastS: c.roastS,
          roastTrash: c.roastTrash,
        })
      );

      if (generatedCards.length < 4) {
        throw new Error('Not enough cards');
      }

      const newPack: ThemePack = {
        id: `ai-pack-${Date.now()}`,
        title: data.themeTitle || targetTopic,
        emoji: data.themeEmoji || '✨',
        category: 'Généré par IA Gemini',
        cards: generatedCards,
      };

      setActivePack(newPack);
      setPlacements({});
      setCustomTopic('');
      setRoastFeed([
        {
          id: `ai-theme-${Date.now()}`,
          cardTitle: newPack.title,
          cardEmoji: newPack.emoji,
          tierId: 'S',
          intensity,
          comment: `${generatedCards.length} cartes sur-mesure générées par l’IA pour "${newPack.title}". Voyons ton premier placement !`,
          reactionEmoji: '🤖',
          timestamp: 'En direct',
          source: 'ai',
        },
      ]);
    } catch {
      const demoPack = generateDemoThemePack(targetTopic);
      setActivePack(demoPack);
      setPlacements({});
      setCustomTopic('');
      setRoastFeed([
        {
          id: `fallback-${Date.now()}`,
          cardTitle: demoPack.title,
          cardEmoji: demoPack.emoji,
          tierId: 'S',
          intensity,
          comment: `Pack "${demoPack.title}" prêt (${demoPack.cards.length} cartes) ! À toi de classer.`,
          reactionEmoji: '⚡',
          timestamp: 'Maintenant',
          source: 'demo',
        },
      ]);
    } finally {
      setIsGeneratingTheme(false);
    }
  };

  // Judge Complete Tier List (/20 + Honorary Title)
  const handleJudgeFullList = async () => {
    if (placedCount === 0) {
      // Auto-place cards if user clicks Judge on an empty board so they never hit a dead end
      handleRandomizePlacements();
      return;
    }

    setIsJudgingList(true);

    if (aiMode === 'demo' || !serverAiAvailable) {
      const demoVerdict = generateDemoJudgment(
        activePack.title,
        placements,
        activePack.cards,
        intensity
      );
      setJudgment(demoVerdict);
      setIsJudgingList(false);
      return;
    }

    try {
      const tiersSummary: Record<string, string[]> = {};
      for (const t of TIER_DEFINITIONS) {
        tiersSummary[t.label] = activePack.cards
          .filter((c) => placements[c.id] === t.id)
          .map((c) => `${c.emoji} ${c.title}`);
      }

      const response = await fetch('/api/ai/judge-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          themeTitle: activePack.title,
          intensity,
          tiersSummary,
        }),
      });

      if (!response.ok) {
        throw new Error('Fallback to demo judgment');
      }

      const data = await response.json();
      setJudgment({
        score: typeof data.score === 'number' ? Math.min(20, Math.max(0, data.score)) : 14,
        title: data.title || 'Architecte du Chaos',
        badgeEmoji: data.badgeEmoji || '🏆',
        summary: data.summary,
        worstTake: data.worstTake,
        bestTake: data.bestTake,
        source: 'ai',
      });
    } catch {
      const demoVerdict = generateDemoJudgment(
        activePack.title,
        placements,
        activePack.cards,
        intensity
      );
      setJudgment(demoVerdict);
    } finally {
      setIsJudgingList(false);
    }
  };

  // Randomize / Chaos auto-fill
  const handleRandomizePlacements = () => {
    setViewingFriendBoard(false);
    const tierIds: TierId[] = ['S', 'A', 'B', 'C', 'D', 'Trash'];
    const randomMap: Record<string, TierId> = {};
    activePack.cards.forEach((card, index) => {
      const randTier = tierIds[(index * 7 + Math.floor(Math.random() * 6)) % tierIds.length];
      randomMap[card.id] = randTier;
    });
    setPlacements(randomMap);
    setSelectedCardId(null);

    const sCard = activePack.cards.find((c) => randomMap[c.id] === 'S') || activePack.cards[0];
    if (sCard) {
      triggerLiveRoast(sCard, 'S', randomMap);
    }
  };

  // Add a custom card to the active pack
  const handleAddCustomCard = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCardTitle.trim();
    if (!trimmed) return;
    const newCard: TierCard = {
      id: `user-card-${Date.now()}`,
      title: trimmed.slice(0, 24),
      emoji: newCardEmoji.trim() || '🔥',
      color: '#31102f',
      roastS: `${trimmed} en S-Tier : l’ajout maison directement propulsé au sommet, beau favoritisme !`,
      roastTrash: `Tu crées la carte "${trimmed}" juste pour la jeter en Poubelle : niveau de haine légendaire.`,
    };
    setActivePack((prev) => ({
      ...prev,
      cards: [...prev.cards, newCard],
    }));
    setNewCardTitle('');
    setShowAddCardForm(false);
    setSelectedCardId(newCard.id);
  };

  // Simulate receiving a friend's challenge in 1 click (so user can test "Faire mieux" & Compatibility Score immediately)
  const handleSimulateFriendChallenge = () => {
    const tierIds: TierId[] = ['S', 'A', 'B', 'C', 'D', 'Trash'];
    const friendMap: Record<string, TierId> = {};
    activePack.cards.forEach((card, idx) => {
      // Deterministic contrarian friend ranking
      friendMap[card.id] = tierIds[(idx * 3 + 2) % tierIds.length];
    });

    const payload: ChallengePayload = {
      v: 1,
      author: 'Karim (Ton Pote)',
      themeTitle: activePack.title,
      themeEmoji: activePack.emoji,
      cards: activePack.cards.map((c) => ({
        id: c.id,
        t: c.title,
        e: c.emoji,
        c: c.color,
      })),
      placements: friendMap,
    };

    setIncomingChallenge(payload);
    setIsChallengeCompareMode(true);
    if (Object.keys(placements).length === 0) {
      setViewingFriendBoard(true);
    } else {
      setViewingFriendBoard(false);
    }
  };

  // Start "Faire mieux" from a friend's challenge
  const handleStartFaireMieux = () => {
    setViewingFriendBoard(false);
    setPlacements({});
    setSelectedCardId(null);
    setJudgment(null);
    setRoastFeed((prev) => [
      {
        id: `challenge-start-${Date.now()}`,
        cardTitle: incomingChallenge?.author || 'Défi',
        cardEmoji: '⚔️',
        tierId: 'S',
        intensity,
        comment: `À ton tour de faire mieux que ${incomingChallenge?.author || 'ton pote'} ! Classe les cartes pour révéler votre Score de Compatibilité.`,
        reactionEmoji: '⚔️',
        timestamp: 'Défi lancé',
        source: 'demo',
      },
      ...prev,
    ]);
  };

  // Copy Challenge URL
  const handleCopyChallengeUrl = () => {
    const url = encodeChallengeToUrl(
      shareAuthorName,
      activePack.title,
      activePack.emoji,
      activePack.cards,
      placements
    );
    navigator.clipboard?.writeText(url);
    setCopiedChallengeUrl(true);
    setTimeout(() => setCopiedChallengeUrl(false), 3000);
  };

  // Speech synthesis text builder for the Alphabette Double Header speaker button
  const getSpeechText = useCallback(() => {
    const sCards = activePack.cards
      .filter((c) => placements[c.id] === 'S')
      .map((c) => c.title)
      .join(', ');
    const trashCards = activePack.cards
      .filter((c) => placements[c.id] === 'Trash')
      .map((c) => c.title)
      .join(', ');
    const latestRoast = roastFeed[0]?.comment || '';

    let speech = `TierList Chaos sur Alphabette. Thème actif : ${activePack.title}. `;
    speech += `${placedCount} cartes classées sur ${activePack.cards.length}. `;
    if (sCards) {
      speech += `En rang S légendaire : ${sCards}. `;
    }
    if (trashCards) {
      speech += `En catégorie Poubelle : ${trashCards}. `;
    }
    if (judgment) {
      speech += `Verdict du juge IA : ${judgment.score} sur 20, titre : ${judgment.title}. ${judgment.summary} `;
    } else if (latestRoast) {
      speech += `Commentaire de l'IA : ${latestRoast}`;
    }
    return speech;
  }, [activePack, placements, placedCount, roastFeed, judgment]);

  const activePlacementsMap =
    viewingFriendBoard && incomingChallenge ? incomingChallenge.placements : placements;

  const latestRoast = roastFeed[0];

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors ${
        isDark ? 'bg-[#090d16] text-slate-100' : 'bg-[#f8fafc] text-slate-900'
      }`}
    >
      {/* MANDATORY ALPHABETTE DOUBLE HEADER (PIXEL-LOCKED) */}
      <AlphabetteDoubleHeader
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
        isBigMode={isBigMode}
        onToggleBigMode={() => setIsBigMode((b) => !b)}
        isSimpleMode={isSimpleMode}
        onToggleSimpleMode={() => setIsSimpleMode((s) => !s)}
        onResetToHome={() => handleSelectPack(PRESET_PACKS[0])}
        getSpeechText={getSpeechText}
      />

      {/* MAIN CONTENT (Scales cleanly with BIG mode & Simple mode) */}
      <main
        className={`flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 ${
          isBigMode ? 'alphabette-big-mode' : ''
        } ${isSimpleMode ? 'alphabette-simple-mode' : ''}`}
      >
        {/* TOP SECTION: PACK SELECTOR + AI THEME GENERATOR */}
        <section
          className={`rounded-2xl border p-3.5 sm:p-5 transition-colors ${
            isDark
              ? 'bg-[#111827]/90 border-slate-800'
              : 'bg-white border-slate-200 shadow-xs'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* 4 Built-in Preset Packs */}
            <div className="lg:col-span-6 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Packs Prêts à l’Emploi
                </span>
                <span className="text-xs text-slate-400">
                  {activePack.cards.length} cartes · Tactile & Drag-Drop
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PRESET_PACKS.map((pack) => {
                  const isActive = activePack.id === pack.id;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => handleSelectPack(pack)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                        isActive
                          ? 'bg-rose-500/15 border-[#ff2a5f] text-rose-500 dark:text-white font-bold shadow-[0_0_15px_rgba(255,42,95,0.2)]'
                          : isDark
                          ? 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-lg shrink-0">{pack.emoji}</span>
                      <span className="text-xs sm:text-sm font-semibold truncate">
                        {pack.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AI Custom Theme Generator */}
            <div className="lg:col-span-6 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5" />
                  Générateur de Thème par IA (12-16 cartes)
                </span>
                <div className="flex items-center gap-1.5">
                  {QUICK_AI_IDEAS.map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => {
                        setCustomTopic(idea);
                        handleGenerateCustomTheme(idea);
                      }}
                      disabled={isGeneratingTheme}
                      className={`text-[11px] px-2 py-0.5 rounded-md border transition-colors cursor-pointer truncate max-w-[140px] ${
                        isDark
                          ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:text-white hover:border-indigo-500'
                          : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-indigo-50'
                      }`}
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleGenerateCustomTheme();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder='Tape un sujet : "Snacks de distributeur", "Persos de Naruto"...'
                  className={`flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    isDark
                      ? 'bg-slate-900 border-slate-700 text-white placeholder:text-slate-500'
                      : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                  }`}
                />
                <button
                  type="submit"
                  disabled={isGeneratingTheme || !customTopic.trim()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isGeneratingTheme ? 'Création...' : 'Générer'}</span>
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* FRIEND CHALLENGE BANNER & COMPATIBILITY SCORE (When Challenge Mode is active) */}
        {incomingChallenge && (
          <section
            className={`rounded-2xl border p-4 sm:p-5 transition-all ${
              isDark
                ? 'bg-gradient-to-r from-indigo-950/80 via-slate-900 to-rose-950/70 border-indigo-500/50'
                : 'bg-indigo-50 border-indigo-200'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Swords className="w-5 h-5 text-amber-400 shrink-0" />
                  <h2 className="font-display font-extrabold text-lg sm:text-xl">
                    Défi Tier List de {incomingChallenge.author} sur « {incomingChallenge.themeTitle} »
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-400">
                  {viewingFriendBoard
                    ? `Tu consultes actuellement la Tier List de ${incomingChallenge.author}. Clique sur « Faire mieux » pour classer les mêmes cartes !`
                    : `Classe tes cartes pour calculer en direct votre Score de Compatibilité avec ${incomingChallenge.author}.`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewingFriendBoard((v) => !v)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border font-semibold text-xs sm:text-sm cursor-pointer transition-colors ${
                    viewingFriendBoard
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                      : isDark
                      ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                      : 'bg-white border-slate-300 text-slate-800'
                  }`}
                >
                  {viewingFriendBoard
                    ? `👀 Liste de ${incomingChallenge.author}`
                    : `Voir la liste de ${incomingChallenge.author}`}
                </button>

                <button
                  type="button"
                  onClick={handleStartFaireMieux}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#ff2a5f] hover:bg-rose-600 text-white font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <Flame className="w-4 h-4" />
                  <span>Faire mieux (Ma version)</span>
                </button>
              </div>
            </div>

            {/* Live Compatibility Score Panel when user has placed at least 3 cards */}
            {!viewingFriendBoard && compatibilityResult && compatibilityResult.comparedCount >= 1 && (
              <div
                className={`mt-4 pt-4 border-t grid grid-cols-1 lg:grid-cols-12 gap-4 items-center ${
                  isDark ? 'border-slate-800' : 'border-indigo-200'
                }`}
              >
                <div className="lg:col-span-5 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-indigo-500/50 flex flex-col items-center justify-center shrink-0">
                    <span className="text-xl font-extrabold font-mono text-amber-400 tabular-nums">
                      {compatibilityResult.scorePercent}%
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">
                      Accord
                    </span>
                  </div>
                  <div>
                    <div className="font-display font-extrabold text-base sm:text-lg flex items-center gap-1.5">
                      <span>{compatibilityResult.verdictEmoji}</span>
                      <span>{compatibilityResult.verdictTitle}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {compatibilityResult.verdictDescription}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-wrap gap-2">
                  {compatibilityResult.biggestClashes.map((clash) => (
                    <div
                      key={clash.card.id}
                      className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-2 ${
                        isDark
                          ? 'bg-slate-900/90 border-rose-500/40 text-slate-200'
                          : 'bg-white border-rose-200 text-slate-800'
                      }`}
                    >
                      <span>{clash.card.emoji}</span>
                      <span className="font-bold">{clash.card.title} :</span>
                      <span className="text-emerald-400 font-semibold">Toi {clash.myTier}</span>
                      <span className="text-slate-500">vs</span>
                      <span className="text-rose-400 font-semibold">
                        {incomingChallenge.author.split(' ')[0]} {clash.friendTier}
                      </span>
                    </div>
                  ))}
                  {compatibilityResult.biggestClashes.length === 0 && (
                    <span className="text-xs text-emerald-400 font-semibold">
                      100% alignés sur les {compatibilityResult.comparedCount} cartes comparées !
                    </span>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* MAIN WORKSPACE: 2 COLUMNS ON DESKTOP (LEFT: TIER BOARD + POOL, RIGHT: LIVE ROAST ENGINE + ACTIONS) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT 8 COLS: TIER LIST BOARD & CARD DECK */}
          <div className="lg:col-span-8 space-y-4">
            {/* Active Theme Header & Quick Board Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{activePack.emoji}</span>
                <div>
                  <h1 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight">
                    {activePack.title}
                  </h1>
                  <div className="text-xs text-slate-400 flex items-center gap-2">
                    <span>{activePack.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {placedCount}/{activePack.cards.length} classées
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRandomizePlacements}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                  title="Remplir aléatoirement la Tier List"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Chaos Auto</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPlacements({});
                    setSelectedCardId(null);
                    setJudgment(null);
                    setViewingFriendBoard(false);
                  }}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:bg-slate-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Vider</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    exportTierListToPng(
                      activePack.title,
                      activePack.emoji,
                      activePack.cards,
                      activePlacementsMap,
                      judgment,
                      latestRoast?.comment
                    )
                  }
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger en PNG</span>
                </button>
              </div>
            </div>

            {/* MOBILE TAP-TO-PLACE QUICK BAR (Appears whenever a card is selected) */}
            {selectedCard && (
              <div
                className={`sticky top-[104px] z-30 rounded-2xl border p-3 shadow-xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                  isDark
                    ? 'bg-slate-900/95 border-indigo-500 text-white backdrop-blur-md'
                    : 'bg-white/95 border-indigo-500 text-slate-900 backdrop-blur-md'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  <span className="text-lg">{selectedCard.emoji}</span>
                  <span>Placer « {selectedCard.title} » dans :</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {TIER_DEFINITIONS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => placeCard(selectedCard.id, t.id)}
                      className={`min-w-[44px] min-h-[40px] px-3 py-1.5 rounded-xl font-display font-extrabold text-xs sm:text-sm cursor-pointer transition-transform active:scale-95 ${t.badgeBg}`}
                    >
                      {t.id === 'Trash' ? '🗑️ Poubelle' : t.label}
                    </button>
                  ))}
                  {activePlacementsMap[selectedCard.id] && (
                    <button
                      type="button"
                      onClick={() => placeCard(selectedCard.id, 'Pool')}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Retirer
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* TIER LIST ROWS (S, A, B, C, D, Poubelle) */}
            <div className="space-y-2.5">
              {TIER_DEFINITIONS.map((tier) => {
                const rowCards = activePack.cards.filter(
                  (c) => activePlacementsMap[c.id] === tier.id
                );
                const isDropTarget = dragOverZone === tier.id || Boolean(selectedCard);

                return (
                  <div
                    key={tier.id}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverZone(tier.id);
                    }}
                    onDragLeave={() => setDragOverZone(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverZone(null);
                      if (draggedCardId) {
                        placeCard(draggedCardId, tier.id);
                        setDraggedCardId(null);
                      }
                    }}
                    onClick={() => {
                      if (selectedCardId) {
                        placeCard(selectedCardId, tier.id);
                      }
                    }}
                    className={`group rounded-2xl border transition-all flex overflow-hidden min-h-[82px] sm:min-h-[90px] ${
                      tier.bgClass
                    } ${tier.borderClass} ${
                      selectedCardId
                        ? 'cursor-pointer ring-1 ring-indigo-400/40 hover:ring-2 hover:ring-indigo-400'
                        : ''
                    } ${dragOverZone === tier.id ? 'ring-2 ring-white scale-[1.005]' : ''}`}
                  >
                    {/* Left Neon Tier Header */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (selectedCardId) {
                          placeCard(selectedCardId, tier.id);
                        }
                      }}
                      aria-label={`Ligne ${tier.label} - ${tier.subtitle}`}
                      className={`w-[76px] sm:w-[106px] shrink-0 flex flex-col items-center justify-center p-2 text-center select-none cursor-pointer neon-glow ${tier.badgeBg}`}
                    >
                      <span
                        className={`font-display font-extrabold leading-none ${
                          tier.id === 'Trash'
                            ? 'text-sm sm:text-base'
                            : 'text-2xl sm:text-3xl'
                        }`}
                      >
                        {tier.id === 'Trash' ? '🗑️' : tier.label}
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-tight mt-1 opacity-90 leading-tight">
                        {tier.id === 'Trash' ? 'Poubelle' : tier.subtitle.split(' / ')[0]}
                      </span>
                    </button>

                    {/* Cards Container inside Tier Row */}
                    <div className="flex-1 p-2 sm:p-2.5 flex flex-wrap items-center gap-2">
                      {rowCards.length === 0 ? (
                        <div className="w-full h-full min-h-[56px] flex items-center justify-between px-2 text-xs text-slate-400/80 select-none">
                          <span>
                            {selectedCard
                              ? `👉 Touche ici pour placer "${selectedCard.title}" en ${tier.label}`
                              : tier.id === 'S' || tier.id === 'Trash'
                              ? `${tier.subtitle} · Déclenche le Roast IA en direct 🎙️`
                              : tier.subtitle}
                          </span>
                        </div>
                      ) : (
                        rowCards.map((card) => {
                          const isSelected = selectedCardId === card.id;
                          return (
                            <button
                              key={card.id}
                              type="button"
                              draggable
                              onDragStart={() => setDraggedCardId(card.id)}
                              onDragEnd={() => {
                                setDraggedCardId(null);
                                setDragOverZone(null);
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCardId((prev) => (prev === card.id ? null : card.id));
                              }}
                              style={{ backgroundColor: card.color }}
                              className={`min-h-[48px] px-3 py-2 rounded-xl border text-white flex items-center gap-2 transition-transform cursor-pointer select-none shadow-sm ${
                                isSelected
                                  ? 'ring-3 ring-amber-400 scale-105 z-10 border-white'
                                  : 'border-white/20 hover:scale-[1.03] active:scale-95'
                              }`}
                            >
                              <span className="text-lg sm:text-xl leading-none shrink-0">
                                {card.emoji}
                              </span>
                              <span className="tier-card-title text-xs sm:text-sm font-bold leading-tight text-left">
                                {card.title}
                              </span>
                            </button>
                          );
                        })
                      )}
                      {isDropTarget && rowCards.length > 0 && selectedCard && (
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/10 text-slate-300 border border-dashed border-slate-500">
                          + Déposer ici
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* UNPLACED CARD POOL (DECK) */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverZone('Pool');
              }}
              onDragLeave={() => setDragOverZone(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverZone(null);
                if (draggedCardId) {
                  placeCard(draggedCardId, 'Pool');
                  setDraggedCardId(null);
                }
              }}
              className={`rounded-2xl border p-4 transition-colors ${
                isDark
                  ? 'bg-[#111827]/95 border-slate-800'
                  : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Pioche de Cartes ({unplacedCards.length} restantes)
                  </span>
                  <span className="text-xs text-indigo-400 font-medium">
                    · Astuce mobile : touche une carte puis touche sa ligne !
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddCardForm((s) => !s)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                      : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter une carte</span>
                </button>
              </div>

              {/* Add custom card inline form */}
              {showAddCardForm && (
                <form
                  onSubmit={handleAddCustomCard}
                  className="mb-3 p-3 rounded-xl bg-slate-900/60 border border-slate-700 flex flex-wrap items-center gap-2"
                >
                  <input
                    type="text"
                    value={newCardEmoji}
                    onChange={(e) => setNewCardEmoji(e.target.value)}
                    maxLength={4}
                    className="w-14 min-h-[40px] text-center rounded-lg bg-slate-800 border border-slate-700 text-white text-base"
                    aria-label="Emoji de la carte"
                  />
                  <input
                    type="text"
                    value={newCardTitle}
                    onChange={(e) => setNewCardTitle(e.target.value)}
                    placeholder="Titre de la carte (ex: Grec Frite Fromage)..."
                    className="flex-1 min-w-[180px] min-h-[40px] px-3 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs cursor-pointer"
                  >
                    Ajouter
                  </button>
                </form>
              )}

              {unplacedCards.length === 0 ? (
                <div className="py-6 text-center space-y-2">
                  <p className="text-sm font-bold text-emerald-400">
                    🎉 Toutes les cartes sont classées !
                  </p>
                  <p className="text-xs text-slate-400">
                    Lance le jugement complet de l’IA à droite ou défie un pote avec ton lien unique.
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {unplacedCards.map((card) => {
                    const isSelected = selectedCardId === card.id;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        draggable
                        onDragStart={() => setDraggedCardId(card.id)}
                        onDragEnd={() => {
                          setDraggedCardId(null);
                          setDragOverZone(null);
                        }}
                        onClick={() =>
                          setSelectedCardId((prev) => (prev === card.id ? null : card.id))
                        }
                        style={{ backgroundColor: card.color }}
                        className={`min-h-[48px] px-3.5 py-2 rounded-xl border text-white flex items-center gap-2 transition-all cursor-pointer select-none shadow-sm ${
                          isSelected
                            ? 'ring-3 ring-amber-400 scale-105 border-white'
                            : 'border-white/20 hover:scale-[1.03] active:scale-95'
                        }`}
                      >
                        <span className="text-lg sm:text-xl leading-none shrink-0">
                          {card.emoji}
                        </span>
                        <span className="tier-card-title text-xs sm:text-sm font-bold leading-tight text-left">
                          {card.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 4 COLS: LIVE AI ROAST ENGINE + JUDGMENT (/20) + SHARE CHALLENGE */}
          <aside className="lg:col-span-4 space-y-4">
            {/* 1. ROAST ENGINE LIVE COMMENTATOR */}
            <div
              className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
                isDark
                  ? 'bg-[#111827] border-slate-800'
                  : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-[#ff2a5f]" />
                  <h2 className="font-display font-extrabold text-base sm:text-lg">
                    Commentateur IA (Roast)
                  </h2>
                </div>

                {/* AI Engine Switch (Gemini Server vs Instant Demo Mode) */}
                <div className="flex items-center rounded-lg p-0.5 bg-slate-800/90 border border-slate-700 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setAiMode('auto')}
                    className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                      aiMode === 'auto'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    IA Live
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiMode('demo')}
                    className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                      aiMode === 'demo'
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Démo
                  </button>
                </div>
              </div>

              {/* Intensity Slider / Segmented Control: Sympa | Piquant | Sans pitié */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-semibold">Curseur d’intensité :</span>
                  <span className="font-bold text-rose-400">
                    {intensity === 'sympa'
                      ? '😊 Sympa & Complice'
                      : intensity === 'piquant'
                      ? '🌶️ Piquant & Chambreur'
                      : '💀 Sans pitié (Clash)'}
                  </span>
                </div>
                <div
                  className={`grid grid-cols-3 gap-1 p-1 rounded-xl border ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
                  }`}
                >
                  {(
                    [
                      { id: 'sympa', label: 'Sympa' },
                      { id: 'piquant', label: 'Piquant' },
                      { id: 'sans_pitie', label: 'Sans pitié' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setIntensity(opt.id)}
                      className={`min-h-[38px] rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        intensity === opt.id
                          ? opt.id === 'sans_pitie'
                            ? 'bg-[#ff2a5f] text-white shadow-sm'
                            : opt.id === 'piquant'
                            ? 'bg-[#ff7a18] text-slate-950 shadow-sm'
                            : 'bg-emerald-500 text-slate-950 shadow-sm'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Live Speech Bubble */}
              {latestRoast && (
                <div
                  className={`relative rounded-2xl p-4 border transition-all ${
                    latestRoast.tierId === 'S'
                      ? 'bg-rose-500/10 border-[#ff2a5f]/50'
                      : latestRoast.tierId === 'Trash'
                      ? 'bg-slate-800/90 border-slate-600'
                      : 'bg-indigo-500/10 border-indigo-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5 text-xs">
                    <span className="font-bold flex items-center gap-1.5">
                      <span className="text-base">{latestRoast.reactionEmoji}</span>
                      <span>
                        {latestRoast.cardEmoji} {latestRoast.cardTitle} →{' '}
                        {latestRoast.tierId === 'Trash' ? 'Poubelle' : `Rang ${latestRoast.tierId}`}
                      </span>
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {isRoastingMove ? 'IA réfléchit...' : latestRoast.timestamp}
                    </span>
                  </div>
                  <p className="roast-bubble-text text-sm sm:text-[15px] font-medium leading-relaxed">
                    « {latestRoast.comment} »
                  </p>
                </div>
              )}

              {/* Previous Roast History */}
              {roastFeed.length > 1 && (
                <div className="space-y-1.5 pt-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Historique du micro
                  </span>
                  <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                    {roastFeed.slice(1, 4).map((item) => (
                      <div
                        key={item.id}
                        className={`p-2.5 rounded-xl border text-xs ${
                          isDark
                            ? 'bg-slate-900/70 border-slate-800 text-slate-300'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <div className="font-bold text-[11px] text-slate-400 mb-0.5">
                          {item.reactionEmoji} {item.cardTitle} ({item.tierId === 'Trash' ? 'Poubelle' : item.tierId})
                        </div>
                        <div>« {item.comment} »</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CTA: Juger ma Tier List complète */}
              <button
                type="button"
                onClick={handleJudgeFullList}
                disabled={isJudgingList}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-gradient-to-r from-[#ff2a5f] to-[#ff7a18] hover:opacity-95 text-white font-display font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-transform active:scale-[0.99]"
              >
                <Gavel className="w-5 h-5" />
                <span>
                  {isJudgingList
                    ? 'Le Tribunal IA délibère...'
                    : 'Juger ma Tier List complète (/20)'}
                </span>
              </button>
            </div>

            {/* 2. FULL JUDGMENT SCORECARD (Appears when judged) */}
            {judgment && (
              <div
                className={`rounded-2xl border-2 border-amber-500/70 p-4 sm:p-5 space-y-3 shadow-xl ${
                  isDark ? 'bg-[#131c31]' : 'bg-amber-50/60'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl">{judgment.badgeEmoji}</span>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        Titre Honorifique Officiel
                      </div>
                      <h3 className="font-display font-extrabold text-lg sm:text-xl leading-tight">
                        {judgment.title}
                      </h3>
                    </div>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-mono font-extrabold text-xl tabular-nums shrink-0">
                    {judgment.score}/20
                  </div>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                  {judgment.summary}
                </p>

                <div className="grid grid-cols-1 gap-2 pt-1 text-xs">
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                    <span className="font-bold text-emerald-400">✅ Coup de génie : </span>
                    <span>{judgment.bestTake}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30">
                    <span className="font-bold text-rose-400">🚨 Choix criminel : </span>
                    <span>{judgment.worstTake}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 3. PARTAGE DE DÉFI SANS BASE DE DONNÉES (URL Base64 + Score de Compatibilité) */}
            <div
              className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
                isDark
                  ? 'bg-[#111827] border-slate-800'
                  : 'bg-white border-slate-200 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-cyan-400" />
                  <h2 className="font-display font-extrabold text-base">
                    Partage de Défi & Compatibilité
                  </h2>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Encode ta Tier List dans un lien unique (sans base de données). Ton pote verra ton classement, pourra cliquer sur <strong>« Faire mieux »</strong> et découvrir votre <strong>Score de Compatibilité</strong> !
              </p>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={shareAuthorName}
                  onChange={(e) => setShareAuthorName(e.target.value)}
                  placeholder="Ton pseudo (ex: Lucas)"
                  aria-label="Ton pseudo pour le défi"
                  className={`flex-1 min-h-[40px] px-3 rounded-xl border text-xs font-semibold ${
                    isDark
                      ? 'bg-slate-900 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
                <button
                  type="button"
                  onClick={handleCopyChallengeUrl}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                >
                  {copiedChallengeUrl ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Lien copié !</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copier le lien Défi</span>
                    </>
                  )}
                </button>
              </div>

              <div className="pt-1 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleSimulateFriendChallenge}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-slate-900 border-slate-700 text-indigo-300 hover:border-indigo-500'
                      : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                  }`}
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>
                    {isChallengeCompareMode
                      ? 'Simuler un autre pote (Karim)'
                      : 'Tester : Recevoir le défi d’un pote'}
                  </span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* DISCREET FOOTER REQUIRED BY BRIEF */}
      <footer
        className={`mt-8 border-t py-5 px-4 text-center text-xs sm:text-sm no-print ${
          isDark
            ? 'border-slate-800/80 bg-[#070a12] text-slate-400'
            : 'border-slate-200 bg-slate-100 text-slate-600'
        }`}
      >
        <p>
          Créé sur{' '}
          <a
            href="https://alphabette.fr"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-indigo-400 hover:underline"
          >
            Alphabette
          </a>{' '}
          — Fan de classements sportifs ? Essaie{' '}
          <a
            href="https://alphabette.fr"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-amber-400 hover:underline"
          >
            GOAT Chèvre The King
          </a>
          .
        </p>
      </footer>
    </div>
  );
}
