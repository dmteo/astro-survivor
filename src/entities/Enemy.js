import { MathUtils } from '../utils/MathUtils.js';

export default class Enemy {
    constructor(game, x, y, type = 'basic') {
        this.game = game;
        this.x = x;
        this.y = y;
        this.type = type;

        this.markedForDeletion = false;

        // Stats based on type
        switch (type) {
            case 'fast':
                this.speed = 150;
                this.health = 30;
                this.radius = 10;
                this.color = '#ffaa00';
                this.damage = 10;
                this.scoreValue = 20;
                break;
            case 'tank':
                this.speed = 50;
                this.health = 150;
                this.radius = 25;
                this.color = '#ff0055';
                this.damage = 30;
                this.scoreValue = 50;
                break;
            case 'basic':
            default:
                this.speed = 100;
                this.health = 50;
                this.radius = 15;
                this.color = '#aa00ff';
                this.damage = 15;
                this.scoreValue = 10;
                break;
        }

        this.maxHealth = this.health;
    }

    update(dt) {
        if (this.game.player.isDead) return;

        // Move towards player
        const angle = MathUtils.angle(this.x, this.y, this.game.player.x, this.game.player.y);
        this.x += Math.cos(angle) * this.speed * dt;
        this.y += Math.sin(angle) * this.speed * dt;

        // Separation (avoid clumping)
        this.game.enemies.forEach(other => {
            if (other === this) return;
            const dist = MathUtils.distance(this.x, this.y, other.x, other.y);
            if (dist < this.radius + other.radius) {
                const angle = MathUtils.angle(other.x, other.y, this.x, this.y);
                const push = 50 * dt; // Push strength
                this.x += Math.cos(angle) * push;
                this.y += Math.sin(angle) * push;
            }
        });
    }

    checkCollision(player) {
        return MathUtils.checkCircleCollision(this, player);
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.die();
        } else {
            // Flash white or something?
        }
    }

    onPlayerHit() {
        this.die(); // Explode on contact? Or just bounce? Let's say suicide bomber style for now or just die
    }

    die() {
        this.markedForDeletion = true;
        this.game.score += this.scoreValue;
        this.game.sound.playExplosion();
        // Spawn particles
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // --- Enemy Visuals ---
        // Glow
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;

        // Pulse effect
        const pulse = 1 + Math.sin(Date.now() / 200) * 0.1;
        ctx.scale(pulse, pulse);

        ctx.beginPath();
        if (this.type === 'tank') {
            // Hexagon for Tank
            for (let i = 0; i < 6; i++) {
                const angle = (Math.PI / 3) * i;
                const x = Math.cos(angle) * this.radius;
                const y = Math.sin(angle) * this.radius;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();

            // Inner detail
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = this.color;
            ctx.stroke();

        } else if (this.type === 'fast') {
            // Arrow/Dart for Fast
            ctx.rotate(Math.atan2(this.game.player.y - this.y, this.game.player.x - this.x)); // Point to player
            ctx.moveTo(this.radius, 0);
            ctx.lineTo(-this.radius, this.radius * 0.6);
            ctx.lineTo(-this.radius * 0.5, 0);
            ctx.lineTo(-this.radius, -this.radius * 0.6);
            ctx.closePath();
            ctx.fill();

        } else {
            // Spiky Circle for Basic
            const spikes = 8;
            const outerRadius = this.radius;
            const innerRadius = this.radius * 0.6;

            for (let i = 0; i < spikes * 2; i++) {
                const r = (i % 2 === 0) ? outerRadius : innerRadius;
                const angle = (Math.PI / spikes) * i;
                const x = Math.cos(angle) * r;
                const y = Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();

            // Core
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(0, 0, this.radius * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Health bar (if damaged)
        if (this.health < this.maxHealth) {
            ctx.restore(); // Restore transform to draw health bar non-rotated/scaled relative to enemy
            ctx.save();
            ctx.translate(this.x, this.y);

            ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.fillRect(-15, -this.radius - 15, 30, 4);
            ctx.fillStyle = '#00ff00';
            ctx.fillRect(-15, -this.radius - 15, 30 * (this.health / this.maxHealth), 4);
        }

        ctx.restore();
    }
}
