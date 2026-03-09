class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    preload() {
        // We will generate simple graphics here so we don't need external files yet.
    }

    create() {
        // 1. Background (simple scrolling ocean)
        const bgGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        bgGraphics.fillStyle(0x0066cc, 1);
        bgGraphics.fillRect(0, 0, 64, 64);
        bgGraphics.generateTexture('ocean', 64, 64);

        this.ocean = this.add.tileSprite(0, 0, this.cameras.main.width, this.cameras.main.height, 'ocean');
        this.ocean.setOrigin(0, 0);

        // 2. Player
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

        // Player Stats & State
        this.playerSpeed = 300;
        this.energy = 100;
        this.isRolling = false;

        // Set up input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
            up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
            down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
            left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        };
        this.spacebar = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.shiftKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);

        // 3. Bullets
        const bulletGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        bulletGraphics.fillStyle(0xffff00, 1);
        bulletGraphics.fillRect(0, 0, 4, 16);
        bulletGraphics.generateTexture('bullet', 4, 16);

        this.playerBullets = this.physics.add.group();
        this.lastFired = 0; // cooldown timer

        // Enemy Bullets
        const enemyBulletGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        enemyBulletGraphics.fillStyle(0xffa500, 1); // Orange bullets
        enemyBulletGraphics.fillCircle(4, 4, 4);
        enemyBulletGraphics.generateTexture('enemyBullet', 8, 8);

        this.enemyBullets = this.physics.add.group();

        // 4. Enemies
        // Standard Enemy (Red Diamond)
        const enemyGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        enemyGraphics.fillStyle(0xff0000, 1);
        enemyGraphics.fillTriangle(16, 0, 32, 16, 16, 32);
        enemyGraphics.fillTriangle(16, 0, 16, 32, 0, 16);
        enemyGraphics.generateTexture('enemyShip', 32, 32);

        // Shooter Enemy (Orange Diamond)
        const shooterGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        shooterGraphics.fillStyle(0xff8c00, 1);
        shooterGraphics.fillTriangle(16, 0, 32, 16, 16, 32);
        shooterGraphics.fillTriangle(16, 0, 16, 32, 0, 16);
        shooterGraphics.generateTexture('shooterShip', 32, 32);

        // Sine Enemy (Green Diamond)
        const sineGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        sineGraphics.fillStyle(0x00ff00, 1);
        sineGraphics.fillTriangle(16, 0, 32, 16, 16, 32);
        sineGraphics.fillTriangle(16, 0, 16, 32, 0, 16);
        sineGraphics.generateTexture('sineShip', 32, 32);

        this.enemies = this.physics.add.group();

        // Spawn enemies on a timer
        this.time.addEvent({
            delay: 1500,
            callback: this.spawnEnemyWave,
            callbackScope: this,
            loop: true
        });

        // Energy depletes over time
        this.time.addEvent({
            delay: 1000,
            callback: () => {
                if (!this.gameOver) this.consumeEnergy(1);
            },
            callbackScope: this,
            loop: true
        });

        // 5. Collisions
        this.physics.add.overlap(this.playerBullets, this.enemies, this.hitEnemy, null, this);
        // Player overlapping enemies or enemy bullets
        this.physics.add.overlap(this.player, this.enemies, this.hitPlayer, null, this);
        this.physics.add.overlap(this.player, this.enemyBullets, this.hitPlayer, null, this);

        // 6. UI
        this.score = 0;
        this.scoreText = this.add.text(16, 16, 'SCORE: 0', {
            fontSize: '24px', fill: '#ffffff', fontStyle: 'bold'
        });

        this.energyText = this.add.text(16, 50, 'ENERGY: 100', {
            fontSize: '24px', fill: '#00ff00', fontStyle: 'bold'
        });

        this.gameOver = false;
    }

    spawnEnemyWave() {
        if (this.gameOver) return;

        const roll = Phaser.Math.Between(1, 100);
        const startX = Phaser.Math.Between(50, this.cameras.main.width - 50);

        if (roll < 30) {
            // Spawn Shooter
            const enemy = this.enemies.create(startX, -50, 'shooterShip');
            enemy.enemyType = 'shooter';
            enemy.hasShot = false;
            enemy.setVelocityY(100);
        } else if (roll < 60) {
            // Spawn Sine Wave
            const enemy = this.enemies.create(startX, -50, 'sineShip');
            enemy.enemyType = 'sine';
            enemy.baseX = startX;
            enemy.timeOffset = this.time.now;
            enemy.setVelocityY(120);
        } else {
            // Spawn Standard
            const enemy = this.enemies.create(startX, -50, 'enemyShip');
            enemy.enemyType = 'standard';
            enemy.setVelocityY(180);
        }
    }

    consumeEnergy(amount) {
        this.energy = Math.max(0, this.energy - amount);
        this.energyText.setText('ENERGY: ' + this.energy);

        if (this.energy <= 20) {
            this.energyText.setColor('#ff0000'); // Red when low
        } else {
            this.energyText.setColor('#00ff00');
        }

        if (this.energy <= 0) {
            this.triggerGameOver();
        }
    }

    triggerRoll() {
        if (this.isRolling || this.energy < 15) return;

        this.consumeEnergy(15);
        this.isRolling = true;
        this.player.setTint(0x00ffff); // Visual cue for invincibility

        // Create a flip/loop animation
        this.tweens.add({
            targets: this.player,
            scaleX: 0,
            scaleY: 0,
            yoyo: true,
            duration: 300,
            onComplete: () => {
                this.isRolling = false;
                this.player.clearTint();
            }
        });
    }

    hitEnemy(bullet, enemy) {
        bullet.destroy();
        enemy.destroy();

        this.score += 100;
        this.scoreText.setText('SCORE: ' + this.score);
    }

    hitPlayer(player, hazard) {
        if (this.isRolling) return; // Invincible!

        // Destroy the hazard if it's a bullet or a standard enemy
        hazard.destroy();

        // Take damage
        this.consumeEnergy(20);

        // Visual flash
        player.setTint(0xff0000);
        this.time.delayedCall(100, () => {
            if (!this.isRolling) player.clearTint();
        });
    }

    triggerGameOver() {
        if (this.gameOver) return;
        this.gameOver = true;

        this.physics.pause();
        this.player.setTint(0xff0000);

        this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, 'GAME OVER', {
            fontSize: '64px', fill: '#ff0000', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 60, 'Click to Restart', {
            fontSize: '24px', fill: '#ffffff'
        }).setOrigin(0.5);

        this.input.once('pointerdown', () => {
            this.scene.restart();
        });
    }

    update(time, delta) {
        if (this.gameOver) return;

        // 1. Scroll background
        this.ocean.tilePositionY -= 2;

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

        // 3. Roll Mechanic
        if (Phaser.Input.Keyboard.JustDown(this.shiftKey)) {
            this.triggerRoll();
        }

        // 4. Shooting
        if (this.spacebar.isDown && time > this.lastFired) {
            const bullet = this.playerBullets.create(this.player.x, this.player.y - 20, 'bullet');
            bullet.setVelocityY(-500);
            this.lastFired = time + 200; // cooldown
        }

        // 5. Update Enemies
        this.enemies.children.iterate((enemy) => {
            if (!enemy) return;

            // Sine Wave Logic
            if (enemy.enemyType === 'sine') {
                enemy.x = enemy.baseX + Math.sin((time - enemy.timeOffset) / 200) * 100;
            }

            // Shooter Logic
            if (enemy.enemyType === 'shooter' && !enemy.hasShot) {
                // If it reaches midway point, stop and shoot
                if (enemy.y > this.cameras.main.height / 3) {
                    enemy.setVelocityY(20); // Slow down a lot
                    enemy.hasShot = true;

                    // Fire bullet at player
                    const bullet = this.enemyBullets.create(enemy.x, enemy.y, 'enemyBullet');
                    this.physics.moveToObject(bullet, this.player, 250);
                }
            }

            // Cleanup
            if (enemy.y > this.cameras.main.height + 50) {
                enemy.destroy();
            }
        });

        // Cleanup offscreen bullets
        this.playerBullets.children.iterate((bullet) => {
            if (bullet && bullet.y < -50) bullet.destroy();
        });

        this.enemyBullets.children.iterate((bullet) => {
            if (bullet && (bullet.y > this.cameras.main.height + 50 || bullet.x < -50 || bullet.x > this.cameras.main.width + 50)) {
                bullet.destroy();
            }
        });
    }
}
