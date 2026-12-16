/**
 * Game categories shown on the hub. To add a category, append an entry here;
 * `CategoryId` is derived from this list, so a game that references an unknown
 * category fails to compile. Categories with no games are hidden on the hub.
 */
export const CATEGORIES = [
  { id: 'word', name: 'Word Games', description: 'Letters, categories and quick thinking.', icon: '🔤' },
  { id: 'party', name: 'Party Games', description: 'Group games for the whole team.', icon: '🎉' },
  { id: 'trivia', name: 'Trivia & Quiz', description: 'Test what you know.', icon: '🧠' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];
