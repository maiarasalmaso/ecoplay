// Configuração de áudio para Eco City
class AudioManager {
    constructor() {
        this.sounds = {};
        this.enabled = true;
        this.volume = 0.7;
        this.musicVolume = 0.3;
        this.sfxVolume = 0.5;
        this.currentMusic = null;
        this.audioContext = null;
        this.isInitialized = false;
        this.pendingSounds = [];
        this.useHTMLAudio = false;
        this.htmlAudioElements = {};
        this.autoplayBlocked = false;
        this.userInteracted = false;
        
        // Detectar políticas de autoplay
        this.detectAutoplayPolicy();
        
        // Inicializar contexto de áudio
        this.initAudioContext();
        
        // Carregar sons
        this.loadSounds();
    }

    initAudioContext() {
        try {
            // Verificar se já existe um contexto
            if (this.audioContext && this.audioContext.state !== 'closed') {
                return;
            }

            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            console.log('AudioContext criado. Estado:', this.audioContext.state);
            
            // Adicionar listener para mudanças de estado
            this.audioContext.addEventListener('statechange', () => {
                console.log('Estado do AudioContext mudou para:', this.audioContext.state);
                if (this.audioContext.state === 'running') {
                    this.isInitialized = true;
                    this.processPendingSounds();
                }
            });
            
            // Verificar se o contexto está suspenso devido à política de autoplay
            if (this.audioContext.state === 'suspended') {
                console.log('AudioContext suspenso. Aguardando interação do usuário...');
                this.setupUserInteractionListener();
            } else if (this.audioContext.state === 'running') {
                this.isInitialized = true;
            }
        } catch (e) {
            console.warn('Web Audio API não suportado:', e);
            this.fallbackToHTMLAudio();
        }
    }

    setupUserInteractionListener() {
        const resumeAudio = async (event) => {
            // Marcar que o usuário interagiu
            this.markUserInteraction();
            
            if (this.audioContext && this.audioContext.state === 'suspended') {
                try {
                    console.log('Tentando retomar AudioContext após interação:', event.type);
                    await this.audioContext.resume();
                    console.log('AudioContext retomado com sucesso');
                    this.isInitialized = true;
                    this.processPendingSounds();
                    
                    // Remover todos os listeners após primeira interação bem-sucedida
                    this.removeInteractionListeners();
                } catch (error) {
                    console.error('Erro ao retomar AudioContext:', error);
                    // Tentar novamente após um pequeno delay
                    setTimeout(() => {
                        if (this.audioContext && this.audioContext.state === 'suspended') {
                            this.setupUserInteractionListener();
                        }
                    }, 1000);
                }
            }
        };

        // Armazenar referência para poder remover depois
        this.resumeAudioHandler = resumeAudio;

        // Adicionar listeners para diferentes tipos de interação
        const events = ['click', 'keydown', 'touchstart', 'mousedown', 'pointerdown'];
        events.forEach(eventType => {
            document.addEventListener(eventType, resumeAudio, { once: true, passive: true });
        });

        // Também tentar retomar quando a página ganha foco
        window.addEventListener('focus', resumeAudio, { once: true });
    }

    removeInteractionListeners() {
        if (this.resumeAudioHandler) {
            const events = ['click', 'keydown', 'touchstart', 'mousedown', 'pointerdown', 'focus'];
            events.forEach(eventType => {
                document.removeEventListener(eventType, this.resumeAudioHandler);
                window.removeEventListener(eventType, this.resumeAudioHandler);
            });
            this.resumeAudioHandler = null;
        }
    }

    processPendingSounds() {
        // Processar sons que foram solicitados antes da inicialização
        this.pendingSounds.forEach(({ soundName, volume }) => {
            this.playSound(soundName, volume);
        });
        this.pendingSounds = [];
    }

    fallbackToHTMLAudio() {
        console.log('Usando HTML Audio como fallback');
        this.useHTMLAudio = true;
        this.isInitialized = true;
        
        // Criar elementos de áudio para sons básicos
        const basicSounds = [
            'click', 'hover', 'success', 'error', 'notification',
            'levelStart', 'levelComplete', 'gameOver', 'achievement'
        ];
        
        basicSounds.forEach(soundName => {
            this.createHTMLAudioElement(soundName);
        });
    }

    createHTMLAudioElement(soundName) {
        if (!this.htmlAudioElements[soundName]) {
            const audio = new Audio();
            audio.preload = 'auto';
            audio.volume = this.sfxVolume;
            
            // Gerar URL de dados para sons básicos
            const audioData = this.generateBasicSoundData(soundName);
            if (audioData) {
                audio.src = audioData;
            }
            
            this.htmlAudioElements[soundName] = audio;
        }
    }

