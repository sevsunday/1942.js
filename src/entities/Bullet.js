export class BulletManager {
    constructor(scene) {
        this.scene = scene;
        this.playerBullets = scene.physics.add.group();
        this.enemyBullets = scene.physics.add.group();
    }

    firePlayer(player) {
        const time = this.scene.time.now;
        const config = player.weaponConfig;

        if (time <= player.lastFired + config.cooldown) return false;

        const count = config.bulletCount;
        const startAngle = -(count - 1) * config.spread / 2;

        for (let i = 0; i < count; i++) {
            const angle = startAngle + i * config.spread;
            const bullet = this.playerBullets.create(
                player.sprite.x + Math.sin(Phaser.Math.DegToRad(angle)) * 10,
                player.sprite.y - 20,
                'bullet'
            );
            bullet.setVelocity(
                Math.sin(Phaser.Math.DegToRad(angle)) * config.speed * 0.3,
                -config.speed
            );
        }

        player.lastFired = time;
        return true;
    }

    cleanup() {
        const height = this.scene.cameras.main.height;
        const width = this.scene.cameras.main.width;

        this.playerBullets.children.iterate((bullet) => {
            if (bullet && bullet.y < -50) bullet.destroy();
        });

        this.enemyBullets.children.iterate((bullet) => {
            if (bullet && (bullet.y > height + 50 || bullet.x < -50 || bullet.x > width + 50)) {
                bullet.destroy();
            }
        });
    }
}
