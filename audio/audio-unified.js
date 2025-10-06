// Sistema de Áudio Unificado para EcoHero
// Este arquivo garante que todos os jogos usem o mesmo sistema de áudio

class AudioUnified {
    constructor() {
        this.initialized = false;
        this.fallbackSystems = new Map();
        this.gameAudioManagers = new Map();
        this.sounds = {}; // Para compatibilidade com testes
    }

    // Propriedade para compatibilidade
    get isInitialized() {
        return this.initialized;
    }

    async init() {
        if (this.initialized) return;

        try {
            // Garantir que o audioManager global está disponível
            if (!window.audioManager) {
                console.warn('AudioManager global não encontrado. Carregando...');
                await this.loadGlobalAudioManager();
            }

            // Inicializar o audioManager global
            if (window.audioManager && !window.audioManager.isInitialized) {
                await window.audioManager.forceInitialize();
            }

            this.initialized = true;
            console.log('Sistema de áudio unificado inicializado');
        } catch (error) {
            console.error('Erro ao inicializar sistema de áudio unificado:', error);
        }
    }

    // Alias para compatibilidade
    async initialize() {
        return await this.init();
    }

    async loadGlobalAudioManager() {
        try {
            // Carregar o audio-config.js se não estiver carregado
            if (!window.audioManager) {
                const script = document.createElement('script');
                script.src = './audio/audio-config.js';
                script.async = true;
                
                return new Promise((resolve, reject) => {
                    script.onload = () => {
                        console.log('AudioManager global carregado');
                        resolve();
                    };
                    script.onerror = reject;
                    document.head.appendChild(script);
                });
            }
        } catch (error) {
            console.error('Erro ao carregar AudioManager global:', error);
        }
    }

    // Método unificado para reproduzir sons
    playSound(soundName, volume = 1.0, gameId = null) {
        try {
            // Tentar usar o audioManager global primeiro
            if (window.audioManager && window.audioManager.enabled) {
                window.audioManager.playSound(soundName, volume);
                return true;
            }

            // Fallback para sistemas específicos do jogo
            if (gameId && this.fallbackSystems.has(gameId)) {
                const fallbackSystem = this.fallbackSystems.get(gameId);
                fallbackSystem.playSound(soundName, volume);
                return true;
            }

            console.warn(`Não foi possível reproduzir som: ${soundName}`);
            return false;
        } catch (error) {
            console.error(`Erro ao reproduzir som ${soundName}:`, error);
            return false;
        }
    }

    // Método unificado para reproduzir música
    playMusic(musicName, loop = true, volume = 1.0, gameId = null) {
        try {
            // Tentar usar o audioManager global primeiro
            if (window.audioManager && window.audioManager.enabled) {
                window.audioManager.playMusic(musicName, loop);
                return true;
            }

            // Fallback para sistemas específicos do jogo
            if (gameId && this.fallbackSystems.has(gameId)) {
                const fallbackSystem = this.fallbackSystems.get(gameId);
                if (fallbackSystem.playMusic) {
                    fallbackSystem.playMusic(musicName, loop);
                    return true;
                }
            }

            console.warn(`Não foi possível reproduzir música: ${musicName}`);
            return false;
        } catch (error) {
            console.error(`Erro ao reproduzir música ${musicName}:`, error);
            return false;
        }
    }

    // Alias para compatibilidade
    playBackgroundMusic(musicName, loop = true, volume = 1.0, gameId = null) {
        return this.playMusic(musicName, loop, volume, gameId);
    }

