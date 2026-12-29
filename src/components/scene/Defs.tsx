import { C } from "../../theme";

export const SceneDefs: React.FC = () => (
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#04070d" />
      <stop offset="38%" stopColor="#081420" />
      <stop offset="70%" stopColor="#0d2334" />
      <stop offset="100%" stopColor="#17384d" />
    </linearGradient>
    <radialGradient id="skyGlow" cx="50%" cy="72%" r="62%">
      <stop offset="0%" stopColor="#2a6a86" stopOpacity="0.5" />
      <stop offset="55%" stopColor="#123245" stopOpacity="0.2" />
      <stop offset="100%" stopColor="#000000" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#cfeee6" stopOpacity="0.55" />
      <stop offset="45%" stopColor="#7fc9c0" stopOpacity="0.16" />
      <stop offset="100%" stopColor="#000" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#e8fbf4" />
      <stop offset="100%" stopColor="#9fc9c4" />
    </linearGradient>

    <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#cfd8e2" />
      <stop offset="32%" stopColor="#9daab8" />
      <stop offset="72%" stopColor="#66727f" />
      <stop offset="100%" stopColor="#3c4652" />
    </linearGradient>
    <linearGradient id="concreteGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#b9c4d0" />
      <stop offset="50%" stopColor="#8b97a5" />
      <stop offset="100%" stopColor="#5b6673" />
    </linearGradient>
    <linearGradient id="concreteDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#5d6873" />
      <stop offset="100%" stopColor="#2f3841" />
    </linearGradient>
    <linearGradient id="roofGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#7d8a97" />
      <stop offset="100%" stopColor="#454f5b" />
    </linearGradient>
    <linearGradient id="soilGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#4a3524" />
      <stop offset="45%" stopColor="#33241a" />
      <stop offset="100%" stopColor="#1a120d" />
    </linearGradient>
    <linearGradient id="soilWall" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#6b4a2e" />
      <stop offset="100%" stopColor="#3a2718" />
    </linearGradient>
    <linearGradient id="asphalt" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#1b232c" />
      <stop offset="55%" stopColor="#111820" />
      <stop offset="100%" stopColor="#0a0f15" />
    </linearGradient>
    <linearGradient id="interiorGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#22303c" />
      <stop offset="60%" stopColor="#16212b" />
      <stop offset="100%" stopColor="#0c141b" />
    </linearGradient>
    <linearGradient id="basementGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2a3946" />
      <stop offset="100%" stopColor="#121b23" />
    </linearGradient>
    <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#bfe9ff" stopOpacity="0.55" />
      <stop offset="55%" stopColor="#5fa6c2" stopOpacity="0.22" />
      <stop offset="100%" stopColor="#bfe9ff" stopOpacity="0.4" />
    </linearGradient>
    <linearGradient id="warmLight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ffd79a" stopOpacity="0.85" />
      <stop offset="100%" stopColor="#ff9d4d" stopOpacity="0.25" />
    </linearGradient>
    <linearGradient id="steelGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#5b6572" />
      <stop offset="22%" stopColor="#a8b4c2" />
      <stop offset="55%" stopColor="#7c8794" />
      <stop offset="100%" stopColor="#3f4854" />
    </linearGradient>
    <linearGradient id="shutterGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#8e9aa8" />
      <stop offset="50%" stopColor="#6b7684" />
      <stop offset="100%" stopColor="#4a545f" />
    </linearGradient>
    <linearGradient id="panelGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#1d4f6d" />
      <stop offset="45%" stopColor="#123449" />
      <stop offset="100%" stopColor="#0a2130" />
    </linearGradient>
    <linearGradient id="panelDead" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#23292e" />
      <stop offset="100%" stopColor="#11161a" />
    </linearGradient>
    <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#6fd8c4" stopOpacity="0.85" />
      <stop offset="100%" stopColor="#1c6f7f" stopOpacity="0.9" />
    </linearGradient>
    <linearGradient id="leafGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#7be6a8" />
      <stop offset="100%" stopColor="#2c8f5c" />
    </linearGradient>
    <linearGradient id="foamGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#3d4b57" />
      <stop offset="100%" stopColor="#1e2831" />
    </linearGradient>
    <linearGradient id="stoneGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#7a6a58" />
      <stop offset="100%" stopColor="#3d3228" />
    </linearGradient>
    <linearGradient id="fadeBottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#05080d" stopOpacity="0" />
      <stop offset="45%" stopColor="#05080d" stopOpacity="0.72" />
      <stop offset="100%" stopColor="#04070b" stopOpacity="0.98" />
    </linearGradient>
    <linearGradient id="beamGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#9ff3d8" stopOpacity="0.34" />
      <stop offset="100%" stopColor="#9ff3d8" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="redBeam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ff6a52" stopOpacity="0.4" />
      <stop offset="100%" stopColor="#ff6a52" stopOpacity="0" />
    </linearGradient>

    <radialGradient id="vig" cx="50%" cy="46%" r="72%">
      <stop offset="55%" stopColor="#000" stopOpacity="0" />
      <stop offset="100%" stopColor="#000" stopOpacity="0.72" />
    </radialGradient>
    <radialGradient id="coralPulse" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor={C.coral} stopOpacity="0.55" />
      <stop offset="70%" stopColor={C.coral} stopOpacity="0.08" />
      <stop offset="100%" stopColor={C.coral} stopOpacity="0" />
    </radialGradient>

    <filter id="glowSm" x="-50%" y="-80%" width="200%" height="260%">
      <feGaussianBlur stdDeviation="5" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="glowMd" x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur stdDeviation="11" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="softBlur" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
    <filter id="blur2" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="2.2" />
    </filter>
  </defs>
);
