class EcoEnergyAdventure {
    constructor() {
        this.gameId = 'eco-energy-adventure';
        this.audioUnified = null;
        this.audioEnabled = true;
        
        // Canvas e contexto
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Estado do jogo
        this.gameState = 'menu'; // menu, playing, paused, question, gameOver
        this.currentLevel = 1;
        this.maxLevel = 5;
        this.energyScore = 0;
        this.lives = 3;
        this.planetHealth = 100;
        
        // Jogador
        this.player = {
            x: 100,
            y: 400,
            width: 40,
            height: 40,
            velocityX: 0,
            velocityY: 0,
            speed: 5,
            jumpPower: 15,
            onGround: false,
            jumpsRemaining: 2,
            maxJumps: 2,
            color: '#4CAF50',
            invulnerable: false,
            invulnerabilityTime: 0
        };
        
        // Física
        this.gravity = 0.8;
        this.friction = 0.85;
        this.groundY = 500;
        
        // Câmera
        this.camera = {
            x: 0,
            y: 0
        };
        
        // Elementos do jogo
        this.platforms = [];
        this.energyItems = [];
        this.obstacles = [];
        this.powerUps = [];
        this.particles = [];
        this.backgroundElements = [];
        
        // Controles
        this.keys = {};
        this.touchControls = {
            left: false,
            right: false,
            jump: false
        };
        
        // Perguntas educativas
        this.questions = [
            {
                question: "Qual fonte de energia renovável usa a luz do sol?",
                options: ["Energia Solar", "Energia Nuclear", "Carvão", "Petróleo"],
                correct: 0,
                explanation: "A energia solar converte a luz do sol em eletricidade através de painéis solares!"
            },
            {
                question: "O que move as turbinas eólicas?",
                options: ["Água", "Vento", "Vapor", "Gasolina"],
                correct: 1,
                explanation: "O vento faz as turbinas girarem, gerando energia limpa e renovável!"
            },
            {
                question: "Qual é uma vantagem da energia renovável?",
                options: ["Polui o ar", "Não se esgota", "É cara", "Prejudica animais"],
                correct: 1,
                explanation: "A energia renovável não se esgota e ajuda a proteger o meio ambiente!"
            },
            {
                question: "Qual energia usa a força da água?",
                options: ["Solar", "Eólica", "Hidrelétrica", "Térmica"],
                correct: 2,
                explanation: "A energia hidrelétrica usa a força da água em movimento para gerar eletricidade!"
            },
            {
                question: "Por que devemos usar energia renovável?",
                options: ["Para poluir mais", "Para proteger o planeta", "Para gastar mais", "Para usar carvão"],
                correct: 1,
                explanation: "A energia renovável protege nosso planeta e garante um futuro sustentável!"
            }
        ];
        
        this.currentQuestion = null;
        this.questionAnswered = false;
        
        // Configurações de nível
        this.levelConfig = {
            1: { speed: 2, obstacleFreq: 0.02, energyFreq: 0.03, powerUpFreq: 0.01 },
            2: { speed: 2.5, obstacleFreq: 0.025, energyFreq: 0.035, powerUpFreq: 0.012 },
            3: { speed: 3, obstacleFreq: 0.03, energyFreq: 0.04, powerUpFreq: 0.015 },
            4: { speed: 3.5, obstacleFreq: 0.035, energyFreq: 0.045, powerUpFreq: 0.018 },
            5: { speed: 4, obstacleFreq: 0.04, energyFreq: 0.05, powerUpFreq: 0.02 }
        };
        
        // Timers
        this.gameTime = 0;
        this.lastSpawn = 0;
        this.questionTimer = 0;
        this.levelTimer = 0;
        
        // Power-ups ativos
        this.activePowerUps = {
            speed: 0,
            shield: 0,
            magnet: 0
        };
        
        this.initializeElements();
    }
    
    initializeElements() {
        // Criar plataformas iniciais
        this.createInitialPlatforms();
        
        // Criar elementos de fundo
        this.createBackgroundElements();
    }
    
    async initializeGame() {
        this.setupEventListeners();
        this.resizeCanvas();
        this.showScreen('main-menu');
        
        // Inicializar sistema de áudio
        await this.initializeAudio();
        
        // Redimensionar canvas quando a janela muda
        window.addEventListener('resize', () => this.resizeCanvas());
    }
    
