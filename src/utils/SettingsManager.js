import { GameConfig } from '../config/gameConfig.js';

export class SettingsManager {
    static isMuted() {
        return localStorage.getItem(GameConfig.storage.muted) === 'true';
    }

    static setMuted(muted) {
        localStorage.setItem(GameConfig.storage.muted, muted ? 'true' : 'false');
    }

    static toggleMuted() {
        const next = !SettingsManager.isMuted();
        SettingsManager.setMuted(next);
        return next;
    }
}
