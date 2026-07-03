export const GameConfig = {
    title: '1943: Modernized',
    width: 600,
    height: 800,

    player: {
        speed: 300,
        startEnergy: 100,
        rollCost: 15,
        rollDuration: 300,
        hitEnergyCost: 20,
        hitInvincibilityMs: 1000,
        lives: 3,
        fireCooldown: 200
    },

    energy: {
        drainPerSecond: 1,
        lowThreshold: 20,
        pickupAmount: 25
    },

    weapons: {
        single: { cooldown: 200, bulletCount: 1, spread: 0, speed: 500 },
        double: { cooldown: 180, bulletCount: 2, spread: 20, speed: 500 },
        spread: { cooldown: 220, bulletCount: 3, spread: 25, speed: 450 }
    },

    enemies: {
        standard: { hp: 1, speed: 180, score: 100, color: 0xff0000 },
        shooter: { hp: 2, speed: 100, score: 200, color: 0xff8c00 },
        sine: { hp: 1, speed: 120, score: 150, color: 0x00ff00 }
    },

    boss: {
        hp: 50,
        speed: 40,
        score: 5000,
        fireInterval: 2000,
        bulletSpeed: 200
    },

    groundTarget: {
        score: 500,
        spawnInterval: 3000
    },

    powerUp: {
        dropChance: 0.15,
        types: ['weapon', 'energy']
    },

    scroll: {
        ocean: 2,
        clouds: 0.8,
        land: 3
    },

    storage: {
        highScore: '1943_highscore',
        muted: '1943_muted'
    }
};
