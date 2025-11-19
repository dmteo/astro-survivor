export default class SoundManager {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterVolume = 0.5;
    }

    setVolume(val) {
        this.masterVolume = val;
    }

    playTone(freq, type, duration, vol = 1) {
        if (this.ctx.state === 'suspended') this.ctx.resume();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(vol * this.masterVolume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playShoot() {
        // Pew pew
        this.playTone(800, 'square', 0.1, 0.3);
        setTimeout(() => this.playTone(600, 'square', 0.1, 0.3), 50);
    }

    playHit() {
        // Thud
        this.playTone(150, 'sawtooth', 0.2, 0.5);
    }

    playExplosion() {
        // Boom
        this.playTone(100, 'sawtooth', 0.3, 0.4);
        this.playTone(50, 'square', 0.4, 0.4);
    }
}
