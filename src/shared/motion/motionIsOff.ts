// For animations started by hand with element.animate(). The CSS rule for Reduce motion
// (globals.css) doesn't reach those, so check both the app setting and the phone's own setting.
export function motionIsOff() {
  return (
    document.documentElement.dataset.motion === "reduce" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
