// Ember Clash — one fighter. One job: position, state and the move it is doing.
// States: idle, walk, jump, attack, block, hit, ko. The fighter never reads the opponent's
// internals; combat.js asks it questions (isBlocking, attackHitbox) and tells it outcomes.
import { GRAVITY, GROUND_Y, WALK_SPEED, JUMP_VELOCITY } from './config.js';
import { moveFor } from './moves.js';

export class Fighter {
  constructor(spec, x, facing) {
    this.spec = spec;
    this.name = spec.name;
    this.x = x; this.y = GROUND_Y - spec.height;
    this.vx = 0; this.vy = 0;
    this.facing = facing; // 1 = faces right, -1 = faces left
    this.w = spec.width; this.h = spec.height;
    this.hp = spec.hp;
    this.meter = 0;
    this.state = 'idle';
    this.attack = null; // {kind, move, frame} while attacking
    this.hitTimer = 0;  // frames left in hit-stun
    this.blocking = false;
    this.onGround = true;
    this.roundsWon = 0;
    this.walkFrame = 0;
  }
  get cx() { return this.x + this.w / 2; }
  get feet() { return this.y + this.h; }
  isBlocking() { return this.blocking && this.state !== 'hit' && this.state !== 'ko'; }
  isAttacking() { return this.state === 'attack' && this.attack !== null; }
  // The attack's hitbox during its active frames, or null.
  attackHitbox() {
    if (!this.isAttacking()) return null;
    const mv = this.attack.move;
    const f = this.attack.frame;
    if (f < mv.startup || f >= mv.startup + mv.active) return null;
    const reach = mv.range;
    const x0 = this.facing === 1 ? this.cx : this.cx - reach;
    return { x: x0, y: this.y + 18, w: reach, h: this.h - 30 };
  }
  startAttack(kind) {
    if (this.state === 'attack' || this.state === 'hit' || this.state === 'ko') return false;
    const move = moveFor(this, kind);
    if (kind === 'special' && this.meter < 50) return false;
    if (kind === 'special') this.meter -= 50;
    this.attack = { kind, move, frame: 0, hitDone: false, projectileSpawned: false };
    this.state = 'attack';
    this.vx = 0;
    return true;
  }
  takeHit(move, attacker) {
    if (this.state === 'ko') return;
    const blocked = this.isBlocking();
    const dmg = blocked ? 1 : move.damage;
    this.hp = Math.max(0, this.hp - dmg);
    this.vx = (this.cx < attacker.cx ? -1 : 1) * move.knock * (blocked ? 0.4 : 1);
    if (this.hp <= 0) {
      this.state = 'ko';
      this.attack = null;
      this.vy = -8;
    } else {
      this.state = 'hit';
      this.hitTimer = blocked ? 6 : 12;
      this.attack = null;
    }
  }
  update(intent) {
    if (this.state === 'ko') {
      // Fallen fighter slides to a stop.
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.feet >= GROUND_Y) { this.y = GROUND_Y - this.h; this.vy = 0; }
      this.x += this.vx * 0.6; this.vx *= 0.9;
      return;
    }
    if (this.state === 'hit') {
      this.hitTimer--;
      this.x += this.vx; this.vx *= 0.86;
      if (this.hitTimer <= 0) this.state = 'idle';
      this._clamp();
      return;
    }
    if (this.state === 'attack') {
      this.attack.frame++;
      const mv = this.attack.move;
      if (this.attack.frame >= mv.startup + mv.active + mv.recovery) {
        this.attack = null;
        this.state = 'idle';
      }
      this._physics();
      this._clamp();
      return;
    }
    // Neutral: move / jump / block / start an attack.
    this.blocking = !!intent.block && this.onGround;
    if (this.blocking) {
      this.state = 'block';
      this.vx = 0;
    } else if (intent.left || intent.right) {
      const dir = intent.left ? -1 : 1;
      this.facing = dir;
      this.vx = dir * this.spec.walk * (WALK_SPEED / 4.2);
      this.state = this.onGround ? 'walk' : 'jump';
      this.walkFrame++;
    } else {
      this.vx = 0;
      this.state = this.onGround ? 'idle' : 'jump';
    }
    if (intent.jump && this.onGround) { this.vy = this.spec.jump ?? JUMP_VELOCITY; this.onGround = false; }
    if (intent.punch) this.startAttack('punch');
    else if (intent.kick) this.startAttack('kick');
    else if (intent.special) this.startAttack('special');
    this._physics();
    this._clamp();
  }
  _physics() {
    this.vy += GRAVITY;
    this.x += this.vx;
    this.y += this.vy;
    if (this.feet >= GROUND_Y) { this.y = GROUND_Y - this.h; this.vy = 0; this.onGround = true; }
    else this.onGround = false;
  }
  _clamp() {
    this.x = Math.max(40, Math.min(1280 - 40 - this.w, this.x));
  }
  reset(x, facing) {
    this.x = x; this.y = GROUND_Y - this.h;
    this.vx = 0; this.vy = 0; this.facing = facing;
    this.hp = this.spec.hp; this.meter = 0;
    this.state = 'idle'; this.attack = null; this.hitTimer = 0;
    this.blocking = false; this.onGround = true;
  }
}
