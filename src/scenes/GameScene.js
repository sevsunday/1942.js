class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    preload() {
        // We will generate simple graphics here so we don't need external files yet.
    }

    create() {
        // 1. Background (simple scrolling ocean)
        // Create a blue square texture
        const bgGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        bgGraphics.fillStyle(0x0066cc, 1);
        bgGraphics.fillRect(0, 0, 64, 64);
        bgGraphics.generateTexture('ocean', 64, 64);

        // Add a tile sprite that covers the screen
        this.ocean = this.add.tileSprite(0, 0, this.cameras.main.width, this.cameras.main.height, 'ocean');
        this.ocean.setOrigin(0, 0);

        // 2. Player
        // Create player texture (let's say, a grey triangle)
        const playerGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        playerGraphics.fillStyle(0xdddddd, 1);
        playerGraphics.fillTriangle(16, 0, 32, 32, 0, 32);
        playerGraphics.generateTexture('playerShip', 32, 32);

        this.player = this.physics.add.sprite(
            this.cameras.main.width / 2,
            this.cameras.main.height - 100,
            'playerShip'
        );
        this.player.setCollideWorldBounds(true);

        // Set up input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
            up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
            down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
            left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        };
        this.spacebar = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

        this.playerSpeed = 300;

        // 3. Bullets
        // Create bullet texture
        const bulletGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        bulletGraphics.fillStyle(0xffff00, 1);
        bulletGraphics.fillRect(0, 0, 4, 16);
        bulletGraphics.generateTexture('bullet', 4, 16);

        this.playerBullets = this.physics.add.group();
        this.lastFired = 0; // cooldown timer

        // 4. Enemies
        // Create enemy texture (red diamond)
        const enemyGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        enemyGraphics.fillStyle(0xff0000, 1);
        enemyGraphics.fillTriangle(16, 0, 32, 16, 16, 32); // right half
        enemyGraphics.fillTriangle(16, 0, 16, 32, 0, 16);  // left half
        enemyGraphics.generateTexture('enemyShip', 32, 32);

        this.enemies = this.physics.add.group();

        // Spawn enemies on a timer
        this.time.addEvent({
            delay: 1000,
            callback: this.spawnEnemy,
            callbackScope: this,
            loop: true
        });

        // 5. Collisions
        this.physics.add.overlap(this.playerBullets, this.enemies, this.hitEnemy, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.hitPlayer, null, this);

        // 6. UI / Score
        this.score = 0;
        this.scoreText = this.add.text(16, 16, 'SCORE: 0', {
            fontSize: '24px',
            fill: '#ffffff',
            fontStyle: 'bold'
        });

        this.gameOver = false;
    }

    spawnEnemy() {
        if (this.gameOver) return;

        const startX = Phaser.Math.Between(50, this.cameras.main.width - 50);
        const enemy = this.enemies.create(startX, -50, 'enemyShip');
        enemy.setVelocityY(150);
    }

    hitEnemy(bullet, enemy) {
        bullet.destroy();
        enemy.destroy();

        this.score += 100;
        this.scoreText.setText('SCORE: ' + this.score);
    }

    hitPlayer(player, enemy) {
        this.physics.pause();
        player.setTint(0xff0000);
        this.gameOver = true;

        this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, 'GAME OVER', {
            fontSize: '64px',
            fill: '#ff0000',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Restart text
        this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 60, 'Click to Restart', {
            fontSize: '24px',
            fill: '#ffffff'
        }).setOrigin(0.5);

        this.input.once('pointerdown', () => {
            this.scene.restart();
        });
    }

    update(time, delta) {
        if (this.gameOver) return;

        // 1. Scroll background
        this.ocean.tilePositionY -= 2; // scroll speed

        // 2. Player Movement
        this.player.setVelocity(0);

        if (this.cursors.left.isDown || this.wasd.left.isDown) {
            this.player.setVelocityX(-this.playerSpeed);
        } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
            this.player.setVelocityX(this.playerSpeed);
        }

        if (this.cursors.up.isDown || this.wasd.up.isDown) {
            this.player.setVelocityY(-this.playerSpeed);
        } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
            this.player.setVelocityY(this.playerSpeed);
        }

        // 3. Shooting
        if (this.spacebar.isDown && time > this.lastFired) {
            const bullet = this.playerBullets.create(this.player.x, this.player.y - 20, 'bullet');
            bullet.setVelocityY(-500);
            this.lastFired = time + 200; // 200ms fire rate
        }

        // Cleanup offscreen bullets and enemies
        this.playerBullets.children.iterate((bullet) => {
            if (bullet && bullet.y < -50) {
                bullet.destroy();
            }
        });

        this.enemies.children.iterate((enemy) => {
            if (enemy && enemy.y > this.cameras.main.height + 50) {
                enemy.destroy();
            }
        });
    }
}
