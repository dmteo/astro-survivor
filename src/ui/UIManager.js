export default class UIManager {
    constructor(game) {
        this.game = game;

        // Elements
        this.scoreDisplay = document.getElementById('score-display');
        this.waveDisplay = document.getElementById('wave-display');
        this.energyBar = document.getElementById('energy-bar');
        this.mainMenu = document.getElementById('main-menu');
        this.settingsMenu = document.getElementById('settings-menu');
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.finalScore = document.getElementById('final-score');
        this.mobileControls = document.getElementById('mobile-controls');

        // Buttons
        const bindBtn = (id, action) => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', () => {
                    console.log(`Button ${id} clicked`);
                    try {
                        action();
                    } catch (e) {
                        console.error(`Error in button ${id}:`, e);
                        alert('Error: ' + e.message);
                    }
                });
            } else {
                console.error(`Button ${id} not found`);
            }
        };

        bindBtn('start-btn', () => this.game.startGame());
        bindBtn('settings-btn', () => this.showSettings());
        bindBtn('back-btn', () => this.showMainMenu());
        bindBtn('restart-btn', () => this.game.startGame());
        bindBtn('menu-btn', () => this.showMainMenu());

        // Settings
        document.getElementById('volume-slider').addEventListener('input', (e) => {
            this.game.sound.setVolume(e.target.value / 100);
        });

        // Mobile check
        if (this.game.input.isMobile) {
            this.mobileControls.style.display = 'block';
        }
    }

    update() {
        this.scoreDisplay.textContent = `Score: ${this.game.score}`;

        // Update Energy Bar - REMOVED (Moved to player shield visual)
        // const energyPercent = (this.game.player.energy / this.game.player.maxEnergy) * 100;
        // this.energyBar.style.width = `${Math.max(0, energyPercent)}%`;
    }

    updateWave(wave) {
        this.waveDisplay.textContent = `Wave: ${wave}`;
    }

    showWaveComplete(wave) {
        // Could add a temporary popup
        this.waveDisplay.textContent = `Wave ${wave} Complete!`;
        setTimeout(() => {
            if (this.game.isRunning) this.updateWave(wave + 1); // Pre-update for next wave
        }, 2000);
    }

    showMainMenu() {
        this.hideAll();
        this.mainMenu.classList.remove('hidden');
    }

    showSettings() {
        this.hideAll();
        this.settingsMenu.classList.remove('hidden');
    }

    showGameOver(score) {
        this.finalScore.textContent = `Score: ${score}`;
        this.gameOverScreen.classList.remove('hidden');
    }

    showHUD() {
        document.getElementById('hud').style.display = 'flex';
    }

    hideMenus() {
        this.mainMenu.classList.add('hidden');
        this.settingsMenu.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
    }

    hideAll() {
        this.hideMenus();
    }
}
