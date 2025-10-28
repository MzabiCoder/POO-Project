import { sounds, defaultPresets } from "./soundData.js";
import { SoundManger } from "./soundManager.js"
import { UI } from "./UI.js";

class AmbienMixer {
    constructor() {
        this.soundManager = new SoundManger();
        this.ui = new UI();
        this.presetmanager = null;
        this.timer = null;
        this.currentSoundState = {};
        this.isInistialized = false;
        this.masterVolume = 100
    }

    init() {
        try {

            // Initilize the UI 
            this.ui.init();
            // Render sound cards using our sound data
            this.ui.renderSoundCards(sounds);
            //Load all sound files
            this.loadAllSounds();
            this.setupEventListners();
            this.isInistialized = true
        } catch (error) {
            console.log('Failed to initialize app: ', error)
        }
    }

    setupEventListners() {

        //reset all button 
        if (this.ui.resetButton) {
            this.ui.resetButton.addEventListener('click', e => {
                this.resetAll()
            })
        }
        // Hnadle all clicks with event delegation
        document.querySelector('.grid').addEventListener('click', async e => {
            if (e.target.closest('.play-btn')) {
                const soundId = e.target.closest('.play-btn').dataset.sound;
                await this.toggleSound(soundId)
            }
        })

        document.addEventListener('input', e => {
            if (e.target.classList.contains('volume-slider')) {
                const soundId = e.target.dataset.sound;
                const volume = parseInt(e.target.value);
                this.setSoundVolume(soundId, volume);
            }
        })

        // handle master volume slider

        const masterVolumeSlider = document.querySelector('#masterVolume');

        if (masterVolumeSlider) {
            masterVolumeSlider.addEventListener('input', e => {
                const volume = parseInt(e.target.value);
                this.setMasetrVolume(volume);

            })
        }

        if (this.ui.playPauseButton) {
            this.ui.playPauseButton.addEventListener('click', e => {
                this.toggleAllSound()
            })
        }
    }

    // Handle volume slider changes



    async toggleSound(soundId) {
        const audio = this.soundManager.audioElements.get(soundId);
        if (!audio) {
            return false
        }

        if (audio.paused) {
            const card = document.querySelector(`[data-sound="${soundId}"]`);
            const slider = card.querySelector('.volume-slider');
            let volume = parseInt(slider.value);
            if (volume === 0) {
                volume = 50;
                this.ui.updateVolumeDisplay(soundId, volume)
            }

            this.soundManager.setVolume(soundId, volume);
            await this.soundManager.playSound(soundId);
            this.ui.updateSoundplayButton(soundId, true)
        } else {
            await this.soundManager.pauseSound(soundId);
            this.ui.updateSoundplayButton(soundId, false)
        }
        this.updateMainPlayButtonState()
    }


    toggleAllSound() {
        const button = document.querySelector('#playPauseAll span')
        if (this.soundManager.isPlaying) {
            button.textContent = 'Play ALL'
            this.soundManager.pauseAll();
            this.ui.updateMainPlayButton(false);
            sounds.forEach(sound => this.ui.updateSoundplayButton(sound.id, false))
        } else {
            button.textContent = 'Pause ALL'
            for (const [soundId, audio] of this.soundManager.audioElements) {
                const card = document.querySelector(`[data-sound="${soundId}"]`);
                const slider = card?.querySelector('.volume-slider');

                if (slider) {
                    let volume = parseInt(slider.value);
                    if (volume === 0) {
                        volume = 50;
                        slider.value = 50;
                        this.ui.updateVolumeDisplay(soundId, 50)
                    }
                    this.currentSoundState[soundId] = volume;

                    const effectiVeVoluem = (volume * this.masterVolume) / 100;
                    audio.value = effectiVeVoluem / 100
                    this.ui.updateSoundplayButton(soundId, true)

                }

            }

            this.soundManager.playAll();
            this.ui.updateMainPlayButton(true)
        }
    }
    setSoundVolume(soundId, volume) {
        //calculate effective volume with master volume
        const effectiveVolume = (volume * this.masterVolume) / 100;
        const audio = this.soundManager.audioElements.get(soundId)
        if (audio) {
            audio.volume = effectiveVolume / 100
        }

        this.ui.updateVolumeDisplay(soundId, volume);

        this.updateMainPlayButtonState()
    }


    // load all sounds files
    loadAllSounds() {
        sounds.forEach(sound => {
            const audioUrl = `audio/${sound.file}`;
            const success = this.soundManager.loadSound(sound.id, audioUrl);
            if (!success) {
                console.warn(`Could not load sound: ${sound.name} from ${audioUrl}`)
            }
        })
    }

    setMasetrVolume(volume) {
        this.masterVolume = volume;
        // update the display
        const masterVolumeValue = document.getElementById('masterVolume');
        if (masterVolumeValue) {
            masterVolumeValue.textContent = `${volume}%`;
        }
        this.applyMasterVolumeToAll()
    }

    applyMasterVolumeToAll() {
        for (const [soundId, audio] of this.soundManager.audioElements) {
            if (!audio.paused) {
                const card = document.querySelector(`[data-sound="${soundId}"]`);
                const slider = card?.querySelector('.volume-slider');
                if (slider) {
                    const individualVolume = parseInt(slider.value);
                    const effectiveVolume = (individualVolume * this.masterVolume) / 100;

                    audio.value = effectiveVolume / 100

                }
            }
        }
    }

    updateMainPlayButtonState() {
        let anySoundPlaying = false;
        for (const [soundId, audio] of this.soundManager.audioElements) {
            if (!audio.paused) {
                anySoundPlaying = true
            }
        }
        this.soundManager.isPlaying = anySoundPlaying;
        this.ui.updateMainPlayButton(anySoundPlaying)
    }

    resetAll() {
        this.soundManager.stopAll();

        // Reset master volume
        this.masterVolume = 100;

        //reset UI
        this.ui.resetUI();


    }

}



document.addEventListener('DOMContentLoaded', () => {
    const app = new AmbienMixer();
    app.init();

    // make app available fro testing browser
    //window.app = app
})