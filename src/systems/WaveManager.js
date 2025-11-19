import Enemy from '../entities/Enemy.js';
import { MathUtils } from '../utils/MathUtils.js';

export default class WaveManager {
    constructor(game) {
        this.game = game;
        this.reset();
    }

    reset() {
        this.wave = 1;
        this.spawnTimer = 0;
        this.spawnInterval = 2; // Seconds
        this.enemiesToSpawn = 10;
        this.enemiesSpawned = 0;
        this.waveInProgress = true;
        this.waveCooldown = 0;
    }

    update(dt) {
        if (!this.waveInProgress) {
            this.waveCooldown -= dt;
            if (this.waveCooldown <= 0) {
                this.startNextWave();
            }
            return;
        }

        if (this.enemiesSpawned < this.enemiesToSpawn) {
            this.spawnTimer -= dt;
            if (this.spawnTimer <= 0) {
                this.spawnEnemy();
                this.spawnTimer = this.spawnInterval;
            }
        } else if (this.game.enemies.length === 0) {
            this.waveCompleted();
        }
    }

    spawnEnemy() {
        // Spawn at random edge
        let x, y;
        const edge = Math.floor(Math.random() * 4); // 0: top, 1: right, 2: bottom, 3: left
        const buffer = 50;

        switch (edge) {
            case 0: x = MathUtils.randRange(0, this.game.width); y = -buffer; break;
            case 1: x = this.game.width + buffer; y = MathUtils.randRange(0, this.game.height); break;
            case 2: x = MathUtils.randRange(0, this.game.width); y = this.game.height + buffer; break;
            case 3: x = -buffer; y = MathUtils.randRange(0, this.game.height); break;
        }

        // Determine enemy type based on wave
        let type = 'basic';
        const rand = Math.random();

        if (this.wave > 2 && rand < 0.2) type = 'fast';
        if (this.wave > 4 && rand < 0.1) type = 'tank';

        this.game.enemies.push(new Enemy(this.game, x, y, type));
        this.enemiesSpawned++;
    }

    waveCompleted() {
        this.waveInProgress = false;
        this.waveCooldown = 3; // Time between waves
        // Maybe show "Wave Complete" text
        this.game.ui.showWaveComplete(this.wave);
    }

    startNextWave() {
        this.wave++;
        this.enemiesToSpawn = 10 + (this.wave * 2);
        this.enemiesSpawned = 0;
        this.spawnInterval = Math.max(0.5, 2 - (this.wave * 0.1));
        this.waveInProgress = true;
        this.game.ui.updateWave(this.wave);
    }
}
