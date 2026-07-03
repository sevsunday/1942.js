export class TouchControls {
    constructor(scene, onMove, onFire, onRoll) {
        this.scene = scene;
        this.onMove = onMove;
        this.onFire = onFire;
        this.onRoll = onRoll;
        this.enabled = false;
        this.moveVector = { x: 0, y: 0 };
        this.isFiring = false;

        if (scene.sys.game.device.input.touch) {
            this.createControls();
            this.enabled = true;
        }
    }

    createControls() {
        const { width, height } = this.scene.cameras.main;

        this.joystickBase = this.scene.add.circle(80, height - 80, 50, 0xffffff, 0.2)
            .setScrollFactor(0).setDepth(200);
        this.joystickThumb = this.scene.add.circle(80, height - 80, 25, 0xffffff, 0.4)
            .setScrollFactor(0).setDepth(201);

        this.fireButton = this.scene.add.circle(width - 80, height - 80, 40, 0xff4444, 0.4)
            .setScrollFactor(0).setDepth(200).setInteractive();
        this.scene.add.text(width - 80, height - 80, 'FIRE', {
            fontSize: '14px', fill: '#ffffff'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);

        this.rollButton = this.scene.add.circle(width - 80, height - 160, 30, 0x44ff44, 0.4)
            .setScrollFactor(0).setDepth(200).setInteractive();
        this.scene.add.text(width - 80, height - 160, 'ROLL', {
            fontSize: '12px', fill: '#ffffff'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);

        this.joystickPointer = null;
        this.joystickOrigin = { x: 80, y: height - 80 };

        this.scene.input.on('pointerdown', (pointer) => {
            if (pointer.x < width / 2 && pointer.y > height / 2) {
                this.joystickPointer = pointer.id;
            }
        });

        this.scene.input.on('pointerup', (pointer) => {
            if (pointer.id === this.joystickPointer) {
                this.joystickPointer = null;
                this.moveVector = { x: 0, y: 0 };
                this.joystickThumb.setPosition(this.joystickOrigin.x, this.joystickOrigin.y);
            }
        });

        this.fireButton.on('pointerdown', () => { this.isFiring = true; });
        this.fireButton.on('pointerup', () => { this.isFiring = false; });
        this.rollButton.on('pointerdown', () => { this.onRoll(); });
    }

    update() {
        if (!this.enabled) return;

        if (this.isFiring) {
            this.onFire();
        }

        if (this.joystickPointer !== null) {
            const pointer = this.scene.input.activePointer;
            const dx = pointer.x - this.joystickOrigin.x;
            const dy = pointer.y - this.joystickOrigin.y;
            const dist = Math.min(Math.sqrt(dx * dx + dy * dy), 50);
            const angle = Math.atan2(dy, dx);

            this.joystickThumb.setPosition(
                this.joystickOrigin.x + Math.cos(angle) * dist,
                this.joystickOrigin.y + Math.sin(angle) * dist
            );

            this.moveVector = {
                x: Math.cos(angle) * (dist / 50),
                y: Math.sin(angle) * (dist / 50)
            };
        }

        this.onMove(this.moveVector);
    }

    destroy() {
        if (!this.enabled) return;
        this.joystickBase.destroy();
        this.joystickThumb.destroy();
        this.fireButton.destroy();
        this.rollButton.destroy();
    }
}