    generateBasicSoundData(soundName) {
        // Gerar dados de áudio básicos para fallback
        // Retorna uma URL de dados simples para sons básicos
        const frequencies = {
            'click': 800,
            'hover': 600,
            'success': 523,
            'error': 200,
            'notification': 440,
            'levelStart': 523,
            'levelComplete': 659,
            'gameOver': 220,
            'achievement': 784
        };
        
        const freq = frequencies[soundName] || 440;
        
        // Criar um tom simples usando Web Audio API se disponível, senão usar um beep básico
        try {
            const context = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = context.createOscillator();
            const gainNode = context.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(context.destination);
            
            oscillator.frequency.setValueAtTime(freq, context.currentTime);
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0, context.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.1, context.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.3);
            
            oscillator.start(context.currentTime);
            oscillator.stop(context.currentTime + 0.3);
            
            return null; // Não podemos gerar URL de dados facilmente com Web Audio
        } catch (e) {
            // Fallback para um beep básico usando data URL
            return `data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT`;
        }
    }

    async detectAutoplayPolicy() {
        try {
            // Tentar criar um contexto de áudio silencioso para testar autoplay
            const testContext = new (window.AudioContext || window.webkitAudioContext)();
            
            if (testContext.state === 'suspended') {
                this.autoplayBlocked = true;
                console.log('Política de autoplay detectada - áudio suspenso');
            }
            
            // Tentar reproduzir um áudio silencioso
            const testAudio = new Audio();
            testAudio.volume = 0;
            testAudio.muted = true;
            
            try {
                await testAudio.play();
                console.log('Autoplay permitido');
                this.autoplayBlocked = false;
            } catch (error) {
                console.log('Autoplay bloqueado:', error.name);
                this.autoplayBlocked = true;
            }
            
            // Fechar contexto de teste
            if (testContext.state !== 'closed') {
                await testContext.close();
            }
        } catch (error) {
            console.warn('Erro ao detectar política de autoplay:', error);
            this.autoplayBlocked = true; // Assumir bloqueado por segurança
        }
    }

    markUserInteraction() {
        if (!this.userInteracted) {
            this.userInteracted = true;
            console.log('Interação do usuário detectada - áudio liberado');
            
            // Tentar retomar contexto se estiver suspenso
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume().then(() => {
                    console.log('AudioContext retomado após interação do usuário');
                    this.processPendingSounds();
                }).catch(error => {
                    console.error('Erro ao retomar AudioContext:', error);
                });
            }
        }
    }

    // Verificar se o áudio está pronto para uso
    isAudioReady() {
        return this.audioContext && 
               this.audioContext.state === 'running' && 
               this.isInitialized;
    }

    // Obter estado atual do AudioContext
    getAudioState() {
        if (!this.audioContext) return 'not-created';
        return this.audioContext.state;
    }

    // Forçar inicialização do áudio (para ser chamado após interação do usuário)
    async forceInitialize() {
        if (!this.audioContext) {
            this.initializeAudio();
            return;
        }

        if (this.audioContext.state === 'suspended') {
            try {
                await this.audioContext.resume();
                console.log('AudioContext forçadamente retomado');
                this.isInitialized = true;
                this.processPendingSounds();
                return true;
            } catch (error) {
                console.error('Erro ao forçar inicialização do áudio:', error);
                return false;
            }
        }
        return true;
    }

    loadSounds() {
        // Sons de construção
        this.createSound('build', this.generateBuildSound());
        this.createSound('demolish', this.generateDemolishSound());
        this.createSound('upgrade', this.generateUpgradeSound());
        
        // Sons de interface
        this.createSound('click', this.generateClickSound());
        this.createSound('hover', this.generateHoverSound());
        this.createSound('notification', this.generateNotificationSound());
        
        // Sons de jogo
        this.createSound('levelUp', this.generateLevelUpSound());
        this.createSound('victory', this.generateVictorySound());
        this.createSound('defeat', this.generateDefeatSound());
        this.createSound('objective', this.generateObjectiveSound());
        
        // Sons específicos do quiz
        this.createSound('timeUp', this.generateTimeUpSound());
        this.createSound('quizComplete', this.generateQuizCompleteSound());
        this.createSound('quizEnd', this.generateQuizEndSound());
        
        // Sons do EcoHero
        this.createSound('footstep', this.generateFootstepSound());
        this.createSound('playerDeath', this.generatePlayerDeathSound());
        this.createSound('enemyDeath', this.generateEnemyDeathSound());
        this.createSound('shieldActivate', this.generateShieldActivateSound());
        this.createSound('shieldBreak', this.generateShieldBreakSound());
        this.createSound('collectShield', this.generateCollectShieldSound());
        
        // Sons de coleta de energia específicos
        this.createSound('solar', this.generateSolarSound());
        this.createSound('wind', this.generateWindSound());
        this.createSound('hydro', this.generateHydroSound());
        
        // Sons específicos de coleta por tipo de energia
        this.createSound('solar-collect', this.generateSolarCollectSound());
        this.createSound('wind-collect', this.generateWindCollectSound());
        this.createSound('hydro-collect', this.generateHydroCollectSound());
        this.createSound('geo-collect', this.generateGeoCollectSound());
        this.createSound('bio-collect', this.generateBioCollectSound());
        this.createSound('eco-collect', this.generateEcoCollectSound());
        this.createSound('collect', this.generateGenericCollectSound());
        
        // Sons específicos de power-ups
        this.createSound('solar-powerup', this.generateSolarPowerUpSound());
        this.createSound('wind-powerup', this.generateWindPowerUpSound());
        this.createSound('shield-powerup', this.generateShieldPowerUpSound());
        this.createSound('eco-powerup', this.generateEcoPowerUpSound());
        this.createSound('powerup', this.generateGenericPowerUpSound());
        
        // Sons de combo
        this.createSound('combo', this.generateComboSound());
        this.createSound('comboSuper', this.generateComboSuperSound());
        this.createSound('comboMega', this.generateComboMegaSound());
        
        // Músicas de fundo do EcoHero
        this.createMusic('gameBackground', this.generateGameBackgroundMusic());
        this.createMusic('gameIntense', this.generateGameIntenseMusic());
        this.createMusic('gameBoss', this.generateGameBossMusic());
        
        // Sons de recursos
        this.createSound('money', this.generateMoneySound());
        this.createSound('energy', this.generateEnergySound());
        this.createSound('materials', this.generateMaterialsSound());
        this.createSound('water', this.generateWaterSound());
        this.createSound('food', this.generateFoodSound());
        
        // Sons específicos do jogo de energia renovável
        this.createSound('jump', this.generateJumpSound());
        this.createSound('collectEnergy', this.generateCollectEnergySound());
        this.createSound('levelComplete', this.generateLevelCompleteSound());
        this.createSound('gameOver', this.generateGameOverSound());
        this.createSound('platformMove', this.generatePlatformMoveSound());
        this.createSound('quizCorrect', this.generateQuizCorrectSound());
        this.createSound('quizWrong', this.generateQuizWrongSound());
        this.createSound('achievement', this.generateAchievementSound());
        this.createSound('timeWarning', this.generateTimeWarningSound());
        this.createSound('levelStart', this.generateLevelStartSound());
        
        // Música de fundo
        this.createMusic('background', this.generateBackgroundMusic());
        this.createMusic('quiz', this.generateQuizBackgroundMusic());
    }

    createSound(name, audioBuffer) {
        this.sounds[name] = {
            buffer: audioBuffer,
            type: 'sfx'
        };
    }

    createMusic(name, audioBuffer) {
        this.sounds[name] = {
            buffer: audioBuffer,
            type: 'music'
        };
    }

    // Gerador de som de construção
    generateBuildSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.4;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som harmônico de construção
            const base = Math.sin(2 * Math.PI * 220 * t) * Math.exp(-t * 6); // A3
            const harmony = Math.sin(2 * Math.PI * 330 * t) * Math.exp(-t * 8); // E4
            data[i] = (base + harmony * 0.5) * 0.2;
        }
        
        return buffer;
    }

    // Gerador de som de demolição
    generateDemolishSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.3;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som suave de remoção
            const sweep = Math.sin(2 * Math.PI * (200 - t * 100) * t) * Math.exp(-t * 12);
            data[i] = sweep * 0.15;
        }
        
        return buffer;
    }

    // Gerador de som de upgrade
    generateUpgradeSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.6;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som ascendente mágico
            const freq = 440 + (t * 200);
            const magic = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 2);
            // Harmônico
            const harmonic = Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 3) * 0.3;
            data[i] = (magic + harmonic) * 0.4;
        }
        
        return buffer;
    }

    // Gerador de som de clique
    generateClickSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.08;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som mais suave e grave
            const click = Math.sin(2 * Math.PI * 400 * t) * Math.exp(-t * 30);
            data[i] = click * 0.1;
        }
        
        return buffer;
    }

    // Gerador de som de hover
    generateHoverSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.03;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som muito suave
            const hover = Math.sin(2 * Math.PI * 300 * t) * Math.exp(-t * 100);
            data[i] = hover * 0.05;
        }
        
        return buffer;
    }

    // Gerador de som de notificação
    generateNotificationSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.6;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Acorde suave em vez de notas agudas
            const note1 = Math.sin(2 * Math.PI * 261 * t) * Math.exp(-t * 4); // C4 (mais grave)
            const note2 = Math.sin(2 * Math.PI * 329 * t) * Math.exp(-t * 4); // E4
            const note3 = Math.sin(2 * Math.PI * 392 * t) * Math.exp(-t * 4); // G4
            data[i] = (note1 + note2 + note3) * 0.15;
        }
        
        return buffer;
    }

    // Gerador de som de level up
    generateLevelUpSound() {
        if (!this.audioContext) return null;
        
        const duration = 1.0;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Acorde ascendente celebrativo
            const note1 = Math.sin(2 * Math.PI * 261 * t) * Math.exp(-t * 2); // C4
            const note2 = Math.sin(2 * Math.PI * 329 * t) * Math.exp(-(t-0.2) * 2); // E4
            const note3 = Math.sin(2 * Math.PI * 392 * t) * Math.exp(-(t-0.4) * 2); // G4
            const note4 = Math.sin(2 * Math.PI * 523 * t) * Math.exp(-(t-0.6) * 2); // C5
            
            let sound = note1;
            if (t > 0.2) sound += note2;
            if (t > 0.4) sound += note3;
            if (t > 0.6) sound += note4;
            
            data[i] = sound * 0.15;
        }
        
        return buffer;
    }

    // Gerador de som de vitória
    generateVictorySound() {
        if (!this.audioContext) return null;
        
        const duration = 2.5;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Melodia de vitória suave e celebrativa
            const melody1 = Math.sin(2 * Math.PI * 261 * t) * Math.exp(-t * 0.8); // C4
            const melody2 = Math.sin(2 * Math.PI * 329 * t) * Math.exp(-t * 0.8); // E4
            const melody3 = Math.sin(2 * Math.PI * 392 * t) * Math.exp(-t * 0.8); // G4
            const melody4 = Math.sin(2 * Math.PI * 523 * t) * Math.exp(-t * 0.8); // C5
            
            // Harmonia de fundo
            const harmony = Math.sin(2 * Math.PI * 196 * t) * Math.exp(-t * 1.2) * 0.3; // G3
            
            data[i] = (melody1 + melody2 + melody3 + melody4 + harmony) * 0.12;
        }
        
        return buffer;
    }

    // Gerador de som de derrota
    generateDefeatSound() {
        if (!this.audioContext) return null;
        
        const duration = 1.5;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som descendente triste
            const freq = 440 - (t * 200);
            const sad = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 1.5);
            data[i] = sad * 0.3;
        }
        
        return buffer;
    }

    // Gerador de som de objetivo
    generateObjectiveSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.3;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const ding = Math.sin(2 * Math.PI * 1000 * t) * Math.exp(-t * 10);
            data[i] = ding * 0.4;
        }
        
        return buffer;
    }

    // Gerador de som de dinheiro
    generateMoneySound() {
        if (!this.audioContext) return null;
        
        const duration = 0.2;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const coin = Math.sin(2 * Math.PI * 1200 * t) * Math.exp(-t * 15) +
                        Math.sin(2 * Math.PI * 1600 * t) * Math.exp(-t * 20) * 0.5;
            data[i] = coin * 0.3;
        }
        
        return buffer;
    }

    // Gerador de som de energia
    generateEnergySound() {
        if (!this.audioContext) return null;
        
        const duration = 0.3;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de energia elétrica suave
            const energy = Math.sin(2 * Math.PI * 349 * t) * Math.exp(-t * 8); // F4
            const harmonic = Math.sin(2 * Math.PI * 523 * t) * Math.exp(-t * 12) * 0.3; // C5
            data[i] = (energy + harmonic) * 0.12;
        }
        
        return buffer;
    }



    // Gerador de som de materiais
    generateMaterialsSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.25;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de metal/madeira
            const material = Math.sin(2 * Math.PI * 300 * t) * Math.exp(-t * 8) +
                           Math.random() * 0.1 * Math.exp(-t * 10);
            data[i] = material * 0.25;
        }
        
        return buffer;
    }

    // Gerador de som de água
    generateWaterSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.4;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de água fluindo
            const water = Math.sin(2 * Math.PI * 293 * t) * Math.exp(-t * 6); // D4
            const ripple = Math.sin(2 * Math.PI * 440 * t) * Math.exp(-t * 10) * 0.4; // A4
            data[i] = (water + ripple) * 0.1;
        }
        
        return buffer;
    }

    // Gerador de som de comida
    generateFoodSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.25;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de colheita agradável
            const food = Math.sin(2 * Math.PI * 392 * t) * Math.exp(-t * 8); // G4
            const bell = Math.sin(2 * Math.PI * 587 * t) * Math.exp(-t * 15) * 0.3; // D5
            data[i] = (food + bell) * 0.12;
        }
        
        return buffer;
    }

    // Sons específicos do jogo de energia renovável
    generateJumpSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.15;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de pulo com pitch ascendente
            const freq = 220 + (t * 300); // Frequência subindo de 220Hz para 520Hz
            const jump = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 8);
            data[i] = jump * 0.15;
        }
        
        return buffer;
    }

    generateCollectEnergySound() {
        if (!this.audioContext) return null;
        
        const duration = 0.3;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som energético e positivo
            const energy1 = Math.sin(2 * Math.PI * 523 * t) * Math.exp(-t * 6); // C5
            const energy2 = Math.sin(2 * Math.PI * 659 * t) * Math.exp(-t * 8) * 0.5; // E5
            const sparkle = Math.sin(2 * Math.PI * 1047 * t) * Math.exp(-t * 12) * 0.3; // C6
            data[i] = (energy1 + energy2 + sparkle) * 0.12;
        }
        
        return buffer;
    }

    generateLevelCompleteSound() {
        if (!this.audioContext) return null;
        
        const duration = 1.0;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Melodia de vitória
            let note = 0;
            if (t < 0.2) note = 523; // C5
            else if (t < 0.4) note = 659; // E5
            else if (t < 0.6) note = 784; // G5
            else note = 1047; // C6
            
            const melody = Math.sin(2 * Math.PI * note * t) * Math.exp(-t * 2);
            const harmony = Math.sin(2 * Math.PI * note * 1.5 * t) * Math.exp(-t * 3) * 0.3;
            data[i] = (melody + harmony) * 0.15;
        }
        
        return buffer;
    }

    generateGameOverSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.8;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som descendente de derrota
            const freq = 440 - (t * 200); // Frequência descendo
            const defeat = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 3);
            data[i] = defeat * 0.12;
        }
        
        return buffer;
    }

    generatePlatformMoveSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.1;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som mecânico sutil
            const mechanical = Math.sin(2 * Math.PI * 150 * t) * Math.exp(-t * 15);
            data[i] = mechanical * 0.05;
        }
        
        return buffer;
    }

    generateQuizCorrectSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.4;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de acerto positivo
            const correct1 = Math.sin(2 * Math.PI * 659 * t) * Math.exp(-t * 5); // E5
            const correct2 = Math.sin(2 * Math.PI * 784 * t) * Math.exp(-t * 7) * 0.5; // G5
            data[i] = (correct1 + correct2) * 0.15;
        }
        
        return buffer;
    }

    generateQuizWrongSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.3;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de erro
            const wrong = Math.sin(2 * Math.PI * 200 * t) * Math.exp(-t * 8);
            data[i] = wrong * 0.1;
        }
        
        return buffer;
    }

    generateAchievementSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.6;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de conquista especial
            const achievement = Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 4); // A5
            const sparkle = Math.sin(2 * Math.PI * 1760 * t) * Math.exp(-t * 8) * 0.4; // A6
            data[i] = (achievement + sparkle) * 0.15;
        }
        
        return buffer;
    }

    generateLevelStartSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.5;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de início motivacional
            const start = Math.sin(2 * Math.PI * 440 * t) * Math.exp(-t * 3); // A4
            const energy = Math.sin(2 * Math.PI * 554 * t) * Math.exp(-t * 5) * 0.5; // C#5
            data[i] = (start + energy) * 0.12;
        }
        
        return buffer;
    }

    generateTimeUpSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.8;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de tempo esgotado - descendente
            const freq = 400 - (t * 200); // Frequência descendente
            const timeUp = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 2);
            data[i] = timeUp * 0.15;
        }
        
        return buffer;
    }

    generateQuizCompleteSound() {
        if (!this.audioContext) return null;
        
        const duration = 1.0;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de conclusão bem-sucedida - arpejo ascendente
            const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
            const noteIndex = Math.floor(t * 8) % notes.length;
            const freq = notes[noteIndex];
            const complete = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 2);
            data[i] = complete * 0.12;
        }
        
        return buffer;
    }

    generateQuizEndSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.6;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som neutro de fim de jogo
            const end = Math.sin(2 * Math.PI * 330 * t) * Math.exp(-t * 3); // E4
            const fade = Math.sin(2 * Math.PI * 262 * t) * Math.exp(-t * 4) * 0.5; // C4
            data[i] = (end + fade) * 0.1;
        }
        
        return buffer;
    }

    // Gerador de música de fundo
    generateBackgroundMusic() {
        if (!this.audioContext) return null;
        
        const duration = 30.0; // 30 segundos de loop
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(2, duration * sampleRate, sampleRate);
        
        // Progressão de acordes simples: C - Am - F - G
        const chords = [
            [261, 329, 392], // C major
            [220, 261, 329], // A minor
            [174, 220, 261], // F major
            [196, 246, 293]  // G major
        ];
        
        for (let channel = 0; channel < 2; channel++) {
            const data = buffer.getChannelData(channel);
            
            for (let i = 0; i < buffer.length; i++) {
                const t = i / sampleRate;
                const chordIndex = Math.floor((t % 8) / 2); // Cada acorde dura 2 segundos
                const chord = chords[chordIndex];
                
                let sound = 0;
                chord.forEach(freq => {
                    sound += Math.sin(2 * Math.PI * freq * t) * 0.1;
                });
                
                // Adicionar uma melodia simples
                const melodyFreq = 523 + Math.sin(t * 0.5) * 100;
                sound += Math.sin(2 * Math.PI * melodyFreq * t) * 0.05;
                
                // Envelope suave
                const envelope = 0.5 + 0.5 * Math.sin(t * 0.1);
                data[i] = sound * envelope * (channel === 0 ? 1 : 0.8); // Stereo
            }
        }
        
        return buffer;
    }

    // Gerador de música de fundo do quiz
    generateQuizBackgroundMusic() {
        if (!this.audioContext) return null;
        
        const duration = 20.0; // 20 segundos de loop
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(2, duration * sampleRate, sampleRate);
        
        // Progressão mais dinâmica para o quiz: Em - C - G - D
        const chords = [
            [164, 196, 246], // E minor
            [261, 329, 392], // C major
            [196, 246, 293], // G major
            [293, 369, 440]  // D major
        ];
        
        for (let channel = 0; channel < 2; channel++) {
            const data = buffer.getChannelData(channel);
            
            for (let i = 0; i < buffer.length; i++) {
                const t = i / sampleRate;
                const chordIndex = Math.floor((t % 8) / 2); // Cada acorde dura 2 segundos
                const chord = chords[chordIndex];
                
                let sound = 0;
                chord.forEach(freq => {
                    sound += Math.sin(2 * Math.PI * freq * t) * 0.08;
                });
                
                // Melodia mais rápida e energética para o quiz
                const melodyFreq = 440 + Math.sin(t * 2) * 150;
                sound += Math.sin(2 * Math.PI * melodyFreq * t) * 0.04;
                
                // Ritmo pulsante
                const pulse = 0.7 + 0.3 * Math.sin(t * Math.PI * 2); // 2 pulsos por segundo
                data[i] = sound * pulse * (channel === 0 ? 1 : 0.9); // Stereo
            }
        }
        
        return buffer;
    }

    // Reproduzir som
    playSound(name, volume = 1.0) {
        // Verificar se o áudio está habilitado
        if (!this.enabled) {
            return;
        }

        // Se estiver usando HTML Audio como fallback
        if (this.useHTMLAudio) {
            return this.playHTMLAudio(name, volume);
        }

        // Verificar se autoplay está bloqueado e usuário não interagiu
        if (this.autoplayBlocked && !this.userInteracted) {
            console.warn('Autoplay bloqueado. Aguardando interação do usuário.');
            this.pendingSounds.push({ soundName: name, volume });
            return;
        }

        // Verificações básicas para Web Audio API
        if (!this.sounds[name] || !this.audioContext) {
            // Se o áudio não está inicializado, adicionar à lista de pendentes
            if (!this.isInitialized && this.enabled) {
                this.pendingSounds.push({ soundName: name, volume });
            }
            return;
        }
        
        const sound = this.sounds[name];
        if (!sound.buffer) return;
        
        try {
            // Verificar se o contexto está suspenso
            if (this.audioContext.state === 'suspended') {
                console.warn('AudioContext está suspenso. Tentando retomar...');
                this.audioContext.resume().then(() => {
                    console.log('AudioContext retomado com sucesso');
                    // Tentar reproduzir novamente após retomar
                    this.playSound(name, volume);
                }).catch(error => {
                    console.error('Erro ao retomar AudioContext:', error);
                    // Usar fallback HTML Audio
                    this.fallbackToHTMLAudio();
                    this.playHTMLAudio(name, volume);
                });
                return;
            }
            
            // Verificar se o contexto está fechado
            if (this.audioContext.state === 'closed') {
                console.error('AudioContext está fechado. Usando fallback HTML Audio...');
                this.fallbackToHTMLAudio();
                this.playHTMLAudio(name, volume);
                return;
            }
            
            const source = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();
            
            source.buffer = sound.buffer;
            
            const finalVolume = volume * 
                              (sound.type === 'music' ? this.musicVolume : this.sfxVolume) * 
                              this.volume;
            
            gainNode.gain.setValueAtTime(finalVolume, this.audioContext.currentTime);
            
            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            source.start();
            
            return source;
        } catch (error) {
            console.error('Erro ao reproduzir som:', name, error);
            
            // Tratamento específico para diferentes tipos de erro com fallback
            if (error.name === 'NotAllowedError') {
                console.warn('Reprodução de áudio bloqueada pela política de autoplay. Usando fallback HTML Audio.');
                this.fallbackToHTMLAudio();
                this.playHTMLAudio(name, volume);
            } else if (error.name === 'AbortError') {
                console.warn('Reprodução de áudio abortada. Tentando novamente...');
                setTimeout(() => this.playSound(name, volume), 100);
            } else if (error.name === 'InvalidStateError') {
                console.warn('Estado inválido do AudioContext. Usando fallback HTML Audio.');
                this.fallbackToHTMLAudio();
                this.playHTMLAudio(name, volume);
            } else {
                console.warn('Erro desconhecido ao reproduzir áudio. Usando fallback HTML Audio.');
                this.fallbackToHTMLAudio();
                this.playHTMLAudio(name, volume);
            }
        }
    }

    playHTMLAudio(name, volume = 1.0) {
        try {
            // Criar elemento de áudio se não existir
            if (!this.htmlAudioElements[name]) {
                this.createHTMLAudioElement(name);
            }

            const audio = this.htmlAudioElements[name];
            if (!audio) {
                console.warn(`Elemento de áudio não encontrado para: ${name}`);
                return;
            }

            // Configurar volume
            const finalVolume = Math.max(0, Math.min(1, volume * this.sfxVolume * this.volume));
            audio.volume = finalVolume;

            // Resetar e reproduzir
            audio.currentTime = 0;
            const playPromise = audio.play();
            
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.warn(`Erro ao reproduzir áudio HTML para ${name}:`, error);
                });
            }

            return audio;
        } catch (error) {
            console.error(`Erro no fallback HTML Audio para ${name}:`, error);
        }
    }

    // Reproduzir música de fundo
    playMusic(name, loop = true) {
        if (this.currentMusic) {
            this.currentMusic.stop();
        }
        
        this.currentMusic = this.playSound(name, 1.0);
        if (this.currentMusic && loop) {
            this.currentMusic.loop = true;
        }
    }

    // Parar música
    stopMusic() {
        if (this.currentMusic) {
            this.currentMusic.stop();
            this.currentMusic = null;
        }
    }

    // Configurar volume
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
    }

    setSFXVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }

    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
    }

    // Ativar/desativar áudio
    toggle() {
        this.enabled = !this.enabled;
        if (!this.enabled) {
            this.stopMusic();
        }
    }

    // Resumir contexto de áudio (necessário para alguns navegadores)
    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    // Novos sons específicos para o jogo de matemática
    generateStreakSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.8;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Sequência ascendente motivacional
            const note1 = Math.sin(2 * Math.PI * 261.63 * t) * Math.exp(-t * 3) * (t < 0.2 ? 1 : 0); // C4
            const note2 = Math.sin(2 * Math.PI * 329.63 * t) * Math.exp(-t * 3) * (t >= 0.2 && t < 0.4 ? 1 : 0); // E4
            const note3 = Math.sin(2 * Math.PI * 392.00 * t) * Math.exp(-t * 3) * (t >= 0.4 && t < 0.6 ? 1 : 0); // G4
            const note4 = Math.sin(2 * Math.PI * 523.25 * t) * Math.exp(-t * 2) * (t >= 0.6 ? 1 : 0); // C5
            data[i] = (note1 + note2 + note3 + note4) * 0.15;
        }
        
        return buffer;
    }

    generatePerfectSound() {
        if (!this.audioContext) return null;
        
        const duration = 1.2;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Acorde perfeito com harmônicos
            const fundamental = Math.sin(2 * Math.PI * 261.63 * t); // C4
            const third = Math.sin(2 * Math.PI * 329.63 * t) * 0.8; // E4
            const fifth = Math.sin(2 * Math.PI * 392.00 * t) * 0.6; // G4
            const octave = Math.sin(2 * Math.PI * 523.25 * t) * 0.4; // C5
            const envelope = Math.exp(-t * 1.5);
            data[i] = (fundamental + third + fifth + octave) * envelope * 0.12;
        }
        
        return buffer;
    }

    generateTimeWarningSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.3;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som de alerta suave
            const warning = Math.sin(2 * Math.PI * 440 * t) * Math.sin(2 * Math.PI * 8 * t);
            const envelope = Math.exp(-t * 8);
            data[i] = warning * envelope * 0.08;
        }
        
        return buffer;
    }

    generateAmbientSound(level) {
        if (!this.audioContext) return null;
        
        const duration = 3.0;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(2, duration * sampleRate, sampleRate);
        const leftData = buffer.getChannelData(0);
        const rightData = buffer.getChannelData(1);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            
            // Sons ambiente específicos por nível
            let sound = 0;
            switch(Math.floor((level - 1) / 2) + 1) {
                case 1: // Níveis 1-2: Som de vento suave
                    sound = Math.sin(2 * Math.PI * 150 * t) * 0.05 * Math.sin(2 * Math.PI * 0.5 * t);
                    break;
                case 2: // Níveis 3-4: Som de água corrente
                    sound = (Math.random() - 0.5) * 0.03 * Math.sin(2 * Math.PI * 300 * t);
                    break;
                case 3: // Níveis 5-6: Som de floresta
                    sound = Math.sin(2 * Math.PI * 220 * t) * 0.04 * Math.sin(2 * Math.PI * 0.3 * t);
                    break;
                case 4: // Níveis 7-8: Som de energia
                    sound = Math.sin(2 * Math.PI * 440 * t) * 0.06 * Math.exp(-t * 0.8);
                    break;
                default: // Níveis 9-10: Som harmônico
                    sound = (Math.sin(2 * Math.PI * 330 * t) + Math.sin(2 * Math.PI * 440 * t)) * 0.03;
            }
            
            leftData[i] = sound;
            rightData[i] = sound * 0.8; // Ligeira diferença estéreo
        }
        
        return buffer;
    }

    // Métodos para reproduzir os novos sons
    playStreakSound() {
        if (!this.sounds.streak) {
            this.createSound('streak', this.generateStreakSound());
        }
        this.playSound('streak');
    }

    playPerfectSound() {
        if (!this.sounds.perfect) {
            this.createSound('perfect', this.generatePerfectSound());
        }
        this.playSound('perfect');
    }

    playTimeWarningSound() {
        if (!this.sounds.timeWarning) {
            this.createSound('timeWarning', this.generateTimeWarningSound());
        }
        this.playSound('timeWarning');
    }

    playAmbientSound(level = 1) {
        const soundKey = `ambient${level}`;
        if (!this.sounds[soundKey]) {
            this.createSound(soundKey, this.generateAmbientSound(level));
        }
        this.playSound(soundKey);
    }
    
    // Sons específicos do EcoHero
    generateFootstepSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.15;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const noise = (Math.random() - 0.5) * 0.3;
            const thump = Math.sin(2 * Math.PI * 80 * t) * Math.exp(-t * 15);
            data[i] = (noise + thump) * 0.4;
        }
        
        return buffer;
    }
    
    generatePlayerDeathSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.8;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const freq = 200 - t * 150; // Frequência descendente
            const envelope = Math.exp(-t * 3);
            data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.5;
        }
        
        return buffer;
    }
    
    generateEnemyDeathSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.3;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const noise = (Math.random() - 0.5) * 0.8;
            const envelope = Math.exp(-t * 8);
            data[i] = noise * envelope * 0.4;
        }
        
        return buffer;
    }
    
    generateShieldActivateSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.4;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const freq = 400 + t * 200; // Frequência ascendente
            const envelope = Math.sin(Math.PI * t / duration);
            data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.5;
        }
        
        return buffer;
    }
    
    generateShieldBreakSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.5;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const noise = (Math.random() - 0.5) * 0.6;
            const crack = Math.sin(2 * Math.PI * 800 * t) * Math.exp(-t * 5);
            data[i] = (noise + crack) * 0.6;
        }
        
        return buffer;
    }
    
    generateCollectShieldSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.3;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const freq = 600 + Math.sin(t * 20) * 100;
            const envelope = Math.exp(-t * 4);
            data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.5;
        }
        
        return buffer;
    }
    
    generateSolarSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.25;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const freq = 800 + Math.sin(t * 15) * 200; // Som brilhante
            const envelope = Math.exp(-t * 6);
            data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.4;
        }
        
        return buffer;
    }
    
    generateWindSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.25;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const noise = (Math.random() - 0.5) * 0.3; // Som de vento
            const tone = Math.sin(2 * Math.PI * 400 * t);
            const envelope = Math.exp(-t * 5);
            data[i] = (noise + tone * 0.5) * envelope * 0.4;
        }
        
        return buffer;
    }
    
    generateHydroSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.25;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const freq = 300 + Math.sin(t * 10) * 50; // Som de água
            const envelope = Math.exp(-t * 4);
            data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.4;
        }
        
        return buffer;
    }
    
    generateComboSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.3;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const freq = 500 + t * 300;
            const envelope = Math.sin(Math.PI * t / duration);
            data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.5;
        }
        
        return buffer;
    }
    
    generateComboSuperSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.4;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const freq = 600 + t * 400;
            const harmonic = Math.sin(2 * Math.PI * freq * 2 * t) * 0.3;
            const envelope = Math.sin(Math.PI * t / duration);
            data[i] = (Math.sin(2 * Math.PI * freq * t) + harmonic) * envelope * 0.6;
        }
        
        return buffer;
    }
    
    generateComboMegaSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.6;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            const freq = 700 + t * 500;
            const harmonic1 = Math.sin(2 * Math.PI * freq * 2 * t) * 0.3;
            const harmonic2 = Math.sin(2 * Math.PI * freq * 3 * t) * 0.2;
            const envelope = Math.sin(Math.PI * t / duration);
            data[i] = (Math.sin(2 * Math.PI * freq * t) + harmonic1 + harmonic2) * envelope * 0.7;
        }
        
        return buffer;
    }
    
    generateGameBackgroundMusic() {
        if (!this.audioContext) return null;
        
        const duration = 8.0; // Loop de 8 segundos
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(2, duration * sampleRate, sampleRate);
        
        for (let channel = 0; channel < 2; channel++) {
            const data = buffer.getChannelData(channel);
            
            for (let i = 0; i < buffer.length; i++) {
                const t = i / sampleRate;
                
                // Melodia principal
                const melodyFreq = 261.63 + Math.sin(t * 0.5) * 50; // Dó central com variação
                const melody = Math.sin(2 * Math.PI * melodyFreq * t) * 0.3;
                
                // Harmonia
                const harmonyFreq = melodyFreq * 1.5;
                const harmony = Math.sin(2 * Math.PI * harmonyFreq * t) * 0.2;
                
                // Envelope suave
                const envelope = 0.7 + 0.3 * Math.sin(t * 0.2);
                
                data[i] = (melody + harmony) * envelope * (channel === 0 ? 1 : 0.8);
            }
        }
        
        return buffer;
    }
    
    generateGameIntenseMusic() {
        if (!this.audioContext) return null;
        
        const duration = 6.0; // Loop mais rápido
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(2, duration * sampleRate, sampleRate);
        
        for (let channel = 0; channel < 2; channel++) {
            const data = buffer.getChannelData(channel);
            
            for (let i = 0; i < buffer.length; i++) {
                const t = i / sampleRate;
                
                // Melodia mais intensa
                const melodyFreq = 329.63 + Math.sin(t * 1.2) * 80; // Mi com mais variação
                const melody = Math.sin(2 * Math.PI * melodyFreq * t) * 0.4;
                
                // Batida rítmica
                const beat = Math.sin(2 * Math.PI * 2 * t) * 0.2;
                
                // Envelope dinâmico
                const envelope = 0.8 + 0.2 * Math.sin(t * 0.8);
                
                data[i] = (melody + beat) * envelope * (channel === 0 ? 1 : 0.9);
            }
        }
        
        return buffer;
    }
    
    generateGameBossMusic() {
        if (!this.audioContext) return null;
        
        const duration = 10.0; // Loop épico
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(2, duration * sampleRate, sampleRate);
        
        for (let channel = 0; channel < 2; channel++) {
            const data = buffer.getChannelData(channel);
            
            for (let i = 0; i < buffer.length; i++) {
                const t = i / sampleRate;
                
                // Melodia épica
                const melodyFreq = 196 + Math.sin(t * 0.3) * 100; // Sol grave com drama
                const melody = Math.sin(2 * Math.PI * melodyFreq * t) * 0.5;
                
                // Harmônicos dramáticos
                const harmonic = Math.sin(2 * Math.PI * melodyFreq * 2 * t) * 0.3;
                
                // Batida forte
                const beat = Math.sin(2 * Math.PI * 1.5 * t) * 0.3;
                
                // Envelope épico
                const envelope = 0.9 + 0.1 * Math.sin(t * 0.1);
                
                data[i] = (melody + harmonic + beat) * envelope * (channel === 0 ? 1 : 0.95);
            }
        }
        
        return buffer;
    }

    // Sons específicos de coleta de energia
    generateSolarCollectSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.4;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som brilhante e ascendente como o sol
            const freq = 800 + t * 400; // Frequência crescente
            const wave = Math.sin(2 * Math.PI * freq * t);
            const envelope = Math.exp(-t * 3) * (1 - t / duration);
            data[i] = wave * envelope * 0.3;
        }
        
        return buffer;
    }

    generateWindCollectSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.5;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som aéreo e fluido como o vento
            const freq = 600 + Math.sin(t * 20) * 200;
            const wave = Math.sin(2 * Math.PI * freq * t);
            const noise = (Math.random() - 0.5) * 0.1; // Ruído suave
            const envelope = Math.exp(-t * 2) * (1 - t / duration);
            data[i] = (wave + noise) * envelope * 0.25;
        }
        
        return buffer;
    }

    generateHydroCollectSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.6;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som líquido e fluido como água
            const freq = 400 + Math.sin(t * 15) * 150;
            const wave = Math.sin(2 * Math.PI * freq * t);
            const bubble = Math.sin(2 * Math.PI * freq * 2 * t) * 0.3;
            const envelope = Math.exp(-t * 1.5) * (1 - t / duration);
            data[i] = (wave + bubble) * envelope * 0.3;
        }
        
        return buffer;
    }

    generateGeoCollectSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.5;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som profundo e terroso
            const freq = 200 + t * 100;
            const wave = Math.sin(2 * Math.PI * freq * t);
            const rumble = Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.4;
            const envelope = Math.exp(-t * 2) * (1 - t / duration);
            data[i] = (wave + rumble) * envelope * 0.35;
        }
        
        return buffer;
    }

    generateBioCollectSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.4;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som orgânico e natural
            const freq = 500 + Math.sin(t * 10) * 100;
            const wave = Math.sin(2 * Math.PI * freq * t);
            const organic = Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.3;
            const envelope = Math.exp(-t * 2.5) * (1 - t / duration);
            data[i] = (wave + organic) * envelope * 0.3;
        }
        
        return buffer;
    }

    generateEcoCollectSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.5;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som harmonioso e ecológico
            const freq = 600 + Math.sin(t * 8) * 200;
            const wave = Math.sin(2 * Math.PI * freq * t);
            const harmony = Math.sin(2 * Math.PI * freq * 1.2 * t) * 0.4;
            const envelope = Math.exp(-t * 2) * (1 - t / duration);
            data[i] = (wave + harmony) * envelope * 0.3;
        }
        
        return buffer;
    }

    generateGenericCollectSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.3;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som genérico de coleta
            const freq = 700 + t * 300;
            const wave = Math.sin(2 * Math.PI * freq * t);
            const envelope = Math.exp(-t * 4) * (1 - t / duration);
            data[i] = wave * envelope * 0.3;
        }
        
        return buffer;
    }

    // Sons específicos de power-ups
    generateSolarPowerUpSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.8;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som poderoso e radiante
            const freq = 800 + t * 600;
            const wave = Math.sin(2 * Math.PI * freq * t);
            const power = Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.5;
            const envelope = Math.exp(-t * 1.5) * (1 - t / duration);
            data[i] = (wave + power) * envelope * 0.4;
        }
        
        return buffer;
    }

    generateWindPowerUpSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.7;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som ventoso e energético
            const freq = 600 + Math.sin(t * 25) * 300;
            const wave = Math.sin(2 * Math.PI * freq * t);
            const whoosh = (Math.random() - 0.5) * 0.2;
            const envelope = Math.exp(-t * 1.8) * (1 - t / duration);
            data[i] = (wave + whoosh) * envelope * 0.35;
        }
        
        return buffer;
    }

    generateShieldPowerUpSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.6;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som protetor e metálico
            const freq = 400 + t * 200;
            const wave = Math.sin(2 * Math.PI * freq * t);
            const metallic = Math.sin(2 * Math.PI * freq * 3 * t) * 0.3;
            const envelope = Math.exp(-t * 2) * (1 - t / duration);
            data[i] = (wave + metallic) * envelope * 0.4;
        }
        
        return buffer;
    }

    generateEcoPowerUpSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.7;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som natural e poderoso
            const freq = 500 + Math.sin(t * 12) * 250;
            const wave = Math.sin(2 * Math.PI * freq * t);
            const nature = Math.sin(2 * Math.PI * freq * 1.6 * t) * 0.4;
            const envelope = Math.exp(-t * 1.6) * (1 - t / duration);
            data[i] = (wave + nature) * envelope * 0.35;
        }
        
        return buffer;
    }

    generateGenericPowerUpSound() {
        if (!this.audioContext) return null;
        
        const duration = 0.5;
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            const t = i / sampleRate;
            // Som genérico de power-up
            const freq = 600 + t * 400;
            const wave = Math.sin(2 * Math.PI * freq * t);
            const boost = Math.sin(2 * Math.PI * freq * 2 * t) * 0.3;
            const envelope = Math.exp(-t * 2.5) * (1 - t / duration);
            data[i] = (wave + boost) * envelope * 0.35;
        }
        
        return buffer;
    }
}

// Inicializar o gerenciador de áudio globalmente
window.audioManager = new AudioManager();