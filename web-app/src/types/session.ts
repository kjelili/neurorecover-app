/**
 * Core session and metrics types for NeuroRecover.
 */

export type GameType = 'piano' | 'bubbles' | 'grab-cup' | 'pour' | 'mirror';

export const GAME_LABELS: Record<GameType, string> = {
  piano: 'Virtual Piano',
  bubbles: 'Bubble Pop',
  'grab-cup': 'Cup Grasp',
  pour: 'Pour & Steady',
  mirror: 'Mirror Match',
};

export const GAME_ICONS: Record<GameType, string> = {
  piano: '🎹',
  bubbles: '🫧',
  'grab-cup': '🥤',
  pour: '🫖',
  mirror: '🪞',
};

export const GAME_DESCRIPTIONS: Record<GameType, string> = {
  piano: 'Improve finger isolation and reaction time by pressing piano keys with individual fingers.',
  bubbles: 'Build reach and pinch control by popping bubbles that adapt to your ability.',
  'grab-cup': 'Strengthen hand closure and grip by holding a fist to grasp a virtual cup.',
  pour: 'Train forearm rotation (pronation and supination) by tilting a virtual teapot to fill cups.',
  mirror: 'Mirror therapy: move your stronger hand and guide its reflection to collect orbs.',
};

export interface SessionMetrics {
  score?: number;
  reactionTimeMs?: number;
  romPerFinger?: number[];
  tremorEstimate?: number;
  smoothnessEstimate?: number;
  qualityScore?: number;
  difficultyLevel?: number;
  compensationRisk?: number;
  rotationRangeDeg?: number;
  cameraQualityScore?: number;
  sessionIntegrity?: 'ok' | 'short-session' | 'low-tracking';
}

export type EnergyLevel = 'good' | 'okay' | 'low';

export interface SessionAnnotations {
  notes?: string;
  painLevel?: number;
  fatigueLevel?: number;
  therapistReviewed?: boolean;
  /** Hand affected by the stroke, as set when the session was played */
  affectedHand?: 'left' | 'right' | 'both' | 'unsure';
  /** Self-reported energy before the session started */
  energyBefore?: EnergyLevel;
}

export interface SessionSummary {
  game: GameType;
  startedAt: number;
  endedAt: number;
  durationSeconds: number;
  metrics: SessionMetrics;
  annotations?: SessionAnnotations;
}

export interface StoredSession extends SessionSummary {
  id: string;
}

export const SESSION_STORAGE_KEY = 'neurorecover-sessions';
export const MAX_STORED_SESSIONS = 200;
