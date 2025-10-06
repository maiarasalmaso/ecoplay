// Sistema de Som para o Jogo da Memória
class SoundManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.masterVolume = 0.7;
        this.isBackgroundPlaying = false;
        this.currentMelodyIndex = 0; // Índice da melodia atual
        this.melodyNames = ['Alegre', 'Relaxante', 'Energética', 'Misteriosa']; // Nomes das melodias
        
        // Verificar se deve usar sistema unificado
        this.useUnifiedSystem = true;
        
        // Inicializar contexto de áudio
        this.initAudioContext();
        
        // Registrar no sistema unificado se disponível
        if (window.audioUnified && window.audioManager) {
            window.audioUnified.registerFallbackSystem('memory-game', this);
        }
    }

    initAudioContext() {
        try {
            // Tentar usar sistema unificado primeiro
            window.audioUnified.init();
        } catch (error) {
            console.warn('Sistema unificado não disponível, usando Web Audio API');
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                console.log('Audio não suportado neste navegador');
            }
        }
    }

    // Criar sons sintéticos usando Web Audio API
    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.enabled) return;
        
        if (this.useUnifiedSystem && window.audioUnified) {
            window.audioUnified.playTone(frequency, duration, type, volume * this.masterVolume);
            return;
        }
        
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume * this.masterVolume, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playCardFlip() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playSound('click', 0.4);
            return;
        }
        // Som suave de virar carta
        this.playTone(600, 0.08, 'sine', 0.25);
        setTimeout(() => this.playTone(700, 0.06, 'sine', 0.2), 40);
    }

    playMatch() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playSound('success', 0.6);
            return;
        }
        // Som de acerto - sequência harmoniosa ascendente
        this.playTone(523, 0.12, 'sine', 0.3);
        setTimeout(() => this.playTone(659, 0.12, 'sine', 0.3), 80);
        setTimeout(() => this.playTone(784, 0.2, 'sine', 0.35), 160);
    }

    playMismatch() {
        // Som de erro - buzzer característico e forte para indicar negação
        // Sequência imediata de tons para garantir que sempre toque
        this.playTone(900, 0.15, 'square', 0.4);
        this.playTone(700, 0.15, 'square', 0.35);
        this.playTone(500, 0.2, 'square', 0.3);
        this.playTone(300, 0.25, 'sawtooth', 0.25);
    }

    playBomb() {
        // Som de bomba explodindo - SEMPRE toca, sem exceções
        // Explosão forte e audível
        this.playTone(800, 0.1, 'square', 0.7);
        this.playTone(400, 0.15, 'sawtooth', 0.6);
        this.playTone(200, 0.2, 'square', 0.5);
        this.playTone(100, 0.25, 'triangle', 0.4);
    }

    playCoringa() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playSound('achievement', 0.6);
            return;
        }
        // Som de risada de palhaço para curinga
        // Sequência de tons que simula uma risada
        const laughSequence = [
            {freq: 400, duration: 0.15, type: 'square', volume: 0.3, delay: 0},
            {freq: 300, duration: 0.1, type: 'sawtooth', volume: 0.25, delay: 150},
            {freq: 500, duration: 0.12, type: 'square', volume: 0.3, delay: 250},
            {freq: 350, duration: 0.08, type: 'triangle', volume: 0.2, delay: 370},
            {freq: 450, duration: 0.1, type: 'square', volume: 0.28, delay: 450},
            {freq: 320, duration: 0.15, type: 'sawtooth', volume: 0.25, delay: 550},
            {freq: 480, duration: 0.12, type: 'square', volume: 0.3, delay: 700},
            {freq: 380, duration: 0.1, type: 'triangle', volume: 0.22, delay: 820}
        ];
        
        laughSequence.forEach(note => {
            setTimeout(() => this.playTone(note.freq, note.duration, note.type, note.volume), note.delay);
        });
    }

    playSpecialEffect() {
        // Som para efeitos especiais gerais
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playSound('notification', 0.5);
            return;
        }
        this.playTone(1000, 0.1, 'triangle', 0.3);
        setTimeout(() => this.playTone(1200, 0.1, 'triangle', 0.3), 100);
    }

    playCoinSound() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playSound('money', 0.5);
            return;
        }
        // Som de moeda/pontos - mais alegre
        this.playTone(800, 0.08, 'square', 0.3);
        setTimeout(() => this.playTone(1000, 0.08, 'square', 0.3), 80);
        setTimeout(() => this.playTone(1200, 0.12, 'sine', 0.25), 160);
    }

    playGameComplete() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playSound('levelComplete', 0.8);
            return;
        }
        // Fanfarra de vitória épica
        const melody = [523, 659, 784, 1047, 1319];
        melody.forEach((freq, index) => {
            setTimeout(() => this.playTone(freq, 0.25, 'sine', 0.4), index * 150);
        });
        // Acorde final
        setTimeout(() => {
            this.playTone(523, 0.5, 'sine', 0.3);
            this.playTone(659, 0.5, 'sine', 0.3);
            this.playTone(784, 0.5, 'sine', 0.3);
        }, 750);
    }

    playQuizCorrect() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playSound('quizCorrect', 0.6);
            return;
        }
        // Som positivo para resposta correta
        this.playTone(800, 0.15, 'sine', 0.3);
        setTimeout(() => this.playTone(1000, 0.2, 'sine', 0.25), 100);
    }

    playQuizWrong() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playSound('quizWrong', 0.5);
            return;
        }
        // Som suave para resposta incorreta
        this.playTone(300, 0.2, 'triangle', 0.25);
        setTimeout(() => this.playTone(250, 0.25, 'triangle', 0.2), 150);
    }

    playRecoveryQuiz() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playSound('notification', 0.6);
            return;
        }
        // Som de oportunidade - esperançoso
        this.playTone(600, 0.1, 'sine', 0.3);
        setTimeout(() => this.playTone(700, 0.1, 'sine', 0.3), 80);
        setTimeout(() => this.playTone(800, 0.15, 'sine', 0.3), 160);
        setTimeout(() => this.playTone(900, 0.2, 'sine', 0.25), 240);
    }

    playPowerUp() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playSound('achievement', 0.7);
            return;
        }
        // Som de power-up energético
        const notes = [400, 500, 600, 800, 1000, 1200];
        notes.forEach((freq, index) => {
            setTimeout(() => this.playTone(freq, 0.08, 'sine', 0.3), index * 40);
        });
    }

    playTimeWarning() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playSound('timeWarning', 0.6);
            return;
        }
        // Som de alerta de tempo
        this.playTone(800, 0.1, 'square', 0.4);
        setTimeout(() => this.playTone(800, 0.1, 'square', 0.4), 200);
        setTimeout(() => this.playTone(800, 0.1, 'square', 0.4), 400);
    }
    
    startBackgroundMusic() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.playMusic('gameBackground', true);
            this.isBackgroundPlaying = true;
            return;
        }
        
        // Música de fundo simples usando tons
        if (!this.isBackgroundPlaying) {
            this.isBackgroundPlaying = true;
            this.playBackgroundLoop();
        }
    }

    playBackgroundLoop() {
        if (!this.isBackgroundPlaying || !this.enabled) return;
        
        // Múltiplas melodias para alternar
        const melodies = [
            // Melodia 0: Alegre (atual)
            [
                {notes: [523, 659, 784], duration: 0.3, delay: 400},  // C5, E5, G5
                {notes: [659, 784, 988], duration: 0.25, delay: 350}, // E5, G5, B5
                {notes: [784, 659, 523], duration: 0.3, delay: 400},  // G5, E5, C5
                {notes: [659, 523, 440], duration: 0.35, delay: 450}, // E5, C5, A4
                {notes: [440, 523, 659], duration: 0.2, delay: 300},  // A4, C5, E5
                {notes: [523, 659, 784], duration: 0.2, delay: 300},  // C5, E5, G5
                {notes: [659, 784, 880], duration: 0.25, delay: 350}, // E5, G5, A5
                {notes: [784, 659, 523], duration: 0.4, delay: 500}   // G5, E5, C5
            ],
            
            // Melodia 1: Relaxante
            [
                {notes: [261, 329, 392], duration: 0.6, delay: 800},  // C4, E4, G4
                {notes: [293, 369, 440], duration: 0.6, delay: 800},  // D4, F#4, A4
                {notes: [329, 415, 494], duration: 0.6, delay: 800},  // E4, G#4, B4
                {notes: [349, 440, 523], duration: 0.6, delay: 800},  // F4, A4, C5
                {notes: [392, 494, 587], duration: 0.6, delay: 800},  // G4, B4, D5
                {notes: [440, 554, 659], duration: 0.6, delay: 800},  // A4, C#5, E5
                {notes: [494, 622, 740], duration: 0.6, delay: 800},  // B4, D#5, F#5
                {notes: [523, 659, 784], duration: 0.8, delay: 1000}  // C5, E5, G5
            ],
            
            // Melodia 2: Energética
            [
                {notes: [880, 1047, 1319], duration: 0.15, delay: 200}, // A5, C6, E6
                {notes: [784, 932, 1175], duration: 0.15, delay: 200},  // G5, A#5, D6
                {notes: [698, 831, 1047], duration: 0.15, delay: 200},  // F5, G#5, C6
                {notes: [659, 784, 988], duration: 0.15, delay: 200},   // E5, G5, B5
                {notes: [587, 698, 880], duration: 0.15, delay: 200},   // D5, F5, A5
                {notes: [523, 622, 784], duration: 0.15, delay: 200},   // C5, D#5, G5
                {notes: [494, 587, 740], duration: 0.15, delay: 200},   // B4, D5, F#5
                {notes: [440, 523, 659], duration: 0.2, delay: 250}     // A4, C5, E5
            ],
            
            // Melodia 3: Misteriosa
            [
                {notes: [220, 277, 330], duration: 0.5, delay: 700},   // A3, C#4, E4
                {notes: [233, 294, 349], duration: 0.5, delay: 700},   // A#3, D4, F4
                {notes: [247, 311, 370], duration: 0.5, delay: 700},   // B3, D#4, F#4
                {notes: [262, 330, 392], duration: 0.5, delay: 700},   // C4, E4, G4
                {notes: [277, 349, 415], duration: 0.5, delay: 700},   // C#4, F4, G#4
                {notes: [294, 370, 440], duration: 0.5, delay: 700},   // D4, F#4, A4
                {notes: [311, 392, 466], duration: 0.5, delay: 700},   // D#4, G4, A#4
                {notes: [330, 415, 494], duration: 0.7, delay: 900}    // E4, G#4, B4
            ]
        ];
        
        const currentMelody = melodies[this.currentMelodyIndex];
        let phraseIndex = 0;
        
        const playNextPhrase = () => {
            if (!this.isBackgroundPlaying) return;
            
            const phrase = currentMelody[phraseIndex];
            
            // Tocar acorde (múltiplas notas simultaneamente)
            phrase.notes.forEach((freq, i) => {
                setTimeout(() => {
                    this.playTone(freq, phrase.duration, 'sine', 0.05 + (i * 0.01));
                }, i * 30); // Pequeno delay entre as notas do acorde
            });
            
            phraseIndex = (phraseIndex + 1) % currentMelody.length;
            setTimeout(playNextPhrase, phrase.delay);
        };
        
        playNextPhrase();
    }
    
    // Nova função para trocar melodia
    switchMelody() {
        this.currentMelodyIndex = (this.currentMelodyIndex + 1) % this.melodyNames.length;
        
        // Se a música estiver tocando, reiniciar com a nova melodia
        if (this.isBackgroundPlaying) {
            this.stopBackgroundMusic();
            setTimeout(() => {
                this.startBackgroundMusic();
            }, 100);
        }
        
        return this.melodyNames[this.currentMelodyIndex];
    }

    stopBackgroundMusic() {
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.stopMusic();
        }
        this.isBackgroundPlaying = false;
    }

    setVolume(volume) {
        this.masterVolume = volume;
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.setVolume(volume);
        }
    }

    toggleMute() {
        this.enabled = !this.enabled;
        if (this.useUnifiedSystem && window.audioManager) {
            window.audioManager.toggle();
        }
        return !this.enabled;
    }

    resumeAudioContext() {
        if (this.useUnifiedSystem && window.audioUnified) {
            window.audioUnified.resume();
        } else if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}

