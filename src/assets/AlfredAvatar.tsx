// Альфред — элегантный дворецкий
export const AlfredAvatar = ({ size = 120, mood = "neutral" }: { size?: number; mood?: "happy" | "neutral" | "sad" }) => {
  const eyeY = mood === "sad" ? 68 : 66;
  const mouthPath = mood === "happy" ? "M45 85 Q60 92 75 85" : mood === "sad" ? "M45 90 Q60 83 75 90" : "M45 87 Q60 85 75 87";
  const browY = mood === "sad" ? 58 : 60;

  return (
    <svg width={size} height={size} viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="alfredHat" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2C3E50" />
          <stop offset="100%" stopColor="#1A252F" />
        </linearGradient>
        <linearGradient id="alfredFace" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDF6E3" />
          <stop offset="100%" stopColor="#F5E6D3" />
        </linearGradient>
        <radialGradient id="alfredGlow" cx="50%" cy="30%" r="60%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        <filter id="alfredShadow">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.15"/>
        </filter>
      </defs>

      {/* Top hat - более элегантный */}
      <ellipse cx="60" cy="35" rx="28" ry="5" fill="url(#alfredHat)" filter="url(#alfredShadow)"/>
      <rect x="32" y="10" width="56" height="26" rx="3" fill="url(#alfredHat)" filter="url(#alfredShadow)"/>
      <rect x="32" y="10" width="56" height="26" rx="3" fill="url(#alfredGlow)" opacity="0.3"/>
      {/* Hat band - золотая лента */}
      <rect x="32" y="30" width="56" height="6" fill="#C9A227"/>
      <rect x="32" y="30" width="56" height="6" fill="url(#alfredGlow)" opacity="0.5"/>
      {/* Hat shine */}
      <ellipse cx="48" cy="18" rx="8" ry="3" fill="rgba(255,255,255,0.15)" transform="rotate(-15, 48, 18)"/>

      {/* Face */}
      <ellipse cx="60" cy="75" rx="30" ry="28" fill="url(#alfredFace)" filter="url(#alfredShadow)"/>
      <ellipse cx="60" cy="75" rx="30" ry="28" fill="url(#alfredGlow)" opacity="0.5"/>

      {/* Eyes */}
      <ellipse cx="48" cy={eyeY} rx="5" ry="5" fill="#2C3E50"/>
      <ellipse cx="72" cy={eyeY} rx="5" ry="5" fill="#2C3E50"/>
      {/* Eye highlights */}
      <circle cx="50" cy={eyeY - 1} r="1.5" fill="white"/>
      <circle cx="74" cy={eyeY - 1} r="1.5" fill="white"/>

      {/* Eyebrows - выразительные */}
      <path d={`M40 ${browY} Q48 ${browY - 3} 54 ${browY}`} stroke="#2C3E50" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d={`M66 ${browY} Q72 ${browY - 3} 80 ${browY}`} stroke="#2C3E50" strokeWidth="2" fill="none" strokeLinecap="round"/>

      {/* Monocle - более элегантный */}
      <circle cx="72" cy={eyeY} r="9" fill="none" stroke="#C9A227" strokeWidth="1.5"/>
      <circle cx="72" cy={eyeY} r="9" fill="rgba(255,255,255,0.1)"/>
      <path d="M81 66 Q88 75 84 88" stroke="#C9A227" strokeWidth="1" fill="none"/>

      {/* Nose */}
      <path d="M58 74 L60 80 L62 74" fill="#E8D5C4" stroke="#D4C4B0" strokeWidth="0.5"/>

      {/* Mouth */}
      <path d={mouthPath} stroke="#8B7355" strokeWidth="2" fill="none" strokeLinecap="round"/>

      {/* Chin - аккуратный */}
      <path d="M48 98 Q60 102 72 98" stroke="#E8D5C4" strokeWidth="2" fill="none" opacity="0.5"/>

      {/* Bow tie */}
      <g transform="translate(60, 105)">
        <path d="M-10 -5 L0 0 L10 -5 L0 10 Z" fill="#1A252F"/>
        <path d="M-10 5 L0 0 L10 5 L0 10 Z" fill="#1A252F"/>
        <circle cx="0" cy="0" r="3" fill="#C9A227"/>
        <ellipse cx="-5" cy="-2" rx="3" ry="1.5" fill="rgba(255,255,255,0.2)"/>
        <ellipse cx="5" cy="-2" rx="3" ry="1.5" fill="rgba(255,255,255,0.2)"/>
      </g>

      {/* Collar hint */}
      <path d="M40 108 Q60 115 80 108" stroke="#F5E6D3" strokeWidth="8" fill="none" strokeLinecap="round"/>
      <path d="M40 108 Q60 115 80 108" stroke="#1A252F" strokeWidth="2" fill="none" strokeLinecap="round"/>
    </svg>
  );
};
