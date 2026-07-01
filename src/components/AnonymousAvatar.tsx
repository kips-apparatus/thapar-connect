// src/components/AnonymousAvatar.tsx
// Stylish ghost/shadow avatar for anonymous posts
export default function AnonymousAvatar({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0 }}
    >
      {/* Background circle */}
      <circle cx="20" cy="20" r="20" fill="url(#anonGrad)" />
      {/* Ghost body */}
      <path
        d="M13 24C13 18.477 16.134 14 20 14C23.866 14 27 18.477 27 24V31C27 31 25.5 29.5 24 31C22.5 32.5 21.5 30.5 20 31C18.5 31.5 17.5 32.5 16 31C14.5 29.5 13 31 13 31V24Z"
        fill="white"
        fillOpacity="0.9"
      />
      {/* Ghost eyes */}
      <circle cx="17.5" cy="22" r="2" fill="url(#eyeGrad)" />
      <circle cx="22.5" cy="22" r="2" fill="url(#eyeGrad)" />
      {/* Shine dots in eyes */}
      <circle cx="18.2" cy="21.3" r="0.6" fill="white" fillOpacity="0.8" />
      <circle cx="23.2" cy="21.3" r="0.6" fill="white" fillOpacity="0.8" />
      {/* Subtle glow rings */}
      <circle cx="20" cy="20" r="19" stroke="white" strokeOpacity="0.15" strokeWidth="1" />

      <defs>
        <radialGradient id="anonGrad" cx="50%" cy="35%" r="65%" fx="50%" fy="35%">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#3b0764" />
        </radialGradient>
        <radialGradient id="eyeGrad" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#581c87" />
        </radialGradient>
      </defs>
    </svg>
  );
}
