import { describe, it, expect, beforeEach } from 'vitest';
import { GameConfig } from '../src/config/gameConfig.js';
import { HighScoreManager } from '../src/utils/HighScoreManager.js';
import { SettingsManager } from '../src/utils/SettingsManager.js';
import stagesData from '../src/data/stages.json';
import wavesData from '../src/data/waves.json';

describe('HighScoreManager', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('returns 0 when no score saved', () => {
        expect(HighScoreManager.getHighScore()).toBe(0);
    });

    it('saves a new high score', () => {
        expect(HighScoreManager.saveScore(1000)).toBe(true);
        expect(HighScoreManager.getHighScore()).toBe(1000);
    });

    it('does not overwrite with lower score', () => {
        HighScoreManager.saveScore(5000);
        expect(HighScoreManager.saveScore(3000)).toBe(false);
        expect(HighScoreManager.getHighScore()).toBe(5000);
    });

    it('updates when score is higher', () => {
        HighScoreManager.saveScore(1000);
        expect(HighScoreManager.saveScore(2000)).toBe(true);
        expect(HighScoreManager.getHighScore()).toBe(2000);
    });
});

describe('SettingsManager', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('defaults to unmuted', () => {
        expect(SettingsManager.isMuted()).toBe(false);
    });

    it('persists mute setting', () => {
        SettingsManager.setMuted(true);
        expect(SettingsManager.isMuted()).toBe(true);
    });

    it('toggles mute state', () => {
        expect(SettingsManager.toggleMuted()).toBe(true);
        expect(SettingsManager.toggleMuted()).toBe(false);
    });
});

describe('GameConfig', () => {
    it('has three weapon tiers', () => {
        expect(Object.keys(GameConfig.weapons)).toEqual(['single', 'double', 'spread']);
    });

    it('has valid player and boss settings', () => {
        expect(GameConfig.player.lives).toBeGreaterThan(0);
        expect(GameConfig.boss.hp).toBeGreaterThan(0);
    });
});

describe('Wave and stage data', () => {
    it('has valid wave entries for all stages', () => {
        expect(wavesData.stage1).toBeDefined();
        expect(wavesData.stage1.length).toBeGreaterThan(0);
        expect(wavesData.stage1[0]).toHaveProperty('time');
        expect(wavesData.stage1[0]).toHaveProperty('type');
        expect(wavesData.stage2.length).toBeGreaterThan(0);
        expect(wavesData.stage3.length).toBeGreaterThan(0);
    });

    it('has three stages with boss on final stage', () => {
        expect(stagesData.length).toBe(3);
        expect(stagesData[2].hasBoss).toBe(true);
        expect(stagesData[0].groundTargets).toBe(true);
    });
});
