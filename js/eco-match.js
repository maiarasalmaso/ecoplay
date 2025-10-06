// Classe para gerenciar áudio do jogo
class EcoMatchAudioManager {
    constructor() {
        this.sounds = {};
        this.musicVolume = 0.3;
        this.sfxVolume = 0.7;
        this.musicEnabled = true;
        this.sfxEnabled = true;
        this.currentMusic = null;
        
        // Carregar configurações salvas
        this.loadSettings();
        
        // Inicializar sons
        this.initializeSounds();
    }
    
    loadSettings() {
        const settings = localStorage.getItem('ecoMatchAudioSettings');
        if (settings) {
            const parsed = JSON.parse(settings);
            this.musicVolume = parsed.musicVolume || 0.3;
            this.sfxVolume = parsed.sfxVolume || 0.7;
            this.musicEnabled = parsed.musicEnabled !== false;
            this.sfxEnabled = parsed.sfxEnabled !== false;
        }
    }
    
    saveSettings() {
        const settings = {
            musicVolume: this.musicVolume,
            sfxVolume: this.sfxVolume,
            musicEnabled: this.musicEnabled,
            sfxEnabled: this.sfxEnabled
        };
        localStorage.setItem('ecoMatchAudioSettings', JSON.stringify(settings));
    }
    
    initializeSounds() {
        // Sons de efeito usando Web Audio API para gerar tons
        this.sounds = {
            correct: this.createTone(523.25, 0.2, 'sine'), // C5 - som de acerto
            wrong: this.createTone(220, 0.3, 'sawtooth'), // A3 - som de erro
            gameStart: this.createChord([261.63, 329.63, 392], 0.5), // C-E-G - início
            gameWin: this.createMelody([523.25, 587.33, 659.25, 783.99], 0.3), // C-D-E-G - vitória
            gameLose: this.createMelody([220, 196, 174.61], 0.4), // A-G-F - derrota
            levelUp: this.createMelody([523.25, 659.25, 783.99, 1046.5], 0.25), // C-E-G-C - level up
            tick: this.createTone(800, 0.1, 'square'), // Som de tick do timer
            hover: this.createTone(400, 0.1, 'sine') // Som de hover
        };
        
        // Música de fundo para cada dificuldade
        this.backgroundMusic = {
            easy: this.createAmbientMusic(261.63, 'relaxed'), // C major - relaxante
            medium: this.createAmbientMusic(293.66, 'focused'), // D major - focado
            hard: this.createAmbientMusic(329.63, 'intense'), // E major - intenso
            expert: this.createAmbientMusic(349.23, 'epic') // F major - épico
        };
    }
    
    createTone(frequency, duration, type = 'sine') {
        return () => {
            if (!this.sfxEnabled) return;
            
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
            oscillator.type = type;
            
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(this.sfxVolume * 0.3, audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + duration);
        };
    }
    
    createChord(frequencies, duration) {
        return () => {
            if (!this.sfxEnabled) return;
            
            frequencies.forEach((freq, index) => {
                setTimeout(() => {
                    this.createTone(freq, duration)();
                }, index * 50);
            });
        };
    }
    
    createMelody(frequencies, noteDuration) {
        return () => {
            if (!this.sfxEnabled) return;
            
            frequencies.forEach((freq, index) => {
                setTimeout(() => {
                    this.createTone(freq, noteDuration)();
                }, index * noteDuration * 1000);
            });
        };
    }
    
    createAmbientMusic(baseFreq, mood) {
        return {
            play: () => {
                if (!this.musicEnabled || this.currentMusic) return;
                
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator1 = audioContext.createOscillator();
                const oscillator2 = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                const filter = audioContext.createBiquadFilter();
                
                oscillator1.connect(filter);
                oscillator2.connect(filter);
                filter.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                // Configurar frequências baseadas no humor
                oscillator1.frequency.setValueAtTime(baseFreq, audioContext.currentTime);
                oscillator2.frequency.setValueAtTime(baseFreq * 1.5, audioContext.currentTime);
                
                oscillator1.type = 'sine';
                oscillator2.type = 'triangle';
                
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(1000, audioContext.currentTime);
                
                gainNode.gain.setValueAtTime(0, audioContext.currentTime);
                gainNode.gain.linearRampToValueAtTime(this.musicVolume * 0.1, audioContext.currentTime + 2);
                
                oscillator1.start();
                oscillator2.start();
                
                this.currentMusic = { oscillator1, oscillator2, gainNode, audioContext };
                
                // Adicionar variação na música
                this.addMusicVariation(mood);
            },
            stop: () => {
                if (this.currentMusic) {
                    this.currentMusic.gainNode.gain.exponentialRampToValueAtTime(0.001, this.currentMusic.audioContext.currentTime + 1);
                    setTimeout(() => {
                        if (this.currentMusic) {
                            this.currentMusic.oscillator1.stop();
                            this.currentMusic.oscillator2.stop();
                            this.currentMusic = null;
                        }
                    }, 1000);
                }
            }
        };
    }
    
