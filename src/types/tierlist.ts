export type TierId = 'S' | 'A' | 'B' | 'C' | 'D' | 'Trash';

export type PlacementZone = TierId | 'Pool';

export type RoastIntensity = 'sympa' | 'piquant' | 'sans_pitie';

export interface TierDefinition {
  id: TierId;
  label: string;
  shortLabel: string;
  subtitle: string;
  neonHex: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  badgeBg: string;
  numericValue: number;
}

export interface TierCard {
  id: string;
  title: string;
  emoji: string;
  color: string;
  roastS?: string;
  roastTrash?: string;
}

export interface ThemePack {
  id: string;
  title: string;
  emoji: string;
  category: string;
  cards: TierCard[];
}

export interface RoastComment {
  id: string;
  cardTitle: string;
  cardEmoji: string;
  tierId: TierId;
  intensity: RoastIntensity;
  comment: string;
  reactionEmoji: string;
  timestamp: string;
  source: 'ai' | 'demo';
}

export interface TierJudgment {
  score: number;
  title: string;
  badgeEmoji: string;
  summary: string;
  worstTake: string;
  bestTake: string;
  source: 'ai' | 'demo';
}

export interface ChallengePayload {
  v: number;
  author: string;
  themeTitle: string;
  themeEmoji: string;
  cards: Array<{
    id: string;
    t: string;
    e: string;
    c: string;
  }>;
  placements: Record<string, TierId>;
}

export interface CompatibilityDisagreement {
  card: TierCard;
  myTier: TierId;
  friendTier: TierId;
  diff: number;
}

export interface CompatibilityResult {
  scorePercent: number;
  verdictTitle: string;
  verdictEmoji: string;
  verdictDescription: string;
  exactMatches: TierCard[];
  biggestClashes: CompatibilityDisagreement[];
  comparedCount: number;
}
