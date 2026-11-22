import { TIER_DEFINITIONS } from '../data/presetPacks';
import {
  ChallengePayload,
  CompatibilityDisagreement,
  CompatibilityResult,
  TierCard,
  TierId,
  TierJudgment,
} from '../types/tierlist';

const TIER_VALUE_MAP: Record<TierId, number> = {
  S: 5,
  A: 4,
  B: 3,
  C: 2,
  D: 1,
  Trash: 0,
};

/**
 * Encode UTF-8 JSON payload to URL-safe Base64 without external DB
 */
export function encodeChallengeToUrl(
  author: string,
  themeTitle: string,
  themeEmoji: string,
  cards: TierCard[],
  placements: Record<string, TierId>
): string {
  const payload: ChallengePayload = {
    v: 1,
    author: author.trim() || 'Ton Pote',
    themeTitle,
    themeEmoji,
    cards: cards.map((c) => ({
      id: c.id,
      t: c.title,
      e: c.emoji,
      c: c.color,
    })),
    placements,
  };

  const jsonStr = JSON.stringify(payload);
  const utf8Bytes = new TextEncoder().encode(jsonStr);
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  const base64 = btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const url = new URL(window.location.href);
  url.searchParams.set('challenge', base64);
  return url.toString();
}

/**
 * Decode a challenge payload from a URL search parameter (?challenge=...)
 */
