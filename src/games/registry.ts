import { lazy } from 'react';
import { CATEGORIES } from './categories';
import type { GameDefinition } from './types';

/**
 * Every game in the app. To add one:
 *   1. Create src/games/<your-game>/ with a default-exported component that
 *      takes GameProps.
 *   2. Add an entry below.
 */
export const GAMES: GameDefinition[] = [
  {
    id: 'tapple',
    name: 'Tapple',
    tagline: 'Name something in the category before the clock runs out.',
    icon: '🎡',
    category: 'word',
    component: lazy(() => import('./tapple/TappleGame')),
  },
];

export function getGame(id: string): GameDefinition | undefined {
  return GAMES.find((g) => g.id === id);
}

/** Games grouped by category, in category order, skipping empty categories. */
export function gamesByCategory() {
  return CATEGORIES.map((category) => ({
    category,
    games: GAMES.filter((g) => g.category === category.id),
  })).filter((group) => group.games.length > 0);
}
