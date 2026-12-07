import React from 'react';

/**
 * Atmospheric nocturnal gothic castle & library sanctuary backdrop.
 * Pure vector/CSS atmospheric layering: moonlit clouds, distant mountain ridges,
 * gothic spires with warm amber windows, subtle floating candlelight, and right-side
 * stone archway + brass armillary sphere silhouette.
 */
export const CastleHeroBackdrop: React.FC<{ isLight?: boolean }> = ({ isLight }) => {
  if (isLight) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-25"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 74% 18%, rgba(158, 123, 62, 0.28), transparent 45%), linear-gradient(180deg, rgba(231, 222, 201, 0.6) 0%, rgba(247, 242, 231, 0.95) 62%)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Night Sky Base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 48% at 72% 16%, rgba(44, 54, 79, 0.72) 0%, rgba(23, 30, 43, 0.85) 45%, rgba(17, 19, 24, 0.98) 85%)',
        }}
      />

      {/* Main Architectural & Moonlit Mountain Scene */}
      <svg
        viewBox="0 0 1440 620"
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-x-0 top-0 h-[540px] w-full opacity-95"
      >
        <defs>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F5E6C4" stopOpacity="0.96" />
            <stop offset="32%" stopColor="#DFC693" stopOpacity="0.72" />
            <stop offset="65%" stopColor="#987546" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#171E2B" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="moonCore" cx="42%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#FAF0DA" />
            <stop offset="70%" stopColor="#DFC492" />
            <stop offset="100%" stopColor="#B8965E" />
          </radialGradient>
          <radialGradient id="candleGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F4CA7B" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#C49A55" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#C49A55" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="mountainFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D2332" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#111318" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="mountainNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#161922" />
            <stop offset="100%" stopColor="#111318" />
          </linearGradient>
          <linearGradient id="castleStone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#262A36" />
            <stop offset="55%" stopColor="#1A1D26" />
            <stop offset="100%" stopColor="#12141A" />
          </linearGradient>
          <linearGradient id="mistBand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2A3347" stopOpacity="0" />
            <stop offset="50%" stopColor="#2B3347" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#111318" stopOpacity="0.92" />
          </linearGradient>
          <filter id="softBlur">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <filter id="tinyGlow">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>

        {/* Soft Night Cloud Banks */}
        <ellipse cx="960" cy="110" rx="440" ry="70" fill="#232B3E" opacity="0.42" filter="url(#softBlur)" />
        <ellipse cx="520" cy="130" rx="340" ry="60" fill="#1D2435" opacity="0.38" filter="url(#softBlur)" />
        <ellipse cx="1180" cy="175" rx="310" ry="50" fill="#2A3142" opacity="0.35" filter="url(#softBlur)" />

        {/* Moon & Halo */}
        <circle cx="1055" cy="96" r="155" fill="url(#moonGlow)" />
        <circle cx="1055" cy="96" r="38" fill="url(#moonCore)" opacity="0.92" />
        {/* Subtle moon surface shadow */}
        <ellipse cx="1044" cy="88" rx="14" ry="10" fill="#9E7E4C" opacity="0.16" />
        <ellipse cx="1068" cy="108" rx="9" ry="7" fill="#9E7E4C" opacity="0.14" />

        {/* Distant Mountain Ranges */}
        <path
          d="M0 390 L130 330 L260 362 L410 295 L560 345 L710 278 L860 322 L1020 250 L1180 305 L1330 265 L1440 315 L1440 620 L0 620 Z"
          fill="url(#mountainFar)"
        />

        {/* Atmospheric Valley Mist */}
        <rect x="0" y="290" width="1440" height="220" fill="url(#mistBand)" />

        {/* Castle Ridge & Cliff Base */}
        <path
          d="M460 440 L590 365 L740 345 L895 280 L1060 302 L1200 358 L1440 390 L1440 620 L460 620 Z"
          fill="url(#mountainNear)"
        />

        {/* Gothic Castle Architecture (Upper-Right Focal Cluster) */}
        <g fill="url(#castleStone)">
          {/* Left Battlement Wing */}
          <rect x="755" y="252" width="66" height="92" />
          <polygon points="750,252 788,205 826,252" />
          <rect x="735" y="278" width="24" height="66" />
          <polygon points="732,278 747,252 762,278" />

          {/* Great Hall & Central Keep */}
          <rect x="820" y="218" width="110" height="122" />
          <polygon points="815,218 875,168 935,218" />
          {/* Grand Central Spire */}
          <rect x="896" y="138" width="38" height="185" />
          <polygon points="891,138 915,58 939,138" />
          {/* Secondary Tall Belfry Spire */}
          <rect x="945" y="160" width="46" height="175" />
          <polygon points="940,160 968,78 996,160" />

          {/* East Cloister & Observatory Turrets */}
          <rect x="992" y="220" width="84" height="118" />
          <polygon points="988,220 1034,174 1080,220" />
          <rect x="1084" y="198" width="34" height="140" />
          <polygon points="1080,198 1101,138 1122,198" />
          <rect x="1124" y="246" width="58" height="96" />
          <polygon points="1120,246 1153,204 1186,246" />

          {/* Stone Arch Viaduct */}
          <path d="M640 356 L775 330 L775 362 L640 385 Z" />
          <path d="M1115 342 L1270 375 L1270 402 L1115 370 Z" />
        </g>

        {/* Warm Illuminated Gothic Lancet Windows */}
        <g fill="#E5B968" opacity="0.9">
          {/* Keep & Great Hall Windows */}
          <rect x="836" y="238" width="6" height="14" rx="3" />
          <rect x="852" y="238" width="6" height="14" rx="3" />
          <rect x="868" y="238" width="6" height="14" rx="3" />
          <rect x="884" y="238" width="6" height="14" rx="3" />
          <rect x="836" y="266" width="6" height="12" rx="3" />
          <rect x="868" y="266" width="6" height="12" rx="3" />
          <rect x="910" y="162" width="5" height="13" rx="2.5" />
          <rect x="910" y="192" width="5" height="13" rx="2.5" />
          <rect x="962" y="182" width="6" height="15" rx="3" />
          <rect x="962" y="212" width="6" height="15" rx="3" />
          <rect x="962" y="242" width="6" height="14" rx="3" />
          {/* East Wing Windows */}
          <rect x="1010" y="242" width="5" height="13" rx="2.5" />
          <rect x="1028" y="242" width="5" height="13" rx="2.5" />
          <rect x="1046" y="242" width="5" height="13" rx="2.5" />
          <rect x="1097" y="218" width="5" height="12" rx="2.5" />
          <rect x="1148" y="264" width="5" height="12" rx="2.5" />
          <rect x="780" y="274" width="5" height="12" rx="2.5" />
        </g>
        {/* Subtle Warm Glow Around Windows */}
        <g fill="#C49A55" opacity="0.22" filter="url(#tinyGlow)">
          <rect x="830" y="234" width="66" height="22" rx="6" />
          <rect x="956" y="178" width="18" height="82" rx="6" />
          <rect x="1004" y="238" width="54" height="22" rx="6" />
        </g>

        {/* Subtle Floating Candlelight Lanterns */}
        <g>
          <circle cx="628" cy="162" r="22" fill="url(#candleGlow)" opacity="0.65" />
          <rect x="626" y="159" width="4" height="7" rx="1.5" fill="#F6D895" />
          <circle cx="1165" cy="112" r="18" fill="url(#candleGlow)" opacity="0.55" />
          <rect x="1163.5" y="110" width="3" height="6" rx="1" fill="#F6D895" />
          <circle cx="810" cy="142" r="14" fill="url(#candleGlow)" opacity="0.45" />
          <rect x="809" y="140" width="2.5" height="5" rx="1" fill="#F6D895" />
        </g>

        {/* Right Foreground Stone Study Pillar & Brass Armillary Sphere Silhouette */}
        <g opacity="0.9">
          <rect x="1310" y="65" width="130" height="390" fill="#13141A" />
          <path d="M1265 65 Q1315 110 1310 210 L1310 65 Z" fill="#161820" />
          {/* Shelf / Desk Ledge */}
          <rect x="1215" y="348" width="225" height="14" fill="#1E1816" />
          {/* Stacked Books */}
          <rect x="1225" y="328" width="84" height="10" rx="1.5" fill="#32231E" stroke="#987546" strokeOpacity="0.4" strokeWidth="0.7" />
          <rect x="1220" y="338" width="92" height="10" rx="1.5" fill="#2A1D1B" stroke="#987546" strokeOpacity="0.35" strokeWidth="0.7" />
          <rect x="1232" y="319" width="72" height="9" rx="1.5" fill="#3C2924" stroke="#C49A55" strokeOpacity="0.35" strokeWidth="0.7" />
          {/* Brass Armillary Sphere */}
          <g transform="translate(1355, 272)" stroke="#C49A55" fill="none">
            <line x1="0" y1="42" x2="0" y2="74" strokeWidth="2.5" stroke="#987546" />
            <ellipse cx="0" cy="75" rx="22" ry="5" fill="#3B2B1C" stroke="#C49A55" strokeWidth="1" />
            <circle cx="0" cy="0" r="42" strokeWidth="2" strokeOpacity="0.82" />
            <ellipse cx="0" cy="0" rx="40" ry="15" transform="rotate(-24)" strokeWidth="1.6" strokeOpacity="0.72" />
            <ellipse cx="0" cy="0" rx="16" ry="40" transform="rotate(18)" strokeWidth="1.6" strokeOpacity="0.72" />
            <ellipse cx="0" cy="0" rx="34" ry="26" transform="rotate(42)" strokeWidth="1.2" strokeOpacity="0.55" />
            <circle cx="0" cy="0" r="6" fill="#C49A55" fillOpacity="0.75" />
          </g>
        </g>

        {/* Bottom Foreground Dark Fade */}
        <path d="M0 440 L1440 440 L1440 620 L0 620 Z" fill="#111318" opacity="0.72" filter="url(#softBlur)" />
      </svg>

      {/* Readability Gradient Scrims */}
      <div className="absolute inset-0" style={{ background: 'var(--hero-scrim)' }} />
      <div className="absolute inset-0" style={{ background: 'var(--canvas-scrim)' }} />
    </div>
  );
};

