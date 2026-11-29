// Ember Clash — screenshot autopilot. One job: play the real rules forward from a fresh
// world and stop on a frame worth photographing. Deterministic: fixed scripts, no randomness
// beyond the combat's own seeded RNG. Used only when the page opens with ?shot=<name>.
import { mulberry32 } from './random.js';

function noop() { return { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false }; }

// Each shot: a setup (places the fighters / meter / HP) and a per-frame input script.
// runShot steps the combat and returns when the shot's stop condition is met.
export const SHOTS = {
  // Title screen: no fight yet.
  start(combat) { return { frames: 0 }; },
  // Mid-fight: both walk in, trade a punch and a kick, sparks flying.
  play(combat) {
    const i1 = (f) => {
      const it = noop();
      if (f < 55) it.right = true;
      if (f === 62 || f === 63) it.punch = true;
      if (f === 96 || f === 97) it.kick = true;
      if (f >= 110 && f < 140) it.right = true;
      if (f === 146 || f === 147) it.punch = true;
      return it;
    };
    const i2 = (f) => {
      const it = noop();
      if (f < 55) it.left = true;
      if (f >= 60 && f < 92) it.block = true;
      if (f === 100 || f === 101) it.punch = true;
      if (f === 128 || f === 129) it.kick = true;
      return it;
    };
    return { frames: 150, i1, i2 };
  },
  // Special clash: both at full meter. Fired AFTER the ROUND 1 banner clears (90 frames),
  // so the banner never covers the projectiles; captured with both mid-flight.
  special(combat) {
    combat.p1.meter = 100; combat.p2.meter = 100;
    const i1 = (f) => { const it = noop(); if (f === 100 || f === 101) it.special = true; if (f < 14) it.right = true; return it; };
    const i2 = (f) => { const it = noop(); if (f === 108 || f === 109) it.special = true; if (f < 14) it.left = true; return it; };
    return { frames: 145, i1, i2 };
  },
  // KO: P2 is one combo from defeat; P1 closes the distance, then finishes the round.
  end(combat) {
    combat.p2.hp = 9;
    const i1 = (f) => {
      const it = noop();
      if (f < 112) it.right = true; // close to kick range first (~515px)
      if (f === 116 || f === 117) it.kick = true;
      if (f === 136 || f === 137) it.punch = true; // backup finisher
      return it;
    };
    const i2 = (f) => noop();
    return { frames: 400, i1, i2, stopWhen: (c) => c.phase === 'roundEnd' };
  },
};

export function runShot(combat, name) {
  const shot = SHOTS[name];
  if (!shot) return false;
  combat.resetMatch();
  const plan = shot(combat);
  const noopFn = () => noop();
  const i1 = plan.i1 || noopFn, i2 = plan.i2 || noopFn;
  const max = plan.frames || 0;
  for (let f = 0; f < max; f++) {
    combat.step(i1(f), i2(f));
    if (plan.stopWhen && plan.stopWhen(combat)) break;
  }
  return true;
}
