import { AssetFactory } from '../utils/AssetFactory.js';

export class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloadScene' });
    }

    preload() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const progressBar = this.add.graphics();
        const progressBox = this.add.graphics();
        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);

        const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading...', {
            fontSize: '20px',
            fill: '#ffffff'
        }).setOrigin(0.5);

        this.load.on('progress', (value) => {
            progressBar.clear();
            progressBar.fillStyle(0x00aaff, 1);
            progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
        });

        this.load.on('complete', () => {
            progressBar.destroy();
            progressBox.destroy();
            loadingText.destroy();
        });

        this.load.audio('shoot', 'assets/audio/shoot.wav');
        this.load.audio('hit', 'assets/audio/hit.wav');
        this.load.audio('explosion', 'assets/audio/explosion.wav');
        this.load.audio('roll', 'assets/audio/roll.wav');
        this.load.audio('pickup', 'assets/audio/pickup.wav');
        this.load.audio('gameover', 'assets/audio/gameover.wav');
        this.load.audio('bgm', 'assets/audio/bgm.wav');
    }

    create() {
        AssetFactory.generateAll(this);
        this.scene.start('MenuScene');
    }
}