/**
 * Minimal glowing open book accent for bottom of Study Streak card.
 */
export const StreakOpenBookAccent: React.FC = () => (
  <svg
    viewBox="0 0 320 96"
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full opacity-90"
    preserveAspectRatio="xMidYMax slice"
  >
    <defs>
      <radialGradient id="bookCenterGlow" cx="50%" cy="68%" r="45%">
        <stop offset="0%" stopColor="#E6BE77" stopOpacity="0.58" />
        <stop offset="45%" stopColor="#C49A55" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#38252B" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="pageLeft" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0%" stopColor="#2A1D21" />
        <stop offset="100%" stopColor="#7A5F3D" />
      </linearGradient>
      <linearGradient id="pageRight" x1="1" y1="0" x2="0" y2="0.4">
        <stop offset="0%" stopColor="#2A1D21" />
        <stop offset="100%" stopColor="#7A5F3D" />
      </linearGradient>
    </defs>
    <ellipse cx="160" cy="64" rx="110" ry="42" fill="url(#bookCenterGlow)" />
    {/* Book Cover Base */}
    <path d="M44 82 Q160 95 276 82 L262 72 Q160 82 58 72 Z" fill="#23171A" stroke="#987546" strokeOpacity="0.45" strokeWidth="0.9" />
    {/* Left & Right Open Pages */}
    <path d="M58 70 Q112 52 160 68 L160 82 Q110 72 54 78 Z" fill="url(#pageLeft)" stroke="#C49A55" strokeOpacity="0.35" strokeWidth="0.8" />
    <path d="M262 70 Q208 52 160 68 L160 82 Q210 72 266 78 Z" fill="url(#pageRight)" stroke="#C49A55" strokeOpacity="0.35" strokeWidth="0.8" />
    {/* Subtle Page Lines */}
    <path d="M74 68 Q116 58 152 69" fill="none" stroke="#E7DDCD" strokeOpacity="0.25" strokeWidth="0.7" />
    <path d="M246 68 Q204 58 168 69" fill="none" stroke="#E7DDCD" strokeOpacity="0.25" strokeWidth="0.7" />
  </svg>
);

