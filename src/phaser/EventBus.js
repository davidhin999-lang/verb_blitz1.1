// ══════════════════════════════════════════════════════════════════════════════
// ── EventBus — Phaser EventEmitter bridge between Phaser ↔ React ────────────
// ══════════════════════════════════════════════════════════════════════════════
import Phaser from 'phaser';

export const EventBus = new Phaser.Events.EventEmitter();
