import InputHandler from './InputHandler.js';
import Player from './entities/Player.js';
import WaveManager from './systems/WaveManager.js';
import UIManager from './ui/UIManager.js';
import SoundManager from './assets/SoundManager.js';

export default class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        this.lastTime = 0;
        this.accumulator = 0;
        this.step = 1 / 60;

        this.input = new InputHandler(this);
        this.ui = new UIManager(this);
        this.sound = new SoundManager();
        this.waveManager = new WaveManager(this);

        this.player = new Player(this);
        this.enemies = [];
        this.bullets = [];
        this.particles = [];

        this.score = 0;
        this.isRunning = false;
        this.isPaused = false;

        window.addEventListener('resize', () => this.resize());
    }

    start() {
        this.ui.showMainMenu();
        this.loop = this.loop.bind(this);
        requestAnimationFrame(this.loop);
    }

    startGame() {
        this.score = 0;
        this.player.reset();
        this.enemies = [];
        this.bullets = [];
        this.particles = [];
        this.waveManager.reset();
        this.isRunning = true;
        this.isPaused = false;
        this.ui.showHUD();
        this.ui.hideMenus();
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    loop(timestamp) {
        if (!this.lastTime) this.lastTime = timestamp;
        let deltaTime = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        // Cap deltaTime to prevent huge jumps if tab is inactive
        if (deltaTime > 0.1) deltaTime = 0.1;

        if (this.isRunning && !this.isPaused) {
            this.update(deltaTime);
        }

        this.draw();
        requestAnimationFrame(this.loop);
    }

    update(dt) {
        this.input.update();
        this.player.update(dt);
        this.waveManager.update(dt);

        // Update entities
        this.bullets.forEach((b, i) => {
            b.update(dt);
            if (b.markedForDeletion) this.bullets.splice(i, 1);
        });

        this.enemies.forEach((e, i) => {
            e.update(dt);
            if (e.markedForDeletion) this.enemies.splice(i, 1);
        });

        // Collision detection
        this.checkCollisions();

        // Update UI
        this.ui.update();
    }

    checkCollisions() {
        // Bullets vs Enemies
        this.bullets.forEach(bullet => {
            this.enemies.forEach(enemy => {
                if (!bullet.markedForDeletion && !enemy.markedForDeletion) {
                    if (bullet.checkCollision(enemy)) {
                        bullet.hit(enemy);
                        enemy.takeDamage(bullet.damage);
                    }
                }
            });
        });

        // Enemies vs Player
        this.enemies.forEach(enemy => {
            if (!enemy.markedForDeletion && !this.player.isDead) {
                if (enemy.checkCollision(this.player)) {
                    this.player.takeDamage(enemy.damage);
                    enemy.onPlayerHit();
                }
            }
        });
    }

    draw() {
        // Clear screen with a slight fade for trail effect if desired, or just clear
        this.ctx.fillStyle = '#050510';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Draw stars/background here if needed

        if (this.isRunning) {
            this.player.draw(this.ctx);
            this.enemies.forEach(e => e.draw(this.ctx));
            this.bullets.forEach(b => b.draw(this.ctx));
        }
    }

    gameOver() {
        this.isRunning = false;
        this.ui.showGameOver(this.score);
    }
}
