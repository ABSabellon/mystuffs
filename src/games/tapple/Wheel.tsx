interface WheelProps {
  letters: readonly string[];
  used: ReadonlySet<string>;
  current: string | null;
  onPick: (letter: string) => void;
  /** Remaining time as a 0..1 fraction (drives the ring). */
  progress: number;
  timeText: string;
  caption: string;
  tone: 'normal' | 'urgent' | 'over';
  onCenterClick: () => void;
}

const OUTER = 222;
const INNER = 128;
const LABEL_R = 176;
const RING_R = 104;
const RING_LEN = 2 * Math.PI * RING_R;

// Angles are degrees clockwise from the top.
function polar(r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [r * Math.sin(a), -r * Math.cos(a)];
}

function segmentPath(index: number, step: number): string {
  const a0 = index * step - step / 2;
  const a1 = index * step + step / 2;
  const [x0, y0] = polar(OUTER, a0);
  const [x1, y1] = polar(OUTER, a1);
  const [x2, y2] = polar(INNER, a1);
  const [x3, y3] = polar(INNER, a0);
  return `M${x0} ${y0} A${OUTER} ${OUTER} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${INNER} ${INNER} 0 0 0 ${x3} ${y3} Z`;
}

const RING_COLOR = {
  normal: '#3b82f6',
  urgent: '#fbbf24',
  over: '#f87171',
} as const;

export default function Wheel({
  letters,
  used,
  current,
  onPick,
  progress,
  timeText,
  caption,
  tone,
  onCenterClick,
}: WheelProps) {
  const step = 360 / letters.length;

  return (
    <svg viewBox="-250 -250 500 500" className="h-full w-full" role="group" aria-label="Letter wheel">
      <circle r={246} fill="#0d1628" stroke="#22314f" strokeWidth={3} />
      <circle r={228} fill="#1e293b" />

      {letters.map((letter, i) => {
        const isUsed = used.has(letter);
        const isCurrent = current === letter;
        const [x, y] = polar(LABEL_R, i * step);
        // Picked segments go dark with a dim letter; the latest one is a touch brighter.
        const letterColor = isCurrent ? '#94a3b8' : isUsed ? '#475569' : '#0b1220';
        return (
          <g
            key={letter}
            onClick={isUsed ? undefined : () => onPick(letter)}
            className={isUsed ? 'cursor-not-allowed' : 'cursor-pointer'}
          >
            <path
              d={segmentPath(i, step)}
              className={`${
                isUsed ? 'fill-[#1a2336]' : 'fill-slate-50 hover:fill-sky-100 active:fill-sky-200'
              } transition-colors`}
              stroke="#1e293b"
              strokeWidth={2}
            />
            <text
              transform={`translate(${x} ${y}) rotate(${i * step})`}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={46}
              fontWeight={700}
              fill={letterColor}
              className="pointer-events-none"
            >
              {letter}
            </text>
          </g>
        );
      })}

      {/* Hub: timer ring + readout. Click to start / pause. */}
      <circle r={INNER - 4} fill="#0a0f1c" stroke="#1e293b" strokeWidth={4} />
      <circle r={RING_R} fill="none" stroke="#1e293b" strokeWidth={12} />
      <circle
        r={RING_R}
        fill="none"
        stroke={RING_COLOR[tone]}
        strokeWidth={12}
        strokeLinecap="round"
        strokeDasharray={RING_LEN}
        strokeDashoffset={RING_LEN * (1 - progress)}
        transform="rotate(-90)"
      />
      <text
        y={6}
        textAnchor="middle"
        fontSize={64}
        fontWeight={700}
        fill={tone === 'over' ? '#f87171' : '#ffffff'}
        className="pointer-events-none"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {timeText}
      </text>
      <text
        y={44}
        textAnchor="middle"
        fontSize={15}
        fill="#94a3b8"
        className="pointer-events-none"
      >
        {caption}
      </text>
      <circle
        r={INNER - 10}
        fill="transparent"
        className="cursor-pointer"
        onClick={onCenterClick}
      />
    </svg>
  );
}
