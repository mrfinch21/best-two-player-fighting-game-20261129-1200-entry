// Ember Clash — everything drawn. One job: turn the combat state into a readable picture.
// The stage never fights the sprites: flat sunset colours, dark fighters on a light bridge.
// Fighters are drawn procedurally (no image assets), distinct in silhouette and colour.
import { W, H, GROUND_Y, STAGE } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    this.shakeX = 0; this.shakeY = 0;
  }
  draw(world) {
    const c = this.ctx;
    c.save();
    if (world.combat.shake > 0.5) {
      this.shakeX = (Math.random() - 0.5) * world.combat.shake;
      this.shakeY = (Math.random() - 0.5) * world.combat.shake;
      c.translate(this.shakeX, this.shakeY);
    }
    this._stage(c, world.frame);
    this._projectiles(c, world.combat.projectiles);
    this._fighter(c, world.combat.p1, world.frame);
    this._fighter(c, world.combat.p2, world.frame);
    this._particles(c, world.combat.particles);
    c.restore();
    this._hud(c, world);
    if (world.screen === 'title') this._title(c, world);
    if (world.screen === 'matchEnd') this._matchEnd(c, world);
  }
  _stage(c, frame) {
    // Sunset sky.
    const sky = c.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, STAGE.skyTop); sky.addColorStop(0.55, STAGE.skyMid); sky.addColorStop(1, STAGE.skyLow);
    c.fillStyle = sky; c.fillRect(0, 0, W, GROUND_Y + 120);
    // Sun + glow.
    c.fillStyle = STAGE.sunGlow;
    c.beginPath(); c.arc(640, 470, 120, 0, Math.PI * 2); c.fill();
    c.fillStyle = STAGE.sun;
    c.beginPath(); c.arc(640, 470, 62, 0, Math.PI * 2); c.fill();
    // Drifting clouds.
    c.fillStyle = STAGE.cloud;
    for (let i = 0; i < 4; i++) {
      const cx = ((frame * 0.25 + i * 340) % (W + 260)) - 130;
      const cy = 90 + i * 55;
      c.beginPath();
      c.ellipse(cx, cy, 70, 16, 0, 0, Math.PI * 2);
      c.ellipse(cx + 44, cy + 8, 48, 12, 0, 0, Math.PI * 2);
      c.fill();
    }
    // Mountains.
    c.fillStyle = STAGE.mountainFar;
    c.beginPath(); c.moveTo(0, 560); c.lineTo(180, 380); c.lineTo(360, 560); c.lineTo(620, 420); c.lineTo(860, 560); c.lineTo(1080, 400); c.lineTo(1280, 560); c.lineTo(1280, 620); c.lineTo(0, 620); c.closePath(); c.fill();
    c.fillStyle = STAGE.mountainNear;
    c.beginPath(); c.moveTo(0, 600); c.lineTo(240, 500); c.lineTo(480, 600); c.lineTo(760, 510); c.lineTo(1020, 600); c.lineTo(1280, 520); c.lineTo(1280, 620); c.lineTo(0, 620); c.closePath(); c.fill();
    // Torii gate behind the bridge.
    c.fillStyle = STAGE.toriiDark; c.fillRect(596, 300, 16, 180); c.fillRect(668, 300, 16, 180);
    c.fillStyle = STAGE.torii; c.fillRect(560, 282, 160, 20); c.fillRect(576, 318, 128, 12);
    // Bridge: planks + ropes + posts.
    c.fillStyle = STAGE.bridgeDark; c.fillRect(0, GROUND_Y, W, 120);
    for (let x = 0; x < W; x += 46) {
      c.fillStyle = (x / 46) % 2 === 0 ? STAGE.plank : STAGE.bridge;
      c.fillRect(x + 2, GROUND_Y, 42, 26);
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 2, GROUND_Y + 22, 42, 4);
    }
    c.strokeStyle = STAGE.rope; c.lineWidth = 5;
    c.beginPath(); c.moveTo(0, GROUND_Y - 42); c.quadraticCurveTo(640, GROUND_Y - 8, W, GROUND_Y - 42); c.stroke();
    c.beginPath(); c.moveTo(0, GROUND_Y - 6); c.lineTo(W, GROUND_Y - 6); c.stroke();
    for (let x = 60; x < W; x += 120) {
      c.fillStyle = STAGE.bridgeDark; c.fillRect(x - 5, GROUND_Y - 52, 10, 52);
      c.fillStyle = STAGE.plank; c.fillRect(x - 7, GROUND_Y - 56, 14, 8);
    }
  }
  _projectiles(c, list) {
    for (const pr of list) {
      c.save();
      c.shadowColor = pr.color; c.shadowBlur = 18;
      c.fillStyle = pr.color;
      c.beginPath(); c.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2); c.fill();
      c.fillStyle = pr.light;
      c.beginPath(); c.arc(pr.x - pr.r * 0.25, pr.y - pr.r * 0.25, pr.r * 0.55, 0, Math.PI * 2); c.fill();
      c.restore();
    }
  }
  _fighter(c, f, frame) {
    const s = f.spec;
    const bob = f.state === 'walk' ? Math.sin(f.walkFrame * 0.35) * 3 : Math.sin(frame * 0.06 + (f === f ? 0 : 2)) * 1.5;
    const dir = f.facing;
    const x = f.x, y = f.y + bob * (f.onGround ? 1 : 0);
    const w = f.w, h = f.h;
    c.save();
    // Shadow.
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.beginPath(); c.ellipse(f.cx, GROUND_Y + 8, w * 0.55, 7, 0, 0, Math.PI * 2); c.fill();
    // KO: lying flat.
    if (f.state === 'ko') {
      c.translate(f.cx, GROUND_Y - 14);
      c.rotate(dir * 0.12);
      c.fillStyle = s.dark;
      c.fillRect(-w / 2, -22, w, 22);
      c.fillStyle = s.color;
      c.beginPath(); c.arc(w / 2 + 6, -14, 13, 0, Math.PI * 2); c.fill();
      c.restore();
      return;
    }
    // Legs.
    const step = f.state === 'walk' ? Math.sin(f.walkFrame * 0.4) * 10 : 0;
    c.strokeStyle = s.dark; c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(f.cx - 8, y + h - 52); c.lineTo(f.cx - 12 + step, GROUND_Y); c.stroke();
    c.beginPath(); c.moveTo(f.cx + 8, y + h - 52); c.lineTo(f.cx + 12 - step, GROUND_Y); c.stroke();
    // Torso.
    c.fillStyle = s.color;
    const torsoH = 62;
    c.beginPath();
    c.roundRect(x + 6, y + 34, w - 12, torsoH, 12);
    c.fill();
    // Sash / belt.
    c.fillStyle = s.accent; c.fillRect(x + 6, y + 34 + torsoH - 12, w - 12, 8);
    // Head.
    c.fillStyle = '#f2c89b';
    c.beginPath(); c.arc(f.cx, y + 18, 17, 0, Math.PI * 2); c.fill();
    // Headband (Kira: ember tails; Bram: stone topknot).
    c.fillStyle = s.dark;
    c.fillRect(f.cx - 17, y + 4, 34, 7);
    if (s.name === 'KIRA') {
      c.fillStyle = s.light;
      c.beginPath(); c.moveTo(f.cx - dir * 14, y + 8); c.lineTo(f.cx - dir * 34, y + 22 + Math.sin(frame * 0.2) * 3); c.lineTo(f.cx - dir * 30, y + 4); c.closePath(); c.fill();
    } else {
      c.fillStyle = s.light; c.beginPath(); c.arc(f.cx, y - 2, 7, 0, Math.PI * 2); c.fill();
    }
    // Arms by state.
    const armY = y + 46;
    const guardX = f.cx + dir * 16;
    const reach = 34;
    c.strokeStyle = s.color; c.lineWidth = 10; c.lineCap = 'round';
    if (f.isAttacking()) {
      const mv = f.attack.move, fr = f.attack.frame;
      const ext = fr < mv.startup ? 0.3 : (fr < mv.startup + mv.active ? 1 : 0.5);
      if (f.attack.kind === 'punch') {
        c.beginPath(); c.moveTo(f.cx, armY); c.lineTo(f.cx + dir * reach * ext, armY + 2); c.stroke();
        c.beginPath(); c.moveTo(f.cx - dir * 8, armY + 8); c.lineTo(f.cx - dir * 20, armY + 16); c.stroke();
        c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(f.cx + dir * reach * ext, armY + 2, 8, 0, Math.PI * 2); c.fill();
      } else if (f.attack.kind === 'kick') {
        // Leg extended.
        c.strokeStyle = s.dark; c.lineWidth = 12;
        c.beginPath(); c.moveTo(f.cx, y + h - 52); c.lineTo(f.cx + dir * (reach + 26) * ext, GROUND_Y - 26); c.stroke();
        c.beginPath(); c.moveTo(f.cx, armY); c.lineTo(f.cx + dir * 18, armY + 10); c.stroke();
        c.beginPath(); c.moveTo(f.cx, armY); c.lineTo(f.cx - dir * 14, armY + 14); c.stroke();
      } else {
        // Special: both arms forward, glowing hands.
        c.beginPath(); c.moveTo(f.cx, armY); c.lineTo(f.cx + dir * 30, armY); c.stroke();
        c.beginPath(); c.moveTo(f.cx, armY + 12); c.lineTo(f.cx + dir * 28, armY + 6); c.stroke();
        c.save(); c.shadowColor = s.light; c.shadowBlur = 16;
        c.fillStyle = s.light; c.beginPath(); c.arc(f.cx + dir * 34, armY + 3, 10, 0, Math.PI * 2); c.fill(); c.restore();
      }
    } else if (f.isBlocking()) {
      c.beginPath(); c.moveTo(f.cx, armY); c.lineTo(f.cx + dir * 20, armY - 8); c.stroke();
      c.beginPath(); c.moveTo(f.cx, armY + 12); c.lineTo(f.cx + dir * 20, armY + 20); c.stroke();
      c.strokeStyle = 'rgba(207,232,255,0.8)'; c.lineWidth = 3;
      c.beginPath(); c.arc(f.cx + dir * 26, armY + 6, 16, -1.2, 1.2); c.stroke();
    } else if (f.state === 'hit') {
      c.beginPath(); c.moveTo(f.cx, armY); c.lineTo(f.cx - dir * 16, armY - 10); c.stroke();
      c.beginPath(); c.moveTo(f.cx, armY + 12); c.lineTo(f.cx - dir * 12, armY + 22); c.stroke();
    } else {
      // Idle / walk guard.
      c.beginPath(); c.moveTo(f.cx, armY); c.lineTo(guardX, armY - 6); c.stroke();
      c.beginPath(); c.moveTo(f.cx, armY + 12); c.lineTo(guardX - dir * 4, armY + 20); c.stroke();
    }
    c.restore();
  }
  _particles(c, list) {
    for (const pt of list) {
      c.globalAlpha = Math.max(0, pt.life / 20);
      c.fillStyle = pt.color;
      c.beginPath(); c.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
  }
  _bar(c, x, y, w, h, frac, color, flip) {
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
    c.fillStyle = '#3a1020'; c.fillRect(x, y, w, h);
    const fw = Math.max(0, Math.min(1, frac)) * w;
    c.fillStyle = frac > 0.25 ? color : '#ff3b30';
    if (flip) c.fillRect(x + w - fw, y, fw, h);
    else c.fillRect(x, y, fw, h);
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 2; c.strokeRect(x - 2, y - 2, w + 4, h + 4);
  }
  _hud(c, world) {
    const cb = world.combat, p1 = cb.p1, p2 = cb.p2;
    // Health bars.
    this._bar(c, 40, 26, 480, 26, p1.hp / p1.spec.hp, '#ffcf3d', false);
    this._bar(c, 760, 26, 480, 26, p2.hp / p2.spec.hp, '#ffcf3d', true);
    c.fillStyle = '#fff'; c.font = 'bold 22px sans-serif'; c.textAlign = 'left';
    c.fillText(p1.name, 44, 78); c.fillText(`P1 — ${p1.spec.title}`, 44, 100);
    c.textAlign = 'right';
    c.fillText(p2.name, 1236, 78); c.fillText(`P2 — ${p2.spec.title}`, 1236, 100);
    // Round pips.
    for (let i = 0; i < 2; i++) {
      c.fillStyle = i < p1.roundsWon ? '#ffd23e' : 'rgba(255,255,255,0.25)';
      c.beginPath(); c.arc(56 + i * 28, 118, 9, 0, Math.PI * 2); c.fill();
      c.fillStyle = i < p2.roundsWon ? '#ffd23e' : 'rgba(255,255,255,0.25)';
      c.beginPath(); c.arc(1224 - i * 28, 118, 9, 0, Math.PI * 2); c.fill();
    }
    // Timer.
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.beginPath(); c.arc(640, 52, 34, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#ffd23e'; c.lineWidth = 3; c.beginPath(); c.arc(640, 52, 34, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#fff'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center';
    c.fillText(String(Math.max(0, cb.timeLeft)), 640, 63);
    c.font = 'bold 13px sans-serif'; c.fillText(`ROUND ${cb.round}`, 640, 104);
    // Meter bars.
    this._bar(c, 40, 668, 300, 12, p1.meter / 100, p1.spec.color, false);
    this._bar(c, 940, 668, 300, 12, p2.meter / 100, p2.spec.color, true);
    c.font = 'bold 13px sans-serif'; c.textAlign = 'left';
    c.fillStyle = '#fff'; c.fillText('METER — H for special (50)', 44, 660);
    c.textAlign = 'right'; c.fillText('METER — / for special (50)', 1236, 660);
    // Banner (ROUND / K.O. / TIME UP). Only during the fight — never over the title screen.
    if (world.screen === 'fight' && cb.bannerTimer > 0 && cb.banner) {
      const a = Math.min(1, cb.bannerTimer / 30);
      c.globalAlpha = a;
      c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 250, W, 110);
      c.fillStyle = cb.banner === 'K.O.' ? '#ff3b30' : '#ffd23e';
      c.font = 'bold 84px sans-serif'; c.textAlign = 'center';
      c.fillText(cb.banner, 640, 330);
      c.globalAlpha = 1;
    }
  }
  _title(c, world) {
    c.fillStyle = 'rgba(20,8,32,0.72)'; c.fillRect(0, 0, W, H);
    c.textAlign = 'center';
    c.fillStyle = '#ffd23e'; c.font = 'bold 96px sans-serif';
    c.fillText('EMBER CLASH', 640, 190);
    c.fillStyle = '#fff'; c.font = 'bold 26px sans-serif';
    c.fillText('KIRA, the Ember Fist  vs  BRAM, the Stone Guard', 640, 240);
    c.font = '20px sans-serif'; c.fillStyle = '#ffe9c9';
    c.fillText('Two fighters. One bridge. First to 2 rounds.', 640, 276);
    // Controls.
    c.font = 'bold 18px monospace'; c.textAlign = 'left'; c.fillStyle = '#fff';
    const lines = [
      'P1  A/D move   W jump   S block   F punch   G kick   H special',
      'P2  ←/→ move   ↑ jump   ↓ block   , punch   . kick   / special',
      'Mouse: click FIGHT to start. Best of 3 rounds, 60 seconds each.',
    ];
    lines.forEach((ln, i) => c.fillText(ln, 330, 340 + i * 30));
    // FIGHT button.
    c.fillStyle = '#ff6a2a';
    c.beginPath(); c.roundRect(520, 450, 240, 72, 14); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center';
    c.fillText('▶  FIGHT', 640, 498);
    world.fightButton = { x: 520, y: 450, w: 240, h: 72 };
    c.font = '15px sans-serif'; c.fillStyle = '#c9b8ff';
    c.fillText('A complete two-player fighting game — health bars, ranged moves, blocks, specials, rounds and a winner.', 640, 570);
    if (world.combat.log.length > 0) {
      c.font = '15px monospace'; c.fillStyle = '#9be8d8';
      c.fillText(world.combat.log[0], 640, 606);
    }
  }
  _matchEnd(c, world) {
    const w = world.combat.winner;
    c.fillStyle = 'rgba(20,8,32,0.66)'; c.fillRect(0, 0, W, H);
    c.textAlign = 'center';
    c.fillStyle = '#ffd23e'; c.font = 'bold 72px sans-serif';
    c.fillText(`${w ? w.name : 'DRAW'} WINS`, 640, 300);
    c.fillStyle = '#fff'; c.font = 'bold 24px sans-serif';
    c.fillText(`Final score  ${world.combat.p1.roundsWon} – ${world.combat.p2.roundsWon}`, 640, 350);
    c.fillStyle = '#ff6a2a';
    c.beginPath(); c.roundRect(520, 420, 240, 72, 14); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 30px sans-serif';
    c.fillText('↻  REMATCH', 640, 468);
    world.rematchButton = { x: 520, y: 420, w: 240, h: 72 };
  }
}
