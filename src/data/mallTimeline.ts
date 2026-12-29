// Timing data for the "AbandonedMall" short.
// All numbers are seconds measured from public/mall_voice.mp3 (106.64 s),
// except frames, which are 30 fps frame numbers.
import { spring, Easing } from "remotion";

export const FPS = 30;
export const AUDIO_DURATION = 106.64;
/** 1.0 s tail lets the red LED ring-out finish clean. */
export const TAIL_SECONDS = 1.0;
export const DURATION_IN_FRAMES = Math.ceil((AUDIO_DURATION + TAIL_SECONDS) * FPS);
/** Voice starts at 0.22 s; cut the dead head so DAY 1 lands tight. */
export const AUDIO_START_FROM = Math.round(0.2 * FPS);
export const SAMPLE_RATE_NOTE = "public/mall_voice.mp3 @ 106.64s";

export const sec = (s: number) => Math.round(s * FPS);

/** Narration cues, transcribed from the real voice track. */
export const CUE = {
  title: 0.0,
  recap: 3.3,
  zeroPower: 5.02,
  paper: 7.04,
  skylight: 12.9,
  day1: 14.28,
  day3: 16.9,
  foodCourt: 19.5,
  noFridge: 20.68,
  haul: 24.4,
  boutique: 29.28,
  barricade: 30.68,
  secrets: 33.76,
  freezing: 37.0,
  noHvac: 38.68,
  fiftyFour: 43.24,
  week2: 44.56,
  layerUp: 45.56,
  nest: 48.9,
  blankets: 50.7,
  water: 54.08,
  roofHatch: 55.15,
  tarps: 56.38,
  calories: 62.36,
  camping: 65.15,
  protein: 67.49,
  cal2000: 68.44,
  day14: 70.68,
  breaks: 72.16,
  silence: 76.66,
  settling: 78.86,
  sleep42: 82.24,
  day29: 83.76,
  stairs: 89.72,
  battery12: 92.18,
  check: 94.14,
  beam: 97.24,
  escalators: 100.9,
  security: 103.28,
  blink: 105.55,
  red: 106.04,
  end: 106.44,
} as const;

export type Pose =
  | "walking"
  | "hauling"
  | "sleeping"
  | "shivering"
  | "climbing"
  | "aimingFlashlight"
  | "frozen";

/** Camera keyframes over the cutaway viewBox (1080 x 1920). */
export type Shot = {
  t: number;
  x: number;
  y: number;
  scale: number;
  /** 0 = no tilt, 1 = slight dutch tilt (degrees scaled by this). */
  tilt?: number;
};

export const SHOTS: Shot[] = [
  { t: 0.0, x: 540, y: 905, scale: 0.92 },
  { t: 5.0, x: 540, y: 950, scale: 0.98 },
  { t: 9.4, x: 620, y: 520, scale: 1.45 }, // rooftop skylight
  { t: 13.0, x: 540, y: 900, scale: 0.95 },
  { t: CUE.day1, x: 520, y: 1040, scale: 1.2 },
  { t: CUE.day3, x: 300, y: 1040, scale: 1.34 },
  { t: CUE.haul, x: 260, y: 900, scale: 1.5 },
  { t: CUE.barricade, x: 250, y: 815, scale: 1.5 },
  { t: CUE.freezing, x: 235, y: 810, scale: 1.85 },
  { t: CUE.week2, x: 185, y: 815, scale: 1.95 },
  { t: CUE.water, x: 700, y: 470, scale: 1.55 }, // roof hatch
  { t: CUE.calories, x: 730, y: 790, scale: 1.72 }, // camping aisle
  { t: CUE.day14, x: 540, y: 1020, scale: 1.15 },
  { t: CUE.settling, x: 500, y: 1040, scale: 1.3 },
  { t: CUE.sleep42, x: 190, y: 830, scale: 2.0 },
  { t: CUE.day29, x: 890, y: 690, scale: 1.7 }, // roof stairs
  { t: CUE.check, x: 800, y: 720, scale: 1.55 },
];

/** Where the survivor stands and what he does, in cutaway coordinates. */
export type SurvivorKey = {
  t: number;
  x: number;
  y: number;
  scale: number;
  pose: Pose;
  /** 1 = faces right, -1 = faces left. */
  facing: 1 | -1;
  /** Flashlight angle in degrees (0 = straight ahead, 90 = down). */
  beam?: number;
};

