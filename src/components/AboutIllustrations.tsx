import React from "react";

export function CasuarinaForestIllustration({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 500" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="skyGrad1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#e0f2fe" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill="url(#skyGrad1)" rx="16" />
      <circle cx="295" cy="115" r="48" fill="#fef08a" opacity="0.45" />
      <circle cx="295" cy="115" r="32" fill="#fef9c3" />
      <path d="M0 340 Q100 295 210 330 T400 310 L400 500 L0 500 Z" fill="#86efac" opacity="0.7" />
      <path d="M0 385 Q140 350 280 380 T400 365 L400 500 L0 500 Z" fill="#4ade80" opacity="0.75" />
      <rect x="0" y="420" width="400" height="80" fill="#166534" />

      {/* Left Casuarina Tree */}
      <rect x="74" y="160" width="12" height="275" fill="#78350f" rx="2" />
      <ellipse cx="80" cy="185" rx="34" ry="42" fill="#15803d" opacity="0.6" />
      <ellipse cx="80" cy="235" rx="42" ry="46" fill="#166534" opacity="0.55" />
      <path d="M80 145 Q40 185 35 280 M80 145 Q120 185 125 280 M80 175 Q45 220 42 310 M80 175 Q115 220 118 310" stroke="#14532d" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Center Tall Casuarina Tree */}
      <rect x="193" y="110" width="15" height="335" fill="#78350f" rx="2" />
      <ellipse cx="200" cy="145" rx="44" ry="52" fill="#15803d" opacity="0.6" />
      <ellipse cx="200" cy="205" rx="52" ry="55" fill="#166534" opacity="0.55" />
      <ellipse cx="200" cy="265" rx="46" ry="48" fill="#15803d" opacity="0.45" />
      <path d="M200 100 Q150 145 142 260 M200 100 Q250 145 258 260 M200 140 Q155 190 148 300 M200 140 Q245 190 252 300 M200 185 Q162 230 158 335 M200 185 Q238 230 242 335" stroke="#14532d" strokeWidth="2.8" fill="none" strokeLinecap="round" />

      {/* Right Casuarina Tree */}
      <rect x="314" y="190" width="12" height="245" fill="#78350f" rx="2" />
      <ellipse cx="320" cy="215" rx="34" ry="40" fill="#15803d" opacity="0.6" />
      <ellipse cx="320" cy="265" rx="40" ry="44" fill="#166534" opacity="0.55" />
      <path d="M320 175 Q282 215 278 305 M320 175 Q358 215 362 305 M320 205 Q288 245 285 335 M320 205 Q352 245 355 335" stroke="#14532d" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function TreeInspectionIllustration({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="skyGrad2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#f0f9ff" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#skyGrad2)" rx="16" />
      <circle cx="75" cy="75" r="32" fill="#fef08a" />
      <path d="M0 265 Q120 235 240 260 T400 245 L400 400 L0 400 Z" fill="#86efac" />
      <rect x="0" y="300" width="400" height="100" fill="#15803d" />

      {/* Background Trees */}
      <rect x="58" y="210" width="8" height="90" fill="#78350f" />
      <ellipse cx="62" cy="220" rx="22" ry="30" fill="#166534" opacity="0.5" />
      <rect x="336" y="215" width="8" height="85" fill="#78350f" />
      <ellipse cx="340" cy="225" rx="20" ry="28" fill="#166534" opacity="0.5" />

      {/* Main Inspected Tree */}
      <rect x="193" y="95" width="16" height="255" fill="#78350f" rx="2" />
      <ellipse cx="201" cy="135" rx="45" ry="52" fill="#15803d" opacity="0.65" />
      <ellipse cx="201" cy="195" rx="52" ry="52" fill="#166534" opacity="0.55" />
      <path d="M201 90 Q155 140 148 250 M201 90 Q247 140 254 250 M201 135 Q160 185 155 290 M201 135 Q242 185 247 290" stroke="#14532d" strokeWidth="2.5" fill="none" />

      {/* Height Arrow */}
      <line x1="288" y1="98" x2="288" y2="346" stroke="#d97706" strokeWidth="4" />
      <polygon points="288,88 278,104 298,104" fill="#d97706" />
      <polygon points="288,356 278,340 298,340" fill="#d97706" />
      <line x1="274" y1="98" x2="302" y2="98" stroke="#d97706" strokeWidth="3" />
      <line x1="274" y1="346" x2="302" y2="346" stroke="#d97706" strokeWidth="3" />

      {/* Thickness Arrow */}
      <line x1="170" y1="322" x2="232" y2="322" stroke="#d97706" strokeWidth="4" />
      <polygon points="162,322 176,314 176,330" fill="#d97706" />
      <polygon points="240,322 226,314 226,330" fill="#d97706" />

      {/* Inspector / Supervisor */}
      <rect x="112" y="335" width="8" height="24" fill="#1e293b" rx="2" />
      <rect x="123" y="335" width="8" height="24" fill="#1e293b" rx="2" />
      <rect x="108" y="295" width="27" height="44" fill="#c2410c" rx="8" />
      <circle cx="121.5" cy="282" r="11" fill="#fed7aa" />
      <path d="M107 280 Q121.5 264 136 280 Z" fill="#facc15" />
    </svg>
  );
}

export function StackedLogsIllustration({ className = "w-full h-full" }: { className?: string }) {
  const rows = [
    { y: 110, xs: [200] },
    { y: 158, xs: [173, 227] },
    { y: 206, xs: [146, 200, 254] },
    { y: 254, xs: [119, 173, 227, 281] },
    { y: 302, xs: [92, 146, 200, 254, 308] },
  ];

  return (
    <svg viewBox="0 0 400 400" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="400" height="400" fill="#ecfdf5" rx="16" />
      <rect x="0" y="328" width="400" height="72" fill="#a88b68" />
      <ellipse cx="205" cy="358" rx="145" ry="12" fill="#786145" opacity="0.55" />

      {rows.map((row, rIdx) =>
        row.xs.map((cx, cIdx) => (
          <g key={`${rIdx}-${cIdx}`}>
            <circle cx={cx} cy={row.y} r="27" fill="#92400e" stroke="#78350f" strokeWidth="2" />
            <circle cx={cx} cy={row.y} r="20" fill="#b45309" stroke="#92400e" strokeWidth="1.5" />
            <circle cx={cx} cy={row.y} r="12" fill="none" stroke="#92400e" strokeWidth="1.2" />
            <circle cx={cx} cy={row.y} r="3.5" fill="#78350f" />
          </g>
        ))
      )}

      {/* Foreground Horizontal Log */}
      <rect x="28" y="346" width="110" height="22" rx="4" fill="#92400e" stroke="#78350f" strokeWidth="2" />
      <ellipse cx="138" cy="357" rx="5" ry="11" fill="#d97706" stroke="#78350f" strokeWidth="1.5" />
    </svg>
  );
}

export function FencingPolesIllustration({ className = "w-full h-full" }: { className?: string }) {
  const poles = [35, 95, 155, 215, 275, 335, 395];
  return (
    <svg viewBox="0 0 400 440" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="400" height="440" fill="#bae6fd" rx="16" />
      <circle cx="325" cy="80" r="38" fill="#fef9c3" />
      <path d="M0 225 Q100 195 210 220 T400 205 L400 440 L0 440 Z" fill="#86efac" />
      <rect x="0" y="285" width="400" height="155" fill="#15803d" />

      {/* Background trees */}
      <rect x="58" y="160" width="8" height="100" fill="#78350f" />
      <ellipse cx="62" cy="180" rx="22" ry="34" fill="#166534" opacity="0.6" />
      <rect x="336" y="170" width="8" height="90" fill="#78350f" />
      <ellipse cx="340" cy="188" rx="20" ry="30" fill="#166534" opacity="0.6" />

      {/* Fence Wires */}
      <line x1="0" y1="190" x2="400" y2="190" stroke="#334155" strokeWidth="2" />
      <line x1="0" y1="225" x2="400" y2="225" stroke="#334155" strokeWidth="2" />
      <line x1="0" y1="265" x2="400" y2="265" stroke="#334155" strokeWidth="2" />
      <line x1="0" y1="325" x2="400" y2="325" stroke="#334155" strokeWidth="2" />

      {/* Casuarina Fence Poles */}
      {poles.map((x, idx) => (
        <g key={idx}>
          <rect x={x - 8} y="145" width="16" height="255" rx="4" fill="#92400e" stroke="#78350f" strokeWidth="1.5" />
          <ellipse cx={x} cy="145" rx="8" ry="3.5" fill="#b45309" stroke="#78350f" strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}

export function LogTruckIllustration({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="400" height="400" fill="#bae6fd" rx="16" />
      <circle cx="315" cy="70" r="36" fill="#fef9c3" />
      <path d="M0 245 Q130 220 260 240 T400 225 L400 400 L0 400 Z" fill="#86efac" />
      <rect x="0" y="275" width="400" height="125" fill="#15803d" />

      {/* Background Trees */}
      <rect x="44" y="180" width="7" height="90" fill="#78350f" />
      <ellipse cx="47.5" cy="195" rx="22" ry="36" fill="#166534" opacity="0.65" />
      <rect x="350" y="185" width="7" height="85" fill="#78350f" />
      <ellipse cx="353.5" cy="200" rx="20" ry="32" fill="#166534" opacity="0.65" />

      {/* Road */}
      <rect x="0" y="295" width="400" height="65" fill="#334155" />
      <line x1="0" y1="327" x2="400" y2="327" stroke="#f8fafc" strokeWidth="4" strokeDasharray="16 14" />

      {/* Truck Chassis */}
      <rect x="18" y="278" width="235" height="12" fill="#1e293b" rx="2" />
      {/* Truck Cabin */}
      <path d="M248 228 L308 228 L338 265 L338 290 L248 290 Z" fill="#c2410c" rx="4" />
      <polygon points="274,235 304,235 324,260 274,260" fill="#e0f2fe" />
      <rect x="334" y="278" width="14" height="12" fill="#1e293b" rx="2" />

      {/* Loaded Casuarina Logs */}
      {[216, 232, 248, 264].map((y, idx) => (
        <g key={idx}>
          <rect x="26" y={y} width="108" height="14" rx="7" fill="#92400e" stroke="#78350f" strokeWidth="1.5" />
          <rect x="136" y={y} width="108" height="14" rx="7" fill="#92400e" stroke="#78350f" strokeWidth="1.5" />
          <ellipse cx="244" cy={y + 7} rx="3" ry="7" fill="#d97706" />
        </g>
      ))}
      <rect x="24" y="212" width="4" height="68" fill="#1e293b" />
      <rect x="228" y="212" width="4" height="68" fill="#1e293b" />

      {/* Wheels */}
      {[60, 118, 292].map((cx, i) => (
        <g key={i}>
          <circle cx={cx} cy="296" r="24" fill="#0f172a" />
          <circle cx={cx} cy="296" r="10" fill="#94a3b8" />
        </g>
      ))}
    </svg>
  );
}
