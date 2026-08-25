const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const framesDir = '/tmp/jarvis_frames';
if (fs.existsSync(framesDir)) {
  fs.rmSync(framesDir, { recursive: true, force: true });
}
fs.mkdirSync(framesDir, { recursive: true });

const fps = 15;
const durationSeconds = 18;
const totalFrames = fps * durationSeconds;

console.log(`Generating ${totalFrames} frame SVGs...`);

for (let i = 0; i < totalFrames; i++) {
  const t = i / fps; // Current timestamp in seconds
  const progress = i / totalFrames;

  // Scene breakdown:
  // 0s - 2s: Black to sphere initialization
  // 2s - 5s: JARVIS title
  // 5s - 7s: Glasses icon
  // 7s - 9s: Microphone icon
  // 9s - 11s: Helmet icon
  // 11s - 13s: Digital Clock 7:42:42 AM
  // 13s - 15s: Calendar JANUARY 4
  // 15s - 18s: Arc Reactor & Power Level 0% -> 100%

  let content = '';

  // Rotating rings variables
  const rot1 = (t * 40) % 360;
  const rot2 = (-t * 60) % 360;

  if (t < 2.0) {
    // Phase 1: Sphere intro
    const opacity = Math.min(1, t / 1.0);
    content = `
      <g opacity="${opacity}">
        <circle cx="360" cy="640" r="220" fill="none" stroke="#00f0ff" stroke-width="2" stroke-dasharray="15 10 5 10" transform="rotate(${rot1} 360 640)" />
        <circle cx="360" cy="640" r="170" fill="none" stroke="#00c8ff" stroke-width="3" stroke-dasharray="30 15" transform="rotate(${rot2} 360 640)" />
        <circle cx="360" cy="640" r="80" fill="none" stroke="#00f0ff" stroke-width="1.5" />
        <circle cx="360" cy="640" r="10" fill="#00f0ff" />
        <text x="360" y="900" font-family="monospace" font-size="16" fill="#00f0ff" text-anchor="middle" letter-spacing="4">SYSTEM INITIALIZING</text>
      </g>
    `;
  } else if (t < 5.0) {
    // Phase 2: JARVIS title
    content = `
      <g>
        <circle cx="360" cy="640" r="220" fill="none" stroke="#00f0ff" stroke-width="2" stroke-dasharray="15 10 5 10" transform="rotate(${rot1} 360 640)" />
        <circle cx="360" cy="640" r="170" fill="none" stroke="#00c8ff" stroke-width="2" transform="rotate(${rot2} 360 640)" />
        <text x="360" y="630" font-family="monospace" font-weight="900" font-size="54" fill="#00f0ff" text-anchor="middle" letter-spacing="12">J A R V I S</text>
        <text x="360" y="680" font-family="monospace" font-size="14" fill="#00c8ff" text-anchor="middle" letter-spacing="4">VIRTUAL ARTIFICIAL INTELLIGENCE</text>
      </g>
    `;
  } else if (t < 7.0) {
    // Phase 3: Glasses HUD
    content = `
      <g>
        <circle cx="360" cy="640" r="220" fill="none" stroke="#00f0ff" stroke-width="2" transform="rotate(${rot1} 360 640)" />
        <!-- Glasses icon -->
        <circle cx="300" cy="640" r="45" fill="none" stroke="#00f0ff" stroke-width="4" />
        <circle cx="420" cy="640" r="45" fill="none" stroke="#00f0ff" stroke-width="4" />
        <line x1="345" y1="640" x2="375" y2="640" stroke="#00f0ff" stroke-width="4" />
        <text x="360" y="740" font-family="monospace" font-size="14" fill="#00c8ff" text-anchor="middle" letter-spacing="3">SMART OPTICS CONNECTED</text>
      </g>
    `;
  } else if (t < 9.0) {
    // Phase 4: Mic HUD
    content = `
      <g>
        <circle cx="360" cy="640" r="220" fill="none" stroke="#00f0ff" stroke-width="2" transform="rotate(${rot1} 360 640)" />
        <circle cx="360" cy="640" r="60" fill="#002341" stroke="#00f0ff" stroke-width="3" />
        <!-- Mic symbol -->
        <rect x="348" y="615" width="24" height="35" rx="12" fill="none" stroke="#00f0ff" stroke-width="3" />
        <path d="M338 635 A 22 22 0 0 0 382 635" fill="none" stroke="#00f0ff" stroke-width="3" />
        <line x1="360" y1="657" x2="360" y2="670" stroke="#00f0ff" stroke-width="3" />
        <text x="360" y="740" font-family="monospace" font-size="14" fill="#00c8ff" text-anchor="middle" letter-spacing="3">VOICE COMMAND READY</text>
      </g>
    `;
  } else if (t < 11.0) {
    // Phase 5: Helmet HUD
    content = `
      <g>
        <circle cx="360" cy="640" r="220" fill="none" stroke="#00f0ff" stroke-width="2" transform="rotate(${rot1} 360 640)" />
        <!-- Helmet outline -->
        <path d="M300 590 L420 590 L440 640 L410 700 L360 720 L310 700 L280 640 Z" fill="none" stroke="#00f0ff" stroke-width="3" />
        <polygon points="320,620 350,625 320,635" fill="#00f0ff" />
        <polygon points="400,620 370,625 400,635" fill="#00f0ff" />
        <text x="360" y="760" font-family="monospace" font-size="14" fill="#00c8ff" text-anchor="middle" letter-spacing="3">24 HOURS / 7 DAYS A WEEK</text>
      </g>
    `;
  } else if (t < 13.0) {
    // Phase 6: Clock
    content = `
      <g>
        <circle cx="360" cy="640" r="220" fill="none" stroke="#00f0ff" stroke-width="2" transform="rotate(${rot1} 360 640)" />
        <rect x="220" y="590" width="280" height="100" rx="20" fill="#001830" stroke="#00f0ff" stroke-width="3" />
        <text x="360" y="655" font-family="monospace" font-weight="900" font-size="42" fill="#00f0ff" text-anchor="middle" letter-spacing="2">07:42:42 <tspan font-size="20">AM</tspan></text>
      </g>
    `;
  } else if (t < 15.0) {
    // Phase 7: Calendar
    content = `
      <g>
        <circle cx="360" cy="640" r="220" fill="none" stroke="#00f0ff" stroke-width="2" transform="rotate(${rot1} 360 640)" />
        <rect x="250" y="580" width="220" height="120" rx="16" fill="#001830" stroke="#00f0ff" stroke-width="3" />
        <text x="360" y="615" font-family="monospace" font-size="16" fill="#00c8ff" text-anchor="middle" letter-spacing="4">JANUARY 2026</text>
        <text x="360" y="675" font-family="monospace" font-weight="bold" font-size="52" fill="#00f0ff" text-anchor="middle">4</text>
      </g>
    `;
  } else {
    // Phase 8: Arc Reactor & Power Level Ramp
    const powerPct = Math.min(100, Math.max(0, ((t - 15) / 3.0) * 100)).toFixed(1);
    content = `
      <g>
        <!-- Arc Reactor Core -->
        <circle cx="360" cy="550" r="90" fill="#001428" stroke="#00f0ff" stroke-width="4" />
        <polygon points="360,490 415,580 305,580" fill="none" stroke="#00f0ff" stroke-width="4" />
        <circle cx="360" cy="550" r="30" fill="#00f0ff" />
        
        <!-- Power Bar Container -->
        <rect x="180" y="700" width="360" height="30" rx="15" fill="#001020" stroke="#00f0ff" stroke-width="2" />
        <rect x="184" y="704" width="${(352 * powerPct) / 100}" height="22" rx="11" fill="#00f0ff" />
        
        <text x="180" y="680" font-family="monospace" font-size="16" font-weight="bold" fill="#00f0ff">POWER LEVEL</text>
        <text x="540" y="680" font-family="monospace" font-size="18" font-weight="bold" fill="#00f0ff" text-anchor="end">${powerPct}%</text>
        
        <text x="360" y="770" font-family="monospace" font-size="14" fill="#00c8ff" text-anchor="middle" letter-spacing="3">SYSTEMS OPERATIONAL</text>
      </g>
    `;
  }

  // Bottom dock (present across phases)
  const dock = `
    <rect x="160" y="1160" width="400" height="60" rx="30" fill="#001224" stroke="#00f0ff" stroke-width="2" opacity="0.9" />
    <text x="210" y="1198" font-size="22" fill="#00f0ff">🕒</text>
    <text x="280" y="1198" font-size="22" fill="#00f0ff">🔗</text>
    <text x="360" y="1198" font-size="22" fill="#00f0ff">🎙️</text>
    <text x="440" y="1198" font-size="22" fill="#00f0ff">🌐</text>
    <text x="510" y="1198" font-size="22" fill="#00f0ff">🤖</text>
  `;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
    <svg width="720" height="1280" viewBox="0 0 720 1280" xmlns="http://www.w3.org/2000/svg">
      <rect width="720" height="1280" fill="#00040a" />
      ${content}
      ${dock}
    </svg>
  `;

  const frameNum = String(i + 1).padStart(4, '0');
  const svgPath = path.join(framesDir, `frame_${frameNum}.svg`);
  const pngPath = path.join(framesDir, `frame_${frameNum}.png`);
  
  fs.writeFileSync(svgPath, svg);
  // Convert SVG to PNG using convert
  execSync(`convert -background "#00040a" "${svgPath}" "${pngPath}"`);
}

console.log('Encoding PNG frames into jarvis_startup.mp4 using ffmpeg...');
execSync(`ffmpeg -y -framerate ${fps} -i "${framesDir}/frame_%04d.png" -c:v libx264 -pix_fmt yuv420p -preset medium public/jarvis_startup.mp4`);
fs.copyFileSync('public/jarvis_startup.mp4', 'dist/jarvis_startup.mp4');

console.log('Video generated successfully!');
