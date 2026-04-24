// Lotus — beautiful, clean lotus flower SVG
// Petals naturally point upward (in SVG, ellipse major axis = y-axis)

interface LotusLogoProps {
  size?: number;
  animated?: boolean;
  phase?: "intro" | "idle";
}

export function LotusLogo({ size = 120, animated = true, phase = "idle" }: LotusLogoProps) {
  // Each ellipse is rotated to point outward from center.
  // In SVG: 0° rotation = major axis points up (−y).
  // Petal i: (i × 120°)
  const outerAngles = [0, 120, 240];   // top, bottom-right, bottom-left
  const midAngles  = [60, 180, 300];   // right, bottom, left
  const innerAngles = [30, 150, 270];  // between outer and mid

  return (
    <svg
      width={size}
      height={size}
      viewBox="-80 -80 160 160"
      xmlns="http://www.w3.org/2000/svg"
      style={{ overflow: "visible" }}
    >
      <defs>
        <radialGradient id="pgOuter" cx="50%" cy="100%" r="80%">
          <stop offset="0%" stopColor="#A8D5BA" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#6BCB77" stopOpacity="0.75" />
        </radialGradient>
        <radialGradient id="pgMid" cx="50%" cy="100%" r="75%">
          <stop offset="0%" stopColor="#D4CCE8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#C4B5E0" stopOpacity="0.8" />
        </radialGradient>
        <radialGradient id="pgInner" cx="50%" cy="100%" r="70%">
          <stop offset="0%" stopColor="#F5D5E0" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#E8B4C4" stopOpacity="0.85" />
        </radialGradient>
        <radialGradient id="pgCenter" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFE8A0" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FFD93D" stopOpacity="0.85" />
        </radialGradient>
        <filter id="lotusShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="5" floodColor="#2D2A26" floodOpacity="0.1" />
        </filter>
        <filter id="centerGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer petals (large, sage green) */}
      {outerAngles.map((angle, i) => (
        <ellipse
          key={`o${i}`}
          cx="0" cy="-52"
          rx="26" ry="44"
          fill="url(#pgOuter)"
          transform={`rotate(${angle})`}
          filter="url(#lotusShadow)"
        />
      ))}

      {/* Middle petals (lavender) */}
      {midAngles.map((angle, i) => (
        <ellipse
          key={`m${i}`}
          cx="0" cy="-46"
          rx="21" ry="37"
          fill="url(#pgMid)"
          transform={`rotate(${angle})`}
          opacity="0.92"
        />
      ))}

      {/* Inner petals (soft rose) */}
      {innerAngles.map((angle, i) => (
        <ellipse
          key={`i${i}`}
          cx="0" cy="-40"
          rx="16" ry="30"
          fill="url(#pgInner)"
          transform={`rotate(${angle})`}
          opacity="0.9"
        />
      ))}

      {/* Center */}
      <g filter="url(#centerGlow)">
        <circle cx="0" cy="0" r="22" fill="url(#pgCenter)" />
        <circle cx="0" cy="0" r="16" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="0.5" />
        <circle cx="-4" cy="-4" r="5" fill="rgba(255,255,255,0.3)" />
        {/* Tiny stamens */}
        {Array.from({ length: 8 }, (_, i) => {
          const rad = (i / 8) * Math.PI * 2;
          return (
            <circle
              key={i}
              cx={Math.sin(rad) * 9}
              cy={-Math.cos(rad) * 9}
              r="1.5"
              fill="rgba(255,220,120,0.7)"
            />
          );
        })}
      </g>

      {/* Ambient sparkles */}
      {animated && phase === "idle" && (
        <>
          <circle cx="-44" cy="-58" r="2" fill="rgba(196,181,224,0.5)" style={{ animation: "sparkle 3s ease-in-out infinite", animationDelay: "0s" }} />
          <circle cx="40" cy="-54" r="1.5" fill="rgba(107,203,119,0.5)" style={{ animation: "sparkle 3s ease-in-out infinite", animationDelay: "1s" }} />
          <circle cx="46" cy="22" r="1.5" fill="rgba(255,217,61,0.5)" style={{ animation: "sparkle 3s ease-in-out infinite", animationDelay: "2s" }} />
          <circle cx="-38" cy="28" r="1" fill="rgba(196,181,224,0.4)" style={{ animation: "sparkle 3s ease-in-out infinite", animationDelay: "0.5s" }} />
        </>
      )}
    </svg>
  );
}

