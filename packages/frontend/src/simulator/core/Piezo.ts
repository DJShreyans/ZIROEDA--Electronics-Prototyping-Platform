
/**
 * @file Piezo.ts
 * @description
 * Handles sound generation for a Piezo/Buzzer connected to the AVR simulation.
 * Uses Web Audio API to generate tones based on pin frequency or simple HIGH state.
 */

export class Piezo {
    private audioContext: AudioContext;
    private oscillator: OscillatorNode | null = null;
    private gainNode: GainNode;
    private isPlaying: boolean = false;

    // Track frequency logic
    private lastToggleTime: number = 0;
    private halfPeriods: number[] = [];

    // Config
    private pinId: string; // Net/Component ID for debugging

    constructor(audioContext: AudioContext, pinId: string) {
        this.audioContext = audioContext;
        this.pinId = pinId;
        this.gainNode = this.audioContext.createGain();
        this.gainNode.connect(this.audioContext.destination);
        this.gainNode.gain.value = 0; // Start silent
    }

    private stopTimeout: any = null;

    update(time: number, state: boolean) {
        // Debounce logic: 
        // If state is HIGH, ensure tone is playing.
        // If state is LOW, wait a bit before stopping. If it goes HIGH again (PWM/Tone), we keep playing.

        if (state) {
            // Cancel any pending stop
            if (this.stopTimeout) {
                clearTimeout(this.stopTimeout);
                this.stopTimeout = null;
            }
            // Ensure tone is playing
            this.startTone(2048); // Standard 2kHz piezo frequency
        } else {
            // Schedule stop if not already scheduled
            if (!this.stopTimeout && this.isPlaying) {
                this.stopTimeout = setTimeout(() => {
                    this.stopTone();
                    this.stopTimeout = null;
                }, 50); // 50ms grace period covers frequencies down to 20Hz
            }
        }
    }

    startTone(frequency: number) {
        if (this.isPlaying) return;

        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        this.oscillator = this.audioContext.createOscillator();
        this.oscillator.type = 'square';
        this.oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        this.oscillator.connect(this.gainNode);
        this.oscillator.start();

        // Ramp up gain to avoid click
        this.gainNode.gain.setTargetAtTime(0.1, this.audioContext.currentTime, 0.01);

        this.isPlaying = true;
    }

    stopTone() {
        if (!this.isPlaying) return;

        // Verify we aren't stopping prematurely (double check)
        // Actually, just execute.

        // Ramp down
        this.gainNode.gain.setTargetAtTime(0, this.audioContext.currentTime, 0.01);

        const osc = this.oscillator;
        if (osc) {
            osc.stop(this.audioContext.currentTime + 0.05);
            setTimeout(() => {
                if (osc) osc.disconnect();
            }, 60);
            this.oscillator = null;
        }

        this.isPlaying = false;
    }

    dispose() {
        if (this.stopTimeout) clearTimeout(this.stopTimeout);
        this.stopTone();
        this.gainNode.disconnect();
    }
}
