import { spring } from "remotion";

export const FPS = 30;
/** voice_tight.mp3 is 106.48 s. 3204 frames = 106.80 s, a short clean tail. */
export const DURATION_IN_FRAMES = 3204;
export const SAMPLE_RATE_NOTE = "public/voice_tight.mp3 @ 106.48s";

export const sec = (s: number) => Math.round(s * FPS);

/** Every cue below is measured from the real narration (whisper word timings). */
export const CUE = {
  memo: 0.0,
  budget: 6.32,
  rule: 10.16,
  sound: 12.66,
  fifty: 15.48,
  mile: 18.49,
  day1: 18.72,
  keepOut: 19.81,
  buyWall: 22.0,
  buyShutters: 26.37,
  down445: 32.27,
  day24: 34.44,
  invisible: 35.44,
  buyFoam: 38.58,
  buyPump: 42.39,
  noPipes: 44.81,
  noEcho: 46.16,
  day51: 47.48,
  scavenge: 48.99,
  buyHydro: 51.03,
  buyRations: 55.69,
  down160: 57.35,
  day88: 63.16,
  buyCameras: 67.09,
  pocket: 73.13,
  ready: 75.68,
  day100: 77.83,
  outbreak17: 79.56,
  noise22: 84.6,
  outbreak18: 86.64,
  storm: 88.64,
  solarFail: 90.08,
  lightsDie: 91.28,
  generator: 92.98,
  muffler: 96.25,
  spike92: 99.16,
  db92: 99.59,
  cam1: 100.44,
  infected400: 101.85,
  turnGate: 104.01,
  gate: 105.81,
  end: 106.48,
} as const;

export type BudgetEvent = {
  at: number;
  delta: number;
  balance: number;
  label: string;
  pocket?: boolean;
};

export const BUDGET_START = 750000;

export const BUDGET_EVENTS: BudgetEvent[] = [
  { at: CUE.buyWall, delta: -210000, balance: 540000, label: "PERIMETER WALL" },
  { at: CUE.buyShutters, delta: -95000, balance: 445000, label: "ROLLER SHUTTERS" },
  { at: CUE.buyFoam, delta: -65000, balance: 380000, label: "ACOUSTIC + PUMP" },
  { at: CUE.buyHydro, delta: -80000, balance: 300000, label: "ROOF GARDEN" },
  { at: CUE.buyRations, delta: -140000, balance: 160000, label: "FOOD + POWER" },
  { at: CUE.buyCameras, delta: -40000, balance: 120000, label: "CAMERA GRID" },
  { at: CUE.pocket, delta: -80000, balance: 40000, label: "POCKETED", pocket: true },
];

export type DayEvent = {
  at: number;
  label: string;
  value: string;
  tone: "calm" | "alert";
};

export const DAY_EVENTS: DayEvent[] = [
  { at: CUE.day1, label: "COUNTDOWN", value: "DAY 01", tone: "calm" },
  { at: CUE.day24, label: "COUNTDOWN", value: "DAY 24", tone: "calm" },
  { at: CUE.day51, label: "COUNTDOWN", value: "DAY 51", tone: "calm" },
  { at: CUE.day88, label: "COUNTDOWN", value: "DAY 88", tone: "calm" },
  { at: CUE.day100, label: "COUNTDOWN", value: "DAY 100", tone: "calm" },
  { at: CUE.outbreak17, label: "OUTBREAK", value: "DAY 01–17", tone: "calm" },
  { at: CUE.outbreak18, label: "OUTBREAK", value: "DAY 18", tone: "alert" },
];

/** Camera targets inside the 1080x1920 scene viewBox. */
export type Shot = { at: number; x: number; y: number; scale: number; roll?: number };

export const SHOTS: Shot[] = [
  { at: 0, x: 540, y: 1080, scale: 1 },
  { at: 18.72, x: 540, y: 1080, scale: 1.06 },
  { at: CUE.buyWall, x: 540, y: 1245, scale: 1.55 },
  { at: CUE.buyShutters, x: 700, y: 1010, scale: 1.9 },
  { at: CUE.day24, x: 590, y: 900, scale: 1.5 },
  { at: CUE.buyFoam, x: 760, y: 940, scale: 2.0 },
  { at: CUE.buyPump, x: 520, y: 1145, scale: 2.0 },
  { at: CUE.day51, x: 600, y: 760, scale: 1.55 },
  { at: CUE.buyHydro, x: 500, y: 690, scale: 2.0 },
  { at: CUE.buyRations, x: 700, y: 930, scale: 2.0 },
  { at: CUE.day88, x: 540, y: 1080, scale: 1.25 },
  { at: CUE.buyCameras, x: 640, y: 1180, scale: 1.7 },
  { at: CUE.pocket, x: 540, y: 1040, scale: 1.22 },
  { at: CUE.day100, x: 540, y: 990, scale: 1.18 },
  { at: CUE.outbreak17, x: 540, y: 1080, scale: 1.1 },
  { at: CUE.storm, x: 660, y: 760, scale: 1.4 },
  { at: CUE.solarFail, x: 600, y: 690, scale: 1.75 },
  { at: CUE.generator, x: 800, y: 1090, scale: 2.15 },
  { at: CUE.spike92, x: 540, y: 1120, scale: 1.3 },
  { at: CUE.cam1, x: 540, y: 1120, scale: 1.3 },
];

export const CAM1_START = CUE.cam1;
export const OUTRO_START = CUE.cam1;

/** Springy 0..1 appear value for a cue in seconds. */
export const appearAt = (
  frame: number,
  atSeconds: number,
  config: { durInFrames?: number; damping?: number; stiffness?: number; mass?: number } = {},
) => {
  const start = sec(atSeconds);
  return spring({
    frame: frame - start,
    fps: FPS,
    durationInFrames: config.durInFrames ?? 28,
    config: {
      damping: config.damping ?? 18,
      stiffness: config.stiffness ?? 120,
      mass: config.mass ?? 0.65,
    },
  });
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
