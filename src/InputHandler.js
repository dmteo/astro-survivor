import { MathUtils } from './utils/MathUtils.js';

export default class InputHandler {
    constructor(game) {
        this.game = game;
        this.mouse = { x: 0, y: 0, active: false };
        this.keys = {};
        this.joystick = { active: false, originX: 0, originY: 0, x: 0, y: 0, vector: { x: 0, y: 0 } };
        this.fireTouch = { active: false, x: 0, y: 0 };

        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

        this.initListeners();
    }

    initListeners() {
        // Mouse
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
            this.mouse.active = true;
        });

        window.addEventListener('mousedown', () => {
            this.mouse.down = true;
        });

        window.addEventListener('mouseup', () => {
            this.mouse.down = false;
        });

        // Keyboard
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // Touch
        const leftZone = document.getElementById('joystick-zone-left');
        const rightZone = document.getElementById('joystick-zone-right');

        // Virtual Joystick (Left Zone)
        leftZone.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.changedTouches[0];
            this.joystick.active = true;
            this.joystick.originX = touch.clientX;
            this.joystick.originY = touch.clientY;
            this.joystick.x = touch.clientX;
            this.joystick.y = touch.clientY;
            this.joystick.vector = { x: 0, y: 0 };
        }, { passive: false });

        leftZone.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!this.joystick.active) return;
            const touch = e.changedTouches[0];
            this.joystick.x = touch.clientX;
            this.joystick.y = touch.clientY;

            const dx = this.joystick.x - this.joystick.originX;
            const dy = this.joystick.y - this.joystick.originY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const maxDist = 50; // Joystick radius

            const angle = Math.atan2(dy, dx);
            const clampedDist = Math.min(dist, maxDist);

            this.joystick.vector.x = (clampedDist / maxDist) * Math.cos(angle);
            this.joystick.vector.y = (clampedDist / maxDist) * Math.sin(angle);
        }, { passive: false });

        leftZone.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.joystick.active = false;
            this.joystick.vector = { x: 0, y: 0 };
        }, { passive: false });

        // Fire Button (Right Zone)
        rightZone.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.fireTouch.active = true;
        }, { passive: false });

        rightZone.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.fireTouch.active = false;
        }, { passive: false });
    }

    update() {
        // Logic handled in listeners, but can be used for polling if needed
    }

    getMovementVector() {
        // Priority: Joystick > Keyboard > Mouse (Inertia logic handled in Player)

        if (this.joystick.active) {
            return this.joystick.vector;
        }

        let x = 0;
        let y = 0;

        if (this.keys['ArrowUp'] || this.keys['KeyW']) y -= 1;
        if (this.keys['ArrowDown'] || this.keys['KeyS']) y += 1;
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) x -= 1;
        if (this.keys['ArrowRight'] || this.keys['KeyD']) x += 1;

        if (x !== 0 || y !== 0) {
            const len = Math.sqrt(x * x + y * y);
            return { x: x / len, y: y / len };
        }

        return { x: 0, y: 0 }; // No direct vector for mouse, player handles it based on position
    }

    isFiring() {
        if (this.fireTouch.active) return true;
        if (this.keys['Space']) return true;
        if (this.mouse.down) return true;
        return false;
    }
}