    async initializeAudio() {
        try {
            if (window.audioUnified) {
                await window.audioUnified.init();
                this.audioUnified = window.audioUnified;
                console.log('Sistema de áudio conectado ao EcoEnergy Adventure');
            } else {
                console.warn('Sistema de áudio não disponível');
            }
        } catch (error) {
            console.error('Erro ao inicializar áudio:', error);
        }
    }
    
    setupEventListeners() {
        // Controles de teclado
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            if (this.gameState === 'playing') {
                if (e.code === 'Space' || e.code === 'ArrowUp') {
                    e.preventDefault();
                    this.jump();
                }
                if (e.code === 'Escape') {
                    this.pauseGame();
                }
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // Botões do menu
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('instructions-btn').addEventListener('click', () => this.showScreen('instructions'));
        document.getElementById('back-to-menu').addEventListener('click', () => this.showScreen('main-menu'));
        document.getElementById('audio-toggle').addEventListener('click', () => this.toggleAudio());
        
        // Botões do jogo
        document.getElementById('pause-btn').addEventListener('click', () => this.pauseGame());
        document.getElementById('resume-btn').addEventListener('click', () => this.resumeGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('menu-btn').addEventListener('click', () => this.goToGamesMenu());
        
        // Botões de game over
        document.getElementById('play-again-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('main-menu-btn').addEventListener('click', () => this.goToGamesMenu());
        
        // Controles touch
        this.setupTouchControls();
    }
    
    setupTouchControls() {
        const touchBtns = document.querySelectorAll('.touch-btn');
        
        touchBtns.forEach(btn => {
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const action = btn.dataset.action;
                this.touchControls[action] = true;
                
                if (action === 'jump') {
                    this.jump();
                }
            });
            
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                const action = btn.dataset.action;
                this.touchControls[action] = false;
            });
        });
    }
    
    showScreen(screenName) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenName).classList.add('active');
        
        if (screenName === 'main-menu') {
            this.gameState = 'menu';
            this.stopBackgroundMusic();
        }
    }
    
    goToGamesMenu() {
        // Redirecionar para a página de jogos
        window.location.href = 'games.html';
    }
    
    startGame() {
        this.resetGame();
        this.gameState = 'playing';
        this.showScreen('game-area');
        this.startBackgroundMusic();
        this.gameLoop();
    }
    
    resetGame() {
        this.currentLevel = 1;
        this.energyScore = 0;
        this.lives = 3;
        this.planetHealth = 100;
        this.gameTime = 0;
        this.questionTimer = 0;
        this.levelTimer = 0;
        
        // Garantir que o canvas está redimensionado
        this.resizeCanvas();
        
        // Reset player - posicionar no chão
        this.player.x = 100;
        this.player.y = this.groundY - this.player.height;
        this.player.velocityX = 0;
        this.player.velocityY = 0;
        this.player.onGround = true;
        this.player.jumpsRemaining = this.player.maxJumps;
        this.player.invulnerable = false;
        this.player.invulnerabilityTime = 0;
        
        // Reset camera para seguir o jogador
        this.camera.x = this.player.x - this.canvas.width / 3;
        this.camera.y = 0;
        
        // Clear arrays
        this.energyItems = [];
        this.obstacles = [];
        this.powerUps = [];
        this.particles = [];
        
        // Recreate initial elements
        this.createInitialPlatforms();
        this.createBackgroundElements();
        
        console.log('Jogo resetado - Player:', this.player.x, this.player.y, 'Camera:', this.camera.x, this.camera.y, 'GroundY:', this.groundY);
        
        this.updateHUD();
    }
    
    createInitialPlatforms() {
        this.platforms = [
            // Chão principal
            { x: 0, y: this.groundY, width: 2000, height: 100, type: 'ground' },
            // Plataformas flutuantes
            { x: 300, y: 400, width: 150, height: 20, type: 'platform' },
            { x: 600, y: 350, width: 120, height: 20, type: 'platform' },
            { x: 900, y: 300, width: 180, height: 20, type: 'platform' },
            { x: 1200, y: 250, width: 100, height: 20, type: 'platform' },
            { x: 1500, y: 400, width: 200, height: 20, type: 'platform' }
        ];
        
        // Adicionar alguns itens iniciais
        this.spawnInitialItems();
    }
    
    spawnInitialItems() {
        // Itens de energia iniciais
        const energyTypes = ['solar', 'wind', 'hydro'];
        for (let i = 0; i < 5; i++) {
            this.energyItems.push({
                x: 200 + i * 150,
                y: 300 + Math.random() * 100,
                width: 30,
                height: 30,
                type: energyTypes[Math.floor(Math.random() * energyTypes.length)],
                value: 10,
                collected: false,
                animation: 0
            });
        }
        
        // Alguns obstáculos iniciais
        for (let i = 0; i < 3; i++) {
            this.obstacles.push({
                x: 400 + i * 200,
                y: this.groundY - 60,
                width: 40,
                height: 60,
                type: ['pollution', 'factory', 'waste'][Math.floor(Math.random() * 3)],
                damage: 20,
                animation: 0
            });
        }
    }
    
    createBackgroundElements() {
        this.backgroundElements = [];
        
        // Criar elementos de fundo (árvores, painéis solares, turbinas)
        for (let i = 0; i < 20; i++) {
            this.backgroundElements.push({
                x: Math.random() * 2000,
                y: this.groundY - Math.random() * 100,
                type: ['tree', 'solar', 'wind'][Math.floor(Math.random() * 3)],
                size: 20 + Math.random() * 30
            });
        }
    }
    
    jump() {
        if (this.player.jumpsRemaining > 0) {
            this.player.velocityY = -this.player.jumpPower;
            this.player.jumpsRemaining--;
            this.player.onGround = false;
            this.playSound('jump');
            
            // Criar partículas de pulo
            this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height, 5, '#4CAF50');
        }
    }
    
    pauseGame() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            this.showScreen('pause-screen');
        }
    }
    
    resumeGame() {
        if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.showScreen('game-area');
            this.gameLoop();
        }
    }
    
    restartGame() {
        this.startGame();
    }
    
    gameLoop() {
        if (this.gameState !== 'playing') return;
        
        this.update();
        this.render();
        
        requestAnimationFrame(() => this.gameLoop());
    }
    
    update() {
        this.gameTime++;
        this.levelTimer++;
        this.questionTimer++;
        
        // Atualizar jogador
        this.updatePlayer();
        
        // Atualizar câmera
        this.updateCamera();
        
        // Spawnar elementos
        this.spawnElements();
        
        // Atualizar elementos
        this.updateEnergyItems();
        this.updateObstacles();
        this.updatePowerUps();
        this.updateParticles();
        
        // Verificar colisões
        this.checkCollisions();
        
        // Verificar progressão de nível
        this.checkLevelProgression();
        
        // Verificar pergunta
        this.checkQuestionTrigger();
        
        // Verificar game over
        this.checkGameOver();
        
        // Atualizar HUD
        this.updateHUD();
    }
    
    updatePlayer() {
        // Controles horizontais
        if (this.keys['ArrowLeft'] || this.touchControls.left) {
            this.player.velocityX = -this.player.speed;
        } else if (this.keys['ArrowRight'] || this.touchControls.right) {
            this.player.velocityX = this.player.speed;
        } else {
            this.player.velocityX *= this.friction;
        }
        
        // Aplicar gravidade
        if (!this.player.onGround) {
            this.player.velocityY += this.gravity;
        }
        
        // Atualizar posição
        this.player.x += this.player.velocityX;
        this.player.y += this.player.velocityY;
        
        // Verificar colisões com plataformas
        this.checkPlatformCollisions();
        
        // Atualizar invulnerabilidade
        if (this.player.invulnerable) {
            this.player.invulnerabilityTime--;
            if (this.player.invulnerabilityTime <= 0) {
                this.player.invulnerable = false;
            }
        }
        
        // Limitar movimento horizontal
        if (this.player.x < 0) this.player.x = 0;
    }
    
    updateCamera() {
        // Seguir o jogador
        const targetX = this.player.x - this.canvas.width / 3;
        this.camera.x += (targetX - this.camera.x) * 0.1;
        
        // Limitar câmera
        if (this.camera.x < 0) this.camera.x = 0;
    }
    
    checkPlatformCollisions() {
        this.player.onGround = false;
        
        for (let platform of this.platforms) {
            // Colisão vertical (em cima da plataforma)
            if (this.player.x < platform.x + platform.width &&
                this.player.x + this.player.width > platform.x &&
                this.player.y + this.player.height > platform.y &&
                this.player.y + this.player.height < platform.y + platform.height + 10 &&
                this.player.velocityY >= 0) {
                
                this.player.y = platform.y - this.player.height;
                this.player.velocityY = 0;
                this.player.onGround = true;
                this.player.jumpsRemaining = this.player.maxJumps;
            }
        }
    }
    
    spawnElements() {
        const config = this.levelConfig[this.currentLevel];
        
        // Spawnar itens de energia
        if (Math.random() < config.energyFreq) {
            this.spawnEnergyItem();
        }
        
        // Spawnar obstáculos
        if (Math.random() < config.obstacleFreq) {
            this.spawnObstacle();
        }
        
        // Spawnar power-ups
        if (Math.random() < config.powerUpFreq) {
            this.spawnPowerUp();
        }
    }
    
    spawnEnergyItem() {
        const types = ['solar', 'wind', 'hydro'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        this.energyItems.push({
            x: this.camera.x + this.canvas.width + Math.random() * 200,
            y: 200 + Math.random() * 200,
            width: 30,
            height: 30,
            type: type,
            value: 10,
            collected: false,
            animation: 0
        });
    }
    
    spawnObstacle() {
        const types = ['pollution', 'factory', 'waste'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        this.obstacles.push({
            x: this.camera.x + this.canvas.width + Math.random() * 100,
            y: this.groundY - 60,
            width: 40,
            height: 60,
            type: type,
            damage: 20,
            animation: 0
        });
    }
    
    spawnPowerUp() {
        const types = ['speed', 'shield', 'magnet', 'health'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        this.powerUps.push({
            x: this.camera.x + this.canvas.width + Math.random() * 150,
            y: 250 + Math.random() * 150,
            width: 25,
            height: 25,
            type: type,
            duration: 300, // frames
            collected: false,
            animation: 0
        });
    }
    
    updateEnergyItems() {
        this.energyItems = this.energyItems.filter(item => {
            item.animation += 0.1;
            
            // Remover se muito longe
            if (item.x < this.camera.x - 100) {
                return false;
            }
            
            return !item.collected;
        });
    }
    
    updateObstacles() {
        this.obstacles = this.obstacles.filter(obstacle => {
            obstacle.animation += 0.05;
            
            // Remover se muito longe
            if (obstacle.x < this.camera.x - 100) {
                return false;
            }
            
            return true;
        });
    }
    
    updatePowerUps() {
        this.powerUps = this.powerUps.filter(powerUp => {
            powerUp.animation += 0.1;
            
            // Remover se muito longe
            if (powerUp.x < this.camera.x - 100) {
                return false;
            }
            
            return !powerUp.collected;
        });
    }
    
    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.2; // gravidade
            particle.life--;
            particle.alpha = particle.life / particle.maxLife;
            
            return particle.life > 0;
        });
    }
    
    checkCollisions() {
        // Colisões com itens de energia
        this.energyItems.forEach(item => {
            if (!item.collected && this.checkCollision(this.player, item)) {
                item.collected = true;
                this.energyScore += item.value;
                this.planetHealth = Math.min(100, this.planetHealth + 2);
                this.playSound('collect');
                this.createParticles(item.x + item.width/2, item.y + item.height/2, 8, '#FFEB3B');
            }
        });
        
        // Colisões com obstáculos
        this.obstacles.forEach(obstacle => {
            if (!this.player.invulnerable && this.checkCollision(this.player, obstacle)) {
                this.takeDamage(obstacle.damage);
                this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height/2, 10, '#F44336');
            }
        });
        
        // Colisões com power-ups
        this.powerUps.forEach(powerUp => {
            if (!powerUp.collected && this.checkCollision(this.player, powerUp)) {
                powerUp.collected = true;
                this.applyPowerUp(powerUp.type);
                this.playSound('boost');
                this.createParticles(powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2, 6, '#9C27B0');
            }
        });
    }
    
    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    takeDamage(damage) {
        this.planetHealth -= damage;
        this.player.invulnerable = true;
        this.player.invulnerabilityTime = 120; // 2 segundos a 60fps
        this.playSound('wrong');
        
        if (this.planetHealth <= 0) {
            this.lives--;
            this.planetHealth = 100;
            
            if (this.lives <= 0) {
                this.gameOver();
            }
        }
    }
    
    applyPowerUp(type) {
        switch (type) {
            case 'speed':
                this.player.speed = 8;
                setTimeout(() => { this.player.speed = 5; }, 5000);
                break;
            case 'shield':
                this.player.invulnerable = true;
                this.player.invulnerabilityTime = 300;
                break;
            case 'magnet':
                // Atrair itens próximos
                this.energyItems.forEach(item => {
                    const dx = this.player.x - item.x;
                    const dy = this.player.y - item.y;
                    const distance = Math.sqrt(dx*dx + dy*dy);
                    if (distance < 150) {
                        item.x += dx * 0.1;
                        item.y += dy * 0.1;
                    }
                });
                break;
            case 'health':
                this.planetHealth = Math.min(100, this.planetHealth + 30);
                break;
        }
    }
    
    createParticles(x, y, count, color) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 30 + Math.random() * 20,
                maxLife: 50,
                alpha: 1,
                color: color,
                size: 2 + Math.random() * 4
            });
        }
    }
    
    checkLevelProgression() {
        // Avançar nível a cada 1000 pontos de energia
        const targetLevel = Math.min(this.maxLevel, Math.floor(this.energyScore / 1000) + 1);
        
        if (targetLevel > this.currentLevel) {
            this.currentLevel = targetLevel;
            this.playSound('correct');
            this.createParticles(this.player.x, this.player.y, 15, '#4CAF50');
        }
    }
    
    checkQuestionTrigger() {
        // Mostrar pergunta a cada 30 segundos (1800 frames a 60fps)
        if (this.questionTimer >= 1800) {
            this.showQuestion();
            this.questionTimer = 0;
        }
    }
    
    showQuestion() {
        this.gameState = 'question';
        this.currentQuestion = this.questions[Math.floor(Math.random() * this.questions.length)];
        this.questionAnswered = false;
        
        document.getElementById('question-text').textContent = this.currentQuestion.question;
        
        const optionsContainer = document.getElementById('question-options');
        optionsContainer.innerHTML = '';
        
        this.currentQuestion.options.forEach((option, index) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = option;
            btn.addEventListener('click', () => this.answerQuestion(index));
            optionsContainer.appendChild(btn);
        });
        
        document.getElementById('question-feedback').classList.add('hidden');
        this.showScreen('question-screen');
    }
    
    answerQuestion(selectedIndex) {
        if (this.questionAnswered) return;
        
        this.questionAnswered = true;
        const correct = selectedIndex === this.currentQuestion.correct;
        
        // Destacar resposta correta/incorreta
        const options = document.querySelectorAll('.option-btn');
        options[selectedIndex].classList.add(correct ? 'correct' : 'wrong');
        options[this.currentQuestion.correct].classList.add('correct');
        
        // Mostrar feedback
        const feedback = document.getElementById('question-feedback');
        const feedbackText = document.getElementById('feedback-text');
        
        if (correct) {
            feedbackText.textContent = `Correto! ${this.currentQuestion.explanation}`;
            this.energyScore += 50;
            this.planetHealth = Math.min(100, this.planetHealth + 10);
            this.playSound('correct');
        } else {
            feedbackText.textContent = `Incorreto. ${this.currentQuestion.explanation}`;
            this.planetHealth -= 10;
            this.playSound('wrong');
        }
        
        feedback.classList.remove('hidden');
        
        document.getElementById('continue-btn').addEventListener('click', () => {
            this.gameState = 'playing';
            this.showScreen('game-area');
            this.gameLoop();
        }, { once: true });
    }
    
    checkGameOver() {
        if (this.lives <= 0) {
            this.gameOver();
        } else if (this.currentLevel >= this.maxLevel && this.energyScore >= 5000) {
            this.gameWin();
        }
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        this.stopBackgroundMusic();
        
        document.getElementById('game-over-title').textContent = 
            this.lives <= 0 ? '💀 Planeta em Perigo!' : '🌍 Missão Completa!';
        
        document.getElementById('final-energy').textContent = this.energyScore;
        document.getElementById('final-level').textContent = this.currentLevel;
        document.getElementById('planet-status').textContent = 
            this.lives > 0 ? 'Salvo! 🌱' : 'Em Perigo! 💀';
        
        this.showScreen('game-over');
    }
    
    gameWin() {
        this.gameState = 'gameOver';
        this.stopBackgroundMusic();
        this.playSound('correct');
        
        document.getElementById('game-over-title').textContent = '🏆 Herói Ecológico!';
        document.getElementById('final-energy').textContent = this.energyScore;
        document.getElementById('final-level').textContent = this.currentLevel;
        document.getElementById('planet-status').textContent = 'Completamente Salvo! 🌍✨';
        
        this.showScreen('game-over');
    }
    
    render() {
        // Limpar canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Renderizar fundo primeiro (sem transformação de câmera)
        this.renderBackground();
        
        // Salvar contexto para transformações de câmera
        this.ctx.save();
        this.ctx.translate(-this.camera.x, -this.camera.y);
        
        // Renderizar plataformas
        this.renderPlatforms();
        
        // Renderizar elementos de fundo
        this.renderBackgroundElements();
        
        // Renderizar itens de energia
        this.renderEnergyItems();
        
        // Renderizar obstáculos
        this.renderObstacles();
        
        // Renderizar power-ups
        this.renderPowerUps();
        
        // Renderizar partículas
        this.renderParticles();
        
        // Renderizar jogador
        this.renderPlayer();
        
        // Restaurar contexto
        this.ctx.restore();
        
        // Renderizar informações de debug no canvas
        this.renderDebugInfo();
        
        // Debug: mostrar informações na tela
        if (this.gameTime % 60 === 0) { // A cada segundo
            console.log('Render - Player:', this.player.x, this.player.y, 'Platforms:', this.platforms.length, 'Energy:', this.energyItems.length);
        }
    }
    
    renderDebugInfo() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(10, 10, 300, 120);
        
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '14px Arial';
        this.ctx.fillText(`Player: (${Math.round(this.player.x)}, ${Math.round(this.player.y)})`, 20, 30);
        this.ctx.fillText(`Camera: (${Math.round(this.camera.x)}, ${Math.round(this.camera.y)})`, 20, 50);
        this.ctx.fillText(`OnGround: ${this.player.onGround}`, 20, 70);
        this.ctx.fillText(`Platforms: ${this.platforms.length}`, 20, 90);
        this.ctx.fillText(`Energy Items: ${this.energyItems.length}`, 20, 110);
    }
    
    renderBackground() {
        // Gradiente de céu
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.7, '#98FB98');
        gradient.addColorStop(1, '#8FBC8F');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(this.camera.x, this.camera.y, this.canvas.width, this.canvas.height);
        
        // Sol
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.arc(this.camera.x + this.canvas.width - 100, this.camera.y + 100, 40, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    renderPlatforms() {
        this.platforms.forEach(platform => {
            if (platform.type === 'ground') {
                this.ctx.fillStyle = '#2E7D32'; // Verde escuro para o chão
            } else {
                this.ctx.fillStyle = '#5D4037'; // Marrom para plataformas
            }
            
            // Adicionar borda para melhor visibilidade
            this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            this.ctx.strokeStyle = '#1B5E20';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
        });
        
        // Debug: mostrar primeira plataforma
        if (this.platforms.length > 0 && this.gameTime % 120 === 0) {
            console.log('Primeira plataforma:', this.platforms[0]);
        }
    }
    
    renderBackgroundElements() {
        this.backgroundElements.forEach(element => {
            this.ctx.save();
            this.ctx.translate(element.x, element.y);
            
            switch (element.type) {
                case 'tree':
                    this.ctx.fillStyle = '#8D6E63';
                    this.ctx.fillRect(-5, -element.size, 10, element.size);
                    this.ctx.fillStyle = '#4CAF50';
                    this.ctx.beginPath();
                    this.ctx.arc(0, -element.size, element.size/2, 0, Math.PI * 2);
                    this.ctx.fill();
                    break;
                case 'solar':
                    this.ctx.fillStyle = '#1976D2';
                    this.ctx.fillRect(-element.size/2, -element.size/2, element.size, element.size/3);
                    this.ctx.fillStyle = '#FFD700';
                    this.ctx.fillRect(-element.size/2 + 2, -element.size/2 + 2, element.size - 4, element.size/3 - 4);
                    break;
                case 'wind':
                    this.ctx.strokeStyle = '#757575';
                    this.ctx.lineWidth = 3;
                    this.ctx.beginPath();
                    this.ctx.moveTo(0, 0);
                    this.ctx.lineTo(0, -element.size);
                    this.ctx.stroke();
                    
                    this.ctx.fillStyle = '#FFFFFF';
                    for (let i = 0; i < 3; i++) {
                        const angle = (i * Math.PI * 2 / 3) + this.gameTime * 0.1;
                        const x = Math.cos(angle) * element.size/3;
                        const y = Math.sin(angle) * element.size/3 - element.size;
                        this.ctx.fillRect(x - 2, y - 10, 4, 20);
                    }
                    break;
            }
            
            this.ctx.restore();
        });
    }
    
    renderPlayer() {
        this.ctx.save();
        
        // Efeito de invulnerabilidade
        if (this.player.invulnerable && Math.floor(this.gameTime / 10) % 2) {
            this.ctx.globalAlpha = 0.5;
        }
        
        // Corpo do jogador com cor mais visível
        this.ctx.fillStyle = '#1976D2'; // Azul mais escuro
        this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Borda do corpo para melhor visibilidade
        this.ctx.strokeStyle = '#0D47A1';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Cabeça
        this.ctx.fillStyle = '#FF9800'; // Laranja
        this.ctx.beginPath();
        this.ctx.arc(this.player.x + this.player.width/2, this.player.y - 10, 8, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Borda da cabeça
        this.ctx.strokeStyle = '#E65100';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
        
        // Olhos
        this.ctx.fillStyle = '#000';
        this.ctx.beginPath();
        this.ctx.arc(this.player.x + this.player.width/2 - 3, this.player.y - 12, 2, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(this.player.x + this.player.width/2 + 3, this.player.y - 12, 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Debug: mostrar posição do jogador
        if (this.gameTime % 60 === 0) {
            console.log('Player position:', this.player.x, this.player.y, 'onGround:', this.player.onGround);
        }
        
        this.ctx.restore();
    }
    
    renderEnergyItems() {
        this.energyItems.forEach(item => {
            if (item.collected) return;
            
            this.ctx.save();
            this.ctx.translate(item.x + item.width/2, item.y + item.height/2);
            this.ctx.rotate(item.animation);
            this.ctx.scale(1 + Math.sin(item.animation * 3) * 0.1, 1 + Math.sin(item.animation * 3) * 0.1);
            
            switch (item.type) {
                case 'solar':
                    this.ctx.fillStyle = '#FFD700';
                    this.ctx.fillRect(-item.width/2, -item.height/2, item.width, item.height);
                    this.ctx.fillStyle = '#FF8F00';
                    for (let i = 0; i < 8; i++) {
                        const angle = (i * Math.PI / 4);
                        const x = Math.cos(angle) * item.width/2;
                        const y = Math.sin(angle) * item.height/2;
                        this.ctx.fillRect(x - 1, y - 8, 2, 16);
                    }
                    break;
                case 'wind':
                    this.ctx.fillStyle = '#E3F2FD';
                    this.ctx.beginPath();
                    this.ctx.arc(0, 0, item.width/2, 0, Math.PI * 2);
                    this.ctx.fill();
                    this.ctx.strokeStyle = '#2196F3';
                    this.ctx.lineWidth = 2;
                    this.ctx.stroke();
                    break;
                case 'hydro':
                    this.ctx.fillStyle = '#03A9F4';
                    this.ctx.beginPath();
                    this.ctx.arc(0, -item.height/4, item.width/3, 0, Math.PI * 2);
                    this.ctx.arc(-item.width/4, item.height/4, item.width/4, 0, Math.PI * 2);
                    this.ctx.arc(item.width/4, item.height/4, item.width/4, 0, Math.PI * 2);
                    this.ctx.fill();
                    break;
            }
            
            this.ctx.restore();
        });
    }
    
    renderObstacles() {
        this.obstacles.forEach(obstacle => {
            this.ctx.save();
            this.ctx.translate(obstacle.x + obstacle.width/2, obstacle.y + obstacle.height/2);
            
            switch (obstacle.type) {
                case 'pollution':
                    this.ctx.fillStyle = '#424242';
                    this.ctx.fillRect(-obstacle.width/2, -obstacle.height/2, obstacle.width, obstacle.height);
                    
                    // Fumaça
                    this.ctx.fillStyle = '#757575';
                    for (let i = 0; i < 3; i++) {
                        const x = (i - 1) * 8;
                        const y = -obstacle.height/2 - 10 - i * 5;
                        this.ctx.beginPath();
                        this.ctx.arc(x, y, 4 + i, 0, Math.PI * 2);
                        this.ctx.fill();
                    }
                    break;
                case 'factory':
                    this.ctx.fillStyle = '#616161';
                    this.ctx.fillRect(-obstacle.width/2, -obstacle.height/2, obstacle.width, obstacle.height);
                    
                    this.ctx.fillStyle = '#F44336';
                    this.ctx.fillRect(-obstacle.width/2 + 5, -obstacle.height/2 + 5, obstacle.width - 10, 10);
                    break;
                case 'waste':
                    this.ctx.fillStyle = '#8D6E63';
                    this.ctx.fillRect(-obstacle.width/2, -obstacle.height/2, obstacle.width, obstacle.height);
                    
                    this.ctx.fillStyle = '#4CAF50';
                    this.ctx.fillRect(-obstacle.width/2 + 2, -obstacle.height/2 + 2, obstacle.width - 4, obstacle.height - 4);
                    break;
            }
            
            this.ctx.restore();
        });
    }
    
    renderPowerUps() {
        this.powerUps.forEach(powerUp => {
            if (powerUp.collected) return;
            
            this.ctx.save();
            this.ctx.translate(powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2);
            this.ctx.rotate(powerUp.animation);
            this.ctx.scale(1 + Math.sin(powerUp.animation * 4) * 0.2, 1 + Math.sin(powerUp.animation * 4) * 0.2);
            
            // Base do power-up
            this.ctx.fillStyle = '#9C27B0';
            this.ctx.beginPath();
            this.ctx.arc(0, 0, powerUp.width/2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Ícone específico
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.font = '16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            
            switch (powerUp.type) {
                case 'speed':
                    this.ctx.fillText('⚡', 0, 0);
                    break;
                case 'shield':
                    this.ctx.fillText('🛡️', 0, 0);
                    break;
                case 'magnet':
                    this.ctx.fillText('🧲', 0, 0);
                    break;
                case 'health':
                    this.ctx.fillText('❤️', 0, 0);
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
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    }
    
    updateHUD() {
        document.getElementById('energy-score').textContent = this.energy;
        document.getElementById('current-level').textContent = this.level;
        document.getElementById('lives-count').textContent = this.lives;
        
        const healthFill = document.getElementById('health-fill');
        healthFill.style.width = `${this.planetHealth}%`;
        
        if (this.planetHealth > 70) {
            healthFill.style.background = 'linear-gradient(90deg, #4CAF50, #8BC34A)';
        } else if (this.planetHealth > 30) {
            healthFill.style.background = 'linear-gradient(90deg, #FF9800, #FFC107)';
        } else {
            healthFill.style.background = 'linear-gradient(90deg, #F44336, #FF5722)';
        }
    }
    
    resizeCanvas() {
        const gameArea = document.getElementById('game-area');
        const hud = document.getElementById('game-hud');
        const touchControls = document.getElementById('touch-controls');
        
        this.canvas.width = gameArea.clientWidth;
        this.canvas.height = gameArea.clientHeight - hud.clientHeight - (touchControls.style.display === 'flex' ? 120 : 0);
        
        // Atualizar groundY baseado na altura do canvas
        this.groundY = this.canvas.height - 100;
    }
    
    toggleAudio() {
        this.audioEnabled = !this.audioEnabled;
        const btn = document.getElementById('audio-toggle');
        btn.textContent = this.audioEnabled ? '🔊 Som: ON' : '🔇 Som: OFF';
        
        if (this.audioUnified) {
            if (this.audioEnabled) {
                this.audioUnified.resume();
                this.startBackgroundMusic();
            } else {
                this.audioUnified.stopMusic(this.gameId);
            }
        }
    }
    
    startBackgroundMusic() {
        if (this.audioEnabled && this.audioUnified) {
            this.audioUnified.playMusic('background', true, 0.3, this.gameId);
        }
    }
    
    stopBackgroundMusic() {
        if (this.audioUnified) {
            this.audioUnified.stopMusic(this.gameId);
        }
    }
    
    playSound(soundName) {
        if (this.audioEnabled && this.audioUnified) {
            const soundMap = {
                'collect': 'collect',
                'correct': 'correct',
                'wrong': 'wrong',
                'jump': 'jump',
                'boost': 'jump' // Usar som de pulo como boost
            };
            
            const mappedSound = soundMap[soundName] || soundName;
            this.audioUnified.playSound(mappedSound, 1.0, this.gameId);
        }
    }
}

// Inicializar jogo quando a página carregar
document.addEventListener('DOMContentLoaded', async () => {
    const game = new EcoEnergyAdventure();
    
    // Aguardar um pouco para garantir que todos os scripts foram carregados
    setTimeout(async () => {
        await game.initializeGame();
    }, 100);
});