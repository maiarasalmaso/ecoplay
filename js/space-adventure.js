// Space Adventure Game - Enhanced JavaScript Logic
class SpaceAdventureGame {
    constructor() {
        // Canvas e contexto
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Estado do jogo
        this.gameState = 'menu'; // menu, playing, paused, question, gameOver
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.correctAnswers = 0;
        this.itemsCollected = 0;
        
        // Configurações do jogo
        this.config = {
            playerSpeed: 5,
            starSpeed: 2,
            asteroidSpeed: 3,
            questionInterval: 5,
            maxStars: 8,
            maxAsteroids: 4,
            boostMultiplier: 2,
            boostDuration: 1000
        };
        
        // Jogador
        this.player = {
            x: 0,
            y: 0,
            width: 50,
            height: 50,
            speed: this.config.playerSpeed,
            color: '#00d4aa', // Verde tecnológico
            boosting: false,
            boostTimer: 0,
            trail: []
        };
        
        // Arrays de objetos do jogo
        this.stars = [];
        this.asteroids = [];
        this.particles = [];
        this.powerUps = [];
        
        // Controles
        this.keys = {};
        this.touchControls = {
            up: false,
            down: false,
            left: false,
            right: false,
            boost: false
        };
        
        // Sistema de perguntas
        this.currentQuestion = null;
        this.questionTimer = 10;
        this.questionTimerMax = 10;
        this.questionTimerInterval = null;
        
        // Sistema de áudio
        this.audioEnabled = true;
        this.gameId = 'space-adventure';
        this.audioUnified = null;
        
        // Sistema de sons de movimento
        this.movementSoundTimer = 0;
        this.movementSoundInterval = 500; // Tocar som a cada 500ms de movimento
        this.isMoving = false;
        
        // Animações e efeitos
        this.animationId = null;
        this.lastTime = 0;
        this.deltaTime = 0;
        
        // Banco de perguntas educativas organizadas por dificuldade
        this.questionsByDifficulty = {
            easy: [
                {
                    question: "Qual fonte de energia usa a luz do sol?",
                    options: ["Energia eólica", "Energia solar", "Energia nuclear", "Carvão"],
                    correct: 1,
                    explanation: "A energia solar usa painéis solares para capturar a luz do sol e transformá-la em eletricidade!",
                    title: "🌞 Energia Solar"
                },
                {
                    question: "O que move as turbinas eólicas?",
                    options: ["Água", "Vento", "Fogo", "Terra"],
                    correct: 1,
                    explanation: "As turbinas eólicas são movidas pelo vento, que faz as hélices girarem e gerar energia limpa!",
                    title: "💨 Energia Eólica"
                },
                {
                    question: "Qual cor são geralmente os painéis solares?",
                    options: ["Vermelhos", "Azuis escuros", "Amarelos", "Verdes"],
                    correct: 1,
                    explanation: "Os painéis solares são geralmente azuis escuros ou pretos para absorver melhor a luz do sol!",
                    title: "🔵 Painéis Solares"
                }
            ],
            medium: [
                {
                    question: "Qual dessas é uma energia renovável?",
                    options: ["Petróleo", "Carvão", "Energia hidrelétrica", "Gás natural"],
                    correct: 2,
                    explanation: "A energia hidrelétrica usa a força da água para gerar eletricidade e é renovável!",
                    title: "💧 Energias Renováveis"
                },
                {
                    question: "O que é energia geotérmica?",
                    options: ["Energia do vento", "Energia do calor da Terra", "Energia das plantas", "Energia da chuva"],
                    correct: 1,
                    explanation: "A energia geotérmica vem do calor que existe dentro da Terra e pode aquecer casas e gerar eletricidade!",
                    title: "🌋 Energia Geotérmica"
                },
                {
                    question: "O que são biocombustíveis?",
                    options: ["Combustíveis feitos de plantas", "Combustíveis do espaço", "Combustíveis de pedra", "Combustíveis de metal"],
                    correct: 0,
                    explanation: "Biocombustíveis são feitos de plantas como cana-de-açúcar e milho, sendo uma alternativa mais limpa!",
                    title: "🌱 Biocombustíveis"
                },
                {
                    question: "Qual dessas ações economiza energia em casa?",
                    options: ["Deixar luzes acesas", "Desligar aparelhos da tomada", "Abrir a geladeira sempre", "Usar ar condicionado no máximo"],
                    correct: 1,
                    explanation: "Desligar aparelhos da tomada quando não estamos usando economiza energia e ajuda o planeta!",
                    title: "🏠 Economia Doméstica"
                }
            ],
            hard: [
                {
                    question: "Por que as energias renováveis são importantes?",
                    options: ["São mais caras", "Não poluem o meio ambiente", "São difíceis de usar", "Fazem barulho"],
                    correct: 1,
                    explanation: "As energias renováveis são importantes porque não poluem o ar e ajudam a proteger nosso planeta!",
                    title: "🌍 Sustentabilidade"
                },
                {
                    question: "O que acontece quando reciclamos?",
                    options: ["Criamos mais lixo", "Economizamos recursos naturais", "Gastamos mais energia", "Poluímos mais"],
                    correct: 1,
                    explanation: "Quando reciclamos, economizamos recursos naturais e ajudamos a proteger o meio ambiente!",
                    title: "♻️ Reciclagem"
                },
                {
                    question: "Como podemos ajudar o meio ambiente no dia a dia?",
                    options: ["Jogando lixo no chão", "Economizando água e energia", "Usando mais plástico", "Cortando árvores"],
                    correct: 1,
                    explanation: "Podemos ajudar economizando água, energia, reciclando e cuidando da natureza todos os dias!",
                    title: "🌿 Ações Sustentáveis"
                },
                {
                    question: "Qual é a principal vantagem da energia solar fotovoltaica?",
                    options: ["Funciona apenas de dia", "Converte luz diretamente em eletricidade", "Precisa de muito vento", "Só funciona no inverno"],
                    correct: 1,
                    explanation: "A energia solar fotovoltaica converte a luz do sol diretamente em eletricidade através de células solares!",
                    title: "⚡ Tecnologia Solar"
                }
            ]
        };
        
        // Lista atual de perguntas baseada no nível
        this.questions = [];
        
        // Inicialização
        this.init();
    }
    
