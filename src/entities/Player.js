import { GameConfig } from '../config/gameConfig.js';

export class Player {
    constructor(scene, x, y) {
        this.scene = scene;
        this.sprite = scene.physics.add.sprite(x, y, 'playerShip');
        this.sprite.setCollideWorldBounds(true);
        this.sprite.setDepth(10);

        this.speed = GameConfig.player.speed;
        this.energy = GameConfig.player.startEnergy;
        this.lives = GameConfig.player.lives;
        this.isRolling = false;
        this.isInvincible = false;
        this.weaponLevel = 0;
        this.weaponTypes = ['single', 'double', 'spread'];
        this.lastFired = 0;
        this.continues = 1;
    }

    get weaponType() {
        return this.weaponTypes[Math.min(this.weaponLevel, this.weaponTypes.length - 1)];
    }

    get weaponConfig() {
        return GameConfig.weapons[this.weaponType];
    }

    upgradeWeapon() {
        if (this.weaponLevel < this.weaponTypes.length - 1) {
            this.weaponLevel++;
        }
    }

    resetWeapon() {
        this.weaponLevel = 0;
    }

    triggerRoll() {
        if (this.isRolling || this.energy < GameConfig.player.rollCost) return false;

        this.energy -= GameConfig.player.rollCost;
        this.isRolling = true;
        this.isInvincible = true;
        this.sprite.setTint(0x00ffff);

        this.scene.tweens.add({
            targets: this.sprite,
            scaleX: 0,
            scaleY: 0,
            yoyo: true,
            duration: GameConfig.player.rollDuration,
            onComplete: () => {
                this.isRolling = false;
                this.isInvincible = false;
                this.sprite.clearTint();
            }
        });

        return true;
    }

    setInvincible(duration) {
        this.isInvincible = true;
        this.sprite.setTint(0xffaaaa);
        this.scene.time.delayedCall(duration, () => {
            if (!this.isRolling) {
                this.isInvincible = false;
                this.sprite.clearTint();
            }
        });
    }

    loseLife() {
        this.lives--;
        this.resetWeapon();
        return this.lives <= 0;
    }

    canContinue() {
        return this.continues > 0;
    }

    useContinue() {
        if (this.continues <= 0) return false;
        this.continues--;
        this.lives = 1;
        this.energy = GameConfig.player.startEnergy;
        this.isInvincible = true;
        this.scene.time.delayedCall(2000, () => {
            this.isInvincible = false;
            this.sprite.clearTint();
        });
        return true;
    }
}
