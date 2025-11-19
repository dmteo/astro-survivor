import { MathUtils } from '../utils/MathUtils.js';
import Bullet from './Bullet.js';

export default class Player {
    constructor(game) {
        this.game = game;
        this.reset();
    }

    reset() {
        this.x = this.game.width / 2;
        this.y = this.game.height / 2;
        this.radius = 15;
        this.color = '#00f3ff';

        this.velocity = { x: 0, y: 0 };
        this.acceleration = 2000; // Pixels per second squared
        this.friction = 0.92; // Damping factor
        this.maxSpeed = 400;

        this.energy = 100;
        this.maxEnergy = 100;
        this.energyRegen = 10; // Per second
        this.fireCost = 5;
        this.fireCooldown = 0.15;
        this.fireTimer = 0;
        this.isDead = false;

        this.angle = 0;
    }

    update(dt) {
        if (this.isDead) return;

        this.handleMovement(dt);
        this.handleEnergy(dt);
        this.handleFiring(dt);
        this.keepInBounds();
    }

    handleMovement(dt) {
        const inputVector = this.game.input.getMovementVector();

        // Mouse "Magnet" movement if no keyboard/joystick input
        if (inputVector.x === 0 && inputVector.y === 0 && this.game.input.mouse.active && !this.game.input.joystick.active) {
            const dx = this.game.input.mouse.x - this.x;
            const dy = this.game.input.mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // The further the pointer, the stronger the pull, but very subtle
            // "The direction should the increase further the pointer is to the actual critter, but very little"
            const pullStrength = Math.min(dist / 200, 1); // Cap at distance 200

            const angle = Math.atan2(dy, dx);
            this.velocity.x += Math.cos(angle) * this.acceleration * pullStrength * dt;
            this.velocity.y += Math.sin(angle) * this.acceleration * pullStrength * dt;

            this.angle = angle;
        } else {
            // Keyboard/Joystick movement
            if (inputVector.x !== 0 || inputVector.y !== 0) {
                this.velocity.x += inputVector.x * this.acceleration * dt;
                this.velocity.y += inputVector.y * this.acceleration * dt;
                this.angle = Math.atan2(inputVector.y, inputVector.x);
            }
        }

        // Apply friction
        this.velocity.x *= this.friction;
        this.velocity.y *= this.friction;

        // Cap speed
        const speed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.y * this.velocity.y);
        if (speed > this.maxSpeed) {
            this.velocity.x = (this.velocity.x / speed) * this.maxSpeed;
            this.velocity.y = (this.velocity.y / speed) * this.maxSpeed;
        }

        // Apply velocity
        this.x += this.velocity.x * dt;
        this.y += this.velocity.y * dt;
    }

    handleEnergy(dt) {
        // Regen energy if not firing
        if (!this.game.input.isFiring() && this.energy < this.maxEnergy) {
            this.energy += this.energyRegen * dt;
            if (this.energy > this.maxEnergy) this.energy = this.maxEnergy;
        }
    }

    handleFiring(dt) {
        if (this.fireTimer > 0) this.fireTimer -= dt;

        if (this.game.input.isFiring() && this.fireTimer <= 0 && this.energy >= this.fireCost) {
            this.fire();
            this.fireTimer = this.fireCooldown;
        }
    }

    fire() {
        // Find closest enemy
        let closestEnemy = null;
        let minDist = Infinity;

        this.game.enemies.forEach(enemy => {
            const dist = MathUtils.distance(this.x, this.y, enemy.x, enemy.y);
            if (dist < minDist) {
                minDist = dist;
                closestEnemy = enemy;
            }
        });

        // Consume energy
        this.energy -= this.fireCost;

        // Spawn bullet
        this.game.bullets.push(new Bullet(this.game, this.x, this.y, closestEnemy));
        this.game.sound.playShoot();
    }

    takeDamage(amount) {
        // Shield mechanic: Energy absorbs damage
        if (this.energy > 0) {
            this.energy -= amount * 2; // Shield takes double energy damage? Or just direct. Let's say 1:1 for now but maybe more expensive
            if (this.energy < 0) {
                // Shield broke, maybe take health damage if we had health?
                // For now, let's say 0 energy = vulnerable or death?
                // "This energy bar also works as a shield. Whenever hit, a portion of energy is taken."
                // If energy hits 0, maybe we die? Or just can't shoot?
                // Let's assume if energy < 0 from a hit, we die.
                this.isDead = true;
                this.game.gameOver();
            }
        } else {
            this.isDead = true;
            this.game.gameOver();
        }
        this.game.sound.playHit();
    }

    keepInBounds() {
        if (this.x < this.radius) { this.x = this.radius; this.velocity.x *= -0.5; }
        if (this.x > this.game.width - this.radius) { this.x = this.game.width - this.radius; this.velocity.x *= -0.5; }
        if (this.y < this.radius) { this.y = this.radius; this.velocity.y *= -0.5; }
        if (this.y > this.game.height - this.radius) { this.y = this.game.height - this.radius; this.velocity.y *= -0.5; }
    }

    draw(ctx) {
        if (this.isDead) return;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // --- Dynamic Engine Exhaust ---
        // Calculate speed factor (0 to 1)
        const speed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.y * this.velocity.y);
        const speedFactor = Math.min(speed / this.maxSpeed, 1);

        // Base flame size + speed bonus + flicker
        const flicker = Math.random() * 0.2 + 0.8; // 0.8 to 1.0
        const flameLength = (10 + speedFactor * 20) * flicker;
        const flameWidth = (5 + speedFactor * 5) * flicker;

        // Draw Flame
        ctx.shadowBlur = 10 + speedFactor * 10;
        ctx.shadowColor = '#ff5500';
        ctx.fillStyle = '#ffaa00';

        ctx.beginPath();
        ctx.moveTo(-10, -flameWidth);
        ctx.lineTo(-10 - flameLength, 0);
        ctx.lineTo(-10, flameWidth);
        ctx.closePath();
        ctx.fill();

        // --- Draw Critter (Ship) ---
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;

        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(-10, 10);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-10, -10);
        ctx.closePath();
        ctx.fill();

        // --- Shield Visualization ---
        if (this.energy > 0) {
            const energyRatio = this.energy / this.maxEnergy;

            // Shield color shifts from Blue (full) to Red (low)
            // Simple interpolation: R goes 0->255, B goes 255->0
            const r = Math.floor(255 * (1 - energyRatio));
            const b = Math.floor(255 * energyRatio);
            const shieldColor = `rgba(${r}, 0, ${b}, ${0.3 + energyRatio * 0.4})`; // Opacity 0.3 to 0.7
            const shieldBorder = `rgba(${r}, 100, ${b}, ${0.8})`;

            ctx.shadowBlur = 10 * energyRatio;
            ctx.shadowColor = shieldBorder;
            ctx.strokeStyle = shieldBorder;
            ctx.fillStyle = shieldColor;
            ctx.lineWidth = 2;

            ctx.beginPath();
            // Radius pulses slightly
            const pulse = 1 + Math.sin(Date.now() / 200) * 0.05;
            ctx.arc(0, 0, (this.radius + 5) * pulse, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        ctx.restore();
    }
}
