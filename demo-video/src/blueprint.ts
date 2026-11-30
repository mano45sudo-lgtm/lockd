// Kuchi blueprint for Lockd (reference: Tavus PAL, id 26), re-timed to 120 s at 30 fps.
// Copied from kuchi_plan_remake; end_frame is inclusive. Never re-round these.
export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const DURATION = 3600;

export const SHOTS = [
  { shot: 1, start: 0, end: 66, enters: "start", kind: "kinetic_type" },
  { shot: 2, start: 67, end: 475, enters: "blank_white", kind: "title_card" },
  { shot: 3, start: 476, end: 1037, enters: "hold", kind: "ui_closeup" },
  { shot: 4, start: 1038, end: 1290, enters: "blank_white", kind: "ui_screen" },
  { shot: 5, start: 1291, end: 1629, enters: "hold", kind: "ui_screen" },
  { shot: 6, start: 1630, end: 2019, enters: "hold", kind: "ui_closeup" },
  { shot: 7, start: 2020, end: 2055, enters: "hold", kind: "ui_closeup" },
  { shot: 8, start: 2056, end: 2454, enters: "cut", kind: "kinetic_type" },
  { shot: 9, start: 2455, end: 2661, enters: "hold", kind: "kinetic_type" },
  { shot: 10, start: 2662, end: 3023, enters: "hold", kind: "logo" },
  { shot: 11, start: 3024, end: 3110, enters: "hold", kind: "logo" },
  { shot: 12, start: 3111, end: 3216, enters: "transition", kind: "ui_screen" },
  { shot: 13, start: 3217, end: 3466, enters: "transition", kind: "ui_screen" },
  { shot: 14, start: 3467, end: 3599, enters: "cut", kind: "ui_screen" },
] as const;

export type Shot = (typeof SHOTS)[number];
export const len = (s: Shot) => s.end - s.start + 1;
