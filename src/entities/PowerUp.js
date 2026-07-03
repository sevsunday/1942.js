import { GameConfig } from '../config/gameConfig.js';

export class PowerUp {
    static create(scene, group, x, y, type) {
        const texture = type === 'weapon' ? 'powerUpWeapon' : 'powerUpEnergy';
        const pickup = group.create(x, y, texture);
        pickup.pickupType = type;
        pickup.setVelocityY(80);
        return pickup;
    }

    static maybeDrop(scene, group, x, y) {
        if (Math.random() > GameConfig.powerUp.dropChance) return;

        const type = GameConfig.powerUp.types[
            Phaser.Math.Between(0, GameConfig.powerUp.types.length - 1)
        ];
        PowerUp.create(scene, group, x, y, type);
    }

    static update(pickup, scene) {
        if (!pickup || !pickup.active) return;
        if (pickup.y > scene.cameras.main.height + 30) {
            pickup.destroy();
        }
    }
}
