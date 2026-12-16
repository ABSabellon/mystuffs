# UP Team

A hub of team games (React + TypeScript + Tailwind + Vite).

```
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Adding a game

1. Create `src/games/<your-game>/` with a default-exported component that takes `GameProps` (`{ onExit }`).
2. Add an entry to `GAMES` in `src/games/registry.ts` (`id`, `name`, `tagline`, `icon`, `category`, lazy `component`).

The hub groups games by `category`. To add a category, append it to `CATEGORIES` in `src/games/categories.ts`. Categories with no games are hidden. An unknown category is a compile error.

Reusable pieces live in `src/shared/` (`useCountdown`, `useAudio`).

## Games

| Game | Category |
| --- | --- |
| Tapple | Word Games |
