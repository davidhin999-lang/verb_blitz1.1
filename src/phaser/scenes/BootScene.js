// ══════════════════════════════════════════════════════════════════════════════
// ── BootScene — device detection, GPU check, init registry ──────────────────
// ══════════════════════════════════════════════════════════════════════════════
import Phaser from 'phaser';
import { getDeviceConfig } from '../../game/constants.js';
import { EventBus } from '../EventBus.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    // Device detection
    const IS_MOBILE = window.innerWidth < 768 ||
      /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    // GPU detection for low-end devices
    let IS_LOW_END = false;
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : '';
        IS_LOW_END = /Mali-4|Adreno 3|PowerVR|Mali-T|Apple GPU/i.test(renderer);
      }
    } catch (e) {
      // If WebGL not available, assume low-end
      IS_LOW_END = true;
    }

    // Build device config
    const deviceConfig = getDeviceConfig(IS_MOBILE, IS_LOW_END);

    // Store in Phaser registry for global access
    this.registry.set('isMobile', IS_MOBILE);
    this.registry.set('isLowEnd', IS_LOW_END);
    this.registry.set('deviceConfig', deviceConfig);

    // Notify React that boot is complete
    EventBus.emit('boot-complete', { isMobile: IS_MOBILE, isLowEnd: IS_LOW_END });

    // Transition to GameScene (will wait for 'start-game' event)
    this.scene.start('GameScene');
  }
}