class EcoMemoryGame {
    constructor() {
        this.gameBoard = document.getElementById('gameBoard');
        this.scoreElement = document.getElementById('score');
        this.pairsElement = document.getElementById('pairs');
        this.timerElement = document.getElementById('timer');
        this.attemptsElement = document.getElementById('attempts');
        
        this.score = 0;
        this.pairs = 0;
        this.attempts = 0;
        this.timer = 0;
        this.gameStarted = false;
        this.gameInterval = null;
        
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.totalPairs = 14; // Aumentado para 10 pares de energia + 4 especiais
        
        this.cards = [];
        this.isProcessing = false;
        
        // Sistema de bombas e quiz
        this.bombsEncountered = 0;
        this.totalBombs = 2; // Total de bombas no jogo
        this.quizOffered = false; // Para evitar múltiplos quizzes
        
        // Sistema de som
        this.soundManager = new SoundManager();
        
        this.energyTypes = [
            { type: 'solar', icon: '☀️', name: 'Energia Solar' },
            { type: 'wind', icon: '💨', name: 'Energia Eólica' },
            { type: 'hydro', icon: '💧', name: 'Energia Hidrelétrica' },
            { type: 'geothermal', icon: '🌋', name: 'Energia Geotérmica' },
            { type: 'biomass', icon: '🌱', name: 'Biomassa' },
            { type: 'tidal', icon: '🌊', name: 'Energia Maremotriz' },
            { type: 'nuclear', icon: '⚛️', name: 'Energia Nuclear' },
            { type: 'hydrogen', icon: '🔋', name: 'Hidrogênio Verde' },
            { type: 'biogas', icon: '🍃', name: 'Biogás' },
            { type: 'wave', icon: '〰️', name: 'Energia das Ondas' },
            { type: 'thermal', icon: '🔥', name: 'Energia Térmica Solar' },
            { type: 'micro-hydro', icon: '💦', name: 'Micro Hidrelétrica' }
        ];
        
        this.specialCards = [
            { type: 'bomb', icon: '💣', name: 'Bomba' },
            { type: 'coringa', icon: '🎲', name: 'Curinga' }
        ];
        
        this.quizQuestions = [
            {
                question: "Qual é a principal vantagem da energia solar?",
                options: ["É barata de instalar", "É renovável e limpa", "Funciona à noite", "Não precisa de manutenção"],
                correct: 1,
                explanation: "A energia solar é renovável, limpa e não produz poluição durante a geração."
            },
            {
                question: "O que move as turbinas eólicas?",
                options: ["Água", "Vapor", "Vento", "Combustível"],
                correct: 2,
                explanation: "As turbinas eólicas são movidas pela força do vento, convertendo energia cinética em elétrica."
            },
            {
                question: "Qual energia utiliza o calor interno da Terra?",
                options: ["Solar", "Geotérmica", "Eólica", "Hidrelétrica"],
                correct: 1,
                explanation: "A energia geotérmica aproveita o calor natural do interior da Terra."
            },
            {
                question: "A biomassa é produzida a partir de:",
                options: ["Materiais orgânicos", "Pedras", "Metais", "Plásticos"],
                correct: 0,
                explanation: "A biomassa é gerada a partir de materiais orgânicos como madeira, restos vegetais e dejetos."
            },
            {
                question: "Qual energia aproveita o movimento das marés?",
                options: ["Hidrelétrica", "Maremotriz", "Solar", "Eólica"],
                correct: 1,
                explanation: "A energia maremotriz aproveita o movimento das marés oceânicas para gerar eletricidade."
            },
            {
                question: "O hidrogênio verde é produzido usando:",
                options: ["Combustíveis fósseis", "Energia renovável", "Carvão", "Petróleo"],
                correct: 1,
                explanation: "O hidrogênio verde é produzido através da eletrólise da água usando energia renovável."
            },
            {
                question: "O biogás é produzido principalmente através de:",
                options: ["Queima de madeira", "Decomposição de matéria orgânica", "Energia solar", "Vento"],
                correct: 1,
                explanation: "O biogás é produzido pela decomposição anaeróbica de matéria orgânica, como restos de comida e dejetos."
            },
            {
                question: "A energia das ondas aproveita:",
                options: ["O calor do sol", "O movimento das ondas do mar", "O vento", "As marés"],
                correct: 1,
                explanation: "A energia das ondas converte o movimento oscilatório das ondas oceânicas em eletricidade."
            },
            {
                question: "A energia térmica solar concentra:",
                options: ["Vento", "Água", "Luz solar", "Biomassa"],
                correct: 2,
                explanation: "A energia térmica solar usa espelhos para concentrar a luz solar e gerar calor para produzir eletricidade."
            },
            {
                question: "Micro hidrelétricas são ideais para:",
                options: ["Grandes cidades", "Comunidades pequenas e rurais", "Indústrias pesadas", "Desertos"],
                correct: 1,
                explanation: "Micro hidrelétricas são perfeitas para comunidades pequenas e rurais, fornecendo energia limpa em pequena escala."
            }
        ];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.updateDisplay();
    }
    
