import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { GameProps } from '../types';
import { useAudio } from '../../shared/useAudio';
import { useCountdown } from '../../shared/useCountdown';
import { LETTERS, PROMPTS } from './data';
import Wheel from './Wheel';

type Duration = 10 | 20 | 30 | 60;

function randomPrompt(prompts: readonly string[], excluding?: string): string {
  const choices = prompts.filter((prompt) => prompt !== excluding);
  return choices[Math.floor(Math.random() * choices.length)] ?? prompts[0] ?? '';
}

export default function TappleGame({ onExit }: GameProps) {
  const [used, setUsed] = useState<string[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [duration, setDuration] = useState<Duration>(10);
  const [soundOn, setSoundOn] = useState(true);
  const [prompt, setPrompt] = useState(() => randomPrompt(PROMPTS));
  const [isCustomPrompt, setIsCustomPrompt] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);

  const rootRef = useRef<HTMLDivElement>(null);
  const play = useAudio(soundOn);
  const timer = useCountdown(duration, () => play(150, 'sawtooth', 0.8));

  const secondsLeft = Math.ceil(timer.remainingMs / 1000);
  const timeUp = timer.remainingMs === 0;
  const urgent = timer.running && secondsLeft <= 5;
  const used_ = new Set(used);
  const lettersLeft = LETTERS.length - used.length;

  // Tick during the final five seconds.
  useEffect(() => {
    if (timer.running && secondsLeft > 0 && secondsLeft <= 5) play(800, 'sine', 0.08);
  }, [secondsLeft]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const pick = (letter: string) => {
    if (used.includes(letter)) return;
    play(520, 'triangle', 0.1);
    setUsed((prev) => [...prev, letter]);
    setCurrent(letter);
    timer.restart(duration);
  };

  const pickRandom = () => {
    const available = LETTERS.filter((l) => !used.includes(l));
    if (available.length === 0) return;
    pick(available[Math.floor(Math.random() * available.length)]);
  };

  const toggleTimer = () => {
    if (timeUp) {
      timer.restart(duration);
      return;
    }
    if (timer.running) timer.pause();
    else timer.start();
  };

  const changeDuration = (seconds: Duration) => {
    setDuration(seconds);
    timer.reset(seconds);
  };

  const nextPrompt = () => {
    play(600, 'sine', 0.08);
    setIsCustomPrompt(false);
    setPrompt((current) => randomPrompt(PROMPTS, current));
  };

  const newRound = () => {
    setUsed([]);
    setCurrent(null);
    timer.reset(duration);
    setIsCustomPrompt(false);
    setPrompt((current) => randomPrompt(PROMPTS, current));
  };

  const addCustomPrompt = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = customPrompt.trim();
    if (!value) return;
    setIsCustomPrompt(true);
    setPrompt(value);
    setCustomPrompt('');
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await rootRef.current?.requestFullscreen();
    } catch {
      // Fullscreen can be refused by the browser; nothing to do.
    }
  };

  // Keyboard: a letter key picks it, Space starts / pauses the timer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable)
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        toggleTimer();
        return;
      }
      const key = e.key.toUpperCase();
      if ((LETTERS as readonly string[]).includes(key)) pick(key);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const caption = timeUp
    ? 'Tap to restart'
    : timer.running
      ? 'Tap to pause'
      : timer.remainingMs < duration * 1000
        ? 'Paused'
        : 'Tap to start';

  const btn =
    'rounded-full border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700/60';

  return (
    <div
      ref={rootRef}
      className="flex h-dvh w-screen flex-col overflow-hidden bg-[radial-gradient(ellipse_at_center,#12203b_0%,#0b1220_70%)] lg:flex-row"
    >
      {/* Category title + wheel */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 px-4 pt-3 lg:px-6 lg:pt-4">
          <p className="min-w-0 text-xl font-bold leading-tight text-white lg:text-3xl">
            {prompt}
          </p>
          <button
            onClick={() => setPanelOpen((o) => !o)}
            aria-pressed={panelOpen}
            title={panelOpen ? 'Hide controls' : 'Show controls'}
            className="shrink-0 rounded-full bg-slate-700/70 px-3.5 py-2 text-sm text-slate-100 transition hover:bg-slate-600"
          >
            {panelOpen ? 'Hide panel ▸' : '◂ Panel'}
          </button>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center p-2 lg:p-4">
          <Wheel
            letters={LETTERS}
            used={used_}
            current={current}
            onPick={pick}
            progress={timer.remainingMs / (duration * 1000)}
            timeText={(timer.remainingMs / 1000).toFixed(1)}
            caption={caption}
            tone={timeUp ? 'over' : urgent ? 'urgent' : 'normal'}
            onCenterClick={toggleTimer}
          />
        </div>
      </div>

      {/* Control panel (hideable) */}
      {panelOpen && (
      <aside className="flex shrink-0 flex-col bg-[#202124] text-slate-200 lg:w-[26rem]">
        <div className="flex items-center justify-between border-b border-slate-700/70 px-4 py-3">
          <button onClick={onExit} className="text-sm text-slate-400 transition hover:text-white">
            ← All games
          </button>
          <button
            onClick={() => setSoundOn((s) => !s)}
            className="text-lg"
            title={soundOn ? 'Mute' : 'Unmute'}
          >
            {soundOn ? '🔊' : '🔇'}
          </button>
        </div>

        <div className="flex items-start justify-between gap-3 border-b border-slate-700/70 px-4 py-4">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full bg-slate-700 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                Category prompt
              </span>
              <span className="text-xs text-slate-400">
                {isCustomPrompt ? 'Custom category' : 'Random pick'}
              </span>
            </div>
            <p className="text-lg font-semibold leading-snug text-white">{prompt}</p>
            <form onSubmit={addCustomPrompt} className="mt-3 flex gap-2">
              <label htmlFor="custom-category" className="sr-only">
                Custom category
              </label>
              <input
                id="custom-category"
                value={customPrompt}
                onChange={(event) => setCustomPrompt(event.target.value)}
                placeholder="Add a category"
                required
                pattern=".*\S.*"
                className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-sky-300 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!customPrompt.trim()}
                className="rounded-full bg-slate-700/70 px-3.5 py-2 text-sm transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add
              </button>
            </form>
          </div>
          <button
            onClick={nextPrompt}
            className="shrink-0 rounded-full bg-slate-700/70 px-3.5 py-2 text-sm transition hover:bg-slate-600"
          >
            ✦ Next prompt
          </button>
        </div>

        <div className="grid grid-cols-3 border-b border-slate-700/70 px-4 py-3 text-center">
          <div>
            <p className="text-xs text-slate-400">Letters left</p>
            <p className="font-semibold">
              {lettersLeft} / {LETTERS.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Picked letter</p>
            <p className="font-semibold">{current ?? '—'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Timer ({duration}s)</p>
            <p className="font-semibold tabular-nums">{(timer.remainingMs / 1000).toFixed(1)}s</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 px-4 py-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={pickRandom}
              disabled={lettersLeft === 0}
              className="rounded-full bg-sky-200 px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-sky-100 disabled:opacity-40"
            >
              🎲 Pick letter
            </button>
            <div className="flex rounded-full bg-slate-800 p-1">
              {([10, 20, 30, 60] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => changeDuration(s)}
                  aria-label={`Set timer to ${s} seconds`}
                  className={`flex-1 rounded-full text-sm font-medium transition ${
                    duration === s ? 'bg-sky-200 text-slate-900' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {s}s
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={newRound} className={btn}>
              ↻ New round
            </button>
            <button onClick={toggleFullscreen} className={btn}>
              {isFullscreen ? '⤡ Exit full screen' : '⤢ Full screen'}
            </button>
          </div>
          <p className="text-center text-[11px] text-slate-500">
            Tip: press a letter key to pick it, Space to start / pause.
          </p>
        </div>
      </aside>
      )}
    </div>
  );
}
