const LINE = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

export function MoonIcon() {
  return (
    <svg {...LINE}>
      <path d="M11.5 3.6a8.6 8.6 0 1 0 8.9 11.6 7 7 0 0 1-8.9-11.6Z" />
      <path
        d="M17.6 3.2c.4 2 1.2 2.8 3.2 3.2-2 .4-2.8 1.2-3.2 3.2-.4-2-1.2-2.8-3.2-3.2 2-.4 2.8-1.2 3.2-3.2Z"
        fill="var(--lamp)"
        strokeWidth={1}
      />
    </svg>
  );
}

export function SunIcon() {
  return (
    <svg {...LINE}>
      <circle cx="12" cy="12" r="4.4" fill="var(--lamp)" />
      {/* Curved rays follow the swirl of an oil brush stroke. */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => (
        <path key={turn} d="M12 2.4c1.3 1 1.2 2.1 0 3.1" transform={`rotate(${turn} 12 12)`} />
      ))}
    </svg>
  );
}

/** Speech bubble holding the code of the language a press switches to. */
export function LangIcon({ code }: { code: "EN" | "VI" }) {
  return (
    <svg {...LINE}>
      <path d="M5 3.5h14A2.5 2.5 0 0 1 21.5 6v8.5A2.5 2.5 0 0 1 19 17h-7.5L6.5 21v-4H5a2.5 2.5 0 0 1-2.5-2.5V6A2.5 2.5 0 0 1 5 3.5Z" />
      <text x="12" y="13.3" textAnchor="middle" fill="currentColor" stroke="none" fontSize="8.5" fontWeight="700">
        {code}
      </text>
    </svg>
  );
}
