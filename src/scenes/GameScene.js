import { GameConfig } from '../config/gameConfig.js';
import { SettingsManager } from '../utils/SettingsManager.js';
import { HighScoreManager } from '../utils/HighScoreManager.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';
import { BulletManager } from '../entities/Bullet.js';
import { PowerUp } from '../entities/PowerUp.js';
import { GroundTarget } from '../entities/GroundTarget.js';
import { EnergySystem } from '../systems/EnergySystem.js';
import { EffectsManager } from '../systems/EffectsManager.js';
import { CollisionManager } from '../systems/CollisionManager.js';
import { Spawner } from '../systems/Spawner.js';
import { StageManager } from '../systems/StageManager.js';
import { TouchControls } from '../systems/TouchControls.js';

export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    init(data) {
        this.startStageIndex = data.stageIndex || 0;
    }

    create() {
        this.score = 0;
        this.gameOver = false;
        this.isPaused = false;
        this.transitioning = false;

        this.uiScene = this.scene.get('UIScene');
        if (!this.uiScene) {
            this.scene.launch('UIScene', { gameScene: this });
            this.uiScene = this.scene.get('UIScene');
        } else {
            this.uiScene.gameScene = this;
            this.uiScene.clearGameOver();
            this.uiScene.hidePause();
        }

        this.createBackground();
        this.createPlayer();
        this.createGroups();
        this.createSystems();
        this.setupInput();
        this.setupAudio();
    }

    createBackground() {
        const { width, height } = this.cameras.main;

        this.ocean = this.add.tileSprite(0, 0, width, height, 'ocean');
        this.ocean.setOrigin(0, 0).setDepth(0);

        this.clouds = this.add.tileSprite(0, 0, width, height, 'clouds');
        this.clouds.setOrigin(0, 0).setDepth(1);

        this.land = this.add.tileSprite(0, -height, width, height, 'land');
        this.land.setOrigin(0, 0).setDepth(2);
        this.landVisible = false;
    }

    createPlayer() {
        const { width, height } = this.cameras.main;
        this.player = new Player(this, width / 2, height - 100);
    }

    createGroups() {
        this.enemies = this.physics.add.group();
        this.powerUps = this.physics.add.group();
        this.groundTargets = this.physics.add.group();
        this.bulletManager = new BulletManager(this);
    }

    createSystems() {
        this.effects = new EffectsManager(this);
        this.spawner = new Spawner(this, this.enemies);
        this.stageManager = new StageManager(this, this.spawner);
        this.collisionManager = new CollisionManager(this);

        this.energySystem = new EnergySystem(
            this,
            this.player,
            (energy) => { if (this.uiScene) this.uiScene.updateEnergy(energy); },
            () => this.onEnergyDepleted()
        );

        this.collisionManager.setup(
            this.player,
            this.bulletManager,
            this.enemies,
            this.powerUps,
            this.groundTargets
        );

        this.touchControls = new TouchControls(
            this,
            (vec) => this.applyTouchMove(vec),
            () => this.tryFire(),
            () => this.tryRoll()
        );

        this.stageManager.loadData().then(() => {
            this.startStage(this.startStageIndex);
        });

        this.groundTargetTimer = this.time.addEvent({
            delay: GameConfig.groundTarget.spawnInterval,
            callback: () => this.spawnGroundTarget(),
            callbackScope: this,
            loop: true
        });
    }

    setupInput() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
            up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
            down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
            left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
        };
        this.spacebar = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.shiftKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
        this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.cKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);

        this.input.keyboard.on('keydown-ESC', () => this.togglePause());
        this.input.keyboard.on('keydown-M', () => {
            if (this.gameOver) {
                this.returnToMenu();
            } else {
                this.toggleMute();
            }
        });
        this.input.keyboard.on('keydown-C', () => this.tryContinue());

        this.input.on('pointerdown', () => {
            if (this.gameOver) this.restartGame();
        });
    }

    setupAudio() {
        if (!SettingsManager.isMuted()) {
            this.bgm = this.sound.play('bgm', { loop: true, volume: 0.2 });
        }
    }

    playSound(key) {
        if (!SettingsManager.isMuted()) {
            this.sound.play(key, { volume: 0.5 });
        }
    }

    toggleMute() {
        const muted = SettingsManager.toggleMuted();
        if (muted) {
            this.sound.stopAll();
        } else {
            this.bgm = this.sound.play('bgm', { loop: true, volume: 0.2 });
        }
        return muted;
    }

    startStage(index) {
        this.stageManager.startStage(index);
        const stage = this.stageManager.currentStage;
        if (stage) {
            if (this.uiScene) {
                this.uiScene.updateStage(stage.id, stage.name);
                this.uiScene.updateScore(this.score);
                this.uiScene.updateLives(this.player.lives);
                this.uiScene.updateEnergy(this.player.energy);
                this.uiScene.updateWeapon(this.player.weaponType);
            }
            this.landVisible = stage.groundTargets;
        }
    }

    spawnGroundTarget() {
        if (this.gameOver || this.transitioning) return;
        if (!this.stageManager.currentStage?.groundTargets) return;

        const x = Phaser.Math.Between(60, this.cameras.main.width - 60);
        GroundTarget.create(this, this.groundTargets, x);

        if (!this.landVisible) {
            this.landVisible = true;
            this.land.y = -this.cameras.main.height;
        }
    }

    applyTouchMove(vec) {
        if (this.gameOver || this.isPaused) return;
        this.player.sprite.setVelocity(
            vec.x * this.player.speed,
            vec.y * this.player.speed
        );
    }

    tryFire() {
        if (this.gameOver || this.isPaused) return;
        if (this.bulletManager.firePlayer(this.player)) {
            this.playSound('shoot');
        }
    }

    tryRoll() {
        if (this.gameOver || this.isPaused) return;
        if (this.player.triggerRoll()) {
            this.playSound('roll');
            this.uiScene.updateEnergy(this.player.energy);
        }
    }

    togglePause() {
        if (this.gameOver) return;

        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.physics.pause();
            this.uiScene.showPause();
        } else {
            this.physics.resume();
            this.uiScene.hidePause();
        }
    }

    addScore(points) {
        this.score += points;
        this.uiScene.updateScore(this.score);
    }

    onEnemyDestroyed(enemy) {
        this.addScore(enemy.scoreValue);
        this.effects.explosion(enemy.x, enemy.y);
        this.playSound('explosion');

        if (enemy.isBoss) {
            this.stageManager.onBossDefeated();
        }

        PowerUp.maybeDrop(this, this.powerUps, enemy.x, enemy.y);
        enemy.destroy();
    }

    onPlayerHit(hazard) {
        if (this.player.isInvincible || this.player.isRolling) return;

        hazard.destroy();
        this.player.energy -= GameConfig.player.hitEnergyCost;
        this.uiScene.updateEnergy(this.player.energy);
        this.effects.hitFlash(this.player.sprite);
        this.effects.screenShake(0.008, 80);
        this.playSound('hit');
        this.player.setInvincible(GameConfig.player.hitInvincibilityMs);

        if (this.player.energy <= 0) {
            this.onEnergyDepleted();
        }
    }

    onPowerUpCollected(pickup) {
        const type = pickup.pickupType;
        pickup.destroy();
        this.playSound('pickup');

        if (type === 'weapon') {
            this.player.upgradeWeapon();
            this.uiScene.updateWeapon(this.player.weaponType);
        } else {
            this.energySystem.restore(GameConfig.energy.pickupAmount);
        }
    }

    onEnergyDepleted() {
        if (this.player.loseLife()) {
            this.triggerGameOver();
        } else {
            this.respawnPlayer();
        }
    }

    respawnPlayer() {
        const { width, height } = this.cameras.main;
        this.player.sprite.setPosition(width / 2, height - 100);
        this.player.energy = GameConfig.player.startEnergy;
        this.uiScene.updateEnergy(this.player.energy);
        this.uiScene.updateLives(this.player.lives);
        this.player.setInvincible(2000);
        this.effects.screenShake(0.015, 150);
    }

    onStageComplete() {
        if (this.transitioning) return;
        this.transitioning = true;
        this.effects.stageClearText();
        this.uiScene.showStageClear();

        this.time.delayedCall(2500, () => {
            if (this.stageManager.hasNextStage()) {
                this.enemies.clear(true, true);
                this.bulletManager.enemyBullets.clear(true, true);
                this.stageManager.nextStage();
                this.startStage(this.stageManager.currentStageIndex);
                this.transitioning = false;
            } else {
                this.triggerVictory();
            }
        });
    }

    triggerVictory() {
        this.transitioning = false;
        const isNewHigh = HighScoreManager.saveScore(this.score);
        if (isNewHigh) this.uiScene.updateHighScore(this.score);

        const { width, height } = this.cameras.main;
        this.add.text(width / 2, height / 2, 'VICTORY!', {
            fontSize: '64px', fill: '#ffff00', fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(200);

        this.time.delayedCall(3000, () => {
            this.scene.stop('UIScene');
            this.scene.start('MenuScene');
        });
    }

    triggerGameOver() {
        if (this.gameOver) return;
        this.gameOver = true;
        this.physics.pause();
        if (this.bgm) this.bgm.stop();

        const isNewHigh = HighScoreManager.saveScore(this.score);
        this.uiScene.showGameOver(this.score, isNewHigh);
        this.playSound('gameover');
    }

    tryContinue() {
        if (!this.gameOver) return;
        if (this.player.useContinue()) {
            this.gameOver = false;
            this.physics.resume();
            this.uiScene.clearGameOver();
            this.player.energy = GameConfig.player.startEnergy;
            this.uiScene.updateEnergy(this.player.energy);
            this.uiScene.updateLives(this.player.lives);
            this.setupAudio();
            this.respawnPlayer();
        }
    }

    restartGame() {
        if (!this.gameOver) return;
        this.scene.stop('UIScene');
        this.scene.start('GameScene', { stageIndex: 0 });
        this.scene.launch('UIScene', { gameScene: null });
    }

    returnToMenu() {
        this.scene.stop('UIScene');
        this.scene.start('MenuScene');
    }

    update(time, delta) {
        if (this.gameOver || this.isPaused) return;

        const scrollSpeed = this.stageManager.currentStage?.scrollSpeed || GameConfig.scroll.ocean;
        this.ocean.tilePositionY -= scrollSpeed;
        this.clouds.tilePositionY -= GameConfig.scroll.clouds;

        if (this.landVisible) {
            this.land.tilePositionY -= GameConfig.scroll.land;
            if (this.land.tilePositionY > this.cameras.main.height) {
                this.land.tilePositionY = -this.cameras.main.height;
            }
        }

        if (!this.touchControls.enabled) {
            this.player.sprite.setVelocity(0);
            if (this.cursors.left.isDown || this.wasd.left.isDown) {
                this.player.sprite.setVelocityX(-this.player.speed);
            } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
                this.player.sprite.setVelocityX(this.player.speed);
            }
            if (this.cursors.up.isDown || this.wasd.up.isDown) {
                this.player.sprite.setVelocityY(-this.player.speed);
            } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
                this.player.sprite.setVelocityY(this.player.speed);
            }
        }

        if (Phaser.Input.Keyboard.JustDown(this.shiftKey)) {
            this.tryRoll();
        }

        if (this.spacebar.isDown) {
            this.tryFire();
        }

        this.touchControls.update();
        this.energySystem.update(delta);
        this.stageManager.update(delta);

        this.enemies.children.iterate((enemy) => {
            if (enemy.isBoss) {
                Boss.update(enemy, this, time);
            } else {
                Enemy.update(enemy, this, time);
            }
        });

        this.powerUps.children.iterate((pickup) => PowerUp.update(pickup, this));
        this.groundTargets.children.iterate((target) => GroundTarget.update(target, this));
        this.bulletManager.cleanup();
    }
}