/**
 * Vintage stacked books & feather quill inkwell accent for Review Due card.
 */
export const ReviewQuillAccent: React.FC = () => (
  <svg
    viewBox="0 0 180 120"
    aria-hidden="true"
    className="pointer-events-none h-24 w-36 shrink-0 opacity-90 select-none"
  >
    <defs>
      <linearGradient id="leatherTop" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#5B4236" />
        <stop offset="100%" stopColor="#2F211C" />
      </linearGradient>
      <linearGradient id="quillFeather" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#8C735B" />
        <stop offset="60%" stopColor="#C9B395" />
        <stop offset="100%" stopColor="#E7DDCD" />
      </linearGradient>
    </defs>
    {/* Stacked Books */}
    <rect x="18" y="92" width="92" height="15" rx="2" fill="#2A1E1B" stroke="#987546" strokeOpacity="0.45" strokeWidth="0.9" />
    <rect x="24" y="95" width="76" height="9" rx="1" fill="#46352D" opacity="0.65" />
    <rect x="24" y="76" width="84" height="15" rx="2" fill="url(#leatherTop)" stroke="#C49A55" strokeOpacity="0.4" strokeWidth="0.9" />
    <line x1="36" y1="76" x2="36" y2="91" stroke="#C49A55" strokeOpacity="0.45" strokeWidth="1.2" />
    <rect x="30" y="62" width="70" height="13" rx="2" fill="#3B2A26" stroke="#987546" strokeOpacity="0.45" strokeWidth="0.8" />
    {/* Inkwell */}
    <path d="M126 79 L146 79 L152 94 L150 107 L122 107 L120 94 Z" fill="#171920" stroke="#987546" strokeOpacity="0.6" strokeWidth="1" />
    <rect x="128" y="73" width="16" height="6" rx="1.5" fill="#2A2624" stroke="#C49A55" strokeOpacity="0.55" strokeWidth="0.8" />
    {/* Feather Quill */}
    <path d="M136 74 Q146 38 168 12 Q162 42 140 74 Z" fill="url(#quillFeather)" opacity="0.92" />
    <path d="M136 75 Q148 45 168 12" fill="none" stroke="#DFC492" strokeWidth="1" opacity="0.7" />
  </svg>
);

/**
 * Subtle silhouette for Daily Study Goal card footer.
 */
export const GoalCastleSilhouette: React.FC = () => (
  <svg
    viewBox="0 0 360 56"
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full opacity-25"
    preserveAspectRatio="xMidYMax slice"
  >
    <path
      d="M0 56 L0 42 L26 42 L26 28 L34 14 L42 28 L42 40 L72 40 L72 24 L82 10 L92 24 L92 44 L140 44 L152 38 L168 44 L218 44 L218 22 L228 8 L238 22 L238 40 L272 40 L272 30 L280 18 L288 30 L288 42 L360 42 L360 56 Z"
      fill="#0D0E12"
    />
  </svg>
);
