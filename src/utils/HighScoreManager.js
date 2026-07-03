import { GameConfig } from '../config/gameConfig.js';

export class HighScoreManager {
    static getHighScore() {
        const value = localStorage.getItem(GameConfig.storage.highScore);
        return value ? parseInt(value, 10) : 0;
    }

    static saveScore(score) {
        const current = HighScoreManager.getHighScore();
        if (score > current) {
            localStorage.setItem(GameConfig.storage.highScore, String(score));
            return true;
        }
        return false;
    }
}
