import { MathUtils } from '../utils/MathUtils.js';

export default class Bullet {
    constructor(game, x, y, target) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.target = target;

        this.speed = 600;
        this.turnSpeed = 5; // Radians per second
        this.radius = 4;
        this.damage = 25;
        this.lifeTime = 3; // Seconds
        this.markedForDeletion = false;

        // Initial velocity towards target or straight if no target
        if (target) {
            const angle = MathUtils.angle(x, y, target.x, target.y);
            this.velocity = {
                x: Math.cos(angle) * this.speed,
                y: Math.sin(angle) * this.speed
            };
            this.angle = angle;
        } else {
            // Should not happen with current logic, but fallback
            this.velocity = { x: this.speed, y: 0 };
            this.angle = 0;
        }
    }

    update(dt) {
        this.lifeTime -= dt;
        if (this.lifeTime <= 0) {
            this.markedForDeletion = true;
            return;
        }

        if (this.target && !this.target.markedForDeletion) {
            // Homing logic
            const desiredAngle = MathUtils.angle(this.x, this.y, this.target.x, this.target.y);
            let angleDiff = desiredAngle - this.angle;

            // Normalize angle to -PI to PI
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

            // Turn towards target
            const turnAmount = MathUtils.clamp(angleDiff, -this.turnSpeed * dt, this.turnSpeed * dt);
            this.angle += turnAmount;

            this.velocity.x = Math.cos(this.angle) * this.speed;
            this.velocity.y = Math.sin(this.angle) * this.speed;
        }

        this.x += this.velocity.x * dt;
        this.y += this.velocity.y * dt;

        // Screen bounds check (optional, or just let lifetime kill it)
        if (this.x < 0 || this.x > this.game.width || this.y < 0 || this.y > this.game.height) {
            this.markedForDeletion = true;
        }
    }

    checkCollision(enemy) {
        return MathUtils.checkCircleCollision(this, enemy);
    }

    hit(enemy) {
        this.markedForDeletion = true;
        // Spawn particles?
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00f3ff';

        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Trail
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(-15, 0);
        ctx.strokeStyle = 'rgba(0, 243, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
    }
}
