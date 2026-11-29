// Ember Clash — the fight itself. One job: hits, projectiles, timer, rounds, KO.
// Owns: two fighters, projectiles, particles, hit-stop, shake, round state, the clock.
// main.js asks it to step(intent1, intent2) each frame and reads its public fields to render.
import { W, GROUND_Y, ROUND_TIME, ROUNDS_TO_WIN } from './config.js';
import { mulberry32 } from './random.js';

export class Combat {
  constructor(p1, p2) {
    this.p1 = p1; this.p2 = p2;
    this.projectiles = [];
    this.particles = [];
    this.hitStop = 0;      // frames the world freezes on a hit (feel, criterion 3)
    this.shake = 0;        // screen-shake magnitude, decays
    this.timeLeft = ROUND_TIME;
    this.round = 1;
    this.phase = 'fight';  // fight | roundEnd | matchEnd
    this.phaseTimer = 0;
    this.winner = null;    // the Fighter who won the round (or the match)
    this.banner = '';      // ROUND 1 / FIGHT / K.O. / TIME UP / KIRA WINS
    this.bannerTimer = 0;
    this.frame = 0;
    this.rng = mulberry32(20261129);
    this.log = [];         // short event log for the title screen ("last match")
  }
  resetRound() {
    this.p1.reset(300, 1);
    this.p2.reset(1280 - 300 - this.p2.w, -1);
    this.projectiles = [];
    this.particles = [];
    this.hitStop = 0; this.shake = 0;
    this.timeLeft = ROUND_TIME;
    this.phase = 'fight';
    this.phaseTimer = 0;
    this.winner = null;
    this.banner = `ROUND ${this.round}`;
    this.bannerTimer = 90;
    this.frame = 0;
  }
  resetMatch() {
    this.p1.roundsWon = 0; this.p2.roundsWon = 0;
    this.round = 1;
    this.resetRound();
  }
  // A projectile from a special: a fireball (Kira) or a hurled rock (Bram).
  spawnProjectile(from) {
    const dir = from.facing;
    this.projectiles.push({
      x: from.cx + dir * (from.w / 2 + 8), y: from.y + 58,
      vx: dir * (from.spec.special.speed ?? 8),
      damage: from.spec.special.damage, knock: from.spec.special.knock,
      from, color: from.spec.color, light: from.spec.light,
      r: from === this.p1 ? 14 : 17, life: 240,
    });
  }
  step(i1, i2, onEvent) {
    this.frame++;
    if (this.bannerTimer > 0) this.bannerTimer--;
    if (this.phase !== 'fight') {
      this.phaseTimer++;
      this._particles();
      if (this.phase === 'roundEnd' && this.phaseTimer > 150) {
        if (this.p1.roundsWon >= ROUNDS_TO_WIN || this.p2.roundsWon >= ROUNDS_TO_WIN) {
          this.phase = 'matchEnd';
          this.winner = this.p1.roundsWon >= ROUNDS_TO_WIN ? this.p1 : this.p2;
          this.banner = `${this.winner.name} WINS`;
          this.bannerTimer = 240;
          this.log.unshift(`${this.winner.name} wins the match ${this.p1.roundsWon}-${this.p2.roundsWon}`);
          onEvent && onEvent('matchEnd', this.winner);
        } else {
          this.round++;
          this.resetRound();
          onEvent && onEvent('round', this.round);
        }
      }
      return;
    }
    // Timer (only while fighting).
    if (this.frame % 60 === 0) this.timeLeft--;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      const w = this.p1.hp === this.p2.hp ? null : (this.p1.hp > this.p2.hp ? this.p1 : this.p2);
      this._endRound(w, 'TIME UP', onEvent);
      return;
    }
    // Hit-stop freezes the world for a beat (feel).
    if (this.hitStop > 0) { this.hitStop--; this._particles(); return; }
    // Face each other when neutral.
    if (this.p1.state !== 'attack' && this.p1.state !== 'hit' && this.p1.state !== 'ko') this.p1.facing = this.p1.cx < this.p2.cx ? 1 : -1;
    if (this.p2.state !== 'attack' && this.p2.state !== 'hit' && this.p2.state !== 'ko') this.p2.facing = this.p2.cx < this.p1.cx ? 1 : -1;
    // Remember which attacks just started, so specials spawn a projectile once.
    this.p1.update(i1); this.p2.update(i2);
    if (this.p1.attack && this.p1.attack.kind === 'special' && this.p1.attack.frame === this.p1.attack.move.startup && !this.p1.attack.projectileSpawned) {
      this.p1.attack.projectileSpawned = true;
      this.spawnProjectile(this.p1);
    }
    if (this.p2.attack && this.p2.attack.kind === 'special' && this.p2.attack.frame === this.p2.attack.move.startup && !this.p2.attack.projectileSpawned) {
      this.p2.attack.projectileSpawned = true;
      this.spawnProjectile(this.p2);
    }
    // Melee hits.
    this._melee(this.p1, this.p2, onEvent);
    this._melee(this.p2, this.p1, onEvent);
    // Projectiles.
    for (const pr of this.projectiles) {
      pr.x += pr.vx; pr.life--;
      const target = pr.from === this.p1 ? this.p2 : this.p1;
      const hit = pr.x > target.x - 6 && pr.x < target.x + target.w + 6 && pr.y > target.y && pr.y < target.feet;
      if (hit) {
        const blocked = target.isBlocking();
        target.takeHit({ damage: pr.damage, knock: pr.knock }, pr.from);
        pr.life = 0;
        this._sparks(pr.x, pr.y, blocked ? '#cfe8ff' : pr.color, blocked ? 6 : 14);
        this.hitStop = blocked ? 2 : 5;
        this.shake = blocked ? 2 : 5;
        onEvent && onEvent(blocked ? 'block' : 'hit', target);
        if (target.hp <= 0) this._endRound(pr.from, 'K.O.', onEvent);
      }
      if (this.rng() < 0.3) this.particles.push({ x: pr.x, y: pr.y, vx: -pr.vx * 0.15, vy: (this.rng() - 0.5) * 1.2, life: 14, color: pr.light, r: 3 });
    }
    this.projectiles = this.projectiles.filter((pr) => pr.life > 0 && pr.x > -40 && pr.x < W + 40);
    // Keep fighters from walking through each other.
    this._separate();
    this._particles();
    if (this.shake > 0) this.shake *= 0.88;
    // KO by melee.
    if (this.p1.hp <= 0 && this.phase === 'fight') this._endRound(this.p2, 'K.O.', onEvent);
    else if (this.p2.hp <= 0 && this.phase === 'fight') this._endRound(this.p1, 'K.O.', onEvent);
  }
  _melee(att, def, onEvent) {
    if (!att.isAttacking() || att.attack.kind === 'special') return;
    const hb = att.attackHitbox();
    if (!hb || att.attack.hitDone) return;
    const overlap = hb.x < def.x + def.w && hb.x + hb.w > def.x && hb.y < def.feet && hb.y + hb.h > def.y;
    if (!overlap) return;
    att.attack.hitDone = true;
    const mv = att.attack.move;
    const blocked = def.isBlocking();
    def.takeHit(mv, att);
    att.meter = Math.min(100, att.meter + mv.meter);
    def.meter = Math.min(100, def.meter + (blocked ? 2 : 4));
    this._sparks(blocked ? (att.facing === 1 ? def.x : def.x + def.w) : (def.cx), def.y + 62, blocked ? '#cfe8ff' : '#ffd23e', blocked ? 6 : 16);
    this.hitStop = blocked ? 2 : 6;
    this.shake = blocked ? 2 : 6;
    onEvent && onEvent(blocked ? 'block' : 'hit', def);
  }
  _sparks(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2, s = 2 + this.rng() * 6;
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, life: 12 + this.rng() * 14, color, r: 2 + this.rng() * 3 });
    }
  }
  _particles() {
    for (const pt of this.particles) { pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.25; pt.life--; }
    this.particles = this.particles.filter((pt) => pt.life > 0);
  }
  _separate() {
    const a = this.p1, b = this.p2;
    if (a.state === 'ko' || b.state === 'ko') return;
    const overlap = a.x < b.x + b.w && a.x + a.w > b.x;
    if (!overlap) return;
    const mid = (a.cx + b.cx) / 2;
    const half = (a.w + b.w) / 2 / 2 + 4;
    a.x = Math.max(40, mid - half - a.w / 2);
    b.x = Math.min(W - 40 - b.w, mid + half - b.w / 2);
  }
  _endRound(winner, banner, onEvent) {
    this.phase = 'roundEnd';
    this.phaseTimer = 0;
    this.winner = winner;
    this.banner = banner;
    this.bannerTimer = 150;
    if (winner) {
      winner.roundsWon++;
      this.log.unshift(`${winner.name} takes round ${this.round} (${banner})`);
      onEvent && onEvent('ko', winner);
    } else {
      this.log.unshift(`Round ${this.round} drawn on time`);
    }
  }
}