// ─── Splash Screen ─────────────────────────────────────────────────────────────
export function SplashScreen({ onComplete }: { onComplete?: () => void }) {
  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "linear-gradient(160deg, #FAF9F7 0%, #F4F1ED 60%, #EDE9E3 100%)",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}
    >
      {/* Lotus */}
      <div style={{
        marginBottom: "16px",
        animation: "splash-fade-in 0.8s cubic-bezier(0.16,1,0.3,1) forwards",
      }}>
        <LotusLogo size={130} animated phase="idle" />
      </div>

      {/* Title */}
      <h1 style={{
        fontFamily: "Manrope, sans-serif",
        fontWeight: 800,
        fontSize: "2.4rem",
        color: "#2D2A26",
        letterSpacing: "-0.02em",
        marginBottom: "4px",
        animation: "splash-slide-up 0.6s ease-out 0.3s both",
      }}>
        Lotus
      </h1>

      {/* Tagline */}
      <p style={{
        fontFamily: "Manrope, sans-serif",
        fontSize: "0.9rem",
        color: "#8A8580",
        marginBottom: "40px",
        animation: "splash-slide-up 0.6s ease-out 0.5s both",
      }}>
        Твой дневник продуктивности
      </p>

      {/* Progress bar */}
      <div style={{
        width: "160px", height: "3px",
        background: "#EAE7E2", borderRadius: "2px", overflow: "hidden",
        animation: "splash-slide-up 0.6s ease-out 0.7s both",
      }}>
        <div style={{
          height: "100%", width: "100%",
          background: "linear-gradient(90deg, #7DC98F, #C4B5E0)",
          borderRadius: "2px",
          animation: "progress-fill 2.2s ease-in-out forwards",
        }} />
      </div>

      <style>{`
        @keyframes splash-fade-in {
          from { opacity: 0; transform: scale(0.85); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes splash-slide-up {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes progress-fill {
          0%   { width: 0%; }
          100% { width: 100%; }
        }
        @keyframes sparkle {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50%       { opacity: 1;   transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
}

// ─── Lotus Intro (for onboarding) ─────────────────────────────────────────────
export function LotusIntro({ onDone }: { onDone: () => void }) {
  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 9998,
        background: "linear-gradient(160deg, #FAF9F7 0%, #F4F1ED 60%, #EDE9E3 100%)",
        display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column",
      }}
    >
      <div style={{ marginBottom: "16px", animation: "intro-bloom 1s cubic-bezier(0.34,1.56,0.64,1) both" }}>
        <LotusLogo size={160} animated phase="idle" />
      </div>

      <h1 style={{
        fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: "3rem",
        color: "#2D2A26", letterSpacing: "-0.03em", marginBottom: "10px",
        animation: "splash-slide-up 0.6s ease-out 0.5s both",
      }}>
        Lotus
      </h1>

      <p style={{
        fontFamily: "Manrope, sans-serif", fontSize: "1rem",
        color: "#8A8580", marginBottom: "40px",
        animation: "splash-slide-up 0.6s ease-out 0.7s both",
      }}>
        Поможет тебе расти каждый день
      </p>

      {/* Feature pills */}
      <div style={{
        display: "flex", gap: "10px", flexWrap: "wrap" as const,
        justifyContent: "center", maxWidth: "460px", padding: "0 24px",
        marginBottom: "36px",
        animation: "splash-slide-up 0.6s ease-out 0.9s both",
      }}>
        {[
          { icon: "✓", text: "Задачи и привычки", color: "#7DC98F" },
          { icon: "◎", text: "ИИ-ассистент", color: "#C4B5E0" },
          { icon: "◈", text: "Аналитика прогресса", color: "#7AAFCA" },
        ].map((item) => (
          <div
            key={item.text}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "10px 18px",
              background: "#FFFFFF",
              borderRadius: "100px",
              border: "1px solid #EAE7E2",
              boxShadow: "0 2px 8px rgba(45,42,38,0.06)",
            }}
          >
            <span style={{ fontSize: "14px" }}>{item.icon}</span>
            <span style={{ fontSize: "13px", fontWeight: 600, color: "#2D2A26" }}>{item.text}</span>
          </div>
        ))}
      </div>

      {/* CTA */}
      <button
        onClick={onDone}
        style={{
          padding: "14px 36px", fontSize: "15px", fontWeight: 700,
          background: "linear-gradient(135deg, #7DC98F, #6BCB77)",
          color: "#FFFFFF", border: "none", borderRadius: "16px",
          cursor: "pointer", boxShadow: "0 4px 16px rgba(107,203,119,0.35)",
          transition: "transform 0.15s, box-shadow 0.15s",
          animation: "splash-slide-up 0.6s ease-out 1.2s both",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(107,203,119,0.45)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(107,203,119,0.35)"; }}
      >
        Начать путь →
      </button>

      <style>{`
        @keyframes intro-bloom {
          0%   { opacity: 0; transform: scale(0.3); }
          60%  { opacity: 1; transform: scale(1.08); }
          80%  { transform: scale(0.97); }
          100% { transform: scale(1); }
        }
        @keyframes splash-slide-up {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