    async init() {
        try {
            await this.initializeAudio();
            this.setupEventListeners();
            this.setupTouchControls();
            this.resizeCanvas();
            this.updateUI();
            
            // Inicializar posição do jogador
            this.player.x = this.canvas.width / 2 - this.player.width / 2;
            this.player.y = this.canvas.height - this.player.height - 50;
            
            console.log('Space Adventure Game initialized successfully!');
        } catch (error) {
            console.error('Error initializing game:', error);
        }
    }
    
    async initializeAudio() {
        try {
            if (window.audioUnified) {
                this.audioUnified = window.audioUnified;
                await this.audioUnified.initialize();
                console.log('Audio system initialized');
            }
        } catch (error) {
            console.warn('Audio initialization failed:', error);
            this.audioEnabled = false;
        }
    }
    
    setupEventListeners() {
        // Eventos de teclado
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // Atalhos especiais
            if (e.code === 'Escape') {
                if (this.gameState === 'playing') {
                    this.pauseGame();
                } else if (this.gameState === 'paused') {
                    this.resumeGame();
                }
            }
            
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.gameState === 'playing') {
                    this.handleBoost();
                }
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // Redimensionamento da janela
        window.addEventListener('resize', () => {
            this.resizeCanvas();
        });
        
        // Visibilidade da página
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.gameState === 'playing') {
                this.pauseGame();
            }
        });
    }
    
    setupTouchControls() {
        const touchControls = document.getElementById('touch-controls');
        if (!touchControls) return;
        
        // Detectar dispositivos móveis
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (isMobile) {
            touchControls.style.display = 'flex';
        }
        
        // Controles direcionais
        const touchBtns = touchControls.querySelectorAll('.touch-btn');
        touchBtns.forEach(btn => {
            const direction = btn.dataset.direction;
            const action = btn.dataset.action;
            
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                if (direction) {
                    this.touchControls[direction] = true;
                }
                if (action === 'boost') {
                    this.handleBoost();
                }
            });
            
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                if (direction) {
                    this.touchControls[direction] = false;
                }
            });
        });
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        // Reposicionar jogador se necessário
        if (this.player.x > this.canvas.width - this.player.width) {
            this.player.x = this.canvas.width - this.player.width;
        }
        if (this.player.y > this.canvas.height - this.player.height) {
            this.player.y = this.canvas.height - this.player.height;
        }
    }
    
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }
    
    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.correctAnswers = 0;
        this.itemsCollected = 0;
        
        // Limpar arrays
        this.stars = [];
        this.asteroids = [];
        this.particles = [];
        this.powerUps = [];
        
        // Resetar jogador
        this.player.x = this.canvas.width / 2 - this.player.width / 2;
        this.player.y = this.canvas.height - this.player.height - 50;
        this.player.boosting = false;
        this.player.boostTimer = 0;
        this.player.trail = [];
        
        this.showScreen('game-screen');
        this.updateUI();
        this.startBackgroundMusic();
        this.gameLoop();
    }
    
    pauseGame() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            this.showScreen('pause-screen');
            this.stopBackgroundMusic();
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
            }
        }
    }
    
    resumeGame() {
        if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.showScreen('game-screen');
            this.startBackgroundMusic();
            this.gameLoop();
        }
    }
    
    restartGame() {
        this.gameState = 'menu';
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.questionTimerInterval) {
            clearInterval(this.questionTimerInterval);
        }
        this.stopBackgroundMusic();
        this.startGame();
    }
    
    quitToMenu() {
        this.gameState = 'menu';
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.questionTimerInterval) {
            clearInterval(this.questionTimerInterval);
        }
        this.stopBackgroundMusic();
        // Redirecionar para a página de jogos
        window.location.href = 'games.html';
    }
    
    toggleAudio() {
        this.audioEnabled = !this.audioEnabled;
        const audioIcon = document.getElementById('audio-icon');
        const audioText = document.getElementById('audio-text');
        
        if (this.audioEnabled) {
            audioIcon.textContent = '🔊';
            audioText.textContent = 'Som: Ligado';
        } else {
            audioIcon.textContent = '🔇';
            audioText.textContent = 'Som: Desligado';
            this.stopBackgroundMusic();
        }
    }
    
    startBackgroundMusic() {
        if (this.audioEnabled && this.audioUnified) {
            this.audioUnified.playBackgroundMusic('space-ambient');
        }
    }
    
    stopBackgroundMusic() {
        if (this.audioUnified) {
            this.audioUnified.stopBackgroundMusic();
        }
    }
    
    playSound(soundName) {
        if (this.audioEnabled && this.audioUnified) {
            try {
                this.audioUnified.playSound(soundName);
            } catch (error) {
                console.warn('Error playing sound:', soundName, error);
            }
        }
    }
    
    playEnergyCollectSound(energyColor) {
        if (!this.audioEnabled || !this.audioUnified) return;
        
        // Sons específicos para cada tipo de energia renovável
        let soundName = 'collect'; // Som padrão
        
        switch(energyColor) {
            case '#FFD700': // Energia Solar (dourado)
                soundName = 'solar-collect';
                break;
            case '#87CEEB': // Energia Eólica (azul claro)
                soundName = 'wind-collect';
                break;
            case '#32CD32': // Energia Hidrelétrica (verde lima)
                soundName = 'hydro-collect';
                break;
            case '#FF6347': // Energia Geotérmica (vermelho tomate)
                soundName = 'geo-collect';
                break;
            case '#9ACD32': // Biomassa (verde amarelado)
                soundName = 'bio-collect';
                break;
            default:
                soundName = 'eco-collect'; // Som genérico ecológico
        }
        
        try {
            this.audioUnified.playSound(soundName);
        } catch (error) {
            // Fallback para som genérico se o som específico não existir
            console.warn('Som específico não encontrado, usando som genérico:', soundName);
            this.playSound('collect');
        }
    }
    
    playPowerUpSound(powerUpType) {
        if (!this.audioEnabled || !this.audioUnified) return;
        
        // Sons específicos para cada tipo de power-up
        let soundName = 'powerup'; // Som padrão
        
        switch(powerUpType) {
            case 'solarBoost':
                soundName = 'solar-powerup';
                break;
            case 'windPower':
                soundName = 'wind-powerup';
                break;
            case 'ecoShield':
                soundName = 'shield-powerup';
                break;
            default:
                soundName = 'eco-powerup';
        }
        
        try {
            this.audioUnified.playSound(soundName);
        } catch (error) {
            // Fallback para som genérico se o som específico não existir
            console.warn('Som de power-up específico não encontrado, usando som genérico:', soundName);
            this.playSound('powerup');
        }
    }
    
    handleMovementSounds(wasMoving) {
        const currentTime = Date.now();
        
        if (this.isMoving) {
            // Se começou a se mover agora, tocar som imediatamente
            if (!wasMoving) {
                this.playMovementSound();
                this.movementSoundTimer = currentTime;
            }
            // Se já estava se movendo, verificar se é hora de tocar som novamente
            else if (currentTime - this.movementSoundTimer >= this.movementSoundInterval) {
                this.playMovementSound();
                this.movementSoundTimer = currentTime;
            }
        }
    }
    
    playMovementSound() {
        if (!this.audioEnabled || !this.audioUnified) return;
        
        // Sons diferentes baseados no estado do personagem
        let soundName = 'move';
        
        if (this.player.boosting) {
            soundName = 'boost-move';
        } else if (this.windPowerActive) {
            soundName = 'wind-move';
        } else {
            soundName = 'eco-move';
        }
        
        try {
            this.audioUnified.playSound(soundName, 0.3); // Volume mais baixo para movimento
        } catch (error) {
            // Fallback silencioso para não poluir o console
            // console.warn('Som de movimento não encontrado:', soundName);
        }
    }
    
    handleInput() {
        if (this.gameState !== 'playing') return;
        
        let speed = this.player.boosting ? 
            this.player.speed * this.config.boostMultiplier : 
            this.player.speed;
            
        // Aplicar bônus de velocidade da Energia Eólica
        if (this.windPowerActive) {
            speed *= 1.5; // Aumenta velocidade em 50%
        }
        
        // Detectar se está se movendo
        let wasMoving = this.isMoving;
        this.isMoving = false;
        
        // Movimento com teclado
        if (this.keys['ArrowLeft'] || this.keys['KeyA'] || this.touchControls.left) {
            this.player.x = Math.max(0, this.player.x - speed);
            this.isMoving = true;
        }
        if (this.keys['ArrowRight'] || this.keys['KeyD'] || this.touchControls.right) {
            this.player.x = Math.min(this.canvas.width - this.player.width, this.player.x + speed);
            this.isMoving = true;
        }
        if (this.keys['ArrowUp'] || this.keys['KeyW'] || this.touchControls.up) {
            this.player.y = Math.max(0, this.player.y - speed);
            this.isMoving = true;
        }
        if (this.keys['ArrowDown'] || this.keys['KeyS'] || this.touchControls.down) {
            this.player.y = Math.min(this.canvas.height - this.player.height, this.player.y + speed);
            this.isMoving = true;
        }
        
        // Sistema de sons de movimento
        this.handleMovementSounds(wasMoving);
    }
    
    handleBoost() {
        if (!this.player.boosting) {
            this.player.boosting = true;
            this.player.boostTimer = this.config.boostDuration;
            this.playSound('boost');
        }
    }
    
    spawnEnergyElements() {
        if (this.stars.length < this.config.maxStars && Math.random() < 0.02) {
            const energyTypes = ['solar', 'wind', 'battery', 'leaf'];
            const type = energyTypes[Math.floor(Math.random() * energyTypes.length)];
            
            this.stars.push({
                x: Math.random() * (this.canvas.width - 20),
                y: -20,
                width: 20,
                height: 20,
                speed: this.config.starSpeed + Math.random() * 2,
                color: this.getRandomEnergyColor(),
                rotation: 0,
                rotationSpeed: (Math.random() - 0.5) * 0.2,
                type: type,
                pulsePhase: Math.random() * Math.PI * 2
            });
        }
    }
    
    spawnAsteroids() {
        if (this.asteroids.length < this.config.maxAsteroids && Math.random() < 0.008) {
            this.asteroids.push({
                x: Math.random() * (this.canvas.width - 40),
                y: -40,
                width: 30 + Math.random() * 20,
                height: 30 + Math.random() * 20,
                speed: this.config.asteroidSpeed + Math.random() * 2,
                rotation: 0,
                rotationSpeed: (Math.random() - 0.5) * 0.1,
                color: '#003366'
            });
        }
    }
    
    spawnPowerUps() {
        if (this.powerUps.length < 2 && Math.random() < 0.003) {
            const types = ['solarBoost', 'windPower', 'ecoShield'];
            const type = types[Math.floor(Math.random() * types.length)];
            
            this.powerUps.push({
                x: Math.random() * (this.canvas.width - 30),
                y: -30,
                width: 30,
                height: 30,
                speed: 2,
                type: type,
                color: type === 'solarBoost' ? '#FFD700' : type === 'windPower' ? '#00BFFF' : '#00FF7F',
                pulse: 0,
                rotation: 0,
                rotationSpeed: 0.05
            });
        }
    }
    
    getRandomEnergyColor() {
        const colors = ['#00ffaa', '#66ff66', '#00d4aa', '#0099cc', '#ffcc00', '#00ff88', '#32cd32', '#00ced1'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    updateGame(currentTime) {
        if (this.gameState !== 'playing') return;
        
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.handleInput();
        this.updatePlayer();
        this.updateEnergyElements();
        this.updateAsteroids();
        this.updatePowerUps();
        this.updateParticles();
        this.checkCollisions();
        
        // Spawn objects
        this.spawnEnergyElements();
        this.spawnAsteroids();
        this.spawnPowerUps();
        
        // Aumentar dificuldade gradualmente
        this.config.starSpeed = Math.min(5, 2 + this.level * 0.2);
        this.config.asteroidSpeed = Math.min(6, 3 + this.level * 0.3);
    }
    
    updatePlayer() {
        // Atualizar boost
        if (this.player.boosting) {
            this.player.boostTimer -= this.deltaTime;
            if (this.player.boostTimer <= 0) {
                this.player.boosting = false;
            }
        }
        
        // Atualizar trail do jogador
        if (this.player.boosting) {
            this.player.trail.push({
                x: this.player.x + this.player.width / 2,
                y: this.player.y + this.player.height,
                life: 20,
                maxLife: 20
            });
        }
        
        // Atualizar trail
        this.player.trail = this.player.trail.filter(trail => {
            trail.life--;
            return trail.life > 0;
        });
    }
    
    updateEnergyElements() {
        this.stars = this.stars.filter(element => {
            element.y += element.speed;
            element.rotation += element.rotationSpeed;
            element.pulsePhase += 0.1; // Atualizar fase do pulso
            return element.y < this.canvas.height + 50;
        });
    }
    
    updateAsteroids() {
        this.asteroids = this.asteroids.filter(asteroid => {
            asteroid.y += asteroid.speed;
            asteroid.rotation += asteroid.rotationSpeed;
            return asteroid.y < this.canvas.height + 50;
        });
    }
    
    updatePowerUps() {
        this.powerUps = this.powerUps.filter(powerUp => {
            powerUp.y += powerUp.speed;
            powerUp.pulse += 0.1;
            powerUp.rotation += powerUp.rotationSpeed;
            return powerUp.y < this.canvas.height + 50;
        });
    }
    
    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            particle.alpha = particle.life / particle.maxLife;
            return particle.life > 0;
        });
    }
    
    checkCollisions() {
        // Colisão com estrelas
        this.stars.forEach((star, index) => {
            if (this.isColliding(this.player, star)) {
                this.collectStar(star, index);
            }
        });
        
        // Colisão com asteroides
        this.asteroids.forEach((asteroid, index) => {
            if (this.isColliding(this.player, asteroid)) {
                this.hitAsteroid(asteroid, index);
            }
        });
        
        // Colisão com power-ups
        this.powerUps.forEach((powerUp, index) => {
            if (this.isColliding(this.player, powerUp)) {
                this.collectPowerUp(powerUp, index);
            }
        });
    }
    
    isColliding(obj1, obj2) {
        return obj1.x < obj2.x + obj2.width &&
               obj1.x + obj1.width > obj2.x &&
               obj1.y < obj2.y + obj2.height &&
               obj1.y + obj1.height > obj2.y;
    }
    
    collectStar(star, index) {
        this.stars.splice(index, 1);
        
        // Aplicar bônus do Painel Solar se ativo
        let points = 10;
        if (this.solarBoostActive) {
            points *= 2; // Dobra os pontos
        }
        
        this.score += points;
        this.itemsCollected++;
        
        this.createParticles(star.x + star.width/2, star.y + star.height/2, star.color);
        
        // Som específico baseado no tipo de energia renovável
        this.playEnergyCollectSound(star.color);
        
        // Verificar se deve mostrar pergunta
        if (this.itemsCollected % this.config.questionInterval === 0) {
            this.triggerQuestion();
        }
        
        this.updateUI();
    }
    
    hitAsteroid(asteroid, index) {
        this.asteroids.splice(index, 1);
        
        // Verificar se o Escudo Ecológico está ativo
        if (this.ecoShieldActive) {
            // Escudo absorve o impacto - sem perder vida
            this.createParticles(asteroid.x + asteroid.width/2, asteroid.y + asteroid.height/2, '#00FF7F');
            this.playSound('shield-protect'); // Som específico para proteção do escudo
            return; // Sair sem causar dano
        }
        
        this.lives--;
        
        this.createParticles(asteroid.x + asteroid.width/2, asteroid.y + asteroid.height/2, '#ff4444');
        this.playSound('hit');
        
        // Efeito de shake na tela
        this.screenShake();
        
        if (this.lives <= 0) {
            this.gameOver();
        } else {
            this.updateUI();
        }
    }
    
    collectPowerUp(powerUp, index) {
        this.powerUps.splice(index, 1);
        this.score += 25;
        
        this.createPowerUpParticles(powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2, powerUp.type);
        this.playPowerUpSound(powerUp.type);
        
        // Aplicar efeito do power-up de energia renovável
        switch (powerUp.type) {
            case 'solarBoost':
                // Painel Solar: Dobra pontos por 5 segundos
                this.score += 50;
                this.solarBoostActive = true;
                setTimeout(() => { this.solarBoostActive = false; }, 5000);
                break;
            case 'windPower':
                // Energia Eólica: Aumenta velocidade por 3 segundos
                this.windPowerActive = true;
                setTimeout(() => { this.windPowerActive = false; }, 3000);
                break;
            case 'ecoShield':
                // Escudo Ecológico: Proteção contra asteroides por 4 segundos
                this.ecoShieldActive = true;
                setTimeout(() => { this.ecoShieldActive = false; }, 4000);
                break;
        }
        
        this.updateUI();
    }
    
    createParticles(x, y, color) {
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 30,
                maxLife: 30,
                color: color,
                alpha: 1,
                size: Math.random() * 4 + 2
            });
        }
    }
    
    createPowerUpParticles(x, y, type) {
        const colors = {
            'solarBoost': ['#FFD700', '#FFA500', '#FF8C00'],
            'windPower': ['#00BFFF', '#87CEEB', '#4169E1'],
            'ecoShield': ['#00FF7F', '#32CD32', '#228B22']
        };
        
        const particleColors = colors[type] || ['#00ffaa'];
        
        for (let i = 0; i < 12; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 40,
                maxLife: 40,
                color: particleColors[Math.floor(Math.random() * particleColors.length)],
                alpha: 1,
                size: Math.random() * 6 + 3
            });
        }
    }
    
    screenShake() {
        // Implementar efeito de shake na tela
        const canvas = this.canvas;
        canvas.style.transform = 'translate(2px, 2px)';
        setTimeout(() => {
            canvas.style.transform = 'translate(-2px, -2px)';
            setTimeout(() => {
                canvas.style.transform = 'translate(0, 0)';
            }, 50);
        }, 50);
    }
    
    // Função para determinar dificuldade baseada no nível
    getDifficultyByLevel() {
        if (this.level <= 2) return 'easy';
        if (this.level <= 5) return 'medium';
        return 'hard';
    }
    
    // Função para atualizar lista de perguntas baseada no nível
    updateQuestionPool() {
        const difficulty = this.getDifficultyByLevel();
        this.questions = [...this.questionsByDifficulty[difficulty]];
        
        // Adicionar perguntas de níveis anteriores para variedade
        if (difficulty === 'medium') {
            this.questions = [...this.questions, ...this.questionsByDifficulty.easy];
        } else if (difficulty === 'hard') {
            this.questions = [...this.questions, ...this.questionsByDifficulty.easy, ...this.questionsByDifficulty.medium];
        }
    }
    
    triggerQuestion() {
        this.gameState = 'question';
        this.updateQuestionPool(); // Atualizar pool de perguntas baseado no nível
        this.currentQuestion = this.questions[Math.floor(Math.random() * this.questions.length)];
        this.questionTimer = this.questionTimerMax;
        
        // Som educativo quando o quiz aparece
        this.playSound('quiz-appear');
        
        this.showQuestionScreen();
        this.startQuestionTimer();
    }
    
    showQuestionScreen() {
        this.showScreen('question-screen');
        
        const questionTitle = document.querySelector('.question-title');
        const questionText = document.getElementById('question-text');
        const questionOptions = document.getElementById('question-options');
        const questionExplanation = document.getElementById('question-explanation');
        
        // Atualizar título dinâmico baseado na pergunta
        questionTitle.textContent = this.currentQuestion.title || '🌱 Energia Renovável';
        
        questionText.textContent = this.currentQuestion.question;
        questionExplanation.style.display = 'none';
        
        // Limpar opções anteriores
        questionOptions.innerHTML = '';
        
        // Criar botões de opção
        this.currentQuestion.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'option-btn';
            button.textContent = `${String.fromCharCode(65 + index)}) ${option}`;
            button.onclick = () => this.answerQuestion(index);
            questionOptions.appendChild(button);
        });
    }
    
    startQuestionTimer() {
        const timerDisplay = document.getElementById('question-timer');
        
        this.questionTimerInterval = setInterval(() => {
            this.questionTimer--;
            timerDisplay.textContent = this.questionTimer;
            
            if (this.questionTimer <= 0) {
                this.answerQuestion(-1); // Tempo esgotado
            }
        }, 1000);
    }
    
    answerQuestion(selectedIndex) {
        if (this.questionTimerInterval) {
            clearInterval(this.questionTimerInterval);
        }
        
        const options = document.querySelectorAll('.option-btn');
        const correctIndex = this.currentQuestion.correct;
        const isCorrect = selectedIndex === correctIndex;
        
        // Mostrar resposta correta/incorreta
        options.forEach((option, index) => {
            if (index === correctIndex) {
                option.classList.add('correct');
            } else if (index === selectedIndex && !isCorrect) {
                option.classList.add('incorrect');
            }
            option.disabled = true;
        });
        
        // Mostrar explicação
        const questionExplanation = document.getElementById('question-explanation');
        const explanationText = document.getElementById('explanation-text');
        explanationText.textContent = this.currentQuestion.explanation;
        questionExplanation.style.display = 'block';
        
        if (isCorrect) {
            this.score += 50;
            this.correctAnswers++;
            this.playSound('correct');
        } else {
            this.playSound('wrong');
        }
        
        // Verificar se deve subir de nível
        if (this.correctAnswers > 0 && this.correctAnswers % 3 === 0) {
            this.levelUp();
        }
        
        this.updateUI();
        
        // Voltar ao jogo após 3 segundos
        setTimeout(() => {
            this.gameState = 'playing';
            this.showScreen('game-screen');
            this.gameLoop();
        }, 3000);
    }
    
    levelUp() {
        this.level++;
        this.score += 100;
        this.config.maxStars = Math.min(12, this.config.maxStars + 1);
        this.config.maxAsteroids = Math.min(6, this.config.maxAsteroids + 1);
        this.playSound('levelup');
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        this.stopBackgroundMusic();
        this.playSound('gameover');
        
        // Atualizar estatísticas finais
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('final-level').textContent = this.level;
        document.getElementById('final-answers').textContent = this.correctAnswers;
        
        this.showScreen('gameover-screen');
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
    
    updateUI() {
        document.getElementById('score-display').textContent = this.score;
        document.getElementById('level-display').textContent = this.level;
        
        // Atualizar vidas
        const livesDisplay = document.getElementById('lives-display');
        livesDisplay.innerHTML = '';
        for (let i = 0; i < 3; i++) {
            const life = document.createElement('span');
            life.className = 'life';
            life.textContent = '❤️';
            if (i >= this.lives) {
                life.classList.add('lost');
            }
            livesDisplay.appendChild(life);
        }
        
        // Atualizar indicadores de power-ups ativos
        this.updatePowerUpIndicators();
    }
    
    updatePowerUpIndicators() {
        // Criar ou atualizar indicadores de power-ups
        let indicatorsContainer = document.getElementById('powerup-indicators');
        if (!indicatorsContainer) {
            indicatorsContainer = document.createElement('div');
            indicatorsContainer.id = 'powerup-indicators';
            indicatorsContainer.style.cssText = `
                position: absolute;
                top: 80px;
                left: 20px;
                display: flex;
                flex-direction: column;
                gap: 5px;
                z-index: 1000;
            `;
            document.body.appendChild(indicatorsContainer);
        }
        
        indicatorsContainer.innerHTML = '';
        
        // Indicador Solar Boost
        if (this.solarBoostActive) {
            const indicator = document.createElement('div');
            indicator.style.cssText = `
                background: linear-gradient(45deg, #FFD700, #FFA500);
                color: #000;
                padding: 5px 10px;
                border-radius: 15px;
                font-size: 12px;
                font-weight: bold;
                box-shadow: 0 2px 5px rgba(255, 215, 0, 0.5);
                animation: pulse 1s infinite;
            `;
            indicator.textContent = '☀️ Energia Solar Ativa';
            indicatorsContainer.appendChild(indicator);
        }
        
        // Indicador Wind Power
        if (this.windPowerActive) {
            const indicator = document.createElement('div');
            indicator.style.cssText = `
                background: linear-gradient(45deg, #00BFFF, #87CEEB);
                color: #000;
                padding: 5px 10px;
                border-radius: 15px;
                font-size: 12px;
                font-weight: bold;
                box-shadow: 0 2px 5px rgba(0, 191, 255, 0.5);
                animation: pulse 1s infinite;
            `;
            indicator.textContent = '💨 Energia Eólica Ativa';
            indicatorsContainer.appendChild(indicator);
        }
        
        // Indicador Eco Shield
        if (this.ecoShieldActive) {
            const indicator = document.createElement('div');
            indicator.style.cssText = `
                background: linear-gradient(45deg, #00FF7F, #32CD32);
                color: #000;
                padding: 5px 10px;
                border-radius: 15px;
                font-size: 12px;
                font-weight: bold;
                box-shadow: 0 2px 5px rgba(0, 255, 127, 0.5);
                animation: pulse 1s infinite;
            `;
            indicator.textContent = '🛡️ Escudo Ecológico Ativo';
            indicatorsContainer.appendChild(indicator);
        }
    }
    
    render() {
        // Limpar canvas com efeito de trilha - tema energia
        this.ctx.fillStyle = 'rgba(0, 17, 34, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);      
        // Renderizar trail do jogador
        this.renderPlayerTrail();
        
        // Renderizar jogador
        this.renderPlayer();
        
        // Renderizar elementos de energia
        this.renderEnergyElements();
        
        // Renderizar asteroides
        this.renderAsteroids();
        
        // Renderizar power-ups
        this.renderPowerUps();
        
        // Renderizar partículas
        this.renderParticles();
    }
    
    renderPlayer() {
        this.ctx.save();
        
        // Efeito de boost - energia renovável
        if (this.player.boosting) {
            this.ctx.shadowColor = '#00ffaa';
            this.ctx.shadowBlur = 25;
        }
        
        // Desenhar nave
        this.ctx.fillStyle = this.player.color;
        this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Desenhar detalhes da nave
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(this.player.x + 10, this.player.y + 10, 30, 5);
        this.ctx.fillRect(this.player.x + 20, this.player.y + 20, 10, 20);
        
        this.ctx.restore();
    }
    
    renderPlayerTrail() {
        this.player.trail.forEach(trail => {
            this.ctx.save();
            this.ctx.globalAlpha = trail.life / trail.maxLife;
            this.ctx.fillStyle = '#00ffaa';
            this.ctx.fillRect(trail.x - 2, trail.y, 4, 10);
            this.ctx.restore();
        });
    }
    
    renderEnergyElements() {
        this.stars.forEach(element => {
            this.ctx.save();
            this.ctx.translate(element.x + element.width/2, element.y + element.height/2);
            this.ctx.rotate(element.rotation);
            
            // Efeito de pulso
            const pulseScale = 1 + Math.sin(Date.now() * 0.005 + element.pulsePhase) * 0.2;
            this.ctx.scale(pulseScale, pulseScale);
            
            this.ctx.fillStyle = element.color;
            this.ctx.shadowColor = element.color;
            this.ctx.shadowBlur = 15;
            
            // Renderizar diferentes tipos de elementos de energia
            switch(element.type) {
                case 'solar':
                    this.renderSolarPanel();
                    break;
                case 'wind':
                    this.renderWindTurbine();
                    break;
                case 'battery':
                    this.renderBattery();
                    break;
                case 'leaf':
                    this.renderLeaf();
                    break;
                default:
                    this.renderEnergyOrb();
            }
            
            this.ctx.restore();
        });
    }
    
    renderSolarPanel() {
        // Painel solar
        this.ctx.fillRect(-8, -6, 16, 12);
        this.ctx.strokeStyle = this.ctx.fillStyle;
        this.ctx.lineWidth = 1;
        for(let i = -6; i <= 6; i += 4) {
            this.ctx.beginPath();
            this.ctx.moveTo(i, -6);
            this.ctx.lineTo(i, 6);
            this.ctx.stroke();
        }
    }
    
    renderWindTurbine() {
        // Torre da turbina
        this.ctx.fillRect(-1, -8, 2, 16);
        // Hélices
        for(let i = 0; i < 3; i++) {
            const angle = (i * 120) * Math.PI / 180;
            this.ctx.save();
            this.ctx.rotate(angle);
            this.ctx.fillRect(-1, -8, 2, 6);
            this.ctx.restore();
        }
    }
    
    renderBattery() {
        // Corpo da bateria
        this.ctx.fillRect(-6, -8, 12, 16);
        // Terminal positivo
        this.ctx.fillRect(-2, -10, 4, 2);
        // Indicador de carga
        this.ctx.fillStyle = '#00ff00';
        this.ctx.fillRect(-4, -6, 8, 3);
    }
    
    renderLeaf() {
        // Folha ecológica
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, 8, 12, 0, 0, Math.PI * 2);
        this.ctx.fill();
        // Nervura central
        this.ctx.strokeStyle = this.ctx.fillStyle;
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, -10);
        this.ctx.lineTo(0, 10);
        this.ctx.stroke();
    }
    
    renderEnergyOrb() {
        // Orbe de energia padrão
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 8, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    renderAsteroids() {
        this.asteroids.forEach(asteroid => {
            this.ctx.save();
            this.ctx.translate(asteroid.x + asteroid.width/2, asteroid.y + asteroid.height/2);
            this.ctx.rotate(asteroid.rotation);
            
            this.ctx.fillStyle = asteroid.color;
            this.ctx.fillRect(-asteroid.width/2, -asteroid.height/2, asteroid.width, asteroid.height);
            
            // Adicionar detalhes
            this.ctx.fillStyle = '#001122';
            this.ctx.fillRect(-asteroid.width/4, -asteroid.height/4, asteroid.width/2, asteroid.height/2);
            
            this.ctx.restore();
        });
    }
    
    renderPowerUps() {
        this.powerUps.forEach(powerUp => {
            this.ctx.save();
            
            const scale = 1 + Math.sin(powerUp.pulse) * 0.1;
            this.ctx.translate(powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2);
            this.ctx.scale(scale, scale);
            
            this.ctx.fillStyle = powerUp.color;
            this.ctx.shadowColor = powerUp.color;
            this.ctx.shadowBlur = 15;
            
            // Desenhar power-up de energia renovável baseado no tipo
            this.ctx.rotate(powerUp.rotation);
            
            switch (powerUp.type) {
                case 'solarBoost':
                    // Painel Solar - retângulo com linhas
                    this.ctx.fillRect(-powerUp.width/2, -powerUp.height/2, powerUp.width, powerUp.height);
                    this.ctx.strokeStyle = '#FFA500';
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeRect(-powerUp.width/2, -powerUp.height/2, powerUp.width, powerUp.height);
                    // Linhas do painel
                    for (let i = 1; i < 3; i++) {
                        const y = -powerUp.height/2 + (powerUp.height/3) * i;
                        this.ctx.beginPath();
                        this.ctx.moveTo(-powerUp.width/2, y);
                        this.ctx.lineTo(powerUp.width/2, y);
                        this.ctx.stroke();
                    }
                    break;
                case 'windPower':
                    // Turbina Eólica - círculo com hélices
                    this.ctx.beginPath();
                    this.ctx.arc(0, 0, powerUp.width/3, 0, Math.PI * 2);
                    this.ctx.fill();
                    // Hélices
                    for (let i = 0; i < 3; i++) {
                        const angle = (i * 120 + powerUp.rotation * 180/Math.PI) * Math.PI / 180;
                        this.ctx.beginPath();
                        this.ctx.moveTo(0, 0);
                        this.ctx.lineTo(Math.cos(angle) * powerUp.width/2, Math.sin(angle) * powerUp.height/2);
                        this.ctx.lineWidth = 3;
                        this.ctx.strokeStyle = powerUp.color;
                        this.ctx.stroke();
                    }
                    break;
                case 'ecoShield':
                    // Escudo Ecológico - hexágono com folha
                    this.ctx.beginPath();
                    for (let i = 0; i < 6; i++) {
                        const angle = (i * 60) * Math.PI / 180;
                        const x = Math.cos(angle) * powerUp.width/2;
                        const y = Math.sin(angle) * powerUp.height/2;
                        if (i === 0) {
                            this.ctx.moveTo(x, y);
                        } else {
                            this.ctx.lineTo(x, y);
                        }
                    }
                    this.ctx.closePath();
                    this.ctx.fill();
                    // Símbolo de folha no centro
                    this.ctx.fillStyle = '#228B22';
                    this.ctx.beginPath();
                    this.ctx.ellipse(0, 0, powerUp.width/4, powerUp.height/3, 0, 0, Math.PI * 2);
                    this.ctx.fill();
                    break;
            }
            
            this.ctx.restore();
        });
    }
    
    renderParticles() {
        this.particles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.alpha;
            this.ctx.fillStyle = particle.color;
            this.ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
            this.ctx.restore();
        });
    }
    
    gameLoop(currentTime = 0) {
        if (this.gameState === 'playing') {
            this.updateGame(currentTime);
            this.render();
            this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
        }
    }
}

// Inicializar o jogo quando a página carregar
let game;

document.addEventListener('DOMContentLoaded', async () => {
    try {
        game = new SpaceAdventureGame();
        console.log('Space Adventure Game loaded successfully!');
    } catch (error) {
        console.error('Error loading game:', error);
    }
});