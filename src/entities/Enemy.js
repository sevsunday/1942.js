import { GameConfig } from '../config/gameConfig.js';

export class Enemy {
    static create(scene, group, type, x, y) {
        const config = GameConfig.enemies[type];
        if (!config) return null;

        const enemy = group.create(x, y, `${type}Ship`);
        enemy.enemyType = type;
        enemy.hp = config.hp;
        enemy.maxHp = config.hp;
        enemy.scoreValue = config.score;
        enemy.setVelocityY(config.speed);

        if (type === 'sine') {
            enemy.baseX = x;
            enemy.timeOffset = scene.time.now;
        }

        if (type === 'shooter') {
            enemy.hasShot = false;
            enemy.shotCount = 0;
            enemy.maxShots = 2;
        }

        return enemy;
    }

    static update(enemy, scene, time) {
        if (!enemy || !enemy.active) return;

        if (enemy.enemyType === 'sine') {
            enemy.x = enemy.baseX + Math.sin((time - enemy.timeOffset) / 200) * 100;
        }

        if (enemy.enemyType === 'shooter' && enemy.shotCount < enemy.maxShots) {
            if (enemy.y > scene.cameras.main.height / 3) {
                enemy.setVelocityY(20);
                if (time > (enemy.lastShot || 0) + 800) {
                    enemy.shotCount++;
                    enemy.lastShot = time;
                    const bullet = scene.enemyBullets.create(enemy.x, enemy.y, 'enemyBullet');
                    scene.physics.moveToObject(bullet, scene.player.sprite, 250);
                }
            }
        }

        if (enemy.y > scene.cameras.main.height + 50) {
            enemy.destroy();
        }
    }

    static takeDamage(enemy, damage) {
        enemy.hp -= damage;
        enemy.setTint(0xffffff);
        enemy.scene.time.delayedCall(50, () => {
            if (enemy.active) enemy.clearTint();
        });
        return enemy.hp <= 0;
    }
}