    setupEventListeners() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('helpBtn').addEventListener('click', () => this.showHelp());
        document.getElementById('closeHelp').addEventListener('click', () => this.closeModal('helpModal'));
        document.getElementById('closeQuiz').addEventListener('click', () => this.closeModal('quizModal'));
        document.getElementById('playAgainBtn').addEventListener('click', () => this.restartGame());
        document.getElementById('backToMenuBtn').addEventListener('click', () => this.goToMenu());
        
        // Sound Controls
        document.getElementById('muteBtn').addEventListener('click', () => this.toggleMute());
        document.getElementById('volumeSlider').addEventListener('input', (e) => this.setVolume(e.target.value));
        
        // Resume audio context on first user interaction
        document.addEventListener('click', (e) => {
            // Não interferir com o botão back-btn
            if (!e.target.classList.contains('back-btn')) {
                this.soundManager.resumeAudioContext();
            }
        }, { once: true });
        
        // Close modals when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target.id);
            }
        });
    }
    
    startGame() {
        this.resetGame();
        this.createCards();
        this.shuffleCards();
        this.renderCards();
        this.startTimer();
        this.gameStarted = true;
        
        document.getElementById('startBtn').textContent = 'Jogo em Andamento';
        document.getElementById('startBtn').disabled = true;
    }
    
    resetGame() {
        this.score = 0;
        this.pairs = 0;
        this.attempts = 0;
        this.timer = 0;
        this.matchedPairs = 0;
        this.flippedCards = [];
        this.cards = [];
        this.isProcessing = false;
        this.gameStarted = false;
        
        if (this.gameInterval) {
            clearInterval(this.gameInterval);
            this.gameInterval = null;
        }
        
        this.updateDisplay();
        this.gameBoard.innerHTML = '';
        
        document.getElementById('startBtn').textContent = 'Iniciar Jogo';
        document.getElementById('startBtn').disabled = false;
    }
    
    restartGame() {
        this.closeModal('gameCompleteModal');
        this.resetGame();
        this.startGame();
    }
    
    createCards() {
        this.cards = [];
        
        // Add energy pairs - aumentado de 6 para 10 pares
        for (let i = 0; i < 10; i++) {
            const energy = this.energyTypes[i];
            this.cards.push(
                { id: i * 2, type: energy.type, icon: energy.icon, name: energy.name, isSpecial: false },
                { id: i * 2 + 1, type: energy.type, icon: energy.icon, name: energy.name, isSpecial: false }
            );
        }
        
        // Add special cards - aumentado bombas e curingas
        this.cards.push(
            // Bombas (4 cartas)
            { id: 20, type: 'bomb', icon: '💣', name: 'Bomba', isSpecial: true, specialType: 'bomb' },
            { id: 21, type: 'bomb', icon: '💥', name: 'Bomba Explosiva', isSpecial: true, specialType: 'bomb' },
            { id: 22, type: 'bomb', icon: '⚡', name: 'Bomba Elétrica', isSpecial: true, specialType: 'bomb' },
            { id: 23, type: 'bomb', icon: '🔥', name: 'Bomba de Fogo', isSpecial: true, specialType: 'bomb' },
            
            // Curingas (4 cartas)
            { id: 24, type: 'coringa', icon: '🎲', name: 'Curinga Clássico', isSpecial: true, specialType: 'coringa' },
            { id: 25, type: 'coringa', icon: '🌟', name: 'Curinga Estrela', isSpecial: true, specialType: 'coringa' },
            { id: 26, type: 'coringa', icon: '🔮', name: 'Curinga Mágico', isSpecial: true, specialType: 'coringa' },
            { id: 27, type: 'coringa', icon: '💎', name: 'Curinga Diamante', isSpecial: true, specialType: 'coringa' }
        );
    }
    
    shuffleCards() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }
    
    renderCards() {
        this.gameBoard.innerHTML = '';
        
        this.cards.forEach((card, index) => {
            const cardElement = this.createCardElement(card, index);
            this.gameBoard.appendChild(cardElement);
        });
    }
    
    createCardElement(card, index) {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card';
        cardDiv.dataset.index = index;
        cardDiv.dataset.type = card.type;
        cardDiv.dataset.isSpecial = card.isSpecial;
        
        if (card.isSpecial) {
            cardDiv.classList.add(`special-${card.specialType}`);
        }
        
        cardDiv.innerHTML = `
            <div class="card-face card-back">
                <span>🌱</span>
            </div>
            <div class="card-face card-front ${card.isSpecial ? `special-${card.specialType}` : `energy-${card.type}`}">
                <span>${card.icon}</span>
            </div>
        `;
        
        cardDiv.addEventListener('click', () => this.flipCard(index));
        
        return cardDiv;
    }
    
    flipCard(index) {
        if (!this.gameStarted || this.isProcessing) return;
        
        const card = this.cards[index];
        const cardElement = document.querySelector(`[data-index="${index}"]`);
        
        if (cardElement.classList.contains('flipped') || cardElement.classList.contains('matched')) {
            return;
        }
        
        cardElement.classList.add('flipped');
        this.flippedCards.push({ index, card, element: cardElement });
        
        // Som de virar carta
        this.soundManager.playCardFlip();
        
        if (this.flippedCards.length === 2) {
            this.attempts++;
            this.updateDisplay();
            this.isProcessing = true;
            
            setTimeout(() => {
                this.checkMatch();
            }, 1000);
        }
    }
    
    checkMatch() {
        const [first, second] = this.flippedCards;
        
        // Verificar se alguma carta é especial
        const hasCoringa = first.card.specialType === 'coringa' || second.card.specialType === 'coringa';
        const hasBomb = first.card.specialType === 'bomb' || second.card.specialType === 'bomb';
        
        // Regra especial: Par de curingas
        if (first.card.specialType === 'coringa' && second.card.specialType === 'coringa') {
            this.handleCoringaPair(first, second);
        }
        // Regra especial: Par de bombas
        else if (first.card.specialType === 'bomb' && second.card.specialType === 'bomb') {
            this.handleBombPair(first, second);
        }
        // Bomba com qualquer outra carta (incluindo curinga) - tratado como match
        else if (hasBomb && !hasCoringa) {
            this.handleBombWithOtherCard(first, second);
        }
        // Curinga com qualquer outra carta (exceto bomba) - tratado como match
        else if (hasCoringa && !hasBomb) {
            this.handleCoringaWithOtherCard(first, second);
        }
        // Bomba + Curinga - tratado como match especial
        else if (hasBomb && hasCoringa) {
            this.handleBombWithCoringa(first, second);
        }
        // Cartas normais
        else if (first.card.type === second.card.type && !first.card.isSpecial && !second.card.isSpecial) {
            this.handleNormalMatch(first, second);
        } else {
            this.handleMismatch(first, second);
        }
        
        this.flippedCards = [];
        this.isProcessing = false;
    }
    
    handleNormalMatch(first, second) {
        // Som de moeda para pares corretos
        this.soundManager.playCoinSound();
        this.showEffect('✅', 'Par Encontrado! +100 pontos');
        
        // Aguardar um pouco antes de remover as cartas da tela
        setTimeout(() => {
            // Adicionar efeito de desaparecimento
            first.element.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';
            second.element.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';
            
            first.element.style.opacity = '0';
            first.element.style.transform = 'scale(0.8)';
            second.element.style.opacity = '0';
            second.element.style.transform = 'scale(0.8)';
            
            // Após a animação, marcar como matched e ocultar completamente
            setTimeout(() => {
                first.element.classList.add('matched');
                second.element.classList.add('matched');
                first.element.style.visibility = 'hidden';
                second.element.style.visibility = 'hidden';
            }, 500);
        }, 800);
        
        this.score += 100;
        this.pairs++;
        this.matchedPairs++;
        
        this.updateDisplay();
        
        // Verificar se o jogo terminou após um delay
        setTimeout(() => {
            this.checkGameComplete();
        }, 1300);
    }
    

    
    handleBombPair(first, second) {
        // Par de bombas: perde todos os pontos
        first.element.classList.add('matched');
        second.element.classList.add('matched');
        
        this.soundManager.playBomb();
        this.score = 0;
        this.bombsEncountered = this.totalBombs; // Conta como todas as bombas tocadas
        this.showEffect('💥💣💥', 'PAR DE BOMBAS! Todos os pontos perdidos!');
        
        this.updateDisplay();
        this.checkBombQuizTrigger();
        this.checkGameComplete();
    }
    
    handleCoringaPair(first, second) {
        // Par de curingas: reinicia o jogo
        first.element.classList.add('matched');
        second.element.classList.add('matched');
        
        this.soundManager.playCoringa();
        this.showEffect('🎲✨🎲', 'PAR DE CURINGAS! Jogo reiniciado!');
        
        // Reiniciar o jogo após um tempo
        setTimeout(() => {
            this.resetGameState();
        }, 2000);
    }
    
    handleBombWithOtherCard(first, second) {
        // Bomba com qualquer outra carta: penalidade e cartas voltam para posição virada
        this.soundManager.playBomb();
        this.score = Math.max(0, this.score - 10);
        this.bombsEncountered++;
        this.showEffect('💣', 'Bomba encontrada! -10 pontos e cartas voltam para posição inicial!');
        
        // Aguardar um pouco antes de desvirar as cartas
        setTimeout(() => {
            // Remover a classe 'flipped' para voltar as cartas para a posição inicial
            first.element.classList.remove('flipped');
            second.element.classList.remove('flipped');
            
            // Limpar o estado das cartas viradas
            this.flippedCards = [];
            this.isProcessing = false;
        }, 1500);
        
        this.updateDisplay();
        this.checkBombQuizTrigger();
    }
    
    handleCoringaWithOtherCard(first, second) {
        // Curinga com qualquer outra carta: bônus e cartas voltam para posição virada
        this.soundManager.playCoringa();
        this.score += 150;
        this.showEffect('🎲', 'Curinga encontrado! +150 pontos e cartas voltam para posição inicial!');
        
        // Aguardar um pouco antes de desvirar as cartas
        setTimeout(() => {
            // Remover a classe 'flipped' para voltar as cartas para a posição inicial
            first.element.classList.remove('flipped');
            second.element.classList.remove('flipped');
            
            // Limpar o estado das cartas viradas
            this.flippedCards = [];
            this.isProcessing = false;
        }, 1500);
        
        this.updateDisplay();
    }
    
    handleBombWithCoringa(first, second) {
        // Bomba + Curinga: efeitos se cancelam e cartas voltam para posição virada
        this.soundManager.playCoinSound();
        this.bombsEncountered++;
        this.showEffect('💣🎲', 'Bomba + Curinga! Efeitos se cancelam e cartas voltam para posição inicial!');
        
        // Aguardar um pouco antes de desvirar as cartas
        setTimeout(() => {
            // Remover a classe 'flipped' para voltar as cartas para a posição inicial
            first.element.classList.remove('flipped');
            second.element.classList.remove('flipped');
            
            // Limpar o estado das cartas viradas
            this.flippedCards = [];
            this.isProcessing = false;
        }, 1500);
        
        this.updateDisplay();
        this.checkBombQuizTrigger();
    }
    
    resetGameState() {
        // Reinicia o jogo mantendo apenas o timer
        const currentTimer = this.timer;
        
        this.score = 0;
        this.pairs = 0;
        this.matchedPairs = 0;
        this.flippedCards = [];
        this.isProcessing = false;
        
        // Resetar sistema de bombas e quiz
        this.bombsEncountered = 0;
        this.quizOffered = false;
        
        // Manter o timer atual
        this.timer = currentTimer;
        
        // Recriar e embaralhar cartas
        this.createCards();
        this.shuffleCards();
        this.renderCards();
        
        this.updateDisplay();
        this.showEffect('🔄', 'Quiz embaralhado! Todos os pares desconsiderados!');
    }
    
    checkBombQuizTrigger() {
        // Verifica se todas as bombas foram tocadas e oferece quiz de recuperação
        if (this.bombsEncountered >= this.totalBombs && !this.quizOffered && this.score < 100) {
            this.quizOffered = true;
            setTimeout(() => {
                this.showRecoveryQuiz();
            }, 2000); // Aguarda 2 segundos após o último efeito de bomba
        }
    }
    
    showRecoveryQuiz() {
        // Mostra um quiz especial para recuperar pontos perdidos
        this.soundManager.playRecoveryQuiz();
        this.showEffect('🎯💡', 'Todas as bombas encontradas! Quiz de recuperação disponível!');
        
        setTimeout(() => {
            this.showQuiz();
        }, 2000);
    }
    
    handleMismatch(first, second) {
        this.score = Math.max(0, this.score - 10);
        
        // Som de erro
        this.soundManager.playMismatch();
        
        // Aguardar um pouco antes de virar as cartas de volta
        setTimeout(() => {
            // Adicionar efeito visual de erro antes de virar
            first.element.style.animation = 'shake 0.3s ease-in-out';
            second.element.style.animation = 'shake 0.3s ease-in-out';
            
            setTimeout(() => {
                // Remover animação e virar cartas de volta
                first.element.style.animation = '';
                second.element.style.animation = '';
                first.element.classList.remove('flipped');
                second.element.classList.remove('flipped');
                
                // Limpar o estado das cartas viradas
                this.flippedCards = [];
                this.isProcessing = false;
            }, 300);
        }, 800);
        
        this.updateDisplay();
    }
    
    swapCardPosition(specialCardIndex) {
        // Encontrar todas as cartas não combinadas (exceto a carta especial atual)
        const availablePositions = [];
        this.cards.forEach((_, index) => {
            const element = document.querySelector(`[data-index="${index}"]`);
            if (!element.classList.contains('matched') && index !== specialCardIndex) {
                availablePositions.push(index);
            }
        });
        
        if (availablePositions.length === 0) return;
        
        // Escolher uma posição aleatória
        const randomIndex = Math.floor(Math.random() * availablePositions.length);
        const targetPosition = availablePositions[randomIndex];
        
        // Trocar as cartas no array
        [this.cards[specialCardIndex], this.cards[targetPosition]] = 
        [this.cards[targetPosition], this.cards[specialCardIndex]];
        
        // Atualizar os elementos visuais
        this.updateCardElement(specialCardIndex, this.cards[specialCardIndex]);
        this.updateCardElement(targetPosition, this.cards[targetPosition]);
        
        // Adicionar efeito visual de troca
        const specialElement = document.querySelector(`[data-index="${specialCardIndex}"]`);
        const targetElement = document.querySelector(`[data-index="${targetPosition}"]`);
        
        specialElement.style.transform = 'scale(1.1)';
        targetElement.style.transform = 'scale(1.1)';
        
        setTimeout(() => {
            specialElement.style.transform = '';
            targetElement.style.transform = '';
        }, 300);
    }
    
    updateCardElement(index, card) {
        const element = document.querySelector(`[data-index="${index}"]`);
        element.dataset.type = card.type;
        element.dataset.isSpecial = card.isSpecial;
        
        // Remover classes antigas
        element.className = 'card';
        
        // Adicionar novas classes
        if (card.isSpecial) {
            element.classList.add(`special-${card.specialType}`);
        }
        
        // Atualizar o conteúdo da carta
        const frontFace = element.querySelector('.card-front');
        frontFace.className = `card-face card-front ${card.isSpecial ? `special-${card.specialType}` : `energy-${card.type}`}`;
        frontFace.querySelector('span').textContent = card.icon;
    }

    shuffleBoard() {
        const unmatched = this.cards.filter((_, index) => {
            const element = document.querySelector(`[data-index="${index}"]`);
            return !element.classList.contains('matched');
        });
        
        // Shuffle unmatched cards
        for (let i = unmatched.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [unmatched[i], unmatched[j]] = [unmatched[j], unmatched[i]];
        }
        
        // Update board
        let unmatchedIndex = 0;
        this.cards.forEach((_, index) => {
            const element = document.querySelector(`[data-index="${index}"]`);
            if (!element.classList.contains('matched')) {
                const newCard = unmatched[unmatchedIndex++];
                this.cards[index] = newCard;
                
                // Update card element
                element.dataset.type = newCard.type;
                element.dataset.isSpecial = newCard.isSpecial;
                element.className = 'card';
                
                if (newCard.isSpecial) {
                    element.classList.add(`special-${newCard.specialType}`);
                }
                
                const front = element.querySelector('.card-front');
                front.className = `card-face card-front ${newCard.isSpecial ? `special-${newCard.specialType}` : `energy-${newCard.type}`}`;
                front.querySelector('span').textContent = newCard.icon;
            }
        });
        
        // Add shake effect
        this.gameBoard.classList.add('shake');
        setTimeout(() => {
            this.gameBoard.classList.remove('shake');
        }, 500);
    }
    
    showQuiz() {
        const question = this.quizQuestions[Math.floor(Math.random() * this.quizQuestions.length)];
        
        document.getElementById('quizQuestion').textContent = question.question;
        
        const optionsContainer = document.getElementById('quizOptions');
        optionsContainer.innerHTML = '';
        
        question.options.forEach((option, index) => {
            const optionDiv = document.createElement('div');
            optionDiv.className = 'quiz-option';
            optionDiv.textContent = option;
            optionDiv.addEventListener('click', () => this.selectQuizOption(index, question));
            optionsContainer.appendChild(optionDiv);
        });
        
        document.getElementById('quizFeedback').innerHTML = '';
        document.getElementById('quizModal').classList.remove('hidden');
    }
    
    selectQuizOption(selectedIndex, question) {
        const options = document.querySelectorAll('.quiz-option');
        const feedback = document.getElementById('quizFeedback');
        
        options.forEach((option, index) => {
            option.style.pointerEvents = 'none';
            if (index === question.correct) {
                option.classList.add('correct');
            } else if (index === selectedIndex && index !== question.correct) {
                option.classList.add('incorrect');
            }
        });
        
        const isCorrect = selectedIndex === question.correct;
        
        if (isCorrect) {
            // Dar mais pontos se for um quiz de recuperação (após todas as bombas)
            const isRecoveryQuiz = this.bombsEncountered >= this.totalBombs;
            const pointsAwarded = isRecoveryQuiz ? 100 : 50;
            this.score += pointsAwarded;
            
            // Som de resposta correta
            this.soundManager.playQuizCorrect();
            
            // Som especial para quiz de recuperação
            if (isRecoveryQuiz) {
                setTimeout(() => this.soundManager.playPowerUp(), 500);
            }
            
            feedback.className = 'quiz-feedback correct';
            
            if (isRecoveryQuiz) {
                feedback.innerHTML = `
                    <strong>Excelente! +${pointsAwarded} pontos (Quiz de Recuperação)</strong><br>
                    ${question.explanation}
                `;
            } else {
                feedback.innerHTML = `
                    <strong>Correto! +${pointsAwarded} pontos</strong><br>
                    ${question.explanation}
                `;
            }
        } else {
            // Som de resposta incorreta
            this.soundManager.playQuizWrong();
            feedback.className = 'quiz-feedback incorrect';
            feedback.innerHTML = `
                <strong>Incorreto!</strong><br>
                ${question.explanation}
            `;
        }
        
        this.updateDisplay();
        
        setTimeout(() => {
            this.closeModal('quizModal');
        }, 3000);
    }
    
    showEffect(icon, text) {
        const overlay = document.getElementById('effectsOverlay');
        const iconElement = document.getElementById('effectIcon');
        const textElement = document.getElementById('effectText');
        
        iconElement.textContent = icon;
        textElement.textContent = text;
        
        overlay.classList.remove('hidden');
        
        setTimeout(() => {
            overlay.classList.add('hidden');
        }, 2000);
    }
    
    checkGameComplete() {
        if (this.matchedPairs >= 6) { // 6 regular pairs (excluding special cards)
            setTimeout(() => {
                this.gameComplete();
            }, 1000);
        }
    }
    
    gameComplete() {
        this.gameStarted = false;
        if (this.gameInterval) {
            clearInterval(this.gameInterval);
        }
        
        // Som de vitória
        this.soundManager.playGameComplete();
        
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('finalTime').textContent = this.formatTime(this.timer);
        document.getElementById('finalAttempts').textContent = this.attempts;
        
        const performanceText = this.getPerformanceMessage();
        document.getElementById('performanceText').textContent = performanceText;
        
        document.getElementById('gameCompleteModal').classList.remove('hidden');
    }
    
    getPerformanceMessage() {
        if (this.score >= 500 && this.attempts <= 15) {
            return "🏆 Excelente! Você é um expert em energia renovável!";
        } else if (this.score >= 300 && this.attempts <= 25) {
            return "🌟 Muito bom! Você conhece bem as energias renováveis!";
        } else if (this.score >= 200) {
            return "👍 Bom trabalho! Continue aprendendo sobre energia limpa!";
        } else {
            return "💪 Continue praticando! A energia renovável é o futuro!";
        }
    }
    
    startTimer() {
        this.gameInterval = setInterval(() => {
            this.timer++;
            this.updateDisplay();
        }, 1000);
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.pairsElement.textContent = `${this.pairs}/6`;
        this.timerElement.textContent = this.formatTime(this.timer);
        this.attemptsElement.textContent = this.attempts;
    }
    
    showHelp() {
        document.getElementById('helpModal').classList.remove('hidden');
    }
    
    closeModal(modalId) {
        document.getElementById(modalId).classList.add('hidden');
    }
    
    goToMenu() {
        this.closeModal('gameCompleteModal');
        this.resetGame();
        // Redirecionar para a página de jogos
        window.location.href = 'games.html';
    }
    
    // Sound Control Methods
    toggleMute() {
        const muteBtn = document.getElementById('muteBtn');
        const isMuted = this.soundManager.toggleMute();
        
        if (isMuted) {
            muteBtn.textContent = '🔇';
            muteBtn.classList.add('muted');
            muteBtn.title = 'Ativar Som';
        } else {
            muteBtn.textContent = '🔊';
            muteBtn.classList.remove('muted');
            muteBtn.title = 'Desativar Som';
        }
    }
    


    setVolume(value) {
        const volume = value / 100; // Convert 0-100 to 0-1
        this.soundManager.setVolume(volume);
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new EcoMemoryGame();
});