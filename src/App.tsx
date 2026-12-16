import { Suspense, useEffect, useState } from 'react';
import Home from './Home';
import { getGame } from './games/registry';

/** Current game id from the URL hash (#/<id>), or null for the hub. */
function readRoute(): string | null {
  const m = /^#\/(.+)$/.exec(window.location.hash);
  return m ? decodeURIComponent(m[1]) : null;
}

export default function App() {
  const [gameId, setGameId] = useState<string | null>(readRoute);

  useEffect(() => {
    const onHash = () => setGameId(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const open = (id: string) => {
    window.location.hash = `#/${encodeURIComponent(id)}`;
  };
  const exit = () => {
    window.location.hash = '';
  };

  const game = gameId ? getGame(gameId) : undefined;

  if (!game) return <Home onOpen={open} />;

  const Game = game.component;
  return (
    <Suspense
      fallback={<div className="grid h-full place-items-center text-slate-400">Loading…</div>}
    >
      <Game onExit={exit} />
    </Suspense>
  );
}
