export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const rand = (min, max) => Math.random() * (max - min) + min;
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const pad2 = (n) => String(n).padStart(2, '0');

/** Next occurrence (this year or next) of the birthday, relative to today. */
export function nextBirthday({ month, day }, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let d = new Date(now.getFullYear(), month - 1, day);
  if (d < today) d = new Date(now.getFullYear() + 1, month - 1, day);
  return d;
}

export function daysUntil(birthday, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const next = nextBirthday(birthday, now);
  return Math.round((next - today) / 86400000);
}

/** Shrinks an image file to a small JPEG data-URL so it fits in localStorage. */
export function fileToSmallDataUrl(file, max = 720, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/** Pretty SVG placeholder image used until real photos are added. */
export function placeholderImage(i = 0) {
  const palettes = [
    ['#ff9ed2', '#8b5cf6'],
    ['#c4a7ff', '#3b2a8f'],
    ['#ffb3d9', '#6d4aff'],
    ['#a5b4ff', '#d946a8'],
    ['#ffc2e2', '#5b3ccc'],
    ['#d8b4fe', '#ec4899'],
  ];
  const [a, b] = palettes[i % palettes.length];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 440'>
<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs>
<rect width='400' height='440' fill='url(#g)'/>
<g fill='white' opacity='.75'><circle cx='70' cy='80' r='3'/><circle cx='330' cy='60' r='2'/><circle cx='300' cy='150' r='3'/><circle cx='110' cy='170' r='2'/><circle cx='360' cy='260' r='2'/><circle cx='50' cy='300' r='3'/></g>
<circle cx='200' cy='190' r='62' fill='white' opacity='.2'/>
<path d='M200 232c-34-24-52-42-52-64 0-16 12-28 27-28 11 0 20 6 25 15 5-9 14-15 25-15 15 0 27 12 27 28 0 22-18 40-52 64z' fill='white' opacity='.9'/>
<text x='200' y='340' text-anchor='middle' font-family='Georgia,serif' font-size='24' fill='white' opacity='.95'>Your photo here</text>
<text x='200' y='372' text-anchor='middle' font-family='Arial,sans-serif' font-size='15' fill='white' opacity='.7'>tap to replace</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
