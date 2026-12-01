const fs = require("fs");
const path = require("path");
const { ANIME_SEED } = require("../utils/seedData");

const PUBLIC_DIR = path.join(__dirname, "..", "..", "frontend", "public");
const POSTER_DIR = path.join(PUBLIC_DIR, "posters");
const BANNER_DIR = path.join(PUBLIC_DIR, "banners");

function escapeXml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function hashSeed(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function makeRandom(seed) {
  let state = seed || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function wrapText(text, maxChars) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }

  if (line) lines.push(line);
  return lines;
}

function stars(random, width, height, count, color) {
  const items = [];
  for (let i = 0; i < count; i += 1) {
    const x = Math.round(random() * width);
    const y = Math.round(random() * height * 0.75);
    const r = (random() * 1.8 + 0.4).toFixed(2);
    const opacity = (random() * 0.55 + 0.15).toFixed(2);
    items.push(
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${opacity}"/>`
    );
  }
  return items.join("");
}

function mountains(random, width, height, color, baseline = 0.72) {
  const points = [`0,${height}`, `0,${height * baseline}`];
  const steps = 9;

  for (let i = 1; i <= steps; i += 1) {
    const x = (width / steps) * i;
    const y = height * baseline - random() * height * 0.18;
    points.push(`${x.toFixed(0)},${y.toFixed(0)}`);
  }

  points.push(`${width},${height}`);
  return `<polygon points="${points.join(" ")}" fill="${color}"/>`;
}

