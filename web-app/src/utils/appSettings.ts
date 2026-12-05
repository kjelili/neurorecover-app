export type AffectedHand = 'left' | 'right' | 'both' | 'unsure';

export const AFFECTED_HAND_OPTIONS: Array<{ value: AffectedHand; label: string }> = [
  { value: 'left', label: 'Left hand' },
  { value: 'right', label: 'Right hand' },
  { value: 'both', label: 'Both hands' },
  { value: 'unsure', label: 'Not sure' },
];

export type AttentionSide = 'none' | 'left' | 'right';

export const ATTENTION_SIDE_OPTIONS: Array<{ value: AttentionSide; label: string }> = [
  { value: 'none', label: 'No, I see both sides' },
  { value: 'left', label: 'I miss things on my left' },
  { value: 'right', label: 'I miss things on my right' },
];

export interface AppSettings {
  displayName: string;
  activeProfileId: string;
  language: string;
  voiceActionsEnabled: boolean;
  userRole: 'patient' | 'therapist' | 'admin';
  /** Hand affected by the stroke, used in instructions and reports */
  affectedHand: AffectedHand;
  /** Side of the screen the person tends to miss (visual inattention or field loss) */
  attentionSide: AttentionSide;
  /** Simple words, pictures, bigger text and spoken instructions */
  easyRead: boolean;
  /** Only track the hand being trained (needs affectedHand set to left or right) */
  trackOneHand: boolean;
  /** Some cameras report left and right the other way round; this flips them */
  swapHandedness: boolean;
  onboardingCompleted: boolean;
  consentAccepted: boolean;
  retentionDays: number;
  weeklyGoalSessions: number;
  therapistMode: boolean;
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  voiceCoaching: boolean;
  reminderEnabled: boolean;
  reminderHour: number;
}

const SETTINGS_KEY = 'neurorecover-settings-v1';

export const defaultSettings: AppSettings = {
  displayName: '',
  activeProfileId: 'default-profile',
  language: 'en',
  voiceActionsEnabled: true,
  userRole: 'patient',
  affectedHand: 'unsure',
  attentionSide: 'none',
  easyRead: false,
  trackOneHand: false,
  swapHandedness: false,
  onboardingCompleted: false,
  consentAccepted: false,
  retentionDays: 365,
  weeklyGoalSessions: 3,
  therapistMode: false,
  highContrast: false,
  largeText: false,
  reducedMotion: false,
  voiceCoaching: false,
  reminderEnabled: true,
  reminderHour: 18,
};

export function loadAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...defaultSettings,
      ...parsed,
      weeklyGoalSessions: clamp(parsed.weeklyGoalSessions, 1, 14, defaultSettings.weeklyGoalSessions),
      affectedHand: AFFECTED_HAND_OPTIONS.some((o) => o.value === parsed.affectedHand)
        ? (parsed.affectedHand as AffectedHand)
        : defaultSettings.affectedHand,
      easyRead: parsed.easyRead === true,
      trackOneHand: parsed.trackOneHand === true,
      swapHandedness: parsed.swapHandedness === true,
      attentionSide: ATTENTION_SIDE_OPTIONS.some((o) => o.value === parsed.attentionSide)
        ? (parsed.attentionSide as AttentionSide)
        : defaultSettings.attentionSide,
      reminderHour: clamp(parsed.reminderHour, 0, 23, defaultSettings.reminderHour),
      retentionDays: clamp(parsed.retentionDays, 7, 3650, defaultSettings.retentionDays),
    };
  } catch {
    return defaultSettings;
  }
}

function clamp(value: number | undefined, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function saveAppSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage failures
  }
}
