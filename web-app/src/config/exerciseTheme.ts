import type { GameType } from '../types/session';

/**
 * Each exercise takes one of the therapy-putty colours, so a patient can
 * recognise an exercise by colour as well as by name and icon.
 * `tile` is a soft background, `chip` the solid swatch, `ink` the text on the chip.
 */
export const EXERCISE_THEME: Record<GameType, { swatch: string; chip: string; tile: string; ink: string; trains: string }> = {
  piano: { swatch: '#4a86e8', chip: 'bg-putty-blue', tile: 'bg-[#e6eefc]', ink: 'text-white', trains: 'Finger isolation' },
  bubbles: { swatch: '#ffcb47', chip: 'bg-putty-yellow', tile: 'bg-[#fff4d1]', ink: 'text-primary-900', trains: 'Reach and pinch' },
  'grab-cup': { swatch: '#f0605d', chip: 'bg-putty-coral', tile: 'bg-[#ffe6e5]', ink: 'text-white', trains: 'Whole-hand grip' },
  pour: { swatch: '#36b37e', chip: 'bg-putty-green', tile: 'bg-[#e0f4ea]', ink: 'text-white', trains: 'Forearm rotation' },
  mirror: { swatch: '#9b87f5', chip: 'bg-putty-lilac', tile: 'bg-[#eeeafe]', ink: 'text-white', trains: 'Mirror therapy' },
};