    addMusicVariation(mood) {
        if (!this.currentMusic) return;
        
        const { oscillator1, oscillator2, audioContext } = this.currentMusic;
        
        // Adicionar modulação baseada no humor
        const lfo = audioContext.createOscillator();
        const lfoGain = audioContext.createGain();
        
        lfo.connect(lfoGain);
        lfoGain.connect(oscillator1.frequency);
        lfoGain.connect(oscillator2.frequency);
        
        switch (mood) {
            case 'relaxed':
                lfo.frequency.setValueAtTime(0.5, audioContext.currentTime);
                lfoGain.gain.setValueAtTime(2, audioContext.currentTime);
                break;
            case 'focused':
                lfo.frequency.setValueAtTime(1, audioContext.currentTime);
                lfoGain.gain.setValueAtTime(3, audioContext.currentTime);
                break;
            case 'intense':
                lfo.frequency.setValueAtTime(2, audioContext.currentTime);
                lfoGain.gain.setValueAtTime(5, audioContext.currentTime);
                break;
            case 'epic':
                lfo.frequency.setValueAtTime(3, audioContext.currentTime);
                lfoGain.gain.setValueAtTime(8, audioContext.currentTime);
                break;
        }
        
        lfo.type = 'sine';
        lfo.start();
    }
    
    playSound(soundName) {
        if (this.sounds[soundName] && this.sfxEnabled) {
            this.sounds[soundName]();
        }
    }
    
    playMusic(difficulty) {
        this.stopMusic();
        if (this.backgroundMusic[difficulty] && this.musicEnabled) {
            setTimeout(() => {
                this.backgroundMusic[difficulty].play();
            }, 500);
        }
    }
    
    stopMusic() {
        if (this.currentMusic) {
            this.backgroundMusic.easy.stop();
            this.backgroundMusic.medium.stop();
            this.backgroundMusic.hard.stop();
            this.backgroundMusic.expert.stop();
        }
    }
    
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.currentMusic) {
            this.currentMusic.gainNode.gain.setValueAtTime(this.musicVolume * 0.1, this.currentMusic.audioContext.currentTime);
        }
        this.saveSettings();
    }
    
    setSfxVolume(volume) {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
        this.saveSettings();
    }
    
    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        if (!this.musicEnabled) {
            this.stopMusic();
        }
        this.saveSettings();
    }
    
    toggleSfx() {
        this.sfxEnabled = !this.sfxEnabled;
        this.saveSettings();
    }
}

