import React from 'react';

interface MedicalSectionBackgroundProps {
  variant?: 'wave' | 'crosses' | 'ice' | 'clean';
}

/**
 * Shared light-healthcare backdrop layer matching the subtle medical waves,
 * low-opacity crosses, and clean ECG accent system across pages and sections.
 */
export const MedicalSectionBackground: React.FC<MedicalSectionBackgroundProps> = ({
  variant = 'wave',
}) => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
      {variant === 'wave' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-br from-[#F7F9FC] via-[#FFFFFF] to-[#EAF4FC]" />
          <svg
            className="absolute inset-0 w-full h-full opacity-90"
            preserveAspectRatio="none"
            viewBox="0 0 1440 720"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0,480 C360,390 720,560 1440,340 L1440,720 L0,720 Z"
              fill="#DCEFFA"
              fillOpacity="0.42"
            />
            <path
              d="M0,560 C420,470 920,620 1440,420 L1440,720 L0,720 Z"
              fill="#CFE8FA"
              fillOpacity="0.28"
            />
            {/* Delicate medical crosses */}
            <g transform="translate(1060, 145)" fill="#DCEFFA" opacity="0.75">
              <rect x="11" y="0" width="8" height="30" rx="2.5" />
              <rect x="0" y="11" width="30" height="8" rx="2.5" />
            </g>
            <g transform="translate(1285, 85)" stroke="#BFDFF5" strokeWidth="1.5" fill="none" opacity="0.65">
              <path d="M22,0 H42 V22 H64 V42 H42 V64 H22 V42 H0 V22 H22 Z" />
            </g>
            <g transform="translate(1225, 225)" fill="#DCEFFA" opacity="0.65">
              <rect x="10" y="0" width="8" height="28" rx="2" />
              <rect x="0" y="10" width="28" height="8" rx="2" />
            </g>
            <g transform="translate(945, 420)" fill="#E4F1FB" opacity="0.75">
              <rect x="8" y="0" width="6" height="22" rx="2" />
              <rect x="0" y="8" width="22" height="6" rx="2" />
            </g>
            {/* Subtle ECG line on right side */}
            <path
              d="M840,360 L1020,360 L1030,360 L1038,348 L1046,374 L1056,312 L1068,408 L1076,348 L1084,360 L1260,360"
              stroke="#93C5FD"
              strokeOpacity="0.45"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </>
      )}

      {variant === 'crosses' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-[#FFFFFF] via-[#F9FBFD] to-[#F7F9FC]" />
          <svg
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
            viewBox="0 0 1440 720"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="1320" cy="110" r="240" fill="#DCEFFA" fillOpacity="0.28" />
            <circle cx="100" cy="610" r="210" fill="#DCEFFA" fillOpacity="0.22" />
            <g transform="translate(115, 95)" stroke="#CFE6F7" strokeWidth="1.4" fill="none" opacity="0.7">
              <path d="M16,0 H30 V16 H46 V30 H30 V46 H16 V30 H0 V16 H16 Z" />
            </g>
            <g transform="translate(1280, 520)" fill="#DCEFFA" opacity="0.6">
              <rect x="11" y="0" width="8" height="30" rx="2.5" />
              <rect x="0" y="11" width="30" height="8" rx="2.5" />
            </g>
          </svg>
        </>
      )}

      {variant === 'ice' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-tr from-[#EFF6FB] via-[#F7F9FC] to-[#FFFFFF]" />
          <svg
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
            viewBox="0 0 1440 720"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0,180 C440,60 980,260 1440,90 L1440,0 L0,0 Z"
              fill="#DCEFFA"
              fillOpacity="0.32"
            />
            <g transform="translate(80, 180)" fill="#DCEFFA" opacity="0.65">
              <rect x="9" y="0" width="7" height="25" rx="2" />
              <rect x="0" y="9" width="25" height="7" rx="2" />
            </g>
            <g transform="translate(1310, 260)" stroke="#C6E3F8" strokeWidth="1.3" fill="none" opacity="0.65">
              <path d="M14,0 H26 V14 H40 V26 H26 V40 H14 V26 H0 V14 H14 Z" />
            </g>
          </svg>
        </>
      )}

      {variant === 'clean' && (
        <div className="absolute inset-0 bg-[#F7F9FC]" />
      )}
    </div>
  );
};
