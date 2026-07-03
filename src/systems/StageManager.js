import stagesData from '../data/stages.json';
import wavesData from '../data/waves.json';

export class StageManager {
    constructor(scene, spawner) {
        this.scene = scene;
        this.spawner = spawner;
        this.stages = [];
        this.waves = {};
        this.currentStageIndex = 0;
        this.currentWaveIndex = 0;
        this.elapsedTime = 0;
        this.stageComplete = false;
        this.bossSpawned = false;
        this.bossDefeated = false;
    }

    async loadData() {
        this.stages = stagesData;
        this.waves = wavesData;
    }

    startStage(index) {
        this.currentStageIndex = index;
        this.currentWaveIndex = 0;
        this.elapsedTime = 0;
        this.stageComplete = false;
        this.bossSpawned = false;
        this.bossDefeated = false;
    }

    get currentStage() {
        return this.stages[this.currentStageIndex];
    }

    get currentWaves() {
        const stage = this.currentStage;
        return stage ? this.waves[stage.wavesFile] || [] : [];
    }

    update(delta) {
        if (this.stageComplete) return;

        this.elapsedTime += delta;
        const waves = this.currentWaves;

        while (
            this.currentWaveIndex < waves.length &&
            waves[this.currentWaveIndex].time <= this.elapsedTime
        ) {
            this.spawner.spawnWaveEntry(waves[this.currentWaveIndex]);
            this.currentWaveIndex++;
        }

        const allWavesSpawned = this.currentWaveIndex >= waves.length;
        const stage = this.currentStage;

        if (allWavesSpawned && stage.hasBoss && !this.bossSpawned) {
            this.bossSpawned = true;
            this.spawner.spawnBoss();
        }

        if (allWavesSpawned && !stage.hasBoss) {
            const remaining = this.scene.enemies.countActive(true);
            if (remaining === 0 && this.elapsedTime > waves[waves.length - 1].time + 2000) {
                this.completeStage();
            }
        }

        if (stage.hasBoss && this.bossSpawned && this.bossDefeated) {
            this.completeStage();
        }
    }

    onBossDefeated() {
        this.bossDefeated = true;
    }

    completeStage() {
        if (this.stageComplete) return;
        this.stageComplete = true;
        this.scene.onStageComplete();
    }

    hasNextStage() {
        return this.currentStageIndex < this.stages.length - 1;
    }

    nextStage() {
        this.startStage(this.currentStageIndex + 1);
    }
}
