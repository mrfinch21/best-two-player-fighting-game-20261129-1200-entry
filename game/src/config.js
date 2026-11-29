// Ember Clash — shared constants. One job: the numbers every other file reads.
export const W = 1280;
export const H = 720;
export const GROUND_Y = 600; // top of the bridge floor
export const GRAVITY = 0.7;
export const WALK_SPEED = 4.2;
export const JUMP_VELOCITY = -15;
export const ROUND_TIME = 60; // seconds
export const ROUNDS_TO_WIN = 2;

// Fighters: distinct silhouettes and colours (criterion 4).
export const FIGHTERS = {
  kira: {
    name: 'KIRA',
    title: 'Ember Fist',
    color: '#ff6a2a',      // ember orange
    dark: '#b83a12',
    light: '#ffb347',
    accent: '#ffe08a',
    width: 64, height: 148,
    walk: 4.6, jump: -15.5,
    hp: 100,
    punch: { damage: 6, range: 78, startup: 4, active: 3, recovery: 9, knock: 3.2, meter: 6 },
    kick:  { damage: 10, range: 108, startup: 8, active: 4, recovery: 15, knock: 5.0, meter: 9 },
    special:{ damage: 14, range: 999, startup: 12, active: 999, recovery: 22, knock: 6.0, meter: -50, speed: 9 },
  },
  bram: {
    name: 'BRAM',
    title: 'Stone Guard',
    color: '#2fa8a0',      // stone teal
    dark: '#17635e',
    light: '#7fe0d4',
    accent: '#d8fff8',
    width: 78, height: 158,
    walk: 3.6, jump: -14,
    hp: 100,
    punch: { damage: 8, range: 82, startup: 6, active: 3, recovery: 12, knock: 4.0, meter: 7 },
    kick:  { damage: 13, range: 112, startup: 10, active: 4, recovery: 19, knock: 6.5, meter: 11 },
    special:{ damage: 18, range: 999, startup: 16, active: 999, recovery: 26, knock: 8.0, meter: -50, speed: 6.5 },
  },
};

// Stage: sunset dojo bridge. All colours are flat (no image assets).
export const STAGE = {
  skyTop: '#2b1a4d',
  skyMid: '#b83a5e',
  skyLow: '#ff8a3d',
  sun: '#ffd97a',
  sunGlow: 'rgba(255, 190, 90, 0.35)',
  mountainFar: '#5a2d63',
  mountainNear: '#3d1f4d',
  torii: '#c22e2e',
  toriiDark: '#7d1a1a',
  bridge: '#6b4226',
  bridgeDark: '#4a2c17',
  plank: '#8a5a33',
  rope: '#d8b48a',
  cloud: 'rgba(255, 220, 200, 0.55)',
};
