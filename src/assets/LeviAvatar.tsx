// Лёви — милый круглый персонаж с 3D-стилем
export const LeviAvatar = ({ size = 120, mood = "happy" }: { size?: number; mood?: "happy" | "neutral" | "sad" }) => {
  const eyeY = mood === "sad" ? 48 : 46;
  const mouth = mood === "sad"
    ? <path d="M45 70 Q60 62 75 70" stroke="#2D4A3E" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    : mood === "neutral"
    ? <path d="M45 68 Q60 72 75 68" stroke="#2D4A3E" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    : <path d="M45 65 Q60 76 75 65" stroke="#2D4A3E" strokeWidth="2.5" fill="none" strokeLinecap="round"/>;

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="leviGrad" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.08)" />
        </radialGradient>
        <radialGradient id="leviEar" cx="40%" cy="30%" r="60%">
          <stop offset="0%" stopColor="#B8E5CA" />
          <stop offset="100%" stopColor="#8BC4A0" />
        </radialGradient>
        <filter id="leviShadow">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.15"/>
        </filter>
        <filter id="leviGlow">
          <feGaussianBlur stdDeviation="1" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* Ears - более объёмные */}
      <ellipse cx="28" cy="35" rx="14" ry="18" fill="url(#leviEar)" filter="url(#leviShadow)"/>
      <ellipse cx="28" cy="35" rx="9" ry="12" fill="#8BC4A0"/>
      <ellipse cx="23" cy="32" rx="4" ry="5" fill="rgba(255,255,255,0.3)"/>
      <ellipse cx="92" cy="35" rx="14" ry="18" fill="url(#leviEar)" filter="url(#leviShadow)"/>
      <ellipse cx="92" cy="35" rx="9" ry="12" fill="#8BC4A0"/>
      <ellipse cx="87" cy="32" rx="4" ry="5" fill="rgba(255,255,255,0.3)"/>

      {/* Body - 3D-эффект */}
      <circle cx="60" cy="60" r="46" fill="#A8D5BA" filter="url(#leviShadow)"/>
      <circle cx="60" cy="60" r="46" fill="url(#leviGrad)"/>
      {/* Highlight */}
      <ellipse cx="45" cy="40" rx="20" ry="15" fill="rgba(255,255,255,0.15)" transform="rotate(-20, 45, 40)"/>

      {/* Eyes - выразительные */}
      <ellipse cx="44" cy={eyeY} rx="7" ry="8" fill="#2D4A3E"/>
      <ellipse cx="76" cy={eyeY} rx="7" ry="8" fill="#2D4A3E"/>
      {/* Eye shine */}
      <circle cx="47" cy={eyeY - 2} r="2.5" fill="white"/>
      <circle cx="79" cy={eyeY - 2} r="2.5" fill="white"/>
      <circle cx="45" cy={eyeY + 2} r="1" fill="rgba(255,255,255,0.3)"/>
      <circle cx="77" cy={eyeY + 2} r="1" fill="rgba(255,255,255,0.3)"/>

      {/* Nose */}
      <ellipse cx="60" cy="60" rx="6" ry="4" fill="#2D4A3E"/>
      <ellipse cx="58" cy="59" rx="2" ry="1.5" fill="rgba(255,255,255,0.2)"/>

      {/* Mouth */}
      {mouth}

      {/* Cheeks */}
      <circle cx="32" cy="58" r="8" fill="#FF9BAB" opacity="0.3" />
      <circle cx="88" cy="58" r="8" fill="#FF9BAB" opacity="0.3" />

      {/* Tail */}
      <path d="M100 80 Q115 70 112 55" stroke="#A8D5BA" strokeWidth="8" fill="none" strokeLinecap="round"/>
      <path d="M100 80 Q115 70 112 55" stroke="rgba(255,255,255,0.2)" strokeWidth="3" fill="none" strokeLinecap="round"/>
    </svg>
  );
};
