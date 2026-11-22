import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart2,
  Crown,
  Heart,
  LayoutGrid,
  Moon,
  MoreHorizontal,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ALPHABETTE_SUITE_APPS } from '../data/presetPacks';

interface AlphabetteDoubleHeaderProps {
  isDark: boolean;
  onToggleDark: () => void;
  isBigMode: boolean;
  onToggleBigMode: () => void;
  isSimpleMode: boolean;
  onToggleSimpleMode: () => void;
  onResetToHome: () => void;
  getSpeechText: () => string;
}

type ActiveModal =
  | null
  | 'all-apps'
  | 'new-apps'
  | 'subscription'
  | 'donation'
  | 'install-pwa'
  | 'feedback'
  | 'language';

export const AlphabetteDoubleHeader: React.FC<AlphabetteDoubleHeaderProps> = ({
  isDark,
  onToggleDark,
  isBigMode,
  onToggleBigMode,
  isSimpleMode,
  onToggleSimpleMode,
  onResetToHome,
  getSpeechText,
}) => {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPinned, setIsPinned] = useState<boolean>(() => {
    try {
      return localStorage.getItem('alphabette_pinned_tierlist_chaos') === 'true';
    } catch {
      return false;
    }
  });
  const [favoriteApps, setFavoriteApps] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('alphabette_favorite_apps');
      return saved ? JSON.parse(saved) : { 'tierlist-chaos': true, 'goat-chevre': true };
    } catch {
      return { 'tierlist-chaos': true };
    }
  });
  const [selectedLang, setSelectedLang] = useState<'FR' | 'EN' | 'ES'>('FR');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!toastNotice) return;
    const timer = setTimeout(() => setToastNotice(null), 3200);
    return () => clearTimeout(timer);
  }, [toastNotice]);

  const toggleFavoriteApp = (appId: string) => {
    setFavoriteApps((prev) => {
      const next = { ...prev, [appId]: !prev[appId] };
      try {
        localStorage.setItem('alphabette_favorite_apps', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleTogglePin = () => {
    const next = !isPinned;
    setIsPinned(next);
    try {
      localStorage.setItem('alphabette_pinned_tierlist_chaos', String(next));
    } catch {
      // ignore
    }
    setToastNotice(
      next ? '⭐ TierList Chaos a été épinglée à vos favoris !' : 'Épingle retirée pour TierList Chaos.'
    );
    setMenuOpen(false);
  };

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setToastNotice('La synthèse vocale n’est pas supportée sur ce navigateur.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const textToRead = getSpeechText();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'fr-FR';
    utterance.rate = 1.02;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSimpleModeClick = () => {
    onToggleSimpleMode();
    setToastNotice(
      !isSimpleMode
        ? '🧘 Mode simple activé : effets néon adoucis et confort de lecture renforcé.'
        : '🧘 Mode simple désactivé : retour à l’affichage néon complet.'
    );
    setMenuOpen(false);
  };

  const handlePrint = () => {
    setMenuOpen(false);
    window.print();
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full no-print select-none">
        {/* 1. BARRE SUPÉRIEURE (Top Bar Écosystème) - dimensions en px fixes */}
        <div
          className={`w-full h-[46px] sm:h-[50px] px-[10px] sm:px-[16px] flex items-center justify-between gap-[6px] flex-nowrap text-white transition-colors ${
            isDark ? 'bg-[#0b1220]' : 'bg-[#182334]'
          }`}
        >
          {/* Bloc de gauche */}
          <div className="flex items-center gap-[6px] sm:gap-[10px] min-w-0 flex-nowrap">
            {/* 1. Logo + Nom */}
            <a
              href="https://alphabette.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-[6px] shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 rounded-[8px] py-[2px] pr-[4px]"
              aria-label="Accéder au portail Alphabette.fr"
            >
              <span className="w-[26px] h-[26px] sm:w-[28px] sm:h-[28px] rounded-full bg-[#3355d1] flex items-center justify-center font-bold text-white text-[15px] sm:text-[16px] leading-none shadow-sm">
                a
              </span>
              <span className="font-bold lowercase tracking-tight text-white text-[15px] sm:text-[17px] leading-none">
                alphabette
              </span>
            </a>

            {/* 2. Bouton .eu */}
            <a
              href="https://alphabette.eu"
              target="_blank"
              rel="noopener noreferrer"
              className="w-[34px] h-[34px] sm:w-[36px] sm:h-[36px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[12px] sm:text-[13px] font-semibold text-white shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
              aria-label="Laboratoire Alphabette.eu"
            >
              .eu
            </a>

            {/* 3. Bouton Toutes les applis */}
            <button
              type="button"
              onClick={() => setActiveModal('all-apps')}
              aria-label="Toutes les applis de la suite Alphabette"
              className="w-[34px] h-[34px] sm:w-auto sm:h-[36px] sm:px-[10px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center gap-[6px] text-white shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <LayoutGrid className="w-[17px] h-[17px] shrink-0" />
              <span className="hidden sm:inline text-[12.5px] font-medium whitespace-nowrap">
                Toutes les applis
              </span>
            </button>

            {/* 4. Bouton NEW */}
            <button
              type="button"
              onClick={() => setActiveModal('new-apps')}
              aria-label="Voir les nouveautés Alphabette"
              className="w-[34px] h-[34px] sm:w-[36px] sm:h-[36px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <span className="px-[4px] py-[2px] rounded-[4px] bg-gradient-to-r from-sky-200 to-sky-400 text-[#0f172a] text-[9px] font-extrabold uppercase leading-none tracking-tight">
                NEW
              </span>
            </button>
          </div>

          {/* Bloc de droite */}
          <div className="shrink-0">
            {/* 5. Bouton Abonnement */}
            <button
              type="button"
              onClick={() => setActiveModal('subscription')}
              aria-label="Informations sur l'abonnement Alphabette"
              className="h-[34px] sm:h-[36px] px-[10px] sm:px-[14px] rounded-full bg-white/10 hover:bg-white/15 border-[1.5px] border-[#f59e0b] flex items-center justify-center gap-[5px] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <Crown className="w-[14px] h-[14px] text-[#f59e0b] shrink-0" />
              <span className="text-[12.5px] sm:text-[13.5px] font-bold text-[#fbbf24] whitespace-nowrap leading-none">
                Abonnement
              </span>
            </button>
          </div>
        </div>

        {/* 2. BARRE INFÉRIEURE (Barre d'Application & Accessibilité) - dimensions en px fixes */}
        <div
          className={`w-full h-[54px] sm:h-[58px] px-[10px] sm:px-[16px] flex items-center justify-between gap-[6px] flex-nowrap border-b transition-colors ${
            isDark
              ? 'bg-[#0f172a] border-[#334155] text-white'
              : 'bg-[#ffffff] border-[#e2e8f0] text-slate-900'
          }`}
        >
          {/* Bloc de gauche : Titre & Sous-titre */}
          <div className="min-w-0 flex-1 flex flex-col justify-center">
            <button
              type="button"
              onClick={onResetToHome}
              className="flex items-center gap-[5px] text-left min-w-0 w-fit max-w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-500 rounded-[4px]"
              aria-label="Revenir à l'accueil de TierList Chaos"
            >
              <span
                className={`font-bold tracking-tight text-[14.5px] sm:text-[20px] leading-[1.15] truncate ${
                  isDark ? 'text-white' : 'text-[#3f51b5]'
                }`}
              >
                TierList Chaos
              </span>
              {isPinned && (
                <span className="text-[13px] leading-none shrink-0" title="Application épinglée">
                  ⭐
                </span>
              )}
            </button>
            <span className="text-[9px] sm:text-[10.5px] uppercase tracking-[0.04em] text-[#64748b] dark:text-slate-400 font-semibold truncate leading-[1.2] mt-[1px]">
              CLASSE & ROAST EN DIRECT
            </span>
          </div>

          {/* Bloc de droite : 5 boutons d'action stricts */}
          <div className="flex items-center gap-[4px] sm:gap-[7px] shrink-0">
            {/* 1. Bouton Don */}
            <button
              type="button"
              onClick={() => setActiveModal('donation')}
              aria-label="Soutenir le projet par un don"
              className="w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] rounded-[10px] sm:rounded-[11px] bg-[#db2777] hover:bg-[#be185d] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-pink-400"
            >
              <Heart className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px] fill-white text-white" />
            </button>

            {/* 2. Bouton BIG */}
            <button
              type="button"
              onClick={onToggleBigMode}
              aria-pressed={isBigMode}
              aria-label="Activer ou désactiver le mode grand texte BIG"
              className={`h-[34px] sm:h-[38px] px-[8px] sm:px-[11px] rounded-[10px] sm:rounded-[11px] flex items-center justify-center gap-[4px] text-white font-bold text-[12px] sm:text-[14px] shrink-0 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-400 ${
                isBigMode
                  ? 'bg-indigo-500 ring-2 ring-amber-400'
                  : 'bg-[#4338ca] hover:bg-indigo-600'
              }`}
            >
              <span className="leading-none">BIG</span>
              <BarChart2 className="w-[14px] h-[14px] sm:w-[15px] sm:h-[15px] shrink-0" />
            </button>

            {/* 3. Bouton Mode Nuit / Jour */}
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={isDark ? 'Passer en mode jour' : 'Passer en mode nuit'}
              className={`w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                isDark
                  ? 'bg-[#1e293b] border-slate-700 text-[#fbbf24] hover:bg-slate-700'
                  : 'bg-[#f1f5f9] border-[#e2e8f0] text-[#334155] hover:bg-slate-200'
              }`}
            >
              {isDark ? (
                <Sun className="w-[17px] h-[17px]" />
              ) : (
                <Moon className="w-[17px] h-[17px]" />
              )}
            </button>

            {/* 4. Bouton Lecture à haute voix */}
            <button
              type="button"
              onClick={handleToggleSpeech}
              aria-pressed={isSpeaking}
              aria-label={
                isSpeaking ? 'Arrêter la lecture à haute voix' : 'Lire le contenu principal à haute voix'
              }
              className={`w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                isSpeaking
                  ? 'bg-[#047857] border-emerald-500 text-white'
                  : isDark
                  ? 'bg-[#1e293b] border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-[#f1f5f9] border-[#e2e8f0] text-[#334155] hover:bg-slate-200'
              }`}
            >
              {isSpeaking ? (
                <VolumeX className="w-[17px] h-[17px]" />
              ) : (
                <Volume2 className="w-[17px] h-[17px]" />
              )}
            </button>

            {/* 5. Bouton Plus d'options (...) */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Plus d'options et paramètres d'accessibilité"
                className={`w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isDark
                    ? 'bg-[#1e293b] border-slate-700 text-slate-200 hover:bg-slate-700'
                    : 'bg-[#f1f5f9] border-[#e2e8f0] text-[#334155] hover:bg-slate-200'
                }`}
              >
                <MoreHorizontal className="w-[17px] h-[17px]" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Menu d'options Alphabette"
                  className={`absolute right-0 mt-[8px] w-[260px] rounded-[14px] border shadow-xl py-[6px] z-50 text-[14px] ${
                    isDark
                      ? 'bg-[#0f172a] border-slate-700 text-slate-100'
                      : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleTogglePin}
                    className="w-full px-[14px] py-[10px] text-left flex items-center justify-between hover:bg-slate-500/10 transition-colors cursor-pointer"
                  >
                    <span>⭐ Épingler cette appli</span>
                    {isPinned && (
                      <span className="text-[11px] font-bold text-amber-500">Actif</span>
                    )}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('subscription');
                    }}
                    className="w-full px-[14px] py-[10px] text-left flex items-center justify-between hover:bg-slate-500/10 transition-colors cursor-pointer"
                  >
                    <span>👤 Mon inscription</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSimpleModeClick}
                    className="w-full px-[14px] py-[10px] text-left flex items-center justify-between hover:bg-slate-500/10 transition-colors cursor-pointer"
                  >
                    <span>🧘 Mode simple</span>
                    {isSimpleMode && (
                      <span className="text-[11px] font-bold text-emerald-500">Actif</span>
                    )}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('install-pwa');
                    }}
                    className="w-full px-[14px] py-[10px] text-left flex items-center justify-between hover:bg-slate-500/10 transition-colors cursor-pointer"
                  >
                    <span>📱 Installer sur mon téléphone</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setFeedbackSent(false);
                      setActiveModal('feedback');
                    }}
                    className="w-full px-[14px] py-[10px] text-left flex items-center justify-between hover:bg-slate-500/10 transition-colors cursor-pointer"
                  >
                    <span>💬 Donner mon avis</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handlePrint}
                    className="w-full px-[14px] py-[10px] text-left flex items-center justify-between hover:bg-slate-500/10 transition-colors cursor-pointer"
                  >
                    <span>🖨️ Imprimer</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('language');
                    }}
                    className="w-full px-[14px] py-[10px] text-left flex items-center justify-between hover:bg-slate-500/10 transition-colors cursor-pointer"
                  >
                    <span>🌐 Langue</span>
                    <span className="text-[12px] font-bold text-indigo-400">{selectedLang}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Notification Toast légère */}
      {toastNotice && (
        <div
          role="status"
          className="fixed top-[110px] right-[16px] z-50 max-w-[340px] px-[14px] py-[10px] rounded-[12px] bg-slate-900 text-white border border-slate-700 shadow-lg text-[13.5px] font-medium flex items-center gap-[8px]"
        >
          <span>{toastNotice}</span>
        </div>
      )}

      {/* MODALES AUTONOMES DE LA DOUBLE BARRE */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-[16px]"
          onClick={() => setActiveModal(null)}
        >
          <div
            className={`w-full max-w-[480px] rounded-[20px] border p-[20px] shadow-2xl ${
              isDark
                ? 'bg-[#0f172a] border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modale : Toutes les applis */}
            {activeModal === 'all-apps' && (
              <div>
                <div className="flex items-center justify-between pb-[12px] border-b border-slate-500/20">
                  <h2 className="text-[18px] font-bold">Toutes les applis Alphabette</h2>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la modale"
                    className="w-[34px] h-[34px] rounded-full flex items-center justify-center hover:bg-slate-500/15 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-[8px] mb-[12px]">
                  Cliquez sur l’étoile à droite pour épingler vos applications favorites dans votre suite.
                </p>
                <div className="space-y-[8px] max-h-[340px] overflow-y-auto pr-[2px]">
                  {ALPHABETTE_SUITE_APPS.map((app) => {
                    const isFav = Boolean(favoriteApps[app.id]);
                    return (
                      <div
                        key={app.id}
                        className={`flex items-center justify-between p-[10px] rounded-[12px] border ${
                          isDark
                            ? 'bg-slate-800/60 border-slate-700/80'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <a
                          href={app.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-[10px] min-w-0 flex-1"
                        >
                          <span className="text-[22px] shrink-0">{app.emoji}</span>
                          <div className="min-w-0">
                            <div className="font-bold text-[14px] truncate">{app.name}</div>
                            <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate">
                              {app.tagline}
                            </div>
                          </div>
                        </a>
                        <button
                          type="button"
                          onClick={() => toggleFavoriteApp(app.id)}
                          aria-label={`Mettre ${app.name} en favori`}
                          className="w-[36px] h-[36px] rounded-full flex items-center justify-center text-[18px] hover:bg-slate-500/15 cursor-pointer shrink-0"
                        >
                          {isFav ? '⭐' : '☆'}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-[16px] flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-[16px] py-[8px] rounded-[10px] bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[14px] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}

            {/* Modale : Nouveautés (NEW) */}
            {activeModal === 'new-apps' && (
              <div>
                <div className="flex items-center justify-between pb-[12px] border-b border-slate-500/20">
                  <div className="flex items-center gap-[8px]">
                    <span className="px-[6px] py-[2px] rounded-[4px] bg-sky-300 text-slate-950 font-extrabold text-[10px]">
                      NEW
                    </span>
                    <h2 className="text-[18px] font-bold">Nouveautés de la suite</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la modale"
                    className="w-[34px] h-[34px] rounded-full flex items-center justify-center hover:bg-slate-500/15 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <div className="space-y-[10px] mt-[14px]">
                  {ALPHABETTE_SUITE_APPS.filter((a) => a.isNew).map((app) => {
                    const isFav = Boolean(favoriteApps[app.id]);
                    return (
                      <div
                        key={app.id}
                        className={`flex items-center justify-between p-[12px] rounded-[12px] border ${
                          isDark
                            ? 'bg-slate-800/70 border-slate-700'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-[10px] min-w-0 flex-1">
                          <span className="text-[24px] shrink-0">{app.emoji}</span>
                          <div className="min-w-0">
                            <div className="font-bold text-[14.5px]">{app.name}</div>
                            <div className="text-[12.5px] text-slate-500 dark:text-slate-400">
                              {app.tagline}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFavoriteApp(app.id)}
                          aria-label={`Mettre ${app.name} en favori`}
                          className="w-[36px] h-[36px] rounded-full flex items-center justify-center text-[18px] hover:bg-slate-500/15 cursor-pointer shrink-0"
                        >
                          {isFav ? '⭐' : '☆'}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-[16px] flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-[16px] py-[8px] rounded-[10px] bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[14px] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}

            {/* Modale : Abonnement (7 mai : 15€ / an ou 40€ / an) */}
            {activeModal === 'subscription' && (
              <div>
                <div className="flex items-center justify-between pb-[12px] border-b border-slate-500/20">
                  <div className="flex items-center gap-[8px]">
                    <Crown className="w-[20px] h-[20px] text-amber-400" />
                    <h2 className="text-[18px] font-bold">Abonnement Alphabette</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la modale"
                    className="w-[34px] h-[34px] rounded-full flex items-center justify-center hover:bg-slate-500/15 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <div className="mt-[14px] space-y-[12px] text-[14px] leading-relaxed">
                  <div className="p-[14px] rounded-[14px] bg-amber-500/10 border border-amber-500/40">
                    <p className="font-bold text-amber-500 dark:text-amber-400 text-[15px]">
                      Lancement de l’abonnement payant le 7 mai :
                    </p>
                    <ul className="mt-[8px] space-y-[6px] font-semibold">
                      <li>• 15 € / an pour une appli au choix</li>
                      <li>• 40 € / an pour toutes les applis de la suite Alphabette</li>
                    </ul>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[13.5px]">
                    Un compte unique (Single Sign-On) vous permettra de retrouver vos classements, favoris et préférences sur le Web et sur les applications mobiles Android sans aucune publicité.
                  </p>
                </div>
                <div className="mt-[16px] flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-[16px] py-[8px] rounded-[10px] bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[14px] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}

            {/* Modale : Don / Soutien */}
            {activeModal === 'donation' && (
              <div>
                <div className="flex items-center justify-between pb-[12px] border-b border-slate-500/20">
                  <div className="flex items-center gap-[8px]">
                    <Heart className="w-[20px] h-[20px] text-pink-500 fill-pink-500" />
                    <h2 className="text-[18px] font-bold">Soutenir Alphabette</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la modale"
                    className="w-[34px] h-[34px] rounded-full flex items-center justify-center hover:bg-slate-500/15 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <p className="mt-[12px] text-[14px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  Les applications Alphabette sont conçues sans traqueurs publicitaires ni revente de données. Votre soutien finance l’hébergement VPS et les moteurs IA !
                </p>
                <div className="mt-[16px] flex items-center justify-end gap-[10px]">
                  <a
                    href="https://alphabette.fr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-[16px] py-[8px] rounded-[10px] bg-[#db2777] hover:bg-[#be185d] text-white font-bold text-[14px]"
                  >
                    Soutenir sur Alphabette.fr
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-[14px] py-[8px] rounded-[10px] border border-slate-500/30 font-semibold text-[14px] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}

            {/* Modale : Installer sur mon téléphone */}
            {activeModal === 'install-pwa' && (
              <div>
                <div className="flex items-center justify-between pb-[12px] border-b border-slate-500/20">
                  <h2 className="text-[18px] font-bold">📱 Installer sur mon téléphone</h2>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la modale"
                    className="w-[34px] h-[34px] rounded-full flex items-center justify-center hover:bg-slate-500/15 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <div className="mt-[12px] space-y-[10px] text-[13.5px] text-slate-600 dark:text-slate-300">
                  <p>
                    <strong>Sur Android (Chrome) :</strong> Ouvrez le menu ⋮ en haut à droite puis appuyez sur{' '}
                    <em>« Ajouter à l’écran d’accueil »</em>.
                  </p>
                  <p>
                    <strong>Sur iPhone (Safari) :</strong> Appuyez sur le bouton Partager (carré avec flèche vers le haut) puis sur{' '}
                    <em>« Sur l’écran d’accueil »</em>.
                  </p>
                </div>
                <div className="mt-[16px] flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-[16px] py-[8px] rounded-[10px] bg-indigo-600 text-white font-semibold text-[14px] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}

            {/* Modale : Donner mon avis */}
            {activeModal === 'feedback' && (
              <div>
                <div className="flex items-center justify-between pb-[12px] border-b border-slate-500/20">
                  <h2 className="text-[18px] font-bold">💬 Donner mon avis</h2>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la modale"
                    className="w-[34px] h-[34px] rounded-full flex items-center justify-center hover:bg-slate-500/15 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                {feedbackSent ? (
                  <div className="py-[18px] text-center space-y-[10px]">
                    <p className="text-[16px] font-bold text-emerald-500">
                      Merci pour ton retour ! Il a bien été enregistré.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="px-[16px] py-[8px] rounded-[10px] bg-indigo-600 text-white font-semibold text-[14px] cursor-pointer"
                    >
                      Fermer
                    </button>
                  </div>
                ) : (
                  <div className="mt-[12px] space-y-[12px]">
                    <textarea
                      rows={3}
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Une idée de pack de cartes ou une punchline pour le Roast Engine ?"
                      className={`w-full rounded-[12px] border p-[10px] text-[14px] ${
                        isDark
                          ? 'bg-slate-800 border-slate-700 text-white'
                          : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                    <div className="flex justify-end gap-[8px]">
                      <button
                        type="button"
                        onClick={() => setActiveModal(null)}
                        className="px-[14px] py-[8px] rounded-[10px] border border-slate-500/30 font-semibold text-[14px] cursor-pointer"
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFeedbackSent(true);
                          setFeedbackText('');
                        }}
                        className="px-[16px] py-[8px] rounded-[10px] bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[14px] cursor-pointer"
                      >
                        Envoyer
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Modale : Langue */}
            {activeModal === 'language' && (
              <div>
                <div className="flex items-center justify-between pb-[12px] border-b border-slate-500/20">
                  <h2 className="text-[18px] font-bold">🌐 Langue de l’interface</h2>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    aria-label="Fermer la modale"
                    className="w-[34px] h-[34px] rounded-full flex items-center justify-center hover:bg-slate-500/15 cursor-pointer"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </button>
                </div>
                <div className="mt-[12px] space-y-[8px]">
                  {(['FR', 'EN', 'ES'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        setSelectedLang(lang);
                        setActiveModal(null);
                        setToastNotice(`🌐 Langue active : ${lang}`);
                      }}
                      className={`w-full p-[12px] rounded-[12px] border flex items-center justify-between font-semibold text-[14px] cursor-pointer ${
                        selectedLang === lang
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-400'
                          : 'border-slate-500/20 hover:bg-slate-500/10'
                      }`}
                    >
                      <span>
                        {lang === 'FR' ? '🇫🇷 Français (Recommandé)' : lang === 'EN' ? '🇬🇧 English' : '🇪🇸 Español'}
                      </span>
                      {selectedLang === lang && <span>✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
