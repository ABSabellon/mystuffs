import { gamesByCategory } from './games/registry';

interface HomeProps {
  onOpen: (gameId: string) => void;
}

export default function Home({ onOpen }: HomeProps) {
  const groups = gamesByCategory();

  return (
    <div className="mx-auto flex min-h-full max-w-5xl flex-col gap-10 px-6 py-10">
      <header>
        <h1 className="text-4xl font-black tracking-tight text-white">UP Team</h1>
        <p className="mt-1 text-slate-400">Pick a game.</p>
      </header>

      {groups.map(({ category, games }) => (
        <section key={category.id}>
          <div className="mb-4 flex items-baseline gap-3">
            <h2 className="text-xl font-bold text-white">
              <span className="mr-2">{category.icon}</span>
              {category.name}
            </h2>
            <p className="text-sm text-slate-500">{category.description}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {games.map((game) => (
              <button
                key={game.id}
                onClick={() => onOpen(game.id)}
                className="group rounded-2xl border border-slate-700/70 bg-slate-900/60 p-5 text-left transition hover:border-sky-400/60 hover:bg-slate-800/70"
              >
                <div className="text-4xl">{game.icon}</div>
                <h3 className="mt-3 text-lg font-semibold text-white group-hover:text-sky-200">
                  {game.name}
                </h3>
                <p className="mt-1 text-sm text-slate-400">{game.tagline}</p>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
