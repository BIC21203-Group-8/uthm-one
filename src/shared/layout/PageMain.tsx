"use client"; // animates the page in when the route changes

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

import { motionIsOff } from "~/shared/motion/motionIsOff";

// The <main> of the app shell. When a new page arrives its blocks rise in one after another.
// When a loading placeholder is swapped for the real page it only fades, because the placeholder
// already has the same shapes. The very first load isn't animated: the server already drew it.
//
// This uses the browser's own element.animate() rather than Motion: nothing is left behind in the
// style attribute afterwards, so it can't upset a page's own transforms or fixed elements.
export function PageMain({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const previous = useRef(pathname);

  // useLayoutEffect so the first frame of the new page is already the start of the animation.
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = pathname;
    const main = ref.current;
    if (!main || from === pathname || motionIsOff()) return;

    // Switching tabs inside a course keeps the header and tab bar; only the tab's content moves.
    const panel =
      sameCourse(from, pathname) &&
      main.querySelector<HTMLElement>("[data-tab-panel]");
    rise(blocksOf(panel || main));
  }, [pathname]);

  // A loading placeholder (data-skeleton or animate-pulse) was taken out: fade in what replaced it.
  useLayoutEffect(() => {
    const main = ref.current;
    if (!main) return;
    const observer = new MutationObserver((records) => {
      if (motionIsOff()) return;
      if (!records.some((r) => [...r.removedNodes].some(hadSkeleton))) return;
      const added = records.flatMap((r) =>
        [...r.addedNodes].filter(
          (n): n is HTMLElement =>
            n instanceof HTMLElement && n.isConnected && !isSkeleton(n),
        ),
      );
      for (const el of added) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 180,
          easing: "ease-out",
        });
      }
    });
    observer.observe(main, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <main
      ref={ref}
      id="main"
      tabIndex={-1}
      className="mx-auto w-full px-4 pt-3 pb-20 outline-none lg:max-w-3xl lg:pt-8 lg:pb-10"
    >
      {children}
    </main>
  );
}

const SKELETON = "[data-skeleton], .animate-pulse";

function isSkeleton(node: Node) {
  return node instanceof Element && node.matches(SKELETON);
}

function hadSkeleton(node: Node) {
  return (
    node instanceof Element &&
    (node.matches(SKELETON) || node.querySelector(SKELETON) !== null)
  );
}

// "/courses/BIC21203/marks" and "/courses/BIC21203/posts" are the same course.
function sameCourse(a: string, b: string) {
  const course = (path: string) =>
    /^\/courses\/[^/]+\/[^/]+/.test(path) ? path.split("/")[2] : null;
  return course(a) !== null && course(a) === course(b);
}

// The page's top-level blocks: go down through single wrappers (<div data-wide> and the like),
// then take the children of the first element that has several.
function blocksOf(root: HTMLElement) {
  let el: Element = root;
  for (let i = 0; i < 3 && el.children.length === 1; i++) el = el.children[0]!;
  const blocks = [...el.children].filter(
    (c): c is HTMLElement =>
      c instanceof HTMLElement &&
      c.tagName !== "SCRIPT" &&
      c.tagName !== "STYLE",
  );
  return blocks.length > 0 ? blocks : [el as HTMLElement];
}

function rise(blocks: HTMLElement[]) {
  blocks.forEach((el, i) => {
    // A fixed element (the scanner, a dialog) would be pulled out of place by a transform on it or
    // its parent, so those only fade.
    const fixed = el.matches(".fixed, :has(.fixed)");
    el.animate(
      fixed
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: "translateY(10px)" },
            { opacity: 1, transform: "none" },
          ],
      {
        duration: 320,
        delay: Math.min(i, 6) * 40,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "backwards",
      },
    );
  });
}
