import type { ComponentType, LazyExoticComponent } from 'react';
import type { CategoryId } from './categories';

/** Props every game component receives from the hub. */
export interface GameProps {
  /** Return to the hub. */
  onExit: () => void;
}

export interface GameDefinition {
  /** URL-safe unique id, used in the route (#/<id>). */
  id: string;
  name: string;
  tagline: string;
  /** Emoji shown on the hub card. */
  icon: string;
  category: CategoryId;
  /** Lazy-loaded so each game is its own chunk. */
  component: LazyExoticComponent<ComponentType<GameProps>>;
}
