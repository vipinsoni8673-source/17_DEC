import confetti from 'canvas-confetti';

const COLORS = ['#ff8fc7', '#ffb3d9', '#c4a7ff', '#8b5cf6', '#ffffff', '#ffd6f0'];

export function burst(origin = { x: 0.5, y: 0.6 }, opts = {}) {
  confetti({
    particleCount: 90,
    spread: 75,
    startVelocity: 38,
    origin,
    colors: COLORS,
    disableForReducedMotion: true,
    zIndex: 3000,
    ...opts,
  });
}

export function burstAt(clientX, clientY, opts = {}) {
  burst({ x: clientX / window.innerWidth, y: clientY / window.innerHeight }, { particleCount: 50, spread: 60, ...opts });
}

export function heartsBurst(origin = { x: 0.5, y: 0.6 }) {
  try {
    const heart = confetti.shapeFromText({ text: '💖', scalar: 2 });
    confetti({
      particleCount: 28,
      spread: 90,
      startVelocity: 30,
      origin,
      shapes: [heart],
      scalar: 2,
      zIndex: 3000,
      disableForReducedMotion: true,
    });
  } catch {
    burst(origin);
  }
}

export function sideCannons(duration = 2500) {
  const end = Date.now() + duration;
  (function frame() {
    confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: COLORS, zIndex: 3000, disableForReducedMotion: true });
    confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: COLORS, zIndex: 3000, disableForReducedMotion: true });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

export function rain(duration = 2000) {
  const end = Date.now() + duration;
  (function frame() {
    confetti({
      particleCount: 3,
      startVelocity: 0,
      ticks: 220,
      gravity: 0.5,
      spread: 360,
      origin: { x: Math.random(), y: -0.05 },
      colors: COLORS,
      zIndex: 3000,
      disableForReducedMotion: true,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}
