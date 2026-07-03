import { Boss } from '../entities/Boss.js';
import { Enemy } from '../entities/Enemy.js';

export class CollisionManager {
    constructor(scene) {
        this.scene = scene;
    }

    setup(player, bulletManager, enemies, powerUps, groundTargets) {
        this.scene.physics.add.overlap(
            bulletManager.playerBullets,
            enemies,
            this.onBulletHitEnemy,
            null,
            this
        );

        this.scene.physics.add.overlap(
            bulletManager.playerBullets,
            groundTargets,
            this.onBulletHitGround,
            null,
            this
        );

        this.scene.physics.add.overlap(
            player.sprite,
            enemies,
            this.onPlayerHitHazard,
            null,
            this
        );

        this.scene.physics.add.overlap(
            player.sprite,
            bulletManager.enemyBullets,
            this.onPlayerHitHazard,
            null,
            this
        );

        this.scene.physics.add.overlap(
            player.sprite,
            powerUps,
            this.onPickup,
            null,
            this
        );
    }

    onBulletHitEnemy(bullet, target) {
        bullet.destroy();

        if (target.isBoss) {
            if (Boss.takeDamage(target, 1)) {
                this.scene.onEnemyDestroyed(target);
            }
            return;
        }

        if (Enemy.takeDamage(target, 1)) {
            this.scene.onEnemyDestroyed(target);
        }
    }

    onBulletHitGround(bullet, target) {
        bullet.destroy();
        target.destroy();
        this.scene.addScore(target.scoreValue);
        this.scene.effects.explosion(target.x, target.y, 0x8b4513);
        this.scene.playSound('explosion');
    }

    onPlayerHitHazard(playerSprite, hazard) {
        this.scene.onPlayerHit(hazard);
    }

    onPickup(playerSprite, pickup) {
        this.scene.onPowerUpCollected(pickup);
    }
}
