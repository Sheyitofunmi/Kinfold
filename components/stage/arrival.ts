/*
  The arrival: when someone changes department with the switch, the new stage builds itself in front
  of them. The rail line draws across, the conveyor's oval and the mobile's ring open out of a flat
  line, threads drop, and the pieces fall onto their hooks one after another.

  The view transition (see globals.css) carries the old stage away and fades the colours. It cannot
  morph the tracks itself, because a stage measures the screen before it draws its track, so the
  track is not there yet when the browser takes its picture of the new page.

  Elements opt in with `data-arrive`: "line", "oval", "thread" or "piece". Only the `translate`,
  `scale`, `opacity` and `filter` properties are animated, so the frame-by-frame `transform` each
  stage writes is left alone.
*/

const SOFT = "cubic-bezier(0.22, 0.61, 0.36, 1)";
const LANDING = "cubic-bezier(0.34, 1.4, 0.64, 1)";
/** How long after a click on the switch the new stage still counts as arriving. */
const WINDOW = 2000;

let switchedAt = Number.NEGATIVE_INFINITY;

/** Called by the department switch just before it changes department. */
export function markArrival() {
  switchedAt = performance.now();
}

function arrivedBySwitch() {
  return performance.now() - switchedAt < WINDOW;
}

/** Plays the arrival inside `root`, if the visitor just used the switch and allows motion. */
export function playArrival(root: HTMLElement | null) {
  if (!root || !arrivedBySwitch()) return;
  switchedAt = Number.NEGATIVE_INFINITY;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const options = (
    delay: number,
    duration: number,
    easing = SOFT,
  ): KeyframeAnimationOptions => ({
    delay,
    duration,
    easing,
    fill: "backwards",
  });

  root
    .querySelectorAll<HTMLElement>("[data-arrive='line']")
    .forEach((element) => {
      element.animate({ scale: ["0 1", "1 1"] }, options(40, 820));
    });
  root
    .querySelectorAll<HTMLElement>("[data-arrive='thread']")
    .forEach((element) => {
      element.animate({ scale: ["1 0", "1 1"] }, options(0, 460));
    });
  root
    .querySelectorAll<HTMLElement>("[data-arrive='oval']")
    .forEach((element) => {
      element.animate(
        {
          scale: ["1.7 0.015", "1.7 0.015", "1 1"],
          opacity: [0, 1, 1],
          offset: [0, 0.18, 1],
        },
        options(60, 860),
      );
    });
  root
    .querySelectorAll<HTMLElement>("[data-arrive='piece']")
    .forEach((element, index) => {
      element.animate(
        {
          translate: ["0 -9rem", "0 0"],
          opacity: [0, 1],
          filter: ["blur(10px)", "blur(0)"],
        },
        options(160 + Math.min(index, 16) * 45, 820, LANDING),
      );
    });
}

/** View-transition classes for a stage (styled in globals.css). Only the department switch animates them. */
export const stageEnter = {
  "dept-forward": "stage-in",
  "dept-back": "stage-in",
  default: "none",
};
export const stageExit = {
  "dept-forward": "stage-out-left",
  "dept-back": "stage-out-right",
  default: "none",
};
