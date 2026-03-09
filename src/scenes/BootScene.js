class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        // Load initial assets here (e.g., loading screen graphics)
    }

    create() {
        // Initialize setup, then move to the menu
        this.scene.start('MenuScene');
    }
}
