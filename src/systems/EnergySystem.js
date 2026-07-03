import { GameConfig } from '../config/gameConfig.js';

export class EnergySystem {
    constructor(scene, player, onEnergyChange, onEnergyDepleted) {
        this.scene = scene;
        this.player = player;
        this.onEnergyChange = onEnergyChange;
        this.onEnergyDepleted = onEnergyDepleted;
        this.accumulator = 0;
    }

    update(delta) {
        this.accumulator += delta;
        const drainInterval = 1000 / GameConfig.energy.drainPerSecond;

        while (this.accumulator >= drainInterval) {
            this.accumulator -= drainInterval;
            this.consume(GameConfig.energy.drainPerSecond);
        }
    }

    consume(amount) {
        this.player.energy = Math.max(0, this.player.energy - amount);
        this.onEnergyChange(this.player.energy);

        if (this.player.energy <= 0) {
            this.onEnergyDepleted();
        }
    }

    restore(amount) {
        this.player.energy = Math.min(GameConfig.player.startEnergy, this.player.energy + amount);
        this.onEnergyChange(this.player.energy);
    }
}
