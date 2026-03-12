// ══════════════════════════════════════════════════════════════════════════════
// ── PhaserGame — mounts div#phaser-container, creates Phaser.Game instance ──
// ══════════════════════════════════════════════════════════════════════════════
import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import BootScene from '../phaser/scenes/BootScene.js';
import GameScene from '../phaser/scenes/GameScene.js';
import BossScene from '../phaser/scenes/BossScene.js';
import UIScene from '../phaser/scenes/UIScene.js';

export default function PhaserGame() {
  const gameRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (gameRef.current) return;
    const el = containerRef.current;
    if (!el) return;

    // Wait one frame so the container has real layout dimensions
    requestAnimationFrame(() => {
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || 400;

      const config = {
        type: Phaser.AUTO,
        parent: el,
        width: w,
        height: h,
        backgroundColor: '#06080f',
        scale: {
          mode: Phaser.Scale.RESIZE,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        physics: {
          default: 'arcade',
          arcade: { gravity: { y: 0 }, debug: false },
        },
        scene: [BootScene, GameScene, BossScene, UIScene],
        audio: { noAudio: true },
      };

      gameRef.current = new Phaser.Game(config);
    });

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="phaser-container"
      style={{
        width: '100%',
        height: '100%',
        position: 'absolute',
        top: 0,
        left: 0,
        overflow: 'hidden',
      }}
    />
  );
}
