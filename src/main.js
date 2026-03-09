const config = {
    type: Phaser.AUTO, // Automatically uses WebGL if available, falls back to Canvas
    width: 600,       // Vertical slice, classic arcade ratio
    height: 800,
    parent: 'game-container', // Attaches to the div in index.html
    pixelArt: false,      // We want high-res, smooth graphics, not retro chunky pixels
    physics: {
        default: 'arcade',
        arcade: {
            debug: false, // Turn off collision boxes for production
            gravity: { y: 0 } // Top down shooter, no gravity
        }
    },
    scale: {
        mode: Phaser.Scale.FIT, // Scale up to fill the screen
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [BootScene, MenuScene, GameScene] // The scenes to load, in order
};

// Start the game
const game = new Phaser.Game(config);
