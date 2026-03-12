// ══════════════════════════════════════════════════════════════════════════════
// ── PowerUpSystem — streak tracker, slowmo, EMP, shield ─────────────────────
// ══════════════════════════════════════════════════════════════════════════════
import { EventBus } from '../EventBus.js';
import { POWER_UPS } from '../../game/constants.js';

export default class PowerUpSystem {
  constructor(scene) {
    this.scene = scene;
    this.streak = 0;
    this.bestStreak = 0;
    this.lastPowerStreak = 0;
    this.slowmoActive = false;
    this.slowmoTimer = 0;
    this.empFlash = 0;
    this.shieldFlash = 0;
  }

  onCorrectAnswer() {
    this.streak++;
    if (this.streak > this.bestStreak) this.bestStreak = this.streak;
    EventBus.emit('streak-change', { streak: this.streak });

    if (this.streak === POWER_UPS.SLOWMO.streak && this.lastPowerStreak < POWER_UPS.SLOWMO.streak) {
      this.activateSlowmo();
    }
    if (this.streak === POWER_UPS.EMP.streak && this.lastPowerStreak < POWER_UPS.EMP.streak) {
      this.activateEMP();
    }
    if (this.streak === POWER_UPS.SHIELD.streak && this.lastPowerStreak < POWER_UPS.SHIELD.streak) {
      this.activateShield();
    }
  }

  onMiss() {
    this.resetStreak();
  }

  onLevelUp() {
    this.resetStreak();
  }

  resetStreak() {
    this.streak = 0;
    this.lastPowerStreak = 0;
    // bestStreak is NOT reset — it tracks the session max
    EventBus.emit('streak-change', { streak: 0 });
  }

  activateSlowmo() {
    this.slowmoActive = true;
    this.slowmoTimer = POWER_UPS.SLOWMO.duration;
    this.lastPowerStreak = POWER_UPS.SLOWMO.streak;
    EventBus.emit('power-up', {
      type: 'SLOWMO',
      label: POWER_UPS.SLOWMO.label,
      color: POWER_UPS.SLOWMO.color,
      icon: POWER_UPS.SLOWMO.icon,
    });
  }

  activateEMP() {
    this.lastPowerStreak = POWER_UPS.EMP.streak;
    this.empFlash = 20;
    EventBus.emit('emp-blast');
    EventBus.emit('power-up', {
      type: 'EMP',
      label: POWER_UPS.EMP.label,
      color: POWER_UPS.EMP.color,
      icon: POWER_UPS.EMP.icon,
    });
  }

  activateShield() {
    this.lastPowerStreak = POWER_UPS.SHIELD.streak;
    this.shieldFlash = 30;
    EventBus.emit('shield-plus');
    EventBus.emit('power-up', {
      type: 'SHIELD',
      label: POWER_UPS.SHIELD.label,
      color: POWER_UPS.SHIELD.color,
      icon: POWER_UPS.SHIELD.icon,
    });
  }

  update(delta) {
    if (this.slowmoActive) {
      this.slowmoTimer -= delta; // delta is in ms, timer is in ms
      if (this.slowmoTimer <= 0) {
        this.slowmoActive = false;
        this.slowmoTimer = 0;
      }
    }
    const dt = delta / 16;
    if (this.empFlash > 0) this.empFlash -= dt;
    if (this.shieldFlash > 0) this.shieldFlash -= dt;
  }

  getSpeedFactor() {
    return this.slowmoActive ? 0.4 : 1.0;
  }
}
