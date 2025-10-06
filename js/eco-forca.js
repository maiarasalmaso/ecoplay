// EcoForca Game Logic
class EcoForca {
    constructor() {
        this.words = [
            // Nível 1 - Palavras básicas (10+ anos)
            {
                word: 'SOLAR',
                hint: 'Energia que vem do sol',
                category: 'Energia Renovável',
                difficulty: 1
            },
            {
                word: 'EOLICA',
                hint: 'Energia gerada pelo vento',
                category: 'Energia Renovável',
                difficulty: 1
            },
            {
                word: 'AGUA',
                hint: 'Recurso natural usado em hidrelétricas',
                category: 'Recursos Naturais',
                difficulty: 1
            },
            {
                word: 'VENTO',
                hint: 'Força da natureza que move turbinas',
                category: 'Recursos Naturais',
                difficulty: 1
            },
            {
                word: 'PLANTA',
                hint: 'Ser vivo que produz oxigênio',
                category: 'Natureza',
                difficulty: 1
            },
            
            // Nível 2 - Palavras intermediárias
            {
                word: 'BIOMASSA',
                hint: 'Energia obtida de materiais orgânicos',
                category: 'Energia Renovável',
                difficulty: 2
            },
            {
                word: 'TURBINA',
                hint: 'Equipamento que gira para gerar energia',
                category: 'Tecnologia',
                difficulty: 2
            },
            {
                word: 'PAINEL',
                hint: 'Equipamento que capta energia solar',
                category: 'Tecnologia',
                difficulty: 2
            },
            {
                word: 'RECICLAGEM',
                hint: 'Processo de reutilizar materiais',
                category: 'Sustentabilidade',
                difficulty: 2
            },
            {
                word: 'SUSTENTAVEL',
                hint: 'Que não prejudica o meio ambiente',
                category: 'Sustentabilidade',
                difficulty: 2
            },
            
            // Nível 3 - Palavras avançadas
            {
                word: 'HIDROELETRICA',
                hint: 'Usina que usa a força da água',
                category: 'Energia Renovável',
                difficulty: 3
            },
            {
                word: 'FOTOVOLTAICA',
                hint: 'Tecnologia que converte luz em eletricidade',
                category: 'Tecnologia',
                difficulty: 3
            },
            {
                word: 'GEOTERMICA',
                hint: 'Energia do calor interno da Terra',
                category: 'Energia Renovável',
                difficulty: 3
            },
            {
                word: 'COMBUSTIVEL',
                hint: 'Material que pode ser queimado para energia',
                category: 'Energia',
                difficulty: 3
            },
            {
                word: 'RENOVAVEL',
                hint: 'Tipo de energia que não se esgota',
                category: 'Energia Renovável',
                difficulty: 3
            },
            
            // Nível 4 - Palavras muito difíceis
            {
                word: 'TERMOELETRICA',
                hint: 'Usina que queima combustível para gerar energia',
                category: 'Energia',
                difficulty: 4
            },
            {
                word: 'SUSTENTABILIDADE',
                hint: 'Capacidade de se manter sem esgotar recursos',
                category: 'Sustentabilidade',
                difficulty: 4
            },
            {
                word: 'BIODEGRADAVEL',
                hint: 'Material que se decompõe naturalmente',
                category: 'Sustentabilidade',
                difficulty: 4
            },
            {
                word: 'AQUECIMENTO',
                hint: 'Aumento da temperatura global',
                category: 'Meio Ambiente',
                difficulty: 4
            },
            {
                word: 'CARBONO',
                hint: 'Elemento químico presente no CO2',
                category: 'Química',
                difficulty: 4
            },
            {
                word: 'EFICIENCIA',
                hint: 'Capacidade de produzir mais com menos recursos',
                category: 'Tecnologia',
                difficulty: 4
            }
        ];
        
        this.currentWord = null;
        this.guessedLetters = [];
        this.wrongGuesses = 0;
        this.maxWrongGuesses = 4; // Reduzido de 6 para 4 para aumentar dificuldade
        this.score = 0;
        this.level = 1;
        this.energy = 100;
        this.hintsUsed = 0;
        this.gameState = 'welcome'; // welcome, playing, paused, gameOver
        
        // Timer properties
        this.timeLimit = 90; // 90 segundos por palavra (1:30 mínimo)
        this.timeRemaining = this.timeLimit;
        this.timerInterval = null;
        this.timerPaused = false;
        
        this.hangmanParts = ['head', 'body', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'];
        
        this.initializeElements();
        this.setupEventListeners();
        this.createAlphabet();
    }
    
    initializeElements() {
        // Screens
        this.welcomeScreen = document.getElementById('welcomeScreen');
        this.gameScreen = document.getElementById('gameScreen');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.pauseScreen = document.getElementById('pauseScreen');
        
        // Game elements
        this.wordDisplay = document.getElementById('wordDisplay');
        this.wordHint = document.getElementById('wordHint');
        this.alphabet = document.getElementById('alphabet');
        this.livesDisplay = document.getElementById('livesDisplay');
        
        // Stats
        this.scoreElement = document.getElementById('score');
        this.levelElement = document.getElementById('level');
        this.energyElement = document.getElementById('energy');
        this.timerElement = document.getElementById('timer');
        this.timerProgress = document.getElementById('timerProgress');
        
        // Buttons
        this.startGameBtn = document.getElementById('startGame');
        this.hintBtn = document.getElementById('hintBtn');
        this.newWordBtn = document.getElementById('newWordBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.backToMenuBtn = document.getElementById('backToMenuBtn');
        this.resumeBtn = document.getElementById('resumeBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.exitBtn = document.getElementById('exitBtn');
        
        // Game Over elements
        this.gameOverTitle = document.getElementById('gameOverTitle');
        this.gameOverMessage = document.getElementById('gameOverMessage');
        this.finalScore = document.getElementById('finalScore');
        
        // Sistema de áudio simples
        this.audioContext = null;
        this.initAudio();
    }
    
    setupEventListeners() {
        this.startGameBtn.addEventListener('click', () => this.startGame());
        this.hintBtn.addEventListener('click', () => this.showHint());
        this.newWordBtn.addEventListener('click', () => this.newWord());
        this.pauseBtn.addEventListener('click', () => this.pauseGame());
        this.playAgainBtn.addEventListener('click', () => this.restartGame());
        this.backToMenuBtn.addEventListener('click', () => this.backToMenu());
        this.resumeBtn.addEventListener('click', () => this.resumeGame());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.exitBtn.addEventListener('click', () => this.backToMenu());
        
        // Keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }
    
    createAlphabet() {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        this.alphabet.innerHTML = '';
        
        for (let letter of letters) {
            const button = document.createElement('button');
            button.className = 'letter-btn';
            button.textContent = letter;
            button.addEventListener('click', () => this.guessLetter(letter));
            this.alphabet.appendChild(button);
        }
    }
    
    startGame() {
        this.gameState = 'playing';
        this.showScreen('gameScreen');
        this.newWord();
        this.updateStats();
    }
    
    newWord() {
        // Stop any existing timer first
        this.stopTimer();
        
        // Filter words by current level
        const availableWords = this.words.filter(w => w.difficulty <= this.level);
        this.currentWord = availableWords[Math.floor(Math.random() * availableWords.length)];
        
        this.guessedLetters = [];
        this.wrongGuesses = 0;
        this.hintsUsed = 0;
        
        // Adjust time limit based on word difficulty - tempo mínimo de 90 segundos (1:30)
        // Fórmula mais generosa: 120 segundos base, menos penalidades menores
        this.timeLimit = Math.max(90, 120 - (this.currentWord.difficulty * 5) - (this.currentWord.word.length * 1));
        
        this.updateWordDisplay();
        this.updateHint();
        this.resetAlphabet();
        this.resetHangman();
        this.updateLives();
        
        // Enable hint button
        this.hintBtn.disabled = false;
        
        // Start timer
        this.startTimer();
    }
    
    updateWordDisplay() {
        let display = '';
        for (let letter of this.currentWord.word) {
            if (this.guessedLetters.includes(letter)) {
                display += letter + ' ';
            } else {
                display += '_ ';
            }
        }
        this.wordDisplay.textContent = display.trim();
    }
    
    updateHint() {
        this.wordHint.textContent = `Categoria: ${this.currentWord.category}`;
    }
    
    resetAlphabet() {
        const buttons = this.alphabet.querySelectorAll('.letter-btn');
        buttons.forEach(btn => {
            btn.disabled = false;
            btn.classList.remove('correct');
            btn.style.background = '';
        });
    }
    
    resetHangman() {
        this.hangmanParts.forEach(part => {
            const element = document.getElementById(part);
            if (element) {
                element.style.display = 'none';
            }
        });
    }
    
    updateLives() {
        const lives = this.livesDisplay.querySelectorAll('.life');
        lives.forEach((life, index) => {
            if (index < this.wrongGuesses) {
                life.classList.add('lost');
            } else {
                life.classList.remove('lost');
            }
        });
    }
    
    // Timer methods
    startTimer() {
        // Always stop existing timer first to prevent multiple timers
        this.stopTimer();
        
        this.timeRemaining = this.timeLimit;
        this.timerPaused = false;
        this.updateTimerDisplay();
        
        this.timerInterval = setInterval(() => {
            if (!this.timerPaused && this.gameState === 'playing') {
                this.timeRemaining--;
                this.updateTimerDisplay();
                
                if (this.timeRemaining <= 0) {
                    this.timeUp();
                }
            }
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    pauseTimer() {
        this.timerPaused = true;
    }
    
    resumeTimer() {
        this.timerPaused = false;
    }
    
    updateTimerDisplay() {
        this.timerElement.textContent = this.timeRemaining;
        
        // Update progress bar
        const percentage = (this.timeRemaining / this.timeLimit) * 100;
        this.timerProgress.style.width = percentage + '%';
        
        // Change color based on time remaining
        this.timerProgress.classList.remove('warning', 'danger');
        if (this.timeRemaining <= 5) {
            this.timerProgress.classList.add('danger');
        } else if (this.timeRemaining <= 10) {
            this.timerProgress.classList.add('warning');
        }
    }
    
    timeUp() {
        this.stopTimer();
        this.playSound('wrong');
        this.removeEnergy(20);
        this.wrongGuesses++;
        this.updateLives();
        
        if (this.wrongGuesses >= this.maxWrongGuesses) {
            this.gameOver(false);
        } else {
            // Show time up message and continue
            this.showTimeUpMessage();
            setTimeout(() => {
                this.newWord();
            }, 2000);
        }
    }
    
    showTimeUpMessage() {
        // Create temporary message
        const message = document.createElement('div');
        message.className = 'time-up-message';
        message.textContent = '⏰ Tempo esgotado!';
        message.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #F44336;
            color: white;
            padding: 20px 40px;
            border-radius: 10px;
            font-size: 1.5rem;
            font-weight: bold;
            z-index: 1000;
            animation: fadeInOut 2s ease-in-out;
        `;
        
        document.body.appendChild(message);
        setTimeout(() => {
            document.body.removeChild(message);
        }, 2000);
    }
    
    guessLetter(letter) {
        if (this.gameState !== 'playing' || this.guessedLetters.includes(letter)) {
            return;
        }
        
        this.guessedLetters.push(letter);
        
        const button = [...this.alphabet.querySelectorAll('.letter-btn')]
            .find(btn => btn.textContent === letter);
        
        if (this.currentWord.word.includes(letter)) {
            // Correct guess
            button.classList.add('correct');
            button.disabled = true;
            this.playSound('correct');
            this.addScore(10);
            this.addEnergy(5);
            
            // Check if word is complete
            if (this.isWordComplete()) {
                this.wordComplete();
            }
        } else {
            // Wrong guess
            button.disabled = true;
            button.style.background = 'linear-gradient(135deg, #F44336, #E57373)';
            this.wrongGuesses++;
            this.playSound('wrong');
            this.removeEnergy(10);
            
            // Show hangman part
            if (this.wrongGuesses <= this.hangmanParts.length) {
                const part = document.getElementById(this.hangmanParts[this.wrongGuesses - 1]);
                if (part) {
                    part.style.display = 'block';
                }
            }
            
            this.updateLives();
            
            // Check if game over
            if (this.wrongGuesses >= this.maxWrongGuesses) {
                this.gameOver(false);
            }
        }
        
        this.updateWordDisplay();
        this.updateStats();
    }
    
    isWordComplete() {
        return this.currentWord.word.split('').every(letter => 
            this.guessedLetters.includes(letter)
        );
    }
    
    wordComplete() {
        // Stop timer immediately when word is completed
        this.stopTimer();
        
        this.playSound('correct');
        this.addScore(100 + (this.currentWord.difficulty * 50) + (this.timeRemaining * 2));
        this.addEnergy(10);
        
        // Show completion message
        this.showWordCompleteMessage();
        
        // Check if level up
        if (this.score >= this.level * 500) {
            setTimeout(() => {
                this.levelUp();
            }, 2000);
        } else {
            setTimeout(() => {
                this.newWord();
            }, 2000);
        }
    }
    
    showWordCompleteMessage() {
        const message = `🎉 Parabéns! Você descobriu "${this.currentWord.word}"!\n\n${this.currentWord.hint}`;
        alert(message);
        this.newWord();
    }
    
    levelUp() {
        this.level++;
        this.addEnergy(50);
        alert(`🌟 Nível ${this.level} desbloqueado! Palavras mais desafiadoras disponíveis!`);
    }
    
    showHint() {
        if (this.hintsUsed >= 2) {
            alert('Você já usou todas as dicas disponíveis!');
            return;
        }
        
        this.hintsUsed++;
        this.removeEnergy(15);
        
        let hintText = '';
        if (this.hintsUsed === 1) {
            hintText = `💡 Dica: ${this.currentWord.hint}`;
        } else {
            // Second hint: reveal a random letter
            const unguessedLetters = this.currentWord.word.split('')
                .filter(letter => !this.guessedLetters.includes(letter));
            
            if (unguessedLetters.length > 0) {
                const randomLetter = unguessedLetters[Math.floor(Math.random() * unguessedLetters.length)];
                hintText = `💡 A palavra contém a letra: ${randomLetter}`;
                this.guessLetter(randomLetter);
            }
        }
        
        if (this.hintsUsed >= 2) {
            this.hintBtn.disabled = true;
        }
        
        alert(hintText);
        this.updateStats();
    }
    
    pauseGame() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            this.pauseTimer();
            this.showScreen('pauseScreen');
        }
    }
    
    resumeGame() {
        if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.resumeTimer();
            this.showScreen('gameScreen');
        }
    }
    
    gameOver(won) {
        // Always stop timer when game ends
        this.stopTimer();
        
        this.gameState = 'gameOver';
        this.gameOverTitle.textContent = won ? 'Parabéns!' : 'Fim de Jogo';
        this.gameOverMessage.textContent = won ? 
            'Você completou todas as palavras!' : 
            'Não desista! Tente novamente!';
        this.finalScore.textContent = this.score;
        
        this.showScreen('gameOverScreen');
        
        if (won) {
            this.playSound('win');
        } else {
            this.playSound('lose');
        }
    }
    
    restartGame() {
        this.score = 0;
        this.level = 1;
        this.energy = 100;
        this.startGame();
    }
    
    backToMenu() {
        this.gameState = 'welcome';
        this.showScreen('welcomeScreen');
    }
    
    addScore(points) {
        this.score += points;
    }
    
    addEnergy(amount) {
        this.energy = Math.min(100, this.energy + amount);
    }
    
    removeEnergy(amount) {
        this.energy = Math.max(0, this.energy - amount);
    }
    
    updateStats() {
        this.scoreElement.textContent = this.score;
        this.levelElement.textContent = this.level;
        this.energyElement.textContent = this.energy;
    }
    
    showScreen(screenId) {
        const screens = ['welcomeScreen', 'gameScreen', 'gameOverScreen', 'pauseScreen'];
        screens.forEach(id => {
            const screen = document.getElementById(id);
            if (screen) {
                screen.classList.remove('active');
            }
        });
        
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
        }
    }
    
    handleKeyPress(event) {
        if (this.gameState !== 'playing') return;
        
        const key = event.key.toUpperCase();
        if (key >= 'A' && key <= 'Z') {
            this.guessLetter(key);
        } else if (event.key === 'Escape') {
            this.pauseGame();
        }
    }
    
    initAudio() {
         try {
             this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
         } catch (e) {
             console.log('Audio não disponível');
         }
     }

     playSound(soundType) {
         if (!this.audioContext) return;
         
         try {
             const oscillator = this.audioContext.createOscillator();
             const gainNode = this.audioContext.createGain();
             
             oscillator.connect(gainNode);
             gainNode.connect(this.audioContext.destination);
             
             // Configurar som baseado no tipo
             switch(soundType) {
                 case 'correct':
                     oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
                     oscillator.frequency.setValueAtTime(659.25, this.audioContext.currentTime + 0.1); // E5
                     break;
                 case 'wrong':
                     oscillator.frequency.setValueAtTime(220, this.audioContext.currentTime); // A3
                     break;
                 case 'win':
                     oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
                     oscillator.frequency.setValueAtTime(659.25, this.audioContext.currentTime + 0.1); // E5
                     oscillator.frequency.setValueAtTime(783.99, this.audioContext.currentTime + 0.2); // G5
                     break;
                 case 'lose':
                     oscillator.frequency.setValueAtTime(196, this.audioContext.currentTime); // G3
                     oscillator.frequency.setValueAtTime(174.61, this.audioContext.currentTime + 0.2); // F3
                     break;
             }
             
             gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
             gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
             
             oscillator.start(this.audioContext.currentTime);
             oscillator.stop(this.audioContext.currentTime + 0.3);
         } catch (e) {
             console.log('Erro ao reproduzir som:', e);
         }
     }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const game = new EcoForca();
    
    // Add some visual effects
    const addSparkleEffect = (element) => {
        element.classList.add('pulse');
        setTimeout(() => {
            element.classList.remove('pulse');
        }, 500);
    };
    
    // Add sparkle effect to buttons on hover
    document.querySelectorAll('.start-btn, .control-btn, .nav-btn').forEach(btn => {
        btn.addEventListener('mouseenter', () => addSparkleEffect(btn));
    });
    
    // Add educational facts
    const ecoFacts = [
        "💡 A energia solar é a fonte de energia mais abundante da Terra!",
        "🌪️ Uma única turbina eólica pode gerar energia para 300 casas!",
        "💧 A energia hidrelétrica fornece cerca de 16% da eletricidade mundial!",
        "🌱 A biomassa pode ser feita de restos de plantas e até lixo orgânico!",
        "🌍 As energias renováveis não produzem gases poluentes!",
        "⚡ O Brasil é líder mundial em energia hidrelétrica!",
        "☀️ Em apenas uma hora, o sol fornece energia suficiente para o mundo inteiro por um ano!"
    ];
    
    // Show random eco fact every 30 seconds during gameplay
    setInterval(() => {
        if (game.gameState === 'playing') {
            const randomFact = ecoFacts[Math.floor(Math.random() * ecoFacts.length)];
            // Create a temporary notification
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: linear-gradient(135deg, #4CAF50, #66BB6A);
                color: white;
                padding: 15px;
                border-radius: 10px;
                box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                z-index: 1000;
                max-width: 300px;
                font-size: 0.9rem;
                animation: slideIn 0.5s ease-out;
            `;
            notification.textContent = randomFact;
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.style.animation = 'slideOut 0.5s ease-in';
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 500);
            }, 5000);
        }
    }, 30000);
    
    // Add CSS for notifications
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
});