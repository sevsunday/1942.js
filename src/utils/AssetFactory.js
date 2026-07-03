import { GameConfig } from '../config/gameConfig.js';

export class AssetFactory {
    static generateAll(scene) {
        AssetFactory.generateOcean(scene);
        AssetFactory.generateClouds(scene);
        AssetFactory.generateLand(scene);
        AssetFactory.generatePlayer(scene);
        AssetFactory.generateBullets(scene);
        AssetFactory.generateEnemies(scene);
        AssetFactory.generatePowerUps(scene);
        AssetFactory.generateGroundTargets(scene);
        AssetFactory.generateBoss(scene);
        AssetFactory.generateUI(scene);
    }

    static generateOcean(scene) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0x0066cc, 1);
        g.fillRect(0, 0, 64, 64);
        g.fillStyle(0x0077dd, 0.3);
        g.fillRect(8, 8, 48, 48);
        g.generateTexture('ocean', 64, 64);
        g.destroy();
    }

    static generateClouds(scene) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0xffffff, 0.15);
        g.fillEllipse(32, 20, 50, 20);
        g.fillEllipse(20, 28, 30, 15);
        g.fillEllipse(44, 28, 30, 15);
        g.generateTexture('clouds', 64, 40);
        g.destroy();
    }

    static generateLand(scene) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0x2d5016, 1);
        g.fillRect(0, 0, 64, 64);
        g.fillStyle(0x3a6b1f, 1);
        g.fillRect(0, 0, 64, 8);
        g.fillStyle(0x555555, 1);
        g.fillRect(10, 20, 20, 16);
        g.fillRect(36, 30, 18, 14);
        g.fillStyle(0x888888, 1);
        g.fillRect(14, 24, 6, 6);
        g.fillRect(40, 34, 5, 5);
        g.generateTexture('land', 64, 64);
        g.destroy();
    }

    static generatePlayer(scene) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0xcccccc, 1);
        g.fillTriangle(16, 0, 32, 32, 0, 32);
        g.fillStyle(0x888888, 1);
        g.fillRect(14, 20, 4, 12);
        g.generateTexture('playerShip', 32, 32);
        g.destroy();
    }

    static generateBullets(scene) {
        const bullet = scene.make.graphics({ x: 0, y: 0, add: false });
        bullet.fillStyle(0xffff00, 1);
        bullet.fillRect(0, 0, 4, 16);
        bullet.generateTexture('bullet', 4, 16);
        bullet.destroy();

        const enemyBullet = scene.make.graphics({ x: 0, y: 0, add: false });
        enemyBullet.fillStyle(0xffa500, 1);
        enemyBullet.fillCircle(4, 4, 4);
        enemyBullet.generateTexture('enemyBullet', 8, 8);
        enemyBullet.destroy();
    }

    static generateEnemies(scene) {
        Object.entries(GameConfig.enemies).forEach(([type, cfg]) => {
            const g = scene.make.graphics({ x: 0, y: 0, add: false });
            g.fillStyle(cfg.color, 1);
            g.fillTriangle(16, 0, 32, 16, 16, 32);
            g.fillTriangle(16, 0, 16, 32, 0, 16);
            g.fillStyle(0x000000, 0.3);
            g.fillCircle(16, 16, 4);
            g.generateTexture(`${type}Ship`, 32, 32);
            g.destroy();
        });
    }

    static generatePowerUps(scene) {
        const weapon = scene.make.graphics({ x: 0, y: 0, add: false });
        weapon.fillStyle(0xff00ff, 1);
        weapon.fillCircle(8, 8, 8);
        weapon.fillStyle(0xffffff, 1);
        weapon.fillRect(6, 4, 4, 8);
        weapon.generateTexture('powerUpWeapon', 16, 16);
        weapon.destroy();

        const energy = scene.make.graphics({ x: 0, y: 0, add: false });
        energy.fillStyle(0x00ff00, 1);
        energy.fillCircle(8, 8, 8);
        energy.fillStyle(0xffffff, 1);
        energy.fillRect(5, 6, 6, 4);
        energy.generateTexture('powerUpEnergy', 16, 16);
        energy.destroy();
    }

    static generateGroundTargets(scene) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0x8b4513, 1);
        g.fillRect(0, 8, 40, 24);
        g.fillStyle(0xff0000, 1);
        g.fillRect(16, 0, 8, 10);
        g.generateTexture('groundTarget', 40, 32);
        g.destroy();
    }

    static generateBoss(scene) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0x660000, 1);
        g.fillRect(8, 0, 48, 48);
        g.fillStyle(0x990000, 1);
        g.fillRect(16, 8, 32, 20);
        g.fillStyle(0xff0000, 1);
        g.fillRect(24, 28, 16, 12);
        g.fillStyle(0xffff00, 1);
        g.fillCircle(24, 18, 4);
        g.fillCircle(40, 18, 4);
        g.generateTexture('bossShip', 64, 48);
        g.destroy();
    }

    static generateUI(scene) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0x333333, 0.8);
        g.fillRect(0, 0, 200, 16);
        g.fillStyle(0x00ff00, 1);
        g.fillRect(0, 0, 200, 16);
        g.generateTexture('energyBar', 200, 16);
        g.destroy();
    }
}
