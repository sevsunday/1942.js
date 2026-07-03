import { GameConfig } from '../config/gameConfig.js';
import { HighScoreManager } from '../utils/HighScoreManager.js';
import { SettingsManager } from '../utils/SettingsManager.js';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const bg = this.add.tileSprite(0, 0, width, height, 'ocean');
        bg.setOrigin(0, 0);
        bg.setScrollFactor(0);

        this.add.text(width / 2, height / 3, GameConfig.title, {
            fontSize: '48px',
            fill: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2 - 20, 'Click or Tap to Start', {
            fontSize: '24px',
            fill: '#cccccc'
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2 + 30, 'HI-SCORE: ' + HighScoreManager.getHighScore(), {
            fontSize: '20px',
            fill: '#ffcc00'
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2 + 80, 'WASD/Arrows: Move  |  Space: Fire  |  Shift: Roll', {
            fontSize: '14px',
            fill: '#888888'
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2 + 105, 'ESC: Pause  |  M: Mute', {
            fontSize: '14px',
            fill: '#888888'
        }).setOrigin(0.5);

        if (!this.sound.get('bgm')) {
            this.sound.add('bgm');
        }

        if (!SettingsManager.isMuted()) {
            this.bgm = this.sound.play('bgm', { loop: true, volume: 0.3 });
        }

        this.input.on('pointerdown', () => {
            if (this.bgm) this.bgm.stop();
            this.scene.start('GameScene', { stageIndex: 0 });
            this.scene.launch('UIScene', { gameScene: null });
        });

        this.input.keyboard.on('keydown-M', () => {
            const muted = SettingsManager.toggleMuted();
            if (muted && this.bgm) {
                this.bgm.stop();
            } else if (!muted) {
                this.bgm = this.sound.play('bgm', { loop: true, volume: 0.3 });
            }
        });
    }
}
