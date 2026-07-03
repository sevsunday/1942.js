export class EffectsManager {
    constructor(scene) {
        this.scene = scene;
    }

    explosion(x, y, color = 0xff6600) {
        const particles = this.scene.add.particles(x, y, 'bullet', {
            speed: { min: 50, max: 200 },
            scale: { start: 1.5, end: 0 },
            lifespan: 400,
            quantity: 12,
            tint: color,
            emitting: false
        });
        particles.explode(12);
        this.scene.time.delayedCall(500, () => particles.destroy());
    }

    screenShake(intensity = 0.01, duration = 100) {
        this.scene.cameras.main.shake(duration, intensity);
    }

    hitFlash(sprite) {
        sprite.setTint(0xff0000);
        this.scene.time.delayedCall(100, () => {
            if (sprite.active) sprite.clearTint();
        });
    }

    stageClearText() {
        const { width, height } = this.scene.cameras.main;
        const text = this.scene.add.text(width / 2, height / 2, 'STAGE CLEAR!', {
            fontSize: '48px',
            fill: '#ffff00',
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(100);

        this.scene.tweens.add({
            targets: text,
            scale: 1.2,
            duration: 500,
            yoyo: true,
            onComplete: () => text.destroy()
        });
    }
}
