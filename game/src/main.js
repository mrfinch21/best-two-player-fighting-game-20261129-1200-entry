// Ember Clash — the game loop. One job: own the screen state, step the fight, render.
// Screens: title -> fight -> matchEnd. With ?shot=<name> it renders one autopilot frame
// (for screenshots) and stops; without it, it runs the live game at 60 fps.
import { W, H, FIGHTERS } from './config.js';
import { Fighter } from './fighter.js';
import { Combat } from './combat.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { AudioSys } from './audio.js';
import { runShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const renderer = new Renderer(canvas);
const input = new Input();
const audio = new AudioSys();

const p1 = new Fighter(FIGHTERS.kira, 300, 1);
const p2 = new Fighter(FIGHTERS.bram, W - 300 - FIGHTERS.bram.width, -1);
const combat = new Combat(p1, p2);
combat.resetMatch();

const world = { screen: 'title', frame: 0, combat, fightButton: null, rematchButton: null };
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// Screenshot mode: run the autopilot, render once, and stop (no live loop).
if (shot) {
  const ok = runShot(combat, shot);
  if (ok) {
    world.screen = shot === 'start' ? 'title' : 'fight';
    if (shot === 'end') world.screen = 'fight'; // KO banner is drawn by the HUD
    renderer.draw(world);
    document.title = `Ember Clash — shot ${shot}`;
    // Signal headless capture that the frame is ready.
    document.documentElement.setAttribute('data-shot-ready', '1');
  }
} else {
  // Live game.
  let last = performance.now();
  let acc = 0;
  const STEP = 1000 / 60;
  function onEvent(type) {
    if (type === 'hit' || type === 'block' || type === 'ko') audio.play(type);
    if (type === 'round') audio.play('round');
  }
  function loop(now) {
    requestAnimationFrame(loop);
    acc += Math.min(100, now - last);
    last = now;
    while (acc >= STEP) {
      acc -= STEP;
      world.frame++;
      if (world.screen === 'title') {
        audio.ensure();
        if (input.mouse.clicked && world.fightButton) {
          const b = world.fightButton, m = input.mouse;
          if (m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) {
            combat.resetMatch();
            world.screen = 'fight';
            audio.play('round');
          }
        }
        // Keep the title lively: fighters idle on the bridge behind the overlay.
        combat.p1.update({ left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false });
        combat.p2.update({ left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false });
      } else if (world.screen === 'fight') {
        audio.ensure();
        combat.step(input.player(1), input.player(2), onEvent);
        if (combat.phase === 'matchEnd') world.screen = 'matchEnd';
      } else if (world.screen === 'matchEnd') {
        if (input.mouse.clicked && world.rematchButton) {
          const b = world.rematchButton, m = input.mouse;
          if (m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) {
            combat.resetMatch();
            world.screen = 'fight';
            audio.play('round');
          }
        }
      }
      input.endFrame();
    }
    renderer.draw(world);
  }
  requestAnimationFrame(loop);
}
