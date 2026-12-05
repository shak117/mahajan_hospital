import React from 'react';

interface Hero3DFallbackProps {
  /** Enable restrained ambient glow only when reduced-motion is not requested */
  animateSubtle?: boolean;
  /** Show static knee vector when live 3D WebGL canvas is not active (mobile / reduced-motion / fallback) */
  showStaticKnee?: boolean;
}

/**
 * Deep-navy medical-tech backdrop (#061D38 / #03172D / #0B3152 / #008EDB / #C9EAF7 / #75349A):
 * - Deep navy gradient & vignette
 * - Luminous cyan-blue radial glow behind the knee
 * - Flowing luminous cyan wave ribbons near the bottom
 * - Subtle dotted particle texture near lower corners
 * - Fine curved technical alignment lines & optical glints
 */
export const Hero3DFallback: React.FC<Hero3DFallbackProps> = ({
  animateSubtle = false,
  showStaticKnee = true,
}) => {
  return (
    <div
      className="absolute inset-0 w-full h-full z-0 overflow-hidden bg-[#061D38] pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* 1. Deep navy base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 71% 48%, rgba(0, 142, 219, 0.34) 0%, rgba(11, 49, 82, 0.88) 38%, #061D38 68%, #03172D 100%)',
        }}
      />

      {/* 2. Cyan-blue radial halo behind the right-side knee */}
      <div
        className={`absolute right-[-2%] sm:right-[4%] top-[48%] -translate-y-1/2 w-[380px] h-[380px] sm:w-[580px] sm:h-[580px] rounded-full bg-[#008EDB]/28 blur-3xl ${
          animateSubtle ? 'animate-pulse' : ''
        }`}
      />
      <div className="absolute right-[8%] sm:right-[12%] top-[48%] -translate-y-1/2 w-[250px] h-[250px] sm:w-[340px] sm:h-[340px] rounded-full bg-[#38BDF8]/18 blur-2xl" />

      {/* 3-6. Luminous curved bottom light ribbons, lower corner dotted particle matrices & subtle technical lines */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="heroMicroDotsFine" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.95" fill="#7DD3FC" fillOpacity="0.45" />
            <circle cx="8" cy="7" r="0.65" fill="#C9EAF7" fillOpacity="0.32" />
          </pattern>
          <radialGradient id="cornerDotMaskLeft" cx="12%" cy="88%" r="42%">
            <stop offset="0%" stopColor="white" stopOpacity="0.95" />
            <stop offset="55%" stopColor="white" stopOpacity="0.35" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cornerDotMaskRight" cx="88%" cy="86%" r="36%">
            <stop offset="0%" stopColor="white" stopOpacity="0.7" />
            <stop offset="60%" stopColor="white" stopOpacity="0.22" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="heroCornerDotsMask">
            <rect x="0" y="0" width="1440" height="900" fill="url(#cornerDotMaskLeft)" />
            <rect x="0" y="0" width="1440" height="900" fill="url(#cornerDotMaskRight)" />
          </mask>

          <linearGradient id="ribbonCoreA" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#008EDB" stopOpacity="0.15" />
            <stop offset="28%" stopColor="#38BDF8" stopOpacity="0.65" />
            <stop offset="62%" stopColor="#008EDB" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#C9EAF7" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="ribbonCoreB" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.5" />
            <stop offset="45%" stopColor="#008EDB" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="arcRimGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#C9EAF7" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#008EDB" stopOpacity="0.45" />
          </linearGradient>
          <filter id="softCyanGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle dotted particle texture near lower corners */}
        <rect
          x="0"
          y="0"
          width="1440"
          height="900"
          fill="url(#heroMicroDotsFine)"
          mask="url(#heroCornerDotsMask)"
        />

        {/* Restrained outer cyan technical arc halo framing the knee */}
        <g opacity="0.55">
          <path
            d="M 852,225 A 255,255 0 0,0 852,650"
            stroke="url(#arcRimGlow)"
            strokeWidth="1.2"
          />
          <path
            d="M 1192,235 A 255,255 0 0,1 1192,640"
            stroke="#008EDB"
            strokeOpacity="0.38"
            strokeWidth="1"
          />
          {/* Tiny radial glint node matching optical highlight */}
          <circle cx="803" cy="340" r="3" fill="#C9EAF7" fillOpacity="0.7" />
          <circle cx="803" cy="340" r="10" fill="#38BDF8" fillOpacity="0.18" />
          <circle cx="1220" cy="542" r="2.8" fill="#C9EAF7" fillOpacity="0.65" />
          <circle cx="1220" cy="542" r="9" fill="#38BDF8" fillOpacity="0.18" />
        </g>

        {/* Very subtle medical measurement lines */}
        <g stroke="#C9EAF7" strokeOpacity="0.07" strokeWidth="0.75">
          <line x1="760" y1="115" x2="1380" y2="115" strokeDasharray="3 8" />
          <line x1="760" y1="775" x2="1380" y2="775" strokeDasharray="3 8" />
          <line x1="1350" y1="150" x2="1350" y2="730" strokeDasharray="2 10" />
        </g>

        {/* Smooth flowing luminous blue wave ribbons near bottom */}
        <path
          d="M-60,605 C260,715 560,825 980,750 C1180,714 1340,615 1490,515"
          stroke="#008EDB"
          strokeOpacity="0.24"
          strokeWidth="18"
          filter="url(#softCyanGlow)"
        />
        <path
          d="M-60,605 C260,715 560,825 980,750 C1180,714 1340,615 1490,515"
          stroke="url(#ribbonCoreA)"
          strokeWidth="2"
        />
        <path
          d="M-40,742 C320,830 740,860 1160,735 C1310,690 1405,645 1490,600"
          stroke="#008EDB"
          strokeOpacity="0.18"
          strokeWidth="12"
          filter="url(#softCyanGlow)"
        />
        <path
          d="M-40,742 C320,830 740,860 1160,735 C1310,690 1405,645 1490,600"
          stroke="url(#ribbonCoreB)"
          strokeWidth="1.4"
        />
      </svg>

      {/* Static anatomical knee vector fallback shown cleanly on mobile / reduced-motion / non-WebGL */}
      {showStaticKnee && (
        <svg
          className="absolute right-[-6%] sm:right-[4%] top-1/2 -translate-y-1/2 h-[78%] max-h-[640px] w-auto opacity-40 sm:opacity-45"
          viewBox="0 0 360 540"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="boneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5EFE4" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#C4AD8B" stopOpacity="0.52" />
            </linearGradient>
            <linearGradient id="cartGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C9EAF7" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#008EDB" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <path d="M 75,295 A 130,130 0 0,1 145,140" stroke="#008EDB" strokeWidth="1.3" strokeOpacity="0.65" />
          <path d="M 290,260 A 135,135 0 0,1 225,405" stroke="#C9EAF7" strokeWidth="1.1" strokeOpacity="0.45" />
          <path
            d="M 150,15 C 150,95 130,150 112,195 C 96,232 104,262 136,262 C 154,262 168,244 182,244 C 196,244 210,262 228,262 C 258,262 266,232 250,195 C 232,150 220,95 224,15 Z"
            fill="url(#boneGrad)"
          />
          <path
            d="M 118,228 C 132,262 162,266 182,248 C 202,266 232,262 246,228 C 228,248 202,242 182,226 C 162,242 136,248 118,228 Z"
            fill="url(#cartGrad)"
          />
          <ellipse cx="145" cy="274" rx="30" ry="9" fill="#DDB4C0" fillOpacity="0.88" />
          <ellipse cx="218" cy="274" rx="30" ry="9" fill="#DDB4C0" fillOpacity="0.88" />
          <path d="M 164,250 L 200,295" stroke="#F4F7FB" strokeWidth="8" strokeLinecap="round" strokeOpacity="0.9" />
          <path d="M 200,250 L 164,295" stroke="#DDE8F4" strokeWidth="8" strokeLinecap="round" strokeOpacity="0.8" />
          <path
            d="M 110,292 C 110,320 135,345 144,395 L 152,525 L 222,525 L 226,395 C 234,345 256,320 256,292 Z"
            fill="url(#boneGrad)"
          />
          <path d="M 112,350 L 122,525 L 136,525 L 128,350 Z" fill="url(#boneGrad)" fillOpacity="0.78" />
          <ellipse cx="242" cy="222" rx="22" ry="27" fill="#F2E9DA" fillOpacity="0.94" />
        </svg>
      )}

      {/* Subtle bottom wave fill grounding hero transition */}
      <svg
        className="absolute inset-x-0 bottom-0 w-full h-36 opacity-35"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="heroWaveBottomFill" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#008EDB" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#0B3152" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#008EDB" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <path
          d="M0,108 Q420,48 860,114 T1440,70 L1440,160 L0,160 Z"
          fill="url(#heroWaveBottomFill)"
        />
      </svg>

      {/* 7. Gentle vignette for depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 55%, rgba(3, 23, 45, 0.56) 100%)',
        }}
      />
    </div>
  );
};
