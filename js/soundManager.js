export class SoundManger {
    constructor() {
        this.audioElements = new Map();
        this.isPlaying = false;
    }

    loadSound(soundId, filePath) {
        try {
            const audio = new Audio();
            audio.src = filePath;
            audio.loop = true;
            audio.preload = 'metadata';
            //Add sound to audio elements Map;
            this.audioElements.set(soundId, audio);
            return true;
        } catch (error) {
            console.log(`Failed to load sound ${soundId}`);
            return false
        }
    }

    // Play a specific sound
    async playSound(soundId) {
        const audio = this.audioElements.get(soundId);
        if (audio) {
            try {
                await audio.play();
                return true;
            } catch (error) {
                return false;
            }
        }
    }

    // Pause a specific sound
    async pauseSound(soundId) {
        const audio = this.audioElements.get(soundId);
        if (audio && !audio.paused) {
            try {
                await audio.pause();
                return true;
            } catch (error) {
                return false;
            }
        }
    }

    // Set volume for a specific sound
    setVolume(soundId, volume) {
        const audio = this.audioElements.get(soundId);
        if (!audio) {
            return false;
        }

        audio.volume = volume / 100;
        return true;
    }

    playAll() {
        for (const [soundId, audio] of this.audioElements) {
            if (audio.paused) {
                audio.play()
            }
        }
        this.isPlaying = true
    }
    pauseAll() {
        for (const [soundId, audio] of this.audioElements) {
            if (!audio.paused) {
                audio.pause()
            }
        }
        this.isPlaying = false
    }
    stopAll() {
        for (const [soundId, audio] of this.audioElements) {
            if (!audio.paused) {
                audio.pause()
            }
            audio.currentTime = 0;
        }
        this.isPlaying = false
    }

}