export const SURVIVOR: SurvivorKey[] = [
  { t: 1.0, x: 210, y: 1238, scale: 0.84, pose: "walking", facing: 1, beam: 8 },
  { t: 9.0, x: 500, y: 1238, scale: 0.84, pose: "walking", facing: 1, beam: -10 },
  { t: 13.0, x: 760, y: 1238, scale: 0.90, pose: "walking", facing: 1, beam: 6 },
  { t: CUE.day1, x: 430, y: 1238, scale: 1.00, pose: "walking", facing: 1, beam: 4 },
  { t: CUE.day3, x: 250, y: 1238, scale: 1.04, pose: "walking", facing: -1, beam: -6 },
  { t: CUE.noFridge, x: 170, y: 1238, scale: 1.07, pose: "walking", facing: 1, beam: 4 },
  { t: CUE.haul, x: 300, y: 1238, scale: 0.99, pose: "hauling", facing: 1, beam: 0 },
  { t: 27.4, x: 640, y: 1050, scale: 0.90, pose: "hauling", facing: 1, beam: 0 },
  { t: CUE.boutique, x: 330, y: 858, scale: 1.04, pose: "hauling", facing: -1, beam: 0 },
  { t: CUE.barricade, x: 215, y: 858, scale: 1.10, pose: "hauling", facing: -1, beam: 0 },
  { t: CUE.secrets, x: 290, y: 858, scale: 1.16, pose: "walking", facing: -1, beam: 2 },
  { t: CUE.freezing, x: 240, y: 858, scale: 1.22, pose: "shivering", facing: -1, beam: 0 },
  { t: CUE.layerUp, x: 200, y: 858, scale: 1.28, pose: "shivering", facing: -1, beam: 0 },
  { t: CUE.nest, x: 168, y: 858, scale: 1.28, pose: "shivering", facing: 1, beam: 0 },
  { t: CUE.water, x: 700, y: 1120, scale: 0.93, pose: "climbing", facing: 1, beam: -20 },
  { t: 56.4, x: 660, y: 520, scale: 1.10, pose: "climbing", facing: -1, beam: 10 },
  { t: 59.6, x: 560, y: 520, scale: 1.04, pose: "walking", facing: -1, beam: 8 },
  { t: CUE.calories, x: 760, y: 858, scale: 1.16, pose: "walking", facing: -1, beam: 6 },
  { t: CUE.camping, x: 715, y: 858, scale: 1.22, pose: "walking", facing: -1, beam: 4 },
  { t: CUE.cal2000, x: 800, y: 858, scale: 1.22, pose: "walking", facing: 1, beam: 4 },
  { t: CUE.day14, x: 480, y: 1238, scale: 1.04, pose: "sleeping", facing: 1, beam: 0 },
  { t: CUE.settling, x: 480, y: 1238, scale: 1.10, pose: "sleeping", facing: 1, beam: 0 },
  { t: CUE.sleep42, x: 170, y: 858, scale: 1.28, pose: "sleeping", facing: 1, beam: 0 },
  { t: CUE.day29, x: 900, y: 858, scale: 1.22, pose: "climbing", facing: -1, beam: 24 },
  { t: CUE.stairs, x: 870, y: 600, scale: 1.22, pose: "aimingFlashlight", facing: -1, beam: 46 },
  { t: CUE.beam, x: 882, y: 600, scale: 1.22, pose: "frozen", facing: -1, beam: 58 },
];

export type PoseKey = { t: number; pose: Pose };

export const POSE_CHANGES: PoseKey[] = SURVIVOR.map((k) => ({ t: k.t, pose: k.pose }));

export const DAY_EVENTS: { t: number; day: number }[] = [
  { t: 0.0, day: 1 },
  { t: CUE.day1, day: 1 },
  { t: CUE.day3, day: 3 },
  { t: CUE.haul, day: 4 },
  { t: CUE.secrets, day: 5 },
  { t: CUE.week2, day: 10 },
  { t: CUE.nest, day: 11 },
  { t: CUE.water, day: 12 },
  { t: CUE.calories, day: 13 },
  { t: CUE.day14, day: 14 },
  { t: CUE.sleep42, day: 15 },
  { t: CUE.day29, day: 29 },
  { t: CUE.red, day: 30 },
];

/** TEMP: 70°F normal, drops to 54°F during week 2. */
export const TEMP_EVENTS: { t: number; v: number }[] = [
  { t: 0, v: 70 },
  { t: CUE.day1, v: 70 },
  { t: CUE.freezing, v: 64 },
  { t: CUE.fiftyFour, v: 56 },
  { t: CUE.week2, v: 54 },
];

/** Water stored, in liters. */
export const WATER_EVENTS: { t: number; v: number }[] = [
  { t: 0, v: 0 },
  { t: CUE.haul, v: 40 },
  { t: CUE.boutique, v: 120 },
  { t: CUE.tarps, v: 210 },
  { t: CUE.day29, v: 320 },
];

/** Flashlight battery, percent. */
export const BATTERY_EVENTS: { t: number; v: number }[] = [
  { t: 0, v: 100 },
  { t: CUE.haul, v: 100 },
  { t: CUE.week2, v: 88 },
  { t: CUE.calories, v: 74 },
  { t: CUE.day14, v: 61 },
  { t: CUE.sleep42, v: 44 },
  { t: CUE.day29, v: 20 },
  { t: CUE.battery12, v: 12 },
];

/** Sleep hours per night. */
export const SLEEP_EVENTS: { t: number; v: number }[] = [
  { t: 0, v: 8.0 },
  { t: CUE.week2, v: 6.8 },
  { t: CUE.day14, v: 4.2 },
];

export const isNight = (t: number) => t >= CUE.freezing;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Interpolate a keyframe list with per-segment ease-out springs. */
export const keyed = (
  t: number,
  keys: { t: number; v?: number; x?: number; y?: number }[],
) => keys;

export const easeInOut = Easing.bezier(0.42, 0, 0.28, 1);

/** Smooth 0..1 ramp for a cue, using a spring for organic motion. */
export const pop = (frame: number, startFrame: number, fps = FPS) =>
  spring({ frame: frame - startFrame, fps, config: { damping: 200, mass: 1.1 }, durationInFrames: 22 });
