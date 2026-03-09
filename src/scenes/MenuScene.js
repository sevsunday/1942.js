class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    create() {
        // Display title text
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        this.add.text(width / 2, height / 3, '1943: Modernized', {
            fontSize: '48px',
            fill: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2, 'Click or Tap to Start', {
            fontSize: '24px',
            fill: '#cccccc'
        }).setOrigin(0.5);

        // Transition to GameScene on input
        this.input.on('pointerdown', () => {
            this.scene.start('GameScene');
        });
    }
}
