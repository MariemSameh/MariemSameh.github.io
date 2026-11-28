import type { ProjectTheme } from '../../content/types';

/**
 * Per-project emblem drawn in SVG. Each world gets its own visual identity:
 *  - commerce: an order travelling through its state machine ring
 *  - verses:   concentric arcs of two near-identical lines with a highlighted difference
 *  - kitchen:  a plate orbited by chefs & customers with a chat channel between
 */
export function Motif({ theme, reduced }: { theme: ProjectTheme; reduced: boolean }) {
  const spin = (s: number, rev = false) => (reduced ? undefined : { animation: `spin-slow ${s}s linear infinite${rev ? ' reverse' : ''}`, transformOrigin: '200px 200px' });

  if (theme.motif === 'commerce') {
    const states = ['Pending', 'Confirmed', 'Preparing', 'Shipped', 'Out for delivery', 'Delivered'];
    return (
      <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
        <circle cx="200" cy="200" r="150" fill="none" stroke={theme.accent} strokeOpacity=".18" />
        <circle cx="200" cy="200" r="110" fill="none" stroke={theme.accent2} strokeOpacity=".2" strokeDasharray="3 8" style={spin(50, true)} />
        <g style={spin(36)}>
          {states.map((s, i) => {
            const a = (i / states.length) * Math.PI * 2 - Math.PI / 2;
            const x = 200 + Math.cos(a) * 150;
            const y = 200 + Math.sin(a) * 150;
            return (
              <g key={s}>
                <circle cx={x} cy={y} r="6" fill={i === states.length - 1 ? theme.accent : '#10182B'} stroke={theme.accent} />
              </g>
            );
          })}
          <circle cx="350" cy="200" r="11" fill={theme.accent} opacity=".9" style={{ filter: `drop-shadow(0 0 10px ${theme.accent})` }} />
        </g>
        {/* isometric box */}
        <g transform="translate(200 205)" stroke={theme.accent} strokeWidth="1.5" fill="none">
          <path d="M0 -52 L56 -24 L0 4 L-56 -24 Z" fill={`${theme.accent}14`} />
          <path d="M-56 -24 L-56 36 L0 64 L0 4" fill={`${theme.accent2}18`} />
          <path d="M56 -24 L56 36 L0 64" fill={`${theme.accent}0d`} />
          <path d="M-28 -38 L28 -10" strokeOpacity=".6" />
        </g>
        <text x="200" y="320" textAnchor="middle" fill={theme.accent} className="font-mono text-[11px] tracking-[0.3em]">
          EN · AR
        </text>
      </svg>
    );
  }

  if (theme.motif === 'verses') {
    return (
      <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
        {[150, 122, 94].map((r, i) => (
          <circle key={r} cx="200" cy="200" r={r} fill="none" stroke={i === 1 ? theme.accent2 : theme.accent} strokeOpacity={0.14 + i * 0.06} strokeDasharray={i === 0 ? '1 6' : undefined} style={i === 0 ? spin(80) : undefined} />
        ))}
        <g style={spin(60, true)}>
          {Array.from({ length: 24 }).map((_, i) => {
            const a = (i / 24) * Math.PI * 2;
            const r = i % 6 === 0 ? 4 : 2;
            return <circle key={i} cx={200 + Math.cos(a) * 122} cy={200 + Math.sin(a) * 122} r={r} fill={i % 6 === 0 ? theme.accent : theme.accent2} opacity={i % 6 === 0 ? 1 : 0.5} />;
          })}
        </g>
        {/* two near-identical lines: one word differs */}
        <g transform="translate(200 186)" fontFamily="var(--font-mono)" fontSize="13">
          {[0, 1].map((row) => (
            <g key={row} transform={`translate(0 ${row * 30})`}>
              {[-66, -22, 22, 66].map((x, i) => {
                const diff = i === 2;
                return <rect key={x} x={x - 18} y="-7" width="36" height="14" rx="7" fill={diff ? (row === 0 ? theme.accent : theme.accent2) : '#A6B2CC'} opacity={diff ? 0.95 : 0.22} />;
              })}
            </g>
          ))}
        </g>
        <text x="200" y="285" textAnchor="middle" fill={theme.accent} className="font-mono text-[11px] tracking-[0.3em]">
          ≥ 70% SIMILAR
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <circle cx="200" cy="200" r="150" fill="none" stroke={theme.accent} strokeOpacity=".16" />
      <ellipse cx="200" cy="200" rx="150" ry="58" fill="none" stroke={theme.accent2} strokeOpacity=".22" style={spin(40)} />
      <g style={spin(30)}>
        <circle cx="350" cy="200" r="10" fill={theme.accent} style={{ filter: `drop-shadow(0 0 8px ${theme.accent})` }} />
        <circle cx="50" cy="200" r="8" fill={theme.accent2} style={{ filter: `drop-shadow(0 0 8px ${theme.accent2})` }} />
        <path d="M60 200 Q200 120 340 200" fill="none" stroke={theme.accent} strokeOpacity=".5" strokeDasharray="4 6" />
      </g>
      {/* plate + steam */}
      <circle cx="200" cy="215" r="54" fill={`${theme.accent}12`} stroke={theme.accent} strokeWidth="1.5" />
      <circle cx="200" cy="215" r="36" fill="none" stroke={theme.accent} strokeOpacity=".4" />
      {[-16, 0, 16].map((x, i) => (
        <path key={x} d={`M${200 + x} 150 q8 -12 0 -24 q-8 -12 0 -24`} fill="none" stroke={theme.accent2} strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" style={reduced ? undefined : { animation: `float ${3 + i * 0.6}s ease-in-out infinite` }} />
      ))}
      <text x="200" y="320" textAnchor="middle" fill={theme.accent} className="font-mono text-[11px] tracking-[0.3em]">
        CHEF ⇄ CUSTOMER
      </text>
    </svg>
  );
}