function posterSvg(anime, index) {
  const [dark, accent, accent2] = anime.palette;
  const random = makeRandom(hashSeed(anime.slug));
  const titleLines = wrapText(anime.title, 18);
  const titleSize = titleLines.length > 2 ? 46 : 54;
  const titleStart = 742 - (titleLines.length - 1) * (titleSize + 8);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900" role="img" aria-label="${escapeXml(anime.title)} poster">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${dark}"/>
      <stop offset="1" stop-color="#05050a"/>
    </linearGradient>
    <radialGradient id="glowA" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.85"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${accent2}" stop-opacity="0.7"/>
      <stop offset="1" stop-color="${accent2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#05050a" stop-opacity="0"/>
      <stop offset="0.55" stop-color="#05050a" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#05050a" stop-opacity="0.98"/>
    </linearGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="46"/></filter>
    <filter id="soft"><feGaussianBlur stdDeviation="12"/></filter>
  </defs>
  <rect width="600" height="900" fill="url(#bg)"/>
  <rect width="600" height="900" fill="url(#glowA)" opacity="0.55" transform="translate(470 130)"/>
  <rect width="600" height="900" fill="url(#glowB)" opacity="0.4" transform="translate(80 640)"/>
  ${stars(random, 600, 900, 70, accent2)}
  <circle cx="455" cy="205" r="132" fill="none" stroke="${accent2}" stroke-width="1.5" opacity="0.55"/>
  <circle cx="455" cy="205" r="96" fill="${accent}" opacity="0.13" filter="url(#blur)"/>
  <circle cx="455" cy="205" r="72" fill="none" stroke="${accent}" stroke-width="0.8" opacity="0.5" stroke-dasharray="3 9"/>
  <g opacity="0.5" stroke="${accent}" stroke-width="1">
    <line x1="-40" y1="330" x2="260" y2="70"/>
    <line x1="-20" y1="390" x2="300" y2="110"/>
    <line x1="340" y1="420" x2="640" y2="160"/>
    <line x1="380" y1="470" x2="680" y2="210"/>
  </g>
  <g opacity="0.16" stroke="${accent2}" stroke-width="1">
    <line x1="0" y1="120" x2="600" y2="120"/>
    <line x1="0" y1="240" x2="600" y2="240"/>
    <line x1="0" y1="360" x2="600" y2="360"/>
    <line x1="120" y1="0" x2="120" y2="560"/>
    <line x1="240" y1="0" x2="240" y2="560"/>
    <line x1="360" y1="0" x2="360" y2="560"/>
    <line x1="480" y1="0" x2="480" y2="560"/>
  </g>
  ${mountains(random, 600, 900, "#07070d", 0.7)}
  ${mountains(random, 600, 900, "#0b0b16", 0.82)}
  <g fill="#05050a" opacity="0.85">
    <rect x="36" y="720" width="34" height="90"/>
    <rect x="78" y="700" width="26" height="110"/>
    <rect x="112" y="742" width="44" height="68"/>
    <rect x="166" y="716" width="20" height="94"/>
    <rect x="424" y="732" width="30" height="78"/>
    <rect x="462" y="706" width="42" height="104"/>
    <rect x="512" y="748" width="24" height="62"/>
  </g>
  <rect width="600" height="900" fill="url(#fade)"/>
  <g font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif">
    <text x="48" y="64" fill="${accent2}" font-size="14" font-weight="700" letter-spacing="5">ANISHELF ORIGINAL</text>
    <text x="48" y="96" fill="#ffffff" opacity="0.65" font-size="13" letter-spacing="2.5">${escapeXml(
      anime.genres.slice(0, 3).join(" / ").toUpperCase()
    )}</text>
    ${titleLines
      .map(
        (line, lineIndex) =>
          `<text x="48" y="${
            titleStart + lineIndex * (titleSize + 8)
          }" fill="#ffffff" font-size="${titleSize}" font-weight="800" letter-spacing="-1">${escapeXml(
            line
          )}</text>`
      )
      .join("\n    ")}
    <rect x="48" y="${titleStart + titleLines.length * (titleSize + 8) + 14}" width="52" height="4" rx="2" fill="${accent}"/>
    <text x="48" y="${titleStart + titleLines.length * (titleSize + 8) + 54}" fill="#ffffff" opacity="0.7" font-size="15" letter-spacing="1.5">${escapeXml(
      `${anime.releaseYear} • ${anime.type} • ${anime.episodeTitles.length} EP`
    )}</text>
    <text x="552" y="864" text-anchor="end" fill="${accent2}" opacity="0.75" font-size="12" letter-spacing="4">${String(
      index + 1
    ).padStart(2, "0")}</text>
  </g>
  <rect x="1" y="1" width="598" height="898" fill="none" stroke="#ffffff" stroke-opacity="0.08"/>
</svg>`;
}

function bannerSvg(anime) {
  const [dark, accent, accent2] = anime.palette;
  const random = makeRandom(hashSeed(`${anime.slug}-banner`));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" role="img" aria-label="${escapeXml(anime.title)} banner">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#05050a"/>
      <stop offset="0.5" stop-color="${dark}"/>
      <stop offset="1" stop-color="#05050a"/>
    </linearGradient>
    <radialGradient id="glowA" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.9"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${accent2}" stop-opacity="0.75"/>
      <stop offset="1" stop-color="${accent2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fadeLeft" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#05050a" stop-opacity="0.98"/>
      <stop offset="0.55" stop-color="#05050a" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#05050a" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fadeBottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#05050a" stop-opacity="0"/>
      <stop offset="1" stop-color="#05050a" stop-opacity="0.95"/>
    </linearGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="90"/></filter>
  </defs>
  <rect width="1600" height="900" fill="url(#bg)"/>
  <rect width="1600" height="900" fill="url(#glowA)" opacity="0.7" transform="translate(1120 250)"/>
  <rect width="1600" height="900" fill="url(#glowB)" opacity="0.5" transform="translate(420 620)"/>
  ${stars(random, 1600, 900, 140, accent2)}
  <circle cx="1160" cy="330" r="250" fill="none" stroke="${accent2}" stroke-width="2" opacity="0.4"/>
  <circle cx="1160" cy="330" r="190" fill="none" stroke="${accent}" stroke-width="1" opacity="0.45" stroke-dasharray="4 14"/>
  <circle cx="1160" cy="330" r="120" fill="${accent}" opacity="0.18" filter="url(#blur)"/>
  <g opacity="0.35" stroke="${accent}" stroke-width="1.2">
    <line x1="900" y1="-100" x2="1500" y2="500"/>
    <line x1="980" y1="-100" x2="1580" y2="500"/>
    <line x1="1060" y1="-100" x2="1660" y2="500"/>
  </g>
  <g opacity="0.14" stroke="${accent2}" stroke-width="1">
    ${Array.from({ length: 13 }, (_, i) => `<line x1="${i * 140}" y1="0" x2="${i * 140}" y2="900"/>`).join("")}
    ${Array.from({ length: 7 }, (_, i) => `<line x1="0" y1="${i * 140}" x2="1600" y2="${i * 140}"/>`).join("")}
  </g>
  ${mountains(random, 1600, 900, "#07070d", 0.74)}
  ${mountains(random, 1600, 900, "#0b0b16", 0.86)}
  <g fill="#05050a" opacity="0.9">
    ${Array.from({ length: 22 }, (_, i) => {
      const x = 760 + i * 42;
      const h = 40 + Math.round(random() * 150);
      return `<rect x="${x}" y="${790 - h}" width="${26 + Math.round(
        random() * 12
      )}" height="${h}"/>`;
    }).join("")}
  </g>
  <rect width="1600" height="900" fill="url(#fadeLeft)"/>
  <rect width="1600" height="900" fill="url(#fadeBottom)"/>
  <g font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif">
    <text x="1490" y="72" text-anchor="end" fill="#ffffff" opacity="0.4" font-size="16" letter-spacing="8">ANISHELF</text>
    <text x="1490" y="836" text-anchor="end" fill="${accent2}" opacity="0.5" font-size="13" letter-spacing="5">${escapeXml(
      anime.genres.slice(0, 3).join(" / ").toUpperCase()
    )}</text>
  </g>
</svg>`;
}

function defaultPoster() {
  return posterSvg(
    {
      title: "AniShelf",
      slug: "anishelf-default",
      palette: ["#0f172a", "#8b5cf6", "#ec4899"],
      genres: ["Anime", "Streaming"],
      releaseYear: new Date().getFullYear(),
      type: "TV",
      episodeTitles: [1, 2, 3],
    },
    0
  );
}

function defaultBanner() {
  return bannerSvg({
    title: "AniShelf",
    slug: "anishelf-default",
    palette: ["#0f172a", "#8b5cf6", "#ec4899"],
    genres: ["Anime", "Streaming"],
  });
}

function main() {
  fs.mkdirSync(POSTER_DIR, { recursive: true });
  fs.mkdirSync(BANNER_DIR, { recursive: true });

  ANIME_SEED.forEach((anime, index) => {
    fs.writeFileSync(
      path.join(POSTER_DIR, `${anime.slug}.svg`),
      posterSvg(anime, index)
    );
    fs.writeFileSync(
      path.join(BANNER_DIR, `${anime.slug}.svg`),
      bannerSvg(anime)
    );
  });

  fs.writeFileSync(path.join(POSTER_DIR, "default.svg"), defaultPoster());
  fs.writeFileSync(path.join(BANNER_DIR, "default.svg"), defaultBanner());

  console.log(
    `Generated ${ANIME_SEED.length} posters and banners in ${PUBLIC_DIR}`
  );
}

main();
