import { GameConfig } from '../config/gameConfig.js';

export class GroundTarget {
    static create(scene, group, x) {
        const target = group.create(x, -40, 'groundTarget');
        target.setVelocityY(GameConfig.scroll.land + 1);
        target.hp = 1;
        target.scoreValue = GameConfig.groundTarget.score;
        return target;
    }

    static update(target, scene) {
        if (!target || !target.active) return;
        if (target.y > scene.cameras.main.height + 50) {
            target.destroy();
        }
    }
}
