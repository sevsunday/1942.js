import { GameConfig } from '../config/gameConfig.js';
import { HighScoreManager } from '../utils/HighScoreManager.js';

export class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene', active: false });
    }

    init(data) {
        this.gameScene = data.gameScene;
    }

    create() {
        this.scoreText = this.add.text(16, 16, 'SCORE: 0', {
            fontSize: '24px', fill: '#ffffff', fontStyle: 'bold'
        }).setScrollFactor(0).setDepth(100);

        this.stageText = this.add.text(16, 44, 'STAGE 1', {
            fontSize: '18px', fill: '#aaaaaa', fontStyle: 'bold'
        }).setScrollFactor(0).setDepth(100);

        this.livesText = this.add.text(16, 68, 'LIVES: 3', {
            fontSize: '18px', fill: '#ff6666', fontStyle: 'bold'
        }).setScrollFactor(0).setDepth(100);

        this.energyBarBg = this.add.rectangle(16, 100, 200, 16, 0x333333, 0.8)
            .setOrigin(0, 0.5).setScrollFactor(0).setDepth(100);
        this.energyBar = this.add.rectangle(16, 100, 200, 16, 0x00ff00, 1)
            .setOrigin(0, 0.5).setScrollFactor(0).setDepth(101);

        this.weaponText = this.add.text(16, 120, 'WEAPON: SINGLE', {
            fontSize: '14px', fill: '#ffff00'
        }).setScrollFactor(0).setDepth(100);

        this.highScoreText = this.add.text(this.cameras.main.width - 16, 16,
            'HI: ' + HighScoreManager.getHighScore(), {
                fontSize: '18px', fill: '#ffcc00', fontStyle: 'bold'
            }).setOrigin(1, 0).setScrollFactor(0).setDepth(100);
    }

    updateScore(score) {
        this.scoreText.setText('SCORE: ' + score);
    }

    updateStage(stageNum, stageName) {
        this.stageText.setText(`STAGE ${stageNum}: ${stageName}`);
    }

    updateLives(lives) {
        this.livesText.setText('LIVES: ' + lives);
    }

    updateEnergy(energy) {
        const ratio = energy / GameConfig.player.startEnergy;
        this.energyBar.width = 200 * ratio;

        if (energy <= GameConfig.energy.lowThreshold) {
            this.energyBar.setFillStyle(0xff0000);
        } else if (energy <= GameConfig.energy.lowThreshold * 2) {
            this.energyBar.setFillStyle(0xffff00);
        } else {
            this.energyBar.setFillStyle(0x00ff00);
        }
    }

    updateWeapon(weaponType) {
        this.weaponText.setText('WEAPON: ' + weaponType.toUpperCase());
    }

    updateHighScore(score) {
        this.highScoreText.setText('HI: ' + score);
    }

    clearGameOver() {
        if (this.gameOverContainer) {
            this.gameOverContainer.destroy(true);
            this.gameOverContainer = null;
        }
    }

    showGameOver(score, isNewHighScore) {
        this.clearGameOver();
        const { width, height } = this.cameras.main;

        this.gameOverContainer = this.add.container(0, 0).setDepth(150);

        this.gameOverContainer.add(
            this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7)
                .setScrollFactor(0)
        );

        const addText = (x, y, text, style) =>
            this.gameOverContainer.add(
                this.add.text(x, y, text, style).setOrigin(0.5).setScrollFactor(0)
            );

        addText(width / 2, height / 2 - 80, 'GAME OVER', {
            fontSize: '64px', fill: '#ff0000', fontStyle: 'bold'
        });
        addText(width / 2, height / 2, 'SCORE: ' + score, {
            fontSize: '32px', fill: '#ffffff', fontStyle: 'bold'
        });

        if (isNewHighScore) {
            addText(width / 2, height / 2 + 40, 'NEW HIGH SCORE!', {
                fontSize: '24px', fill: '#ffcc00', fontStyle: 'bold'
            });
        }

        addText(width / 2, height / 2 + 100, 'Click: Restart  |  M: Menu', {
            fontSize: '18px', fill: '#cccccc'
        });

        if (this.gameScene && this.gameScene.player.canContinue()) {
            addText(width / 2, height / 2 + 130, 'C: Continue', {
                fontSize: '18px', fill: '#00ff00'
            });
        }
    }

    showStageClear() {
        const { width, height } = this.cameras.main;
        this.add.text(width / 2, height / 2, 'STAGE CLEAR!', {
            fontSize: '48px', fill: '#ffff00', fontStyle: 'bold'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(151);
    }

    showPause() {
        const { width, height } = this.cameras.main;
        this.pauseOverlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.5)
            .setScrollFactor(0).setDepth(160);
        this.pauseText = this.add.text(width / 2, height / 2, 'PAUSED\nESC: Resume  |  M: Mute', {
            fontSize: '28px', fill: '#ffffff', fontStyle: 'bold', align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(161);
    }

    hidePause() {
        if (this.pauseOverlay) this.pauseOverlay.destroy();
        if (this.pauseText) this.pauseText.destroy();
        this.pauseOverlay = null;
        this.pauseText = null;
    }
}
