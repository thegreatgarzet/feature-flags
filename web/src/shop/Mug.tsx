/** Uma caneca desenhada, na cor pedida. A luz vem da esquerda. */
export function Mug({ color }: { color: string }) {
  return (
    <svg className="mug" viewBox="0 0 200 180" aria-hidden="true">
      <ellipse cx="96" cy="160" rx="66" ry="9" fill="#000" opacity="0.18" />
      <path
        d="M134 62h16a27 27 0 0 1 0 60h-18"
        fill="none"
        stroke={color}
        strokeWidth="15"
        strokeLinecap="round"
      />
      <path d="M40 38h104l-7 104a18 18 0 0 1-18 16H65a18 18 0 0 1-18-16z" fill={color} />
      <path d="M112 38h32l-7 104a18 18 0 0 1-18 16h-16z" fill="#000" opacity="0.16" />
      <path d="M54 62l4 66" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.45" />
      <ellipse cx="92" cy="38" rx="52" ry="12" fill={color} />
      <ellipse cx="92" cy="38" rx="52" ry="12" fill="#fff" opacity="0.28" />
      <ellipse cx="92" cy="40" rx="44" ry="8" fill="#43261a" />
    </svg>
  );
}
