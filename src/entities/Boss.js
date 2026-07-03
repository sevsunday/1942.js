import { GameConfig } from '../config/gameConfig.js';

export class Boss {
    static create(scene, group, x, y) {
        const boss = group.create(x, y, 'bossShip');
        boss.isBoss = true;
        boss.hp = GameConfig.boss.hp;
        boss.maxHp = GameConfig.boss.hp;
        boss.scoreValue = GameConfig.boss.score;
        boss.setVelocityY(GameConfig.boss.speed);
        boss.lastFire = 0;
        boss.phase = 0;
        boss.setDepth(5);
        return boss;
    }

    static update(boss, scene, time) {
        if (!boss || !boss.active) return;

        const width = scene.cameras.main.width;
        const targetY = 120;

        if (boss.y < targetY) {
            boss.setVelocityY(GameConfig.boss.speed);
        } else {
            boss.setVelocityY(0);
            boss.x = width / 2 + Math.sin(time / 500) * 150;
        }

        if (time > boss.lastFire + GameConfig.boss.fireInterval) {
            boss.lastFire = time;
            Boss.firePattern(boss, scene, time);
        }
    }

    static firePattern(boss, scene, time) {
        const player = scene.player.sprite;
        const bulletCount = boss.hp < boss.maxHp / 2 ? 5 : 3;

        for (let i = 0; i < bulletCount; i++) {
            const angle = (i - (bulletCount - 1) / 2) * 30;
            const bullet = scene.enemyBullets.create(boss.x, boss.y + 30, 'enemyBullet');
            const rad = Phaser.Math.DegToRad(angle + 90);
            bullet.setVelocity(
                Math.cos(rad) * GameConfig.boss.bulletSpeed,
                Math.sin(rad) * GameConfig.boss.bulletSpeed
            );
        }

        const homing = scene.enemyBullets.create(boss.x, boss.y + 30, 'enemyBullet');
        scene.physics.moveToObject(homing, player, GameConfig.boss.bulletSpeed);
    }

    static takeDamage(boss, damage) {
        boss.hp -= damage;
        boss.setTint(0xff8888);
        boss.scene.time.delayedCall(50, () => {
            if (boss.active) boss.clearTint();
        });
        return boss.hp <= 0;
    }
}
