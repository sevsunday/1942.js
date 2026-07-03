import { Enemy } from '../entities/Enemy.js';
import { Boss } from '../entities/Boss.js';

export class Spawner {
    constructor(scene, enemies) {
        this.scene = scene;
        this.enemies = enemies;
    }

    spawnWaveEntry(entry) {
        const count = entry.count || 1;
        const spacing = entry.spacing || 0;

        for (let i = 0; i < count; i++) {
            const x = entry.x + (i - (count - 1) / 2) * spacing;
            const y = -50 - i * 40;
            Enemy.create(this.scene, this.enemies, entry.type, x, y);
        }
    }

    spawnBoss() {
        const width = this.scene.cameras.main.width;
        Boss.create(this.scene, this.enemies, width / 2, -80);
    }
}
