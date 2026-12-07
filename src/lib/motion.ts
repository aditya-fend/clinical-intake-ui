"use client";

import gsap from "gsap";

/** Tween only when the user has not asked the system for reduced motion. */
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/**
 * Run setup inside gsap.matchMedia so every tween it creates reverts when the
 * preference flips or the component unmounts. Returns the effect cleanup.
 */
export function withMotion(setup: () => void | (() => void)): () => void {
  const mm = gsap.matchMedia();
  mm.add(MOTION_OK, setup);
  return () => mm.revert();
}

/** For event-driven motion (open/close, toast dismiss): read the live preference. */
export function motionEnabled(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MOTION_OK).matches;
}
