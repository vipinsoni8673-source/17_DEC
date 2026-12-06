// Page-transition styles. Each screen picks one in meta.js so the journey keeps feeling fresh.
const E = [0.4, 0, 0.2, 1];
export const transitions = {
  slide: {
    enter: (d) => ({ opacity: 0, x: d * 90 }),
    center: { opacity: 1, x: 0, transition: { duration: 0.5, ease: E } },
    exit: (d) => ({ opacity: 0, x: d * -90, transition: { duration: 0.3 } }),
  },
  zoom: {
    enter: (d) => ({ opacity: 0, scale: d > 0 ? 0.88 : 1.12 }),
    center: { opacity: 1, scale: 1, transition: { duration: 0.55, ease: E } },
    exit: (d) => ({ opacity: 0, scale: d > 0 ? 1.12 : 0.88, transition: { duration: 0.3 } }),
  },
  blur: {
    enter: { opacity: 0, filter: 'blur(18px)', y: 20 },
    center: { opacity: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.6, ease: E } },
    exit: { opacity: 0, filter: 'blur(18px)', transition: { duration: 0.3 } },
  },
  flip: {
    enter: (d) => ({ opacity: 0, rotateY: d * 40, scale: 0.95 }),
    center: { opacity: 1, rotateY: 0, scale: 1, transition: { duration: 0.6, ease: E } },
    exit: (d) => ({ opacity: 0, rotateY: d * -40, scale: 0.95, transition: { duration: 0.3 } }),
  },
  rise: {
    enter: (d) => ({ opacity: 0, y: d * 70 }),
    center: { opacity: 1, y: 0, transition: { duration: 0.55, ease: E } },
    exit: (d) => ({ opacity: 0, y: d * -70, transition: { duration: 0.3 } }),
  },
};