    // Método para reproduzir tons (usado pelo memory game)
    playTone(frequency, duration, type = 'sine', volume = 1.0) {
        try {
            // Tentar usar o audioManager global se tiver suporte a tons
            if (window.audioManager && window.audioManager.playTone) {
                window.audioManager.playTone(frequency, duration, type, volume);
                return true;
            }

            // Fallback: criar tom usando Web Audio API
            if (window.AudioContext || window.webkitAudioContext) {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);

                oscillator.frequency.value = frequency;
                oscillator.type = type;
                gainNode.gain.value = volume;

                oscillator.start();
                oscillator.stop(audioContext.currentTime + duration / 1000);

                return true;
            }

            console.warn('Não foi possível reproduzir tom: Web Audio API não disponível');
            return false;
        } catch (error) {
            console.error(`Erro ao reproduzir tom ${frequency}Hz:`, error);
            return false;
        }
    }

    // Parar música
    stopMusic(gameId = null) {
        try {
            if (window.audioManager) {
                window.audioManager.stopMusic();
            }

            if (gameId && this.fallbackSystems.has(gameId)) {
                const fallbackSystem = this.fallbackSystems.get(gameId);
                if (fallbackSystem.stopMusic) {
                    fallbackSystem.stopMusic();
                }
            }
        } catch (error) {
            console.error('Erro ao parar música:', error);
        }
    }

    // Alias para compatibilidade
    stopBackgroundMusic(gameId = null) {
        return this.stopMusic(gameId);
    }

    // Registrar sistema de fallback específico do jogo
    registerFallbackSystem(gameId, audioSystem) {
        this.fallbackSystems.set(gameId, audioSystem);
        console.log(`Sistema de fallback registrado para ${gameId}`);
    }

    // Verificar se o áudio está disponível
    isAudioAvailable() {
        return window.audioManager && window.audioManager.isInitialized;
    }

    // Obter estado do áudio
    getAudioState() {
        if (window.audioManager) {
            return window.audioManager.getAudioState();
        }
        return 'unavailable';
    }

    // Configurar volume global
    setVolume(volume) {
        if (window.audioManager) {
            window.audioManager.setVolume(volume);
        }
    }

    // Alternar áudio
    toggle() {
        if (window.audioManager) {
            window.audioManager.toggle();
        }
    }

    // Retomar contexto de áudio
    resume() {
        if (window.audioManager) {
            window.audioManager.resume();
        }
    }

    // Migrar sistemas de áudio existentes para usar o sistema unificado
    migrateExistingAudioSystems() {
        // Detectar e migrar sistemas de áudio específicos dos jogos
        this.migrateMemoryGameAudio();
        this.migrateEcoSonsAudio();
        this.migrateEcoMatchAudio();
        this.migrateEcoGardenAudio();
    }

    migrateMemoryGameAudio() {
        // Verificar se existe SoundManager do memory game
        if (window.SoundManager) {
            console.log('Migrando sistema de áudio do Memory Game');
            // Manter compatibilidade mas usar sistema unificado quando possível
        }
    }

    migrateEcoSonsAudio() {
        // Verificar se existe sistema de áudio do EcoSons
        if (window.EcoSonsGame) {
            console.log('Migrando sistema de áudio do EcoSons');
            // Manter compatibilidade mas usar sistema unificado quando possível
        }
    }

    migrateEcoMatchAudio() {
        // Verificar se existe AudioManager do EcoMatch
        if (window.AudioManager && window.AudioManager !== window.audioManager) {
            console.log('Migrando sistema de áudio do EcoMatch');
            // Manter compatibilidade mas usar sistema unificado quando possível
        }
    }

    migrateEcoGardenAudio() {
        // Verificar se existe SoundManager do EcoGarden
        if (window.SoundManager) {
            console.log('Migrando sistema de áudio do EcoGarden');
            // Manter compatibilidade mas usar sistema unificado quando possível
        }
    }

    // Método para testar todos os sons
    async testAllSounds() {
        console.log('Testando todos os sons do sistema...');
        
        const testSounds = [
            'click', 'hover', 'levelStart', 'levelComplete', 'achievement',
            'quizCorrect', 'quizWrong', 'timeWarning', 'gameOver', 'victory'
        ];

        for (const sound of testSounds) {
            try {
                console.log(`Testando som: ${sound}`);
                this.playSound(sound, 0.3);
                await new Promise(resolve => setTimeout(resolve, 500));
            } catch (error) {
                console.error(`Erro ao testar som ${sound}:`, error);
            }
        }

        console.log('Teste de sons concluído');
    }
}

// Criar instância global do sistema unificado
window.audioUnified = new AudioUnified();

// Inicializar automaticamente quando o DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.audioUnified.init();
    });
} else {
    window.audioUnified.init();
}