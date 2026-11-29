// Ember Clash — keyboard + mouse input. One job: turn raw events into per-player intents.
// P1: A/D move, W jump, S block, F punch, G kick, H special.
// P2: Left/Right move, Up jump, Down block, Comma punch, Period kick, Slash special.
// Mouse: click the FIGHT / REMATCH buttons (hit-tested by main.js).
export class Input {
  constructor() {
    this.keys = new Set();
    this.pressed = new Set(); // edge-triggered, consumed each frame by main.js
    this.mouse = { x: 0, y: 0, clicked: false };
    this._down = (e) => {
      if (e.repeat) return;
      this.keys.add(e.code);
      this.pressed.add(e.code);
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
    };
    this._up = (e) => this.keys.delete(e.code);
    this._move = (e) => { const r = e.target.getBoundingClientRect(); this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top; };
    this._click = (e) => { this._move(e); this.mouse.clicked = true; };
    window.addEventListener('keydown', this._down);
    window.addEventListener('keyup', this._up);
    window.addEventListener('mousemove', this._move);
    window.addEventListener('mousedown', this._click);
  }
  held(code) { return this.keys.has(code); }
  wasPressed(code) { return this.pressed.has(code); }
  endFrame() { this.pressed.clear(); this.mouse.clicked = false; }
  // Returns {left,right,jump,block,punch,kick,special} for player 1 or 2.
  player(n) {
    if (n === 1) {
      return {
        left: this.held('KeyA'), right: this.held('KeyD'),
        jump: this.wasPressed('KeyW'), block: this.held('KeyS'),
        punch: this.wasPressed('KeyF'), kick: this.wasPressed('KeyG'),
        special: this.wasPressed('KeyH'),
      };
    }
    return {
      left: this.held('ArrowLeft'), right: this.held('ArrowRight'),
      jump: this.wasPressed('ArrowUp'), block: this.held('ArrowDown'),
      punch: this.wasPressed('Comma'), kick: this.wasPressed('Period'),
      special: this.wasPressed('Slash'),
    };
  }
}