class EcoMatchGame {
    constructor() {
        // Inicializar sistema de áudio
        this.audioManager = new EcoMatchAudioManager();
        
        // Configurações de dificuldade
        this.difficultyLevels = {
            facil: {
                name: 'Fácil',
                pairs: 3,
                timeLimit: 90,
                pointsPerMatch: 15,
                penalty: 5,
                sources: ['solar', 'eolica', 'hidrica'],
                unlocked: true
            },
            medio: {
                name: 'Médio',
                pairs: 4,
                timeLimit: 75,
                pointsPerMatch: 20,
                penalty: 8,
                sources: ['solar', 'eolica', 'hidrica', 'biomassa'],
                unlocked: true
            },
            dificil: {
                name: 'Difícil',
                pairs: 6,
                timeLimit: 60,
                pointsPerMatch: 25,
                penalty: 10,
                sources: ['solar', 'eolica', 'hidrica', 'biomassa', 'geotermica', 'maremotriz'],
                unlocked: false
            },
            expert: {
                name: 'Expert',
                pairs: 8,
                timeLimit: 45,
                pointsPerMatch: 30,
                penalty: 15,
                sources: ['solar', 'eolica', 'hidrica', 'biomassa', 'geotermica', 'maremotriz', 'nuclear', 'hidrogenio'],
                unlocked: false
            }
        };

        // Dados completos do jogo (todos os níveis)
        this.allEnergySources = [
            {
                id: 'solar',
                name: 'Energia Solar',
                icon: '☀️',
                target: 'paineis',
                fact: 'Os painéis solares convertem a luz do sol diretamente em eletricidade!'
            },
            {
                id: 'eolica',
                name: 'Energia Eólica',
                icon: '💨',
                target: 'turbinas',
                fact: 'As turbinas eólicas capturam a força do vento para gerar energia limpa!'
            },
            {
                id: 'hidrica',
                name: 'Energia Hidrelétrica',
                icon: '💧',
                target: 'hidreletrica',
                fact: 'A força da água em movimento gira as turbinas hidráulicas!'
            },
            {
                id: 'biomassa',
                name: 'Biomassa',
                icon: '🌾',
                target: 'caldeira',
                fact: 'A biomassa queima materiais orgânicos para produzir energia renovável!'
            },
            {
                id: 'geotermica',
                name: 'Energia Geotérmica',
                icon: '🌋',
                target: 'geotermica_plant',
                fact: 'Usa o calor do interior da Terra para gerar eletricidade!'
            },
            {
                id: 'maremotriz',
                name: 'Energia Maremotriz',
                icon: '🌊',
                target: 'maremotriz_plant',
                fact: 'Aproveita o movimento das marés para produzir energia!'
            },
            {
                id: 'nuclear',
                name: 'Energia Nuclear',
                icon: '⚛️',
                target: 'nuclear_plant',
                fact: 'Usa reações nucleares controladas para gerar grandes quantidades de energia!'
            },
            {
                id: 'hidrogenio',
                name: 'Hidrogênio Verde',
                icon: '🫧',
                target: 'fuel_cell',
                fact: 'Células de combustível convertem hidrogênio em eletricidade sem poluição!'
            }
        ];

        this.allTargets = [
            {
                id: 'paineis',
                name: 'Painéis Solares',
                icon: '🔆',
                description: 'Capturam luz solar'
            },
            {
                id: 'turbinas',
                name: 'Turbinas Eólicas',
                icon: '🌪️',
                description: 'Capturam energia do vento'
            },
            {
                id: 'hidreletrica',
                name: 'Turbinas Hidráulicas',
                icon: '⚡',
                description: 'Usam força da água'
            },
            {
                id: 'caldeira',
                name: 'Caldeiras de Biomassa',
                icon: '🔥',
                description: 'Queimam material orgânico'
            },
            {
                id: 'geotermica_plant',
                name: 'Usina Geotérmica',
                icon: '🏭',
                description: 'Aproveita calor da Terra'
            },
            {
                id: 'maremotriz_plant',
                name: 'Usina Maremotriz',
                icon: '🏗️',
                description: 'Usa movimento das marés'
            },
            {
                id: 'nuclear_plant',
                name: 'Usina Nuclear',
                icon: '🏢',
                description: 'Reações nucleares controladas'
            },
            {
                id: 'fuel_cell',
                name: 'Célula de Combustível',
                icon: '🔋',
                description: 'Converte hidrogênio em energia'
            }
        ];

        // Estado do jogo
        this.currentDifficulty = 'facil';
        this.gameActive = false;
        this.score = 0;
        this.matches = 0;
        this.timeLeft = 90;
        this.timer = null;
        this.energySources = [];
        this.targets = [];
        this.totalPairs = 3;
        
        // Sistema de progressão
        this.playerProgress = this.loadProgress();
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.setupDifficultySelector();
        this.setupAudioControls();
        this.updateDifficultyUI();
        this.setDifficulty('facil');
        this.createGameElements();
        this.updateUI();
    }

    loadProgress() {
        const saved = localStorage.getItem('ecoMatchProgress');
        return saved ? JSON.parse(saved) : {
            unlockedLevels: ['facil', 'medio'],
            bestScores: {},
            gamesCompleted: 0
        };
    }

    saveProgress() {
        localStorage.setItem('ecoMatchProgress', JSON.stringify(this.playerProgress));
    }

    setupDifficultySelector() {
        const difficultyBtns = document.querySelectorAll('.difficulty-btn');
        difficultyBtns.forEach(btn => {
            const level = btn.dataset.level;
            
            // Verificar se o nível está desbloqueado
            if (!this.playerProgress.unlockedLevels.includes(level)) {
                btn.classList.add('locked');
                btn.disabled = true;
            }
            
            btn.addEventListener('click', () => {
                if (this.gameActive) {
                    this.showFeedback('warning', '⚠️ Não é possível mudar a dificuldade durante o jogo.', 'warning');
                    return;
                }
                if (!btn.classList.contains('locked')) {
                    this.setDifficulty(level);
                }
            });
        });
    }

