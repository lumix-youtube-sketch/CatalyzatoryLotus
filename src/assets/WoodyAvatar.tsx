// Вуди — саркастичный демон с рогами и пламенем
export const WoodyAvatar = ({ size = 120, mood = "sarcastic" }: { size?: number; mood?: "sarcastic" | "smirk" | "angry" }) => {
  const eyeStyle = mood === "angry"
    ? <>
        <path d="M35 44 L55 50 L35 52" fill="#FF4444" />
        <path d="M85 44 L65 50 L85 52" fill="#FF4444" />
        <ellipse cx="45" cy="46" rx="7" ry="5" fill="#2D1A1A" />
        <ellipse cx="75" cy="46" rx="7" ry="5" fill="#2D1A1A" />
        <circle cx="47" cy="45" r="2" fill="#FF6B6B" />
        <circle cx="77" cy="45" r="2" fill="#FF6B6B" />
      </>
    : <>
        <ellipse cx="45" cy="46" rx="7" ry="7" fill="#2D1A1A"/>
        <ellipse cx="75" cy="46" rx="7" ry="7" fill="#2D1A1A"/>
        <circle cx="47" cy="44" r="2.5" fill="#FF4444"/>
        <circle cx="77" cy="44" r="2.5" fill="#FF4444"/>
      </>;

  const mouthPath = mood === "angry"
    ? "M42 70 L60 68 L78 70"
    : mood === "smirk"
    ? "M42 68 Q60 76 78 64"
    : "M42 68 Q60 78 78 68";

  return (
    <svg width={size} height={size} viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="woodyGrad" cx="40%" cy="30%" r="60%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.2)" />
        </radialGradient>
        <linearGradient id="woodyFlame" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#FF4500" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FF0000" stopOpacity="0.3" />
        </linearGradient>
        <filter id="woodyShadow">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.25"/>
        </filter>
      </defs>

      {/* Flames behind */}
      <path d="M20 90 Q25 60 30 75 Q35 50 40 70 Q45 40 50 65" fill="url(#woodyFlame)" opacity="0.7">
        <animate attributeName="d"
          values="M20 90 Q25 60 30 75 Q35 50 40 70 Q45 40 50 65;M20 90 Q25 55 30 70 Q35 45 40 65 Q45 35 50 60;M20 90 Q25 60 30 75 Q35 50 40 70 Q45 40 50 65"
          dur="1.5s" repeatCount="indefinite"/>
      </path>
      <path d="M70 65 Q75 40 80 60 Q85 35 90 55 Q95 30 100 60" fill="url(#woodyFlame)" opacity="0.6">
        <animate attributeName="d"
          values="M70 65 Q75 40 80 60 Q85 35 90 55 Q95 30 100 60;M70 65 Q75 35 80 55 Q85 30 90 50 Q95 25 100 55;M70 65 Q75 40 80 60 Q85 35 90 55 Q95 30 100 60"
          dur="1.8s" repeatCount="indefinite"/>
      </path>

      {/* Horns */}
      <path d="M30 45 Q20 20 15 5" stroke="#8B3A00" strokeWidth="10" fill="none" strokeLinecap="round"/>
      <path d="M30 45 Q20 20 15 5" stroke="#FF6B00" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.5"/>
      <path d="M90 45 Q100 20 105 5" stroke="#8B3A00" strokeWidth="10" fill="none" strokeLinecap="round"/>
      <path d="M90 45 Q100 20 105 5" stroke="#FF6B00" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.5"/>

      {/* Face */}
      <circle cx="60" cy="60" r="42" fill="#C4451A" filter="url(#woodyShadow)"/>
      <circle cx="60" cy="60" r="42" fill="url(#woodyGrad)"/>
      {/* Highlight */}
      <ellipse cx="45" cy="40" rx="18" ry="12" fill="rgba(255,255,255,0.08)" transform="rotate(-15, 45, 40)"/>

      {/* Eyes */}
      {eyeStyle}

      {/* Eyebrows */}
      <path d="M35 38 Q45 34 55 38" stroke="#5C1A00" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M65 38 Q75 34 85 38" stroke="#5C1A00" strokeWidth="2.5" fill="none" strokeLinecap="round"/>

      {/* Nose */}
      <ellipse cx="60" cy="60" rx="5" ry="4" fill="#8B3010"/>
      <ellipse cx="58" cy="59" rx="2" ry="1.5" fill="rgba(255,255,255,0.15)"/>

      {/* Mouth */}
      <path d={mouthPath} stroke="#8B3010" strokeWidth="2.5" fill={mood === "smirk" ? "#5C1A00" : "none"} strokeLinecap="round"/>

      {/* Fangs */}
      <path d="M50 72 L52 78 L54 72" fill="white"/>
      <path d="M66 72 L68 78 L70 72" fill="white"/>

      {/* Cheek shadows */}
      <ellipse cx="32" cy="60" rx="6" ry="10" fill="#8B3010" opacity="0.3"/>
      <ellipse cx="88" cy="60" rx="6" ry="10" fill="#8B3010" opacity="0.3"/>

      {/* Tail */}
      <path d="M95 90 Q110 95 105 110 Q115 120 108 125" stroke="#C4451A" strokeWidth="7" fill="none" strokeLinecap="round">
        <animateTransform attributeName="transform" type="rotate" values="0 95 90;5 95 90;0 95 90;-3 95 90;0 95 90" dur="2s" repeatCount="indefinite"/>
      </path>
      {/* Tail flame tip */}
      <path d="M108 125 L115 122 L112 128 Z" fill="#FF6B00">
        <animate attributeName="fill-opacity" values="1;0.7;1" dur="0.5s" repeatCount="indefinite"/>
      </path>

      {/* Collar */}
      <path d="M35 100 Q60 110 85 100 Q60 108 35 100" fill="#2D1A1A"/>
    </svg>
  );
};