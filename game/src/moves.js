// Ember Clash — move data. One job: what each attack is (reach, damage, timing, cost).
// Every move has distinct reach and recovery, so the match-up is readable (criterion 2).
//   damage: HP removed on a clean hit (chip = 1 on block).
//   range: pixels from the attacker's chest to the hit's far edge.
//   startup/active/recovery: frames (60 fps). A move only hits during its active frames.
//   knock: horizontal push applied to the victim. meter: meter gained on hit (special spends 50).
export const MOVES = {
  punch: { name: 'punch', damage: 6, range: 78, startup: 4, active: 3, recovery: 9, knock: 3.2, meter: 6 },
  kick:  { name: 'kick', damage: 10, range: 108, startup: 8, active: 4, recovery: 15, knock: 5.0, meter: 9 },
  special:{ name: 'special', damage: 14, range: 999, startup: 12, active: 999, recovery: 22, knock: 6.0, meter: -50 },
};
// Per-fighter tuning overlays the base move (Kira is faster, Bram hits harder).
export function moveFor(fighter, kind) {
  const base = MOVES[kind];
  const tune = fighter.spec[kind];
  return { ...base, damage: tune.damage, range: tune.range, startup: tune.startup,
           active: tune.active, recovery: tune.recovery, knock: tune.knock, meter: tune.meter };
}