export function decodeChallengeFromParam(param: string | null): ChallengePayload | null {
  if (!param || !param.trim()) return null;
  try {
    let base64 = param.trim().replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const jsonStr = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(jsonStr) as ChallengePayload;
    if (!parsed || !Array.isArray(parsed.cards) || typeof parsed.placements !== 'object') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Compute mathematical compatibility score between user's Tier List and friend's Challenge Tier List
 */
export function computeCompatibilityScore(
  cards: TierCard[],
  myPlacements: Record<string, TierId>,
  friendPlacements: Record<string, TierId>,
  friendName: string
): CompatibilityResult {
  const exactMatches: TierCard[] = [];
  const disagreements: CompatibilityDisagreement[] = [];

  let totalMaxDiff = 0;
  let actualDiffSum = 0;
  let comparedCount = 0;

  for (const card of cards) {
    const myTier = myPlacements[card.id];
    const friendTier = friendPlacements[card.id];
    if (!myTier || !friendTier) continue;

    comparedCount++;
    const myVal = TIER_VALUE_MAP[myTier];
    const friendVal = TIER_VALUE_MAP[friendTier];
    const diff = Math.abs(myVal - friendVal);

    totalMaxDiff += 5; // max distance between S (5) and Trash (0)
    actualDiffSum += diff;

    if (diff === 0) {
      exactMatches.push(card);
    } else {
      disagreements.push({
        card,
        myTier,
        friendTier,
        diff,
      });
    }
  }

  disagreements.sort((a, b) => b.diff - a.diff);

  const scorePercent =
    totalMaxDiff > 0
      ? Math.max(0, Math.min(100, Math.round(((totalMaxDiff - actualDiffSum) / totalMaxDiff) * 100)))
      : 0;

  let verdictTitle = `${scorePercent}% d'accord — Amitié en danger`;
  let verdictEmoji = '⚠️';
  let verdictDescription = `Vous avez quelques terrains d'entente avec ${friendName}, mais certains choix risquent de créer un froid au prochain repas.`;

  if (scorePercent >= 85) {
    verdictTitle = `${scorePercent}% d'accord — Jumeaux Cosmiques`;
    verdictEmoji = '🤝';
    verdictDescription = `Incroyable : toi et ${friendName} partagez quasiment le même cerveau. Même le Roast Engine n’arrive pas à vous séparer.`;
  } else if (scorePercent >= 65) {
    verdictTitle = `${scorePercent}% d'accord — Potes Solides`;
    verdictEmoji = '🍻';
    verdictDescription = `Une base commune très propre avec ${friendName}, malgré 2 ou 3 trahisons qui méritent débat.`;
  } else if (scorePercent >= 40) {
    verdictTitle = `${scorePercent}% d'accord — Amitié en danger`;
    verdictEmoji = '⚡';
    verdictDescription = `Ça chauffe avec ${friendName} ! Vos S-Tier et vos Poubelles se croisent dangereusement.`;
  } else {
    verdictTitle = `${scorePercent}% d'accord — Guerre Civile Totale`;
    verdictEmoji = '🧨';
    verdictDescription = `C'est l'opposé polaire avec ${friendName}. Ce qu'il met en S, tu le jettes à la benne. Règlement de comptes immédiat sur Discord.`;
  }

  return {
    scorePercent,
    verdictTitle,
    verdictEmoji,
    verdictDescription,
    exactMatches,
    biggestClashes: disagreements.slice(0, 4),
    comparedCount,
  };
}

/**
 * Draw rounded rectangle on Canvas 2D context
 */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Export the current Tier List as a crisp, social-ready PNG image (Discord & Instagram format)
 */
export function exportTierListToPng(
  themeTitle: string,
  themeEmoji: string,
  cards: TierCard[],
  placements: Record<string, TierId>,
  judgment: TierJudgment | null,
  lastRoastComment?: string
): void {
  const width = 1200;
  const padding = 36;
  const labelColWidth = 130;
  const cardWidth = 148;
  const cardHeight = 62;
  const cardGap = 12;
  const contentAreaWidth = width - padding * 2 - labelColWidth - 20;
  const cardsPerRow = Math.max(1, Math.floor((contentAreaWidth + cardGap) / (cardWidth + cardGap)));

  // Pre-calculate height of each tier row
  const tierRows = TIER_DEFINITIONS.map((tier) => {
    const tierCards = cards.filter((c) => placements[c.id] === tier.id);
    const numLines = Math.max(1, Math.ceil(tierCards.length / cardsPerRow));
    const rowHeight = Math.max(88, numLines * cardHeight + (numLines - 1) * cardGap + 24);
    return {
      tier,
      tierCards,
      rowHeight,
    };
  });

  const headerHeight = 110;
  const roastBannerHeight = judgment || lastRoastComment ? 96 : 0;
  const footerHeight = 64;
  const rowsTotalHeight = tierRows.reduce((acc, r) => acc + r.rowHeight + 12, 0);
  const totalHeight = padding * 2 + headerHeight + rowsTotalHeight + roastBannerHeight + footerHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, totalHeight);
  bgGrad.addColorStop(0, '#090d16');
  bgGrad.addColorStop(0.5, '#0f172a');
  bgGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, totalHeight);

  // Subtle top neon border accent
  const topLineGrad = ctx.createLinearGradient(0, 0, width, 0);
  topLineGrad.addColorStop(0, '#ff2a5f');
  topLineGrad.addColorStop(0.5, '#ffd000');
  topLineGrad.addColorStop(1, '#00b4d8');
  ctx.fillStyle = topLineGrad;
  ctx.fillRect(0, 0, width, 6);

  // Header Title
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 34px Outfit, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(`${themeEmoji} ${themeTitle.toUpperCase()}`, padding, padding + 10);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TIERLIST CHAOS · ÉCOSYSTÈME ALPHABETTE.FR', padding, padding + 54);

  // Judgment Score Pill on top-right if judged
  if (judgment) {
    const pillW = 320;
    const pillH = 66;
    const pillX = width - padding - pillW;
    const pillY = padding + 6;
    roundRect(ctx, pillX, pillY, pillW, pillH, 16);
    ctx.fillStyle = '#1e1b4b';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#f59e0b';
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 24px Outfit, sans-serif';
    ctx.fillText(`${judgment.badgeEmoji} ${judgment.score}/20`, pillX + 18, pillY + 12);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(judgment.title.slice(0, 26), pillX + 18, pillY + 41);
  }

  let currentY = padding + headerHeight;

  // Draw each Tier Row
  for (const { tier, tierCards, rowHeight } of tierRows) {
    // Row container
    roundRect(ctx, padding, currentY, width - padding * 2, rowHeight, 16);
    ctx.fillStyle = '#111827';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = tier.neonHex + '66';
    ctx.stroke();

    // Left Tier Badge Box
    roundRect(ctx, padding, currentY, labelColWidth, rowHeight, 16);
    ctx.fillStyle = tier.neonHex;
    ctx.fill();

    // Tier Letter
    ctx.fillStyle = tier.id === 'S' || tier.id === 'Trash' ? '#ffffff' : '#090d16';
    ctx.font = tier.id === 'Trash' ? '800 22px Outfit, sans-serif' : '800 38px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const labelText = tier.id === 'Trash' ? '🗑️ POUBELLE' : tier.label;
    ctx.fillText(labelText, padding + labelColWidth / 2, currentY + rowHeight / 2 - 8);

    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(tier.subtitle, padding + labelColWidth / 2, currentY + rowHeight / 2 + 20);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    // Cards inside the row
    if (tierCards.length === 0) {
      ctx.fillStyle = '#475569';
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Aucune carte dans ce rang', padding + labelColWidth + 24, currentY + rowHeight / 2 - 8);
    } else {
      tierCards.forEach((card, index) => {
        const col = index % cardsPerRow;
        const line = Math.floor(index / cardsPerRow);
        const cardX = padding + labelColWidth + 18 + col * (cardWidth + cardGap);
        const cardY = currentY + 12 + line * (cardHeight + cardGap);

        roundRect(ctx, cardX, cardY, cardWidth, cardHeight, 12);
        ctx.fillStyle = card.color || '#1e293b';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = tier.neonHex + '99';
        ctx.stroke();

        // Card Emoji & Title
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(card.emoji, cardX + 10, cardY + 19);

        ctx.font = '700 13.5px "Plus Jakarta Sans", sans-serif';
        const displayTitle = card.title.length > 14 ? card.title.slice(0, 13) + '…' : card.title;
        ctx.fillText(displayTitle, cardX + 38, cardY + 23);
      });
    }

    currentY += rowHeight + 12;
  }

  // Roast Comment Banner if present
  if (roastBannerHeight > 0) {
    currentY += 6;
    roundRect(ctx, padding, currentY, width - padding * 2, 76, 14);
    ctx.fillStyle = '#1e1b4b';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#ff2a5f88';
    ctx.stroke();

    ctx.fillStyle = '#ff2a5f';
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('🎙️ VERDICT DU COMMENTATEUR IA (ROAST ENGINE) :', padding + 18, currentY + 14);

    const quoteText = judgment ? judgment.summary : lastRoastComment || '';
    const trimmedQuote = quoteText.length > 125 ? quoteText.slice(0, 122) + '...' : quoteText;
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`« ${trimmedQuote} »`, padding + 18, currentY + 40);

    currentY += roastBannerHeight;
  }

  // Footer
  ctx.fillStyle = '#64748b';
  ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Créé sur Alphabette — Fan de classements sportifs ? Essaie GOAT Chèvre The King.',
    padding,
    totalHeight - 38
  );

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const slug = themeTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  link.download = `tierlist-chaos-${slug || 'alphabette'}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