    setDifficulty(level) {
        if (this.gameActive) {
            this.showFeedback('warning', '⚠️ Termine o jogo atual antes de mudar a dificuldade.', 'warning');
            return;
        }
        this.currentDifficulty = level;
        const config = this.difficultyLevels[level];
        
        // Atualizar configurações do jogo
        this.totalPairs = config.pairs;
        this.timeLeft = config.timeLimit;
        
        // Filtrar dados para o nível atual
        this.energySources = this.allEnergySources.filter(source => 
            config.sources.includes(source.id)
        ).slice(0, config.pairs);
        
        this.targets = this.allTargets.filter(target => 
            this.energySources.some(source => source.target === target.id)
        );
        
        // Atualizar UI
        this.updateDifficultyUI();
        this.updateUI();
        
        // Recriar elementos se o jogo não estiver ativo
        if (!this.gameActive) {
            this.createGameElements();
        }
    }

    updateDifficultyUI() {
        const difficultyBtns = document.querySelectorAll('.difficulty-btn');
        difficultyBtns.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.level === this.currentDifficulty) {
                btn.classList.add('active');
            }
        });
    }

    unlockNextLevel() {
        const levels = Object.keys(this.difficultyLevels);
        const currentIndex = levels.indexOf(this.currentDifficulty);
        
        if (currentIndex < levels.length - 1) {
            const nextLevel = levels[currentIndex + 1];
            if (!this.playerProgress.unlockedLevels.includes(nextLevel)) {
                this.playerProgress.unlockedLevels.push(nextLevel);
                this.saveProgress();
                
                // Som de level up
                this.audioManager.playSound('levelUp');
                
                // Atualizar UI
                const nextBtn = document.querySelector(`[data-level="${nextLevel}"]`);
                if (nextBtn) {
                    nextBtn.classList.remove('locked');
                    nextBtn.disabled = false;
                    
                    // Mostrar notificação
                    this.showFeedback('success', `🎉 Nível ${this.difficultyLevels[nextLevel].name} desbloqueado!`, 'success');
                }
            }
        }
    }
    
    setupAudioControls() {
        // Controle de volume da música
        const musicVolumeSlider = document.getElementById('music-volume');
        const musicToggle = document.getElementById('toggle-music');
        
        // Controle de volume dos efeitos
        const sfxVolumeSlider = document.getElementById('sfx-volume');
        const sfxToggle = document.getElementById('toggle-sfx');
        
        // Configurar valores iniciais
        musicVolumeSlider.value = this.audioManager.musicVolume * 100;
        sfxVolumeSlider.value = this.audioManager.sfxVolume * 100;
        
        // Atualizar ícones dos botões
        this.updateAudioButtons();
        
        // Event listeners para volume da música
        musicVolumeSlider.addEventListener('input', (e) => {
            this.audioManager.setMusicVolume(e.target.value / 100);
        });
        
        musicToggle.addEventListener('click', () => {
            this.audioManager.toggleMusic();
            this.updateAudioButtons();
        });
        
        // Event listeners para volume dos efeitos
        sfxVolumeSlider.addEventListener('input', (e) => {
            this.audioManager.setSfxVolume(e.target.value / 100);
        });
        
        sfxToggle.addEventListener('click', () => {
            this.audioManager.toggleSfx();
            this.updateAudioButtons();
            // Tocar som de teste
            this.audioManager.playSound('hover');
        });
        
        // Adicionar sons de hover aos elementos interativos
        this.addHoverSounds();
    }
    
    updateAudioButtons() {
        const musicToggle = document.getElementById('toggle-music');
        const sfxToggle = document.getElementById('toggle-sfx');
        
        // Atualizar botão da música
        if (this.audioManager.musicEnabled) {
            musicToggle.textContent = '🔊';
            musicToggle.classList.remove('muted');
        } else {
            musicToggle.textContent = '🔇';
            musicToggle.classList.add('muted');
        }
        
        // Atualizar botão dos efeitos
        if (this.audioManager.sfxEnabled) {
            sfxToggle.textContent = '🔊';
            sfxToggle.classList.remove('muted');
        } else {
            sfxToggle.textContent = '🔇';
            sfxToggle.classList.add('muted');
        }
    }
    
    addHoverSounds() {
        // Adicionar sons de hover aos botões e elementos interativos
        const interactiveElements = document.querySelectorAll(
            '.control-btn, .difficulty-btn, .audio-toggle, .energy-source, .target-equipment'
        );
        
        interactiveElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                this.audioManager.playSound('hover');
            });
        });
    }
    
    setupEventListeners() {
        // Botões principais
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('hint-btn').addEventListener('click', () => this.showHint());
        
        // Modais
        document.getElementById('help-btn').addEventListener('click', () => this.showHelp());
        document.getElementById('close-help-btn').addEventListener('click', () => this.closeHelp());
        document.getElementById('play-again-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('close-modal-btn').addEventListener('click', () => this.closeGameOverModal());
    }
    
    createGameElements() {
        this.createSources();
        this.createTargets();
    }
    
    createSources() {
        const container = document.getElementById('sources-container');
        container.innerHTML = '';
        
        // Embaralhar as fontes de energia
        const shuffledSources = [...this.energySources].sort(() => Math.random() - 0.5);
        
        shuffledSources.forEach(source => {
            const sourceElement = document.createElement('div');
            sourceElement.className = 'energy-source';
            sourceElement.draggable = true;
            sourceElement.dataset.sourceId = source.id;
            
            sourceElement.innerHTML = `
                <span class="energy-icon">${source.icon}</span>
                <div class="energy-name">${source.name}</div>
            `;
            
            // Eventos de arrastar
            sourceElement.addEventListener('dragstart', (e) => this.handleDragStart(e));
            sourceElement.addEventListener('dragend', (e) => this.handleDragEnd(e));
            
            // Eventos de toque para dispositivos móveis
            sourceElement.addEventListener('touchstart', (e) => this.handleTouchStart(e));
            sourceElement.addEventListener('touchmove', (e) => this.handleTouchMove(e));
            sourceElement.addEventListener('touchend', (e) => this.handleTouchEnd(e));
            
            container.appendChild(sourceElement);
        });
    }
    
    createTargets() {
        const container = document.getElementById('targets-container');
        container.innerHTML = '';
        
        // Embaralhar os alvos
        const shuffledTargets = [...this.targets].sort(() => Math.random() - 0.5);
        
        shuffledTargets.forEach(target => {
            const targetElement = document.createElement('div');
            targetElement.className = 'target-zone';
            targetElement.dataset.targetId = target.id;
            
            targetElement.innerHTML = `
                <span class="target-icon">${target.icon}</span>
                <div class="target-name">${target.name}</div>
            `;
            
            // Eventos de soltar
            targetElement.addEventListener('dragover', (e) => this.handleDragOver(e));
            targetElement.addEventListener('drop', (e) => this.handleDrop(e));
            targetElement.addEventListener('dragleave', (e) => this.handleDragLeave(e));
            
            container.appendChild(targetElement);
        });
    }
    
    handleDragStart(e) {
        if (!this.gameActive) return;
        
        e.dataTransfer.setData('text/plain', e.target.dataset.sourceId);
        e.target.classList.add('dragging');
        
        // Adicionar efeito visual
        setTimeout(() => {
            e.target.style.opacity = '0.5';
        }, 0);
    }
    
    handleDragEnd(e) {
        e.target.classList.remove('dragging');
        e.target.style.opacity = '1';
    }
    
    handleDragOver(e) {
        e.preventDefault();
        // Use o elemento da zona alvo diretamente
        const zone = e.currentTarget;
        zone.classList.add('drag-over');
    }
    
    handleDragLeave(e) {
        const zone = e.currentTarget;
        zone.classList.remove('drag-over');
    }
    
    handleDrop(e) {
        e.preventDefault();
        
        const targetZone = e.currentTarget;
        targetZone.classList.remove('drag-over');
        
        const sourceId = e.dataTransfer.getData('text/plain');
        const targetId = targetZone.dataset.targetId;
        
        this.checkMatch(sourceId, targetId, targetZone);
    }
    
    // Suporte para dispositivos móveis
    handleTouchStart(e) {
        if (!this.gameActive) return;
        
        this.touchItem = e.target.closest('.energy-source');
        this.touchItem.classList.add('dragging');
        
        // Criar elemento fantasma para arrastar
        this.createTouchGhost(e.touches[0]);
    }
    
    handleTouchMove(e) {
        e.preventDefault();
        
        if (!this.touchGhost) return;
        
        const touch = e.touches[0];
        this.touchGhost.style.left = touch.clientX - 50 + 'px';
        this.touchGhost.style.top = touch.clientY - 50 + 'px';
        
        // Verificar se está sobre um alvo usando o centro do ghost
        const centerX = touch.clientX;
        const centerY = touch.clientY;
        const elementBelow = document.elementFromPoint(centerX, centerY);
        const targetZone = elementBelow?.closest('.target-zone');
        
        // Remover highlight de todos os alvos
        document.querySelectorAll('.target-zone').forEach(zone => {
            zone.classList.remove('drag-over');
        });
        
        // Adicionar highlight ao alvo atual
        if (targetZone) {
            targetZone.classList.add('drag-over');
        }
    }
    
    handleTouchEnd(e) {
        if (!this.touchItem || !this.touchGhost) return;
        
        const touch = e.changedTouches[0];
        const centerX = touch.clientX;
        const centerY = touch.clientY;
        const elementBelow = document.elementFromPoint(centerX, centerY);
        const targetZone = elementBelow?.closest('.target-zone');
        
        // Limpar elementos de toque
        this.touchItem.classList.remove('dragging');
        this.touchGhost.remove();
        this.touchGhost = null;
        
        // Remover highlight de todos os alvos
        document.querySelectorAll('.target-zone').forEach(zone => {
            zone.classList.remove('drag-over');
        });
        
        if (targetZone) {
            const sourceId = this.touchItem.dataset.sourceId;
            const targetId = targetZone.dataset.targetId;
            this.checkMatch(sourceId, targetId, targetZone);
        }
        
        this.touchItem = null;
    }
    
    createTouchGhost(touch) {
        this.touchGhost = this.touchItem.cloneNode(true);
        this.touchGhost.style.position = 'fixed';
        this.touchGhost.style.pointerEvents = 'none';
        this.touchGhost.style.zIndex = '1000';
        this.touchGhost.style.opacity = '0.8';
        this.touchGhost.style.transform = 'scale(0.8)';
        this.touchGhost.style.left = touch.clientX - 50 + 'px';
        this.touchGhost.style.top = touch.clientY - 50 + 'px';
        
        document.body.appendChild(this.touchGhost);
    }
    
    checkMatch(sourceId, targetId, targetElement) {
        const source = this.energySources.find(s => s.id === sourceId);
        const isCorrect = source && source.target === targetId;
        
        if (isCorrect) {
            this.handleCorrectMatch(source, targetElement);
        } else {
            this.handleWrongMatch(targetElement);
        }
    }
    
    handleCorrectMatch(source, targetElement) {
        const config = this.difficultyLevels[this.currentDifficulty];
        
        // Atualizar pontuação
        this.score += config.pointsPerMatch;
        this.matches++;
        
        // Som de acerto
        this.audioManager.playSound('correct');
        
        // Efeito visual de sucesso
        targetElement.classList.add('correct');
        targetElement.innerHTML = `
            <span class="target-icon">${source.icon}</span>
            <div class="target-name">✅ ${source.name}</div>
        `;
        
        // Remover fonte de energia
        const sourceElement = document.querySelector(`.energy-source[data-source-id="${source.id}"]`);
        if (sourceElement && sourceElement.parentNode) {
            sourceElement.style.animation = 'success 0.6s ease forwards';
            setTimeout(() => {
                if (sourceElement.parentNode) {
                    sourceElement.remove();
                }
            }, 600);
        }
        
        // Feedback positivo
        this.showFeedback('success', `🎉 Perfeito! ${source.fact}`, 'success');
        this.createCelebration('🎉');
        
        // Verificar se o jogo terminou
        if (this.matches >= this.totalPairs) {
            setTimeout(() => this.endGame(true), 1000);
        }
        
        this.updateUI();
    }
    
    handleWrongMatch(targetElement) {
        const config = this.difficultyLevels[this.currentDifficulty];
        
        // Som de erro
        this.audioManager.playSound('wrong');
        
        // Efeito visual de erro
        targetElement.classList.add('wrong');
        
        setTimeout(() => {
            targetElement.classList.remove('wrong');
        }, 600);
        
        // Feedback negativo
        this.showFeedback('error', '❌ Ops! Tente outro equipamento!', 'error');
        
        // Penalidade na pontuação
        this.score = Math.max(0, this.score - config.penalty);
        this.updateUI();
    }
    
    startGame() {
        const config = this.difficultyLevels[this.currentDifficulty];
        
        this.gameActive = true;
        this.score = 0;
        this.matches = 0;
        this.timeLeft = config.timeLimit;
        
        // Desabilitar botões de dificuldade durante a partida
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.disabled = true;
            btn.classList.add('disabled');
        });
        
        // Som de início do jogo
        this.audioManager.playSound('gameStart');
        
        // Iniciar música de fundo baseada na dificuldade
        this.audioManager.playMusic(this.currentDifficulty);
        
        // Atualizar interface
        document.getElementById('start-btn').style.display = 'none';
        document.getElementById('restart-btn').style.display = 'inline-flex';
        
        // Recriar elementos do jogo
        this.createGameElements();
        
        // Iniciar timer
        this.startTimer();
        
        // Feedback de início
        this.showFeedback('info', `🚀 Nível ${config.name} iniciado! Conecte as energias aos equipamentos corretos!`, 'info');
        
        this.updateUI();
    }
    
    startTimer() {
        this.timer = setInterval(() => {
            this.timeLeft--;
            
            // Som de tick quando restam poucos segundos
            if (this.timeLeft <= 10 && this.timeLeft > 0) {
                this.audioManager.playSound('tick');
            }
            
            this.updateUI();
            
            if (this.timeLeft <= 0) {
                this.endGame(false);
            } else if (this.timeLeft <= 10) {
                // Aviso de tempo acabando
                this.showFeedback('warning', `⏰ Apenas ${this.timeLeft} segundos restantes!`, 'error');
            }
        }, 1000);
    }
    
    endGame(won) {
        this.gameActive = false;
        clearInterval(this.timer);
        
        // Reabilitar botões de dificuldade conforme níveis desbloqueados
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            const level = btn.dataset.level;
            const unlocked = this.playerProgress.unlockedLevels.includes(level);
            btn.disabled = !unlocked;
            btn.classList.toggle('locked', !unlocked);
            btn.classList.remove('disabled');
        });
        
        // Parar música de fundo
        this.audioManager.stopMusic();
        
        // Som de fim de jogo
        if (won) {
            this.audioManager.playSound('gameWin');
        } else {
            this.audioManager.playSound('gameLose');
        }
        
        const config = this.difficultyLevels[this.currentDifficulty];
        
        // Calcular bônus de tempo
        if (won && this.timeLeft > 0) {
            const timeBonus = this.timeLeft * (config.pointsPerMatch / 3);
            this.score += timeBonus;
            this.showFeedback('success', `⏰ Bônus de tempo: +${Math.round(timeBonus)} pontos!`, 'success');
        }
        
        // Salvar melhor pontuação
        const currentBest = this.playerProgress.bestScores[this.currentDifficulty] || 0;
        if (this.score > currentBest) {
            this.playerProgress.bestScores[this.currentDifficulty] = this.score;
            this.saveProgress();
        }
        
        // Se ganhou, incrementar jogos completados e verificar desbloqueio
        if (won) {
            this.playerProgress.gamesCompleted++;
            this.saveProgress();
            
            // Verificar se deve desbloquear próximo nível
            if (this.score >= config.pointsPerMatch * config.pairs * 0.8) { // 80% da pontuação máxima
                this.unlockNextLevel();
            }
        }
        
        setTimeout(() => {
            this.showGameOverModal(won);
        }, 1000);
    }
    
    showGameOverModal(won) {
        const modal = document.getElementById('game-over-modal');
        const title = document.getElementById('modal-title');
        const finalScore = document.getElementById('final-score');
        const message = document.getElementById('modal-message');
        const achievements = document.getElementById('achievements');
        
        const config = this.difficultyLevels[this.currentDifficulty];
        const bestScore = this.playerProgress.bestScores[this.currentDifficulty] || 0;
        const isNewRecord = this.score > bestScore;
        
        if (won) {
            title.textContent = `🎉 Parabéns! Nível ${config.name} Concluído!`;
            message.innerHTML = `
                <p>Você conectou todas as energias renováveis corretamente!</p>
                <p><strong>Dificuldade:</strong> ${config.name}</p>
                <p><strong>Tempo Restante:</strong> ${this.timeLeft}s</p>
                ${isNewRecord ? '<p class="new-record">🏆 NOVO RECORDE!</p>' : ''}
                <p><strong>Melhor Pontuação:</strong> ${Math.max(this.score, bestScore)} pontos</p>
            `;
        } else {
            title.textContent = `⏰ Tempo Esgotado - Nível ${config.name}`;
            message.innerHTML = `
                <p>Continue praticando para melhorar seu conhecimento sobre energia renovável!</p>
                <p><strong>Dificuldade:</strong> ${config.name}</p>
                <p><strong>Combinações Corretas:</strong> ${this.matches}/${this.totalPairs}</p>
                <p><strong>Melhor Pontuação:</strong> ${bestScore} pontos</p>
            `;
        }
        
        finalScore.textContent = this.score;
        
        // Mostrar conquistas
        achievements.innerHTML = '';
        const achievementsList = this.calculateAchievements();
        achievementsList.forEach(achievement => {
            const achievementElement = document.createElement('div');
            achievementElement.className = 'achievement';
            achievementElement.innerHTML = `${achievement.icon} ${achievement.name}`;
            achievements.appendChild(achievementElement);
        });
        
        modal.style.display = 'block';
    }
    
    calculateAchievements() {
        const achievements = [];
        
        if (this.matches >= this.totalPairs) {
            achievements.push({ icon: '🏆', name: 'Mestre da Energia' });
        }
        
        if (this.score >= 500) {
            achievements.push({ icon: '⭐', name: 'Pontuação Alta' });
        }
        
        if (this.timeLeft > 30) {
            achievements.push({ icon: '⚡', name: 'Velocidade da Luz' });
        }
        
        if (this.matches >= 3) {
            achievements.push({ icon: '🌱', name: 'Eco Guerreiro' });
        }
        
        return achievements;
    }
    
    restartGame() {
        // Resetar variáveis
        this.gameActive = false;
        this.score = 0;
        this.matches = 0;
        this.timeLeft = 60;
        clearInterval(this.timer);
        
        // Reabilitar botões de dificuldade conforme níveis desbloqueados
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            const level = btn.dataset.level;
            const unlocked = this.playerProgress.unlockedLevels.includes(level);
            btn.disabled = !unlocked;
            btn.classList.toggle('locked', !unlocked);
            btn.classList.remove('disabled');
        });
        
        // Resetar interface
        document.getElementById('start-btn').style.display = 'inline-flex';
        document.getElementById('restart-btn').style.display = 'none';
        
        // Fechar modal se estiver aberto
        this.closeGameOverModal();
        
        // Recriar elementos
        this.createGameElements();
        this.updateUI();
        
        this.showFeedback('info', '🔄 Jogo reiniciado! Pronto para uma nova partida?', 'info');
    }
    
    showHint() {
        if (!this.gameActive) {
            this.showFeedback('info', '💡 Inicie o jogo primeiro para receber dicas!', 'info');
            return;
        }
        
        // Encontrar uma combinação correta ainda não feita
        const remainingSources = document.querySelectorAll('.energy-source');
        if (remainingSources.length === 0) return;
        
        const randomSource = remainingSources[Math.floor(Math.random() * remainingSources.length)];
        const sourceId = randomSource.dataset.sourceId;
        const source = this.energySources.find(s => s.id === sourceId);
        const target = this.targets.find(t => t.id === source.target);
        
        this.showFeedback('info', `💡 Dica: ${source.name} precisa de ${target.name}! ${target.description}`, 'info');
        
        // Destacar visualmente
        randomSource.style.animation = 'pulse 1s ease 3';
        const targetElement = document.querySelector(`[data-target-id="${source.target}"]`);
        if (targetElement) {
            targetElement.style.animation = 'pulse 1s ease 3';
        }
    }
    
    showHelp() {
        document.getElementById('help-modal').style.display = 'block';
    }
    
    closeHelp() {
        document.getElementById('help-modal').style.display = 'none';
    }
    
    closeGameOverModal() {
        document.getElementById('game-over-modal').style.display = 'none';
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('matches').textContent = this.matches;
        document.getElementById('timer').textContent = this.timeLeft;
        
        // Atualizar barra de progresso
        const progress = (this.matches / this.totalPairs) * 100;
        document.getElementById('progress-fill').style.width = progress + '%';
    }
    
    showFeedback(type, message, className) {
        const container = document.getElementById('feedback-container');
        
        const feedbackElement = document.createElement('div');
        feedbackElement.className = `feedback-message ${className}`;
        
        const icons = {
            success: '✅',
            error: '❌',
            info: 'ℹ️',
            warning: '⚠️'
        };
        
        feedbackElement.innerHTML = `
            <span class="feedback-icon">${icons[type] || 'ℹ️'}</span>
            <span class="feedback-text">${message}</span>
        `;
        
        container.appendChild(feedbackElement);
        
        // Remover após 4 segundos
        setTimeout(() => {
            feedbackElement.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => {
                if (feedbackElement.parentNode) {
                    feedbackElement.remove();
                }
            }, 300);
        }, 4000);
    }
    
    createCelebration(emoji) {
        const celebration = document.createElement('div');
        celebration.className = 'celebration';
        celebration.textContent = emoji;
        
        document.body.appendChild(celebration);
        
        setTimeout(() => {
            celebration.remove();
        }, 2000);
    }
}

// Inicializar o jogo quando a página estiver pronta
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new EcoMatchGame();
    });
} else {
    new EcoMatchGame();
}