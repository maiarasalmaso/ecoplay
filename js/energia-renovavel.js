// Jogo de Plataforma - EcoHerói: Aventura da Energia Renovável
// Debug: 2025-01-01 22:45 - Verificando metas progressivas
class EcoHeroGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameState = 'menu'; // menu, playing, paused, win
        
        // Sistema de áudio
        this.audioEnabled = true;
        this.audioInitialized = false;
        
        // Configurações do jogo
        this.gravity = 0.4; // Gravidade reduzida para pulos mais longos
        this.friction = 0.85; // Atrito aumentado para melhor controle
        this.jumpPower = 14; // Altura de salto reduzida para melhor jogabilidade
        this.moveSpeed = 4; // Movimento mais controlado
        
        // Sistema de vidas e câmera
        this.lives = 3;
        this.maxLives = 3;
        this.camera = { x: 0, y: 0 };
        this.worldWidth = 3200000; // Mapa 1000x maior // Mundo 4x maior que a tela
        this.autoScroll = true;
        this.scrollSpeed = 1;
        
        // Efeitos visuais
        this.deathEffects = [];
        
        // Sistema de escudo
        this.shield = {
            active: false,
            count: 0,
            maxCount: 3,
            duration: 5000, // 5 segundos
            timer: 0
        };
        
        // Sistema de dificuldade progressiva
        this.difficulty = {
            level: 1,
            enemySpeed: 1,
            spawnRate: 0.02,
            maxEnemies: 3
        };
        
        // Sistema de progressão dinâmica
        this.progression = {
            currentLevel: 1,
            totalScore: 0,
            levelGoals: {
                energyTarget: 15,      // Meta inicial de energia por nível
                timeLimit: 120,        // Tempo limite inicial em segundos
                comboTarget: 3,        // Meta inicial de combo
                survivalTime: 30       // Tempo inicial de sobrevivência
            },
            multipliers: {
                energy: 1.15,          // Multiplicador mais suave para energia
                time: 0.95,            // Redução mais gradual do tempo
                combo: 1.15,           // Aumento mais gradual do combo
                survival: 1.2          // Aumento mais gradual da sobrevivência
            },
            achievements: [],
            milestones: [10, 25, 50, 100, 200, 500], // Níveis especiais
            rewards: {
                extraLife: false,
                shieldBonus: false,
                timeBonus: false
            }
        };
        
        // Inicializar arrays de itens
        this.shieldItems = [];
        this.lastSpawnX = 0;
        this.difficultyTimer = 0;
        
        // Sistema de vidas
        this.lives = 3;
        this.maxLives = 3;
        
        // Estatísticas do jogo
        this.gameStartTime = Date.now();
        this.totalEnergyCollected = 0;
        
        // Sistema de câmera
        this.camera = {
            x: 0,
            y: 0
        };
        
        // Pontuação
        this.energyCollected = {
            solar: 0,
            wind: 0,
            hydro: 0
        };
        
        this.currentLevel = 1;
        this.maxLevel = Infinity; // Jogo infinito!
        this.totalEnergyNeeded = 15; // Total de energia para completar o jogo
        
        // Sistema de progressão infinita
        this.infiniteMode = true;
        this.baseDifficulty = 1;
        this.difficultyMultiplier = 0.15; // Aumenta 15% a cada nível
        this.baseEnergyGoal = { solar: 2, wind: 2, hydro: 1 }; // Meta base do nível 1
        
        // Configurações de níveis
        this.levelConfigs = {
            1: {
                name: "Iniciante Verde",
                description: "Aprenda os básicos da energia renovável!",
                energyGoal: { solar: 2, wind: 2, hydro: 1 },
                platformSpeed: 0,
                obstacles: [],
                timeLimit: null,
                reward: "Descobridor de Energia",
                educationalFocus: "Introdução às energias renováveis",
                objectives: {
                    primary: "Colete 5 itens de energia renovável",
                    secondary: [
                        { description: "Complete sem cair", points: 100, achieved: false },
                        { description: "Colete pelo menos 1 de cada tipo", points: 150, achieved: false },
                        { description: "Explore todas as plataformas", points: 100, achieved: false }
                    ]
                },
                basePoints: 300,
                perfectTimeBonus: 200
            },
            2: {
                name: "Explorador Solar",
                description: "Domine a energia do sol!",
                energyGoal: { solar: 4, wind: 2, hydro: 2 },
                platformSpeed: 1,
                obstacles: ['movingPlatforms'],
                timeLimit: 120,
                reward: "Especialista Solar",
                educationalFocus: "Energia solar e painéis fotovoltaicos",
                objectives: {
                    primary: "Foque na coleta de energia solar",
                    secondary: [
                        { description: "Colete 4+ energia solar", points: 200, achieved: false },
                        { description: "Use plataformas móveis 3+ vezes", points: 150, achieved: false },
                        { description: "Complete em menos de 90s", points: 250, achieved: false }
                    ]
                },
                basePoints: 500,
                perfectTimeBonus: 300
            },
            3: {
                name: "Mestre dos Ventos",
                description: "Capture a força do vento!",
                energyGoal: { solar: 3, wind: 5, hydro: 2 },
                platformSpeed: 1.5,
                obstacles: ['movingPlatforms', 'windGusts'],
                timeLimit: 100,
                reward: "Guardião Eólico",
                educationalFocus: "Energia eólica e turbinas",
                objectives: {
                    primary: "Domine a energia eólica",
                    secondary: [
                        { description: "Colete 5+ energia eólica", points: 250, achieved: false },
                        { description: "Evite rajadas de vento", points: 200, achieved: false },
                        { description: "Mantenha combo de 5+ coletas", points: 300, achieved: false }
                    ]
                },
                basePoints: 700,
                perfectTimeBonus: 400
            },
            4: {
                name: "Guardião das Águas",
                description: "Aproveite o poder da água!",
                energyGoal: { solar: 3, wind: 3, hydro: 6 },
                platformSpeed: 2,
                obstacles: ['movingPlatforms', 'windGusts', 'waterCurrent'],
                timeLimit: 90,
                reward: "Protetor Hidrelétrico",
                educationalFocus: "Energia hidrelétrica e sustentabilidade",
                objectives: {
                    primary: "Aproveite o poder da água",
                    secondary: [
                        { description: "Colete 6+ energia hidrelétrica", points: 300, achieved: false },
                        { description: "Navegue correntes de água", points: 250, achieved: false },
                        { description: "Equilibre todos os tipos de energia", points: 350, achieved: false }
                    ]
                },
                basePoints: 900,
                perfectTimeBonus: 500
            },
            5: {
                name: "EcoHerói Supremo",
                description: "Domine todas as energias renováveis!",
                energyGoal: { solar: 5, wind: 5, hydro: 5 },
                platformSpeed: 2.5,
                obstacles: ['movingPlatforms', 'windGusts', 'waterCurrent', 'energyStorms'],
                timeLimit: 80,
                reward: "Campeão da Sustentabilidade",
                educationalFocus: "Integração de todas as energias renováveis",
                objectives: {
                    primary: "Torne-se o EcoHerói Supremo",
                    secondary: [
                        { description: "Colete exatamente 5 de cada tipo", points: 500, achieved: false },
                        { description: "Sobreviva a tempestades de energia", points: 400, achieved: false },
                        { description: "Complete em tempo perfeito", points: 600, achieved: false }
                    ]
                },
                basePoints: 1200,
                perfectTimeBonus: 800
            }
        };
        
        this.levelStartTime = 0;
        this.levelScore = 0;
        this.achievements = [];
        this.movingPlatforms = [];
        this.timeWarningPlayed = false;
        
        // Sistema de objetivos e estatísticas
        this.currentObjectives = null;
        this.platformsUsed = new Set();
        this.fallCount = 0;
        this.perfectRun = true;
        this.lastCollectTime = 0;
        this.totalScore = 0;
        
        // Inicializar elementos do jogo
        this.initializePlayer();
        this.initializePlatforms();
        this.initializeEnergyItems();
        this.initializeControls();
        this.initializeUI();
        
        // Informações educativas sobre energia
        this.energyInfo = {
            solar: {
                title: "🌞 Energia Solar",
                description: "A energia solar vem do sol! Os painéis solares capturam a luz do sol e transformam em eletricidade limpa para nossas casas. É uma energia renovável que nunca acaba!",
                facts: [
                    "O sol produz energia há bilhões de anos",
                    "Painéis solares podem durar mais de 25 anos",
                    "A energia solar não produz poluição"
                ]
            },
            wind: {
                title: "💨 Energia Eólica", 
                description: "A energia eólica vem do vento! As turbinas eólicas giram com o vento e geram eletricidade sem poluir o ar. O vento é uma fonte de energia que nunca para!",
                facts: [
                    "Uma turbina eólica pode alimentar 300 casas",
                    "O vento é causado pelo aquecimento do sol",
                    "Energia eólica não produz gases poluentes"
                ]
            },
            hydro: {
                title: "💧 Energia Hidrelétrica",
                description: "A energia hidrelétrica vem da água! A força da água em movimento gira turbinas que produzem energia limpa. A água é um recurso renovável da natureza!",
                facts: [
                    "A água move turbinas gigantes para gerar energia",
                    "Hidrelétricas podem funcionar por mais de 100 anos",
                    "A água usada volta para a natureza limpa"
                ]
            }
        };
        
        // Conteúdo educativo detalhado por nível
        this.educationalContent = {
            1: {
                title: "Bem-vindo ao Mundo da Energia Renovável!",
                content: [
                    "🌍 As energias renováveis são fontes de energia que nunca se esgotam!",
                    "☀️ O sol brilha todos os dias e nos dá energia solar gratuita",
                    "💨 O vento sopra e pode mover turbinas para gerar eletricidade",
                    "💧 A água dos rios pode ser usada para produzir energia limpa",
                    "🌱 Usar energia renovável ajuda a proteger nosso planeta!"
                ],
                quiz: {
                    question: "Qual energia vem do sol?",
                    options: ["Energia Solar", "Energia Eólica", "Energia Nuclear"],
                    correct: 0
                }
            },
            2: {
                title: "Energia Solar: O Poder do Sol",
                content: [
                    "🌞 O sol é uma estrela gigante que produz energia há bilhões de anos",
                    "📱 Painéis solares transformam luz solar em eletricidade",
                    "🏠 Casas com painéis solares podem produzir sua própria energia",
                    "🔋 A energia solar pode ser armazenada em baterias",
                    "🌍 Países ensolarados como o Brasil são ideais para energia solar"
                ],
                quiz: {
                    question: "O que os painéis solares fazem?",
                    options: ["Esquentam a água", "Transformam luz em eletricidade", "Fazem sombra"],
                    correct: 1
                }
            },
            3: {
                title: "Energia Eólica: A Força do Vento",
                content: [
                    "💨 O vento é criado pelo aquecimento desigual da Terra pelo sol",
                    "🌪️ Turbinas eólicas são como cata-ventos gigantes",
                    "⚡ Uma única turbina pode alimentar centenas de casas",
                    "🏔️ Ventos mais fortes em montanhas e oceanos geram mais energia",
                    "🦅 Turbinas modernas são projetadas para proteger pássaros"
                ],
                quiz: {
                    question: "O que faz as turbinas eólicas girarem?",
                    options: ["Eletricidade", "Vento", "Água"],
                    correct: 1
                }
            },
            4: {
                title: "Energia Hidrelétrica: O Poder da Água",
                content: [
                    "💧 A água em movimento tem muita energia cinética",
                    "🏔️ Represas armazenam água em lugares altos",
                    "⚡ Quando a água desce, ela gira turbinas que geram eletricidade",
                    "🐟 Escadas para peixes ajudam a vida aquática",
                    "🌊 Energia das marés também pode gerar eletricidade"
                ],
                quiz: {
                    question: "Como a água gera eletricidade?",
                    options: ["Evaporando", "Girando turbinas", "Congelando"],
                    correct: 1
                }
            },
            5: {
                title: "Futuro Sustentável: Integrando Todas as Energias",
                content: [
                    "🌍 Um futuro sustentável usa todas as energias renováveis juntas",
                    "🔄 Redes inteligentes distribuem energia de várias fontes",
                    "🚗 Carros elétricos usam energia limpa para se mover",
                    "🏭 Fábricas podem funcionar 100% com energia renovável",
                    "👨‍👩‍👧‍👦 Cada pessoa pode ajudar usando energia de forma consciente"
                ],
                quiz: {
                    question: "O que é um futuro sustentável?",
                    options: ["Usar só petróleo", "Misturar energias renováveis", "Não usar energia"],
                    correct: 1
                }
            }
        };
        
        // Dicas educativas que aparecem durante o jogo
        this.educationalTips = [
            "💡 Dica: Desligue as luzes quando sair do quarto para economizar energia!",
            "🌱 Dica: Plantas ajudam a limpar o ar que respiramos!",
            "♻️ Dica: Reciclar ajuda a proteger o meio ambiente!",
            "🚲 Dica: Andar de bicicleta não polui o ar!",
            "💧 Dica: Feche a torneira enquanto escova os dentes!",
            "🌍 Dica: Energias renováveis ajudam a cuidar do nosso planeta!"
        ];
        
        this.currentTipIndex = 0;
        this.tipTimer = 0;
        
        // Iniciar loop do jogo
        this.gameLoop();
    }
    
    initializePlayer() {
        this.player = {
            x: 50,
            y: 330, // Posicionado corretamente no chão (370 - 40 = 330)
            width: 40,
            height: 40,
            velocityX: 0,
            velocityY: 0,
            onGround: true, // Começa no chão
            color: '#FF6B6B',
            emoji: '🦸‍♂️',
            jumpsRemaining: 5, // Permite múltiplos pulos no ar
            maxJumps: 5
        };
    }
    
    initializePlatforms() {
        this.platforms = [];
        this.deathZones = [];
        this.enemies = [];
        this.visualHoles = []; // Buracos visuais com sombras (sem colisão)
        this.windZones = []; // Zonas de vento que empurram o jogador
        
        // Gerar plataformas dinamicamente ao longo do mapa expandido
        this.generateDynamicPlatforms();
    }
    
    generateDynamicPlatforms() {
        const sectionWidth = 300; // Largura de cada seção reduzida para aproximar elementos
        const totalSections = Math.floor(this.worldWidth / sectionWidth);
        
        // Garantir plataforma inicial onde o jogador começa
        this.platforms.push({
            x: 0,
            y: 370,
            width: 300, // Plataforma inicial maior para garantir estabilidade
            height: 30,
            color: '#4A7C59'
        });
        
        for (let section = 0; section < totalSections; section++) {
            const sectionStartX = section * sectionWidth;
            
            // Pular a primeira seção já que criamos a plataforma inicial
            if (section === 0) continue;
            
            // Plataforma do chão para cada seção
            if (Math.random() > 0.1) { // 90% chance de ter plataforma do chão
                const groundWidth = 150 + Math.random() * 200;
                this.platforms.push({
                    x: sectionStartX + Math.random() * (sectionWidth - groundWidth),
                    y: 370,
                    width: groundWidth,
                    height: 30,
                    color: '#4A7C59'
                });
            }
            
            // Plataformas no ar para cada seção
            const numAirPlatforms = Math.floor(Math.random() * 3) + 1; // 1-3 plataformas no ar
            for (let i = 0; i < numAirPlatforms; i++) {
                const airWidth = 80 + Math.random() * 120;
                const isUnstable = Math.random() < 0.25; // 25% chance de ser instável
                
                this.platforms.push({
                    x: sectionStartX + Math.random() * (sectionWidth - airWidth),
                    y: 150 + Math.random() * 170, // Entre y=150 e y=320
                    width: airWidth,
                    height: 20,
                    color: isUnstable ? '#CD853F' : '#228B22', // Cor diferente para plataformas instáveis
                    unstable: isUnstable,
                    collapseTimer: 0,
                    collapsing: false,
                    originalY: 0 // Será definido quando necessário
                });
            }
            
            // Buracos visuais com sombras (apenas decorativos, sem colisão mortal)
            if (Math.random() > 0.4) { // 60% chance de ter buraco visual
                this.visualHoles = this.visualHoles || [];
                this.visualHoles.push({
                    x: sectionStartX + Math.random() * (sectionWidth - 80),
                    y: 370,
                    width: 80,
                    height: 30,
                    type: 'visual'
                });
            }
            
            // Inimigos ocasionais
            if (Math.random() > 0.6) { // 40% chance de ter inimigo
                const enemyX = sectionStartX + Math.random() * (sectionWidth - 30);
                this.enemies.push({
                    x: enemyX,
                    y: 340,
                    width: 30,
                    height: 30,
                    velocityX: (Math.random() > 0.5 ? 1 : -1) * (1 + Math.random() * 2),
                    color: '#FF4444',
                    type: 'walker',
                    minX: Math.max(0, enemyX - 100),
                    maxX: Math.min(this.worldWidth, enemyX + 100)
                });
            }

            // Obstáculos voadores no céu
            if (Math.random() > 0.7) { // 30% chance de ter obstáculo voador
                const flyerX = sectionStartX + Math.random() * (sectionWidth - 40);
                const flyerY = 100 + Math.random() * 150; // Entre y=100 e y=250
                const flyerType = Math.random() > 0.5 ? 'bird' : 'drone';
                
                this.enemies.push({
                    x: flyerX,
                    y: flyerY,
                    width: flyerType === 'bird' ? 25 : 35,
                    height: flyerType === 'bird' ? 20 : 25,
                    velocityX: (Math.random() > 0.5 ? 1 : -1) * (2 + Math.random() * 3),
                    velocityY: Math.sin(Date.now() * 0.001) * 0.5, // Movimento ondulante
                    color: flyerType === 'bird' ? '#8B4513' : '#666666',
                    type: flyerType,
                    minX: Math.max(0, flyerX - 200),
                    maxX: Math.min(this.worldWidth, flyerX + 200),
                    originalY: flyerY,
                    waveOffset: Math.random() * Math.PI * 2
                });
            }

            // Espinhos nas plataformas
            if (Math.random() > 0.8) { // 20% chance de ter espinhos
                const spikeX = sectionStartX + Math.random() * (sectionWidth - 60);
                this.enemies.push({
                    x: spikeX,
                    y: 340, // Na altura das plataformas
                    width: 60,
                    height: 20,
                    velocityX: 0,
                    velocityY: 0,
                    color: '#8B0000',
                    type: 'spikes',
                    static: true
                });
            }
            
            // Adicionar zonas de vento ocasionalmente
            if (Math.random() > 0.85) { // 15% chance de ter zona de vento
                const windX = sectionStartX + Math.random() * (sectionWidth - 100);
                const windDirection = Math.random() > 0.5 ? 1 : -1; // Direção aleatória
                this.windZones.push({
                    x: windX,
                    y: 200, // Altura média do ar
                    width: 100,
                    height: 200,
                    force: windDirection * 0.8, // Força do vento aumentada
                    direction: windDirection,
                    particles: [], // Partículas visuais
                    particleTimer: 0
                });
            }
        }
    }
    
    initializeEnergyItems() {
        this.energyItems = [
            // Energia Solar (☀️)
            { x: 180, y: 280, type: 'solar', emoji: '☀️', collected: false },
            { x: 330, y: 230, type: 'solar', emoji: '☀️', collected: false },
            { x: 480, y: 180, type: 'solar', emoji: '☀️', collected: false },
            { x: 630, y: 130, type: 'solar', emoji: '☀️', collected: false },
            { x: 230, y: 80, type: 'solar', emoji: '☀️', collected: false },
            
            // Energia Eólica (💨)
            { x: 120, y: 200, type: 'wind', emoji: '💨', collected: false },
            { x: 350, y: 150, type: 'wind', emoji: '💨', collected: false },
            { x: 500, y: 100, type: 'wind', emoji: '💨', collected: false },
            { x: 650, y: 50, type: 'wind', emoji: '💨', collected: false },
            { x: 430, y: 30, type: 'wind', emoji: '💨', collected: false },
            
            // Energia Hidrelétrica (💧)
            { x: 80, y: 330, type: 'hydro', emoji: '💧', collected: false },
            { x: 270, y: 300, type: 'hydro', emoji: '💧', collected: false },
            { x: 420, y: 250, type: 'hydro', emoji: '💧', collected: false },
            { x: 570, y: 200, type: 'hydro', emoji: '💧', collected: false },
            { x: 720, y: 150, type: 'hydro', emoji: '💧', collected: false }
        ];
    }
    
    initializeControls() {
        this.keys = {};
        
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            
            // Prevenir scroll da página
            if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        // Controles touch para dispositivos móveis
        this.initializeTouchControls();
    }
    
    initializeTouchControls() {
        const leftBtn = document.getElementById('leftBtn');
        const rightBtn = document.getElementById('rightBtn');
        const jumpBtn = document.getElementById('jumpBtn');
        
        // Botão esquerda
        leftBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys['ArrowLeft'] = true;
        });
        leftBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys['ArrowLeft'] = false;
        });
        
        // Botão direita
        rightBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys['ArrowRight'] = true;
        });
        rightBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys['ArrowRight'] = false;
        });
        
        // Botão pular
        jumpBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.keys['ArrowUp'] = true;
        });
        jumpBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.keys['ArrowUp'] = false;
        });
        
        // Prevenir comportamentos padrão do touch
        document.addEventListener('touchmove', (e) => {
            e.preventDefault();
        }, { passive: false });
    }
    
    initializeUI() {
        // Botões da tela inicial
        document.getElementById('startBtn').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('instructionsBtn').addEventListener('click', () => {
            this.showInstructions();
        });
        
        document.getElementById('backToMenuBtn').addEventListener('click', () => {
            this.showMainMenu();
        });
        
        // Botões do jogo
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.pauseGame();
        });
        
        document.getElementById('resumeBtn').addEventListener('click', () => {
            this.resumeGame();
        });
        
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restartGame();
        });
        
        document.getElementById('mainMenuBtn').addEventListener('click', () => {
            this.showMainMenu();
        });
        
        // Botões da tela de vitória
        document.getElementById('playAgainBtn').addEventListener('click', () => {
            this.restartGame();
        });
        
        document.getElementById('backToMenuBtn2').addEventListener('click', () => {
            this.showMainMenu();
        });
        
        // Botão de fechar informações
        document.getElementById('closeInfoBtn').addEventListener('click', () => {
            this.hideEnergyInfo();
        });
    }
    
    startGame() {
        this.gameState = 'playing';
        this.showScreen('gameScreen');
        
        // Reinicializar estatísticas
        this.gameStartTime = Date.now();
        this.totalEnergyCollected = 0;
        
        this.initializeLevel(this.currentLevel);
    }
    
    initializeLevel(levelNumber) {
        console.log('=== INITIALIZE LEVEL DEBUG ===');
        console.log('Level Number recebido:', levelNumber);
        console.log('Current Level antes:', this.currentLevel);
        
        // Sempre usar configuração dinâmica para garantir que as metas aumentem progressivamente
        const config = this.generateDynamicLevelConfig(levelNumber);
        console.log('Config do nível:', config);
        if (!config) return;
        
        this.levelStartTime = Date.now();
        this.levelScore = 0;
        
        // Reset energia coletada
        this.energyCollected = { solar: 0, wind: 0, hydro: 0 };
        
        // Reset aviso de tempo
        this.timeWarningPlayed = false;
        
        // Inicializar objetivos do nível
        this.initializeLevelObjectives(config);
        
        // Atualizar UI do nível com a nova meta
        console.log('Chamando updateLevelUI...');
        this.updateLevelUI(levelNumber);
        
        // Som de início de nível
        if (this.audioEnabled && window.audioManager) {
            window.audioManager.playSound('levelStart', 0.5);
        }
        
        // Configurar plataformas móveis baseado no nível
        this.setupMovingPlatforms(config);
        
        // Reposicionar itens de energia baseado nos objetivos do nível
        this.setupLevelEnergyItems(config);
        
        // Reset posição do jogador
        this.resetPlayerPosition();
        
        // Mostrar informações do nível
        this.showLevelIntro(config);
        
        console.log('=== FIM INITIALIZE LEVEL DEBUG ===');
    }

    generateDynamicLevelConfig(levelNumber) {
        console.log('=== GENERATE DYNAMIC LEVEL CONFIG DEBUG ===');
        console.log('Level Number:', levelNumber);
        
        // Usar metas dinâmicas da progressão
        const goals = this.progression.levelGoals;
        console.log('Goals da progressão:', goals);
        
        // Calcular dificuldade progressiva com crescimento mais gradativo
        const difficultyFactor = 1 + (levelNumber - 1) * this.difficultyMultiplier;
        
        // Usar metas dinâmicas atualizadas pela progressão
        const totalEnergyGoal = goals.energyTarget;
        
        // Distribuição mais equilibrada e variada das energias
        // Agora as metas individuais também crescem progressivamente
        let solarGoal, windGoal, hydroGoal;
        
        // Calcular metas base progressivas para cada tipo de energia
        const baseEnergyPerType = Math.floor(totalEnergyGoal / 3); // Base igual para todos
        const extraEnergy = totalEnergyGoal - (baseEnergyPerType * 3); // Energia extra para distribuir
        
        // Variar a distribuição baseada no nível para mais diversidade
        const distributionPattern = levelNumber % 4;
        switch (distributionPattern) {
            case 0: // Distribuição equilibrada
                solarGoal = baseEnergyPerType + Math.floor(extraEnergy * 0.4);
                windGoal = baseEnergyPerType + Math.floor(extraEnergy * 0.4);
                hydroGoal = baseEnergyPerType + Math.ceil(extraEnergy * 0.2);
                break;
            case 1: // Foco em solar
                solarGoal = baseEnergyPerType + Math.ceil(extraEnergy * 0.6);
                windGoal = baseEnergyPerType + Math.floor(extraEnergy * 0.2);
                hydroGoal = baseEnergyPerType + Math.floor(extraEnergy * 0.2);
                break;
            case 2: // Foco em eólica
                solarGoal = baseEnergyPerType + Math.floor(extraEnergy * 0.2);
                windGoal = baseEnergyPerType + Math.ceil(extraEnergy * 0.6);
                hydroGoal = baseEnergyPerType + Math.floor(extraEnergy * 0.2);
                break;
            case 3: // Foco em hidrelétrica
                solarGoal = baseEnergyPerType + Math.floor(extraEnergy * 0.2);
                windGoal = baseEnergyPerType + Math.floor(extraEnergy * 0.2);
                hydroGoal = baseEnergyPerType + Math.ceil(extraEnergy * 0.6);
                break;
        }
        
        // Garantir que cada tipo tenha pelo menos 1 energia como meta
        solarGoal = Math.max(1, solarGoal);
        windGoal = Math.max(1, windGoal);
        hydroGoal = Math.max(1, hydroGoal);
        
        console.log('Metas calculadas:');
        console.log('- Solar:', solarGoal);
        console.log('- Wind:', windGoal);
        console.log('- Hydro:', hydroGoal);
        console.log('- Total:', solarGoal + windGoal + hydroGoal);
        
        // Determinar obstáculos baseados no nível
        const obstacles = [];
        if (levelNumber >= 2) obstacles.push('movingPlatforms');
        if (levelNumber >= 3) obstacles.push('windGusts');
        if (levelNumber >= 4) obstacles.push('waterCurrent');
        if (levelNumber >= 6) obstacles.push('energyStorms');
        
        // Calcular velocidade das plataformas
        const platformSpeed = Math.min(3, (levelNumber - 1) * 0.3);
        
        // Usar limite de tempo dinâmico da progressão
        const timeLimit = levelNumber <= 1 ? null : goals.timeLimit;
        
        // Determinar nome e descrição baseados no nível
        const levelNames = [
            "EcoHerói Iniciante", "Explorador Verde", "Guardião da Natureza", 
            "Protetor Ambiental", "Mestre Sustentável", "Campeão Ecológico",
            "Lenda Verde", "Herói Planetário", "Guardião Supremo", "EcoLenda"
        ];
        
        const nameIndex = Math.min(levelNames.length - 1, (levelNumber - 1) % levelNames.length);
        const levelSuffix = levelNumber > 10 ? ` Nível ${levelNumber}` : '';
        
        const config = {
            name: levelNames[nameIndex] + levelSuffix,
            description: `Continue sua jornada ecológica! Meta: ${solarGoal + windGoal + hydroGoal} energias`,
            energyGoal: { solar: solarGoal, wind: windGoal, hydro: hydroGoal },
            platformSpeed: platformSpeed,
            obstacles: obstacles,
            timeLimit: timeLimit,
            reward: `Conquista Nível ${levelNumber}`,
            educationalFocus: "Energias renováveis e sustentabilidade",
            objectives: {
                primary: `Colete ${solarGoal + windGoal + hydroGoal} itens de energia renovável`,
                secondary: [
                    { description: `Colete ${solarGoal}+ energia solar`, points: solarGoal * 50, achieved: false },
                    { description: `Colete ${windGoal}+ energia eólica`, points: windGoal * 50, achieved: false },
                    { description: `Colete ${hydroGoal}+ energia hidrelétrica`, points: hydroGoal * 50, achieved: false }
                ]
            },
            basePoints: 300 + (levelNumber * 100),
            perfectTimeBonus: 200 + (levelNumber * 50)
        };
        
        console.log('Config final gerada:', config);
        console.log('=== FIM GENERATE DYNAMIC LEVEL CONFIG DEBUG ===');
        
        return config;
    }
    
    initializeLevelObjectives(config) {
        // Reset estatísticas
        this.platformsUsed.clear();
        this.fallCount = 0;
        this.perfectRun = true;
        this.lastCollectTime = 0;
        
        // Configurar objetivos do nível
        this.currentObjectives = JSON.parse(JSON.stringify(config.objectives));
        
        // Reset status dos objetivos secundários
        if (this.currentObjectives && this.currentObjectives.secondary) {
            this.currentObjectives.secondary.forEach(obj => {
                obj.achieved = false;
            });
        }
        
        // Atualizar interface de objetivos
        this.updateObjectivesUI();
    }
    
    updateObjectivesUI() {
        if (!this.currentObjectives) return;
        
        // Atualizar objetivo principal
        const primaryElement = document.getElementById('primaryObjective');
        if (primaryElement) {
            primaryElement.textContent = this.currentObjectives.primary;
        }
        
        // Atualizar objetivos secundários
        const secondaryList = document.getElementById('secondaryObjectives');
        if (secondaryList && this.currentObjectives.secondary) {
            secondaryList.innerHTML = '';
            
            this.currentObjectives.secondary.forEach((objective, index) => {
                const li = document.createElement('li');
                li.className = `objective-item ${objective.achieved ? 'completed' : ''}`;
                
                li.innerHTML = `
                    <span class="objective-text">${objective.description}</span>
                    <span class="objective-points">+${objective.points}</span>
                    <span class="objective-status ${objective.achieved ? 'completed' : 'pending'}">
                        ${objective.achieved ? '✅' : '⏳'}
                    </span>
                `;
                
                secondaryList.appendChild(li);
            });
        }
    }
    
    checkObjectiveProgress() {
        if (!this.currentObjectives || !this.currentObjectives.secondary) return;
        
        const config = this.levelConfigs[this.currentLevel] || this.generateDynamicLevelConfig(this.currentLevel);
        let objectiveCompleted = false;
        
        this.currentObjectives.secondary.forEach((objective, index) => {
            if (objective.achieved) return;
            
            let completed = false;
            
            // Verificar diferentes tipos de objetivos
            switch (index) {
                case 0: // Primeiro objetivo (geralmente relacionado a não cair ou coleta específica)
                    if (objective.description.includes('sem cair')) {
                        completed = this.fallCount === 0;
                    } else if (objective.description.includes('solar')) {
                        const solarTarget = parseInt(objective.description.match(/\d+/)?.[0] || '0');
                        completed = this.energyCollected.solar >= solarTarget;
                    } else if (objective.description.includes('eólica')) {
                        const windTarget = parseInt(objective.description.match(/\d+/)?.[0] || '0');
                        completed = this.energyCollected.wind >= windTarget;
                    } else if (objective.description.includes('hidrelétrica')) {
                        const hydroTarget = parseInt(objective.description.match(/\d+/)?.[0] || '0');
                        completed = this.energyCollected.hydro >= hydroTarget;
                    } else if (objective.description.includes('cada tipo')) {
                        completed = this.energyCollected.solar > 0 && 
                                  this.energyCollected.wind > 0 && 
                                  this.energyCollected.hydro > 0;
                    }
                    break;
                    
                case 1: // Segundo objetivo
                    if (objective.description.includes('plataformas móveis')) {
                        const platformTarget = parseInt(objective.description.match(/\d+/)?.[0] || '0');
                        completed = this.platformsUsed.size >= platformTarget;
                    } else if (objective.description.includes('rajadas')) {
                        completed = this.perfectRun; // Evitou obstáculos
                    } else if (objective.description.includes('correntes')) {
                        completed = this.platformsUsed.size > 0; // Navegou obstáculos
                    } else if (objective.description.includes('tempestades')) {
                        completed = this.perfectRun;
                    }
                    break;
                    
                case 2: // Terceiro objetivo
                    if (objective.description.includes('tempo')) {
                        const timeLimit = config.timeLimit;
                        const timeUsed = (Date.now() - this.levelStartTime) / 1000;
                        const perfectTime = timeLimit * 0.6; // 60% do tempo limite
                        completed = timeUsed <= perfectTime;

                    } else if (objective.description.includes('equilibre')) {
                        const total = this.energyCollected.solar + this.energyCollected.wind + this.energyCollected.hydro;
                        const balanced = Math.abs(this.energyCollected.solar - this.energyCollected.wind) <= 1 &&
                                       Math.abs(this.energyCollected.wind - this.energyCollected.hydro) <= 1 &&
                                       Math.abs(this.energyCollected.solar - this.energyCollected.hydro) <= 1;
                        completed = balanced && total >= 6;
                    } else if (objective.description.includes('exatamente')) {
                        completed = this.energyCollected.solar === 5 && 
                                  this.energyCollected.wind === 5 && 
                                  this.energyCollected.hydro === 5;
                    }
                    break;
            }
            
            if (completed && !objective.achieved) {
                objective.achieved = true;
                this.levelScore += objective.points;
                this.totalScore += objective.points;
                objectiveCompleted = true;
                
                // Efeito visual de objetivo completado
                this.showObjectiveCompleted(objective);
            }
        });
        
        if (objectiveCompleted) {
            this.updateObjectivesUI();
            this.updateScoreDisplay();
        }
    }
    
    showObjectiveCompleted(objective) {
        // Criar notificação de objetivo completado
        const notification = document.createElement('div');
        notification.className = 'objective-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">🎯</span>
                <span class="notification-text">Objetivo Completado!</span>
                <span class="notification-points">+${objective.points} pontos</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animar e remover após 3 segundos
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 500);
        }, 2500);
        
        // Som de objetivo completado
        if (this.audioEnabled && window.audioManager) {
            window.audioManager.playSound('achievement', 0.6);
        }
    }
    
    updateScoreDisplay() {
        const scoreElement = document.getElementById('currentScore');
        if (scoreElement) {
            scoreElement.textContent = this.levelScore;
        }
    }
    
    // Função updateComboDisplay removida
    
    setupMovingPlatforms(config) {
        this.movingPlatforms = [];
        
        if (config.obstacles.includes('movingPlatforms')) {
            // Adicionar plataformas móveis baseado no nível
            const platformCount = Math.min(this.currentLevel, 3);
            
            for (let i = 0; i < platformCount; i++) {
                this.movingPlatforms.push({
                    x: 200 + (i * 300),
                    y: 300 + (i * 50),
                    width: 120,
                    height: 20,
                    speed: config.platformSpeed,
                    direction: i % 2 === 0 ? 1 : -1,
                    minX: 100,
                    maxX: 600
                });
            }
        }
    }
    
    setupLevelEnergyItems(config) {
        this.energyItems = [];
        this.allEnergyPositions = []; // Todas as posições disponíveis
        this.maxVisibleItems = 1; // Apenas um item visível por vez
        this.itemSpawnDelay = 500; // Delay reduzido entre spawns em ms
        this.lastSpawnTime = 0;
        
        const goal = config.energyGoal;
        
        // Gerar todas as posições possíveis para o nível
        const positions = this.generateEnergyPositions(goal.solar + goal.wind + goal.hydro);
        
        // Criar lista de todos os itens que devem aparecer
        let itemId = 0;
        
        // Adicionar energia solar
        for (let i = 0; i < goal.solar; i++) {
            const pos = positions[itemId++];
            this.allEnergyPositions.push({
                x: pos.x, y: pos.y, type: 'solar', emoji: '☀️',
                width: 30, height: 30, spawned: false
            });
        }
        
        // Adicionar energia eólica
        for (let i = 0; i < goal.wind; i++) {
            const pos = positions[itemId++];
            this.allEnergyPositions.push({
                x: pos.x, y: pos.y, type: 'wind', emoji: '💨',
                width: 30, height: 30, spawned: false
            });
        }
        
        // Adicionar energia hidrelétrica
        for (let i = 0; i < goal.hydro; i++) {
            const pos = positions[itemId++];
            this.allEnergyPositions.push({
                x: pos.x, y: pos.y, type: 'hydro', emoji: '💧',
                width: 30, height: 30, spawned: false
            });
        }
        
        // Embaralhar a ordem de aparição
        this.allEnergyPositions.sort(() => 0.5 - Math.random());
        
        // Spawnar os primeiros itens
        this.spawnInitialItems();
    }
    
    spawnInitialItems() {
        // Spawnar apenas o primeiro item
        if (this.allEnergyPositions.length > 0) {
            this.spawnNextItem();
        }
    }
    
    spawnNextItem() {
        // Encontrar o próximo item não spawnado
        const nextItem = this.allEnergyPositions.find(item => !item.spawned);
        if (nextItem) {
            nextItem.spawned = true;
            this.energyItems.push({
                x: nextItem.x,
                y: nextItem.y,
                type: nextItem.type,
                emoji: nextItem.emoji,
                width: nextItem.width,
                height: nextItem.height,
                collected: false,
                justSpawned: true // Para efeito visual
            });
            
            // Efeito visual de spawn
            this.createSpawnEffect(nextItem.x, nextItem.y);
        }
    }
    
    createSpawnEffect(x, y) {
        // Criar efeito visual de aparição
        const effect = {
            x: x,
            y: y,
            scale: 0,
            opacity: 1,
            duration: 500
        };
        
        // Animar o efeito
        const startTime = Date.now();
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / effect.duration;
            
            if (progress < 1) {
                effect.scale = Math.sin(progress * Math.PI) * 1.2;
                effect.opacity = 1 - progress * 0.5;
                requestAnimationFrame(animate);
            }
        };
        animate();
    }
    
    updateItemSpawning() {
        const currentTime = Date.now();
        
        // Verificar se é hora de spawnar um novo item
        if (currentTime - this.lastSpawnTime > this.itemSpawnDelay) {
            const visibleItems = this.energyItems.filter(item => !item.collected).length;
            const hasUnspawnedItems = this.allEnergyPositions.some(item => !item.spawned);
            
            // Spawnar novo item se há espaço e itens disponíveis
            if (visibleItems < this.maxVisibleItems && hasUnspawnedItems) {
                this.spawnNextItem();
                this.lastSpawnTime = currentTime;
            }
        }
    }
    
    generateEnergyPositions(totalItems) {
        const positions = [];
        const sectionWidth = 1000; // Seções maiores para distribuir energia
        const totalSections = Math.floor(this.worldWidth / sectionWidth);
        
        // Distribuir itens de energia ao longo do mapa expandido
        for (let i = 0; i < totalItems; i++) {
            // Escolher uma seção aleatória
            const section = Math.floor(Math.random() * totalSections);
            const sectionStartX = section * sectionWidth;
            
            // Gerar posição dentro da seção
            const x = sectionStartX + Math.random() * sectionWidth;
            const y = 100 + Math.random() * 250; // Entre y=100 e y=350
            
            positions.push({ x, y });
        }
        
        // Garantir que pelo menos alguns itens estejam no início do mapa
        const initialItems = Math.min(5, totalItems);
        for (let i = 0; i < initialItems; i++) {
            positions[i] = {
                x: 100 + i * 200 + Math.random() * 100,
                y: 150 + Math.random() * 200
            };
        }
        
        return positions;
    }
    
    showLevelIntro(config) {
        const introDiv = document.createElement('div');
        introDiv.className = 'level-intro';
        introDiv.innerHTML = `
            <div class="level-intro-content">
                <h2>Nível ${this.currentLevel}: ${config.name}</h2>
                <p>${config.description}</p>
                <div class="level-objectives">
                    <h3>Objetivos:</h3>
                    <div class="energy-goals">
                        <span>☀️ Solar: ${config.energyGoal.solar}</span>
                        <span>💨 Eólica: ${config.energyGoal.wind}</span>
                        <span>💧 Hidrelétrica: ${config.energyGoal.hydro}</span>
                    </div>
                    ${config.timeLimit ? `<p>⏰ Tempo limite: ${config.timeLimit}s</p>` : ''}
                </div>
                <button onclick="game.closeLevelIntro()" class="start-level-btn">Começar Nível!</button>
            </div>
        `;
        
        document.body.appendChild(introDiv);
        
        // Auto-fechar após 5 segundos
        setTimeout(() => {
            if (document.body.contains(introDiv)) {
                this.closeLevelIntro();
            }
        }, 5000);
    }
    
    closeLevelIntro() {
        const intro = document.querySelector('.level-intro');
        if (intro) {
            intro.remove();
        }
    }
    
    updateLevelUI(levelNumber = null) {
        console.log('=== UPDATE LEVEL UI DEBUG ===');
        const level = levelNumber || this.currentLevel;
        console.log('Level usado:', level);
        console.log('Current Level:', this.currentLevel);
        
        // Sempre usar configuração dinâmica para garantir que as metas aumentem progressivamente
        const config = this.generateDynamicLevelConfig(level);
        console.log('Config gerada:', config);
        
        // Atualizar informações do nível
        document.getElementById('currentLevel').textContent = level;
        document.getElementById('levelName').textContent = config.name;
        
        // Atualizar objetivos
        console.log('DEBUG: Atualizando metas individuais na UI:');
        console.log('- Solar Goal:', config.energyGoal.solar);
        console.log('- Wind Goal:', config.energyGoal.wind);
        console.log('- Hydro Goal:', config.energyGoal.hydro);
        
        document.getElementById('solarGoal').textContent = config.energyGoal.solar;
        document.getElementById('windGoal').textContent = config.energyGoal.wind;
        document.getElementById('hydroGoal').textContent = config.energyGoal.hydro;
        
        // Atualizar meta total dinâmica
        const totalGoal = config.energyGoal.solar + config.energyGoal.wind + config.energyGoal.hydro;
        console.log('Meta total calculada:', totalGoal);
        
        const progressGoalElement = document.getElementById('progressGoal');
        if (progressGoalElement) {
            progressGoalElement.textContent = `Meta: ${totalGoal} energias`;
            console.log('Meta atualizada no elemento:', progressGoalElement.textContent);
        } else {
            console.log('ERRO: Elemento progressGoal não encontrado!');
        }
        
        // Atualizar timer se houver limite de tempo
        if (config.timeLimit) {
            this.updateTimer();
        }
        console.log('=== FIM UPDATE LEVEL UI DEBUG ===');
    }
    
    updateTimer() {
        const config = this.levelConfigs[this.currentLevel] || this.generateDynamicLevelConfig(this.currentLevel);
        if (!config.timeLimit) return;
        
        const elapsed = Math.floor((Date.now() - this.levelStartTime) / 1000);
        const remaining = Math.max(0, config.timeLimit - elapsed);
        
        document.getElementById('timeRemaining').textContent = remaining;
        
        // Som de aviso quando restam 10 segundos
        if (remaining === 10 && !this.timeWarningPlayed) {
            if (this.audioEnabled && window.audioManager) {
                window.audioManager.playSound('timeWarning', 0.6);
            }
            this.timeWarningPlayed = true;
        }
        
        if (remaining <= 0) {
            this.handleTimeUp();
        }
    }
    
    handleTimeUp() {
        this.gameState = 'gameOver';
        this.gameOver('time');
    }
    
    checkLevelCompletion() {
        const config = this.levelConfigs[this.currentLevel] || this.generateDynamicLevelConfig(this.currentLevel);
        const goal = config.energyGoal;
        
        const completed = (
            this.energyCollected.solar >= goal.solar &&
            this.energyCollected.wind >= goal.wind &&
            this.energyCollected.hydro >= goal.hydro
        );
        
        if (completed) {
            this.completeLevelWithReward();
        }
        
        return completed;
    }
    
    completeLevelWithReward() {
        const config = this.levelConfigs[this.currentLevel] || this.generateDynamicLevelConfig(this.currentLevel);
        
        // Calcular pontuação do nível
        const timeBonus = this.calculateTimeBonus();
        this.levelScore = 1000 + timeBonus;
        
        // Som de conclusão de nível
        if (this.audioEnabled && window.audioManager) {
            window.audioManager.playSound('levelComplete', 0.6);
        }
        
        // Adicionar conquista
        this.achievements.push({
            level: this.currentLevel,
            reward: config.reward,
            score: this.levelScore,
            completedAt: new Date().toISOString()
        });
        
        // Som de conquista
        if (this.audioEnabled && window.audioManager) {
            setTimeout(() => window.audioManager.playSound('achievement', 0.5), 500);
        }
        
        // Mostrar tela de conclusão do nível
        this.showLevelCompleteScreen();
    }
    
    calculateTimeBonus() {
        const config = this.levelConfigs[this.currentLevel] || this.generateDynamicLevelConfig(this.currentLevel);
        if (!config.timeLimit) return 0;
        
        const elapsed = Math.floor((Date.now() - this.levelStartTime) / 1000);
        const remaining = Math.max(0, config.timeLimit - elapsed);
        return remaining * 10; // 10 pontos por segundo restante
    }
    
    showLevelCompleteScreen() {
        const config = this.levelConfigs[this.currentLevel] || this.generateDynamicLevelConfig(this.currentLevel);
        
        const completeDiv = document.createElement('div');
        completeDiv.className = 'level-complete';
        completeDiv.innerHTML = `
            <div class="level-complete-content">
                <h2>🎉 Nível Concluído! 🎉</h2>
                <h3>${config.reward}</h3>
                <p>Pontuação: ${this.levelScore}</p>
                <div class="educational-summary">
                    <h4>Você aprendeu sobre:</h4>
                    <p>${config.educationalFocus}</p>
                </div>
                <div class="level-actions">
                    <button onclick="game.nextLevel()" class="next-level-btn">Próximo Nível</button>
                    <button onclick="game.restartLevel()" class="restart-level-btn">Repetir Nível</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(completeDiv);
    }
    
    showEducationalContent() {
        const nextLevel = this.currentLevel + 1;
        const content = this.educationalContent[nextLevel];
        
        if (!content) {
            this.nextLevel();
            return;
        }
        
        this.closeLevelComplete();
        
        const eduDiv = document.createElement('div');
        eduDiv.className = 'educational-content';
        eduDiv.innerHTML = `
            <div class="educational-content-inner">
                <h2>${content.title}</h2>
                <div class="content-list">
                    ${content.content.map(item => `<p>${item}</p>`).join('')}
                </div>
                <div class="quiz-section">
                    <h3>🧠 Teste seu conhecimento:</h3>
                    <p class="quiz-question">${content.quiz.question}</p>
                    <div class="quiz-options">
                        ${content.quiz.options.map((option, index) => 
                            `<button onclick="game.answerQuiz(${index})" class="quiz-option" data-index="${index}">${option}</button>`
                        ).join('')}
                    </div>
                    <div id="quizResult" class="quiz-result" style="display: none;"></div>
                </div>
                <button onclick="game.continueToNextLevel()" class="continue-btn" style="display: none;">Continuar para o Próximo Nível</button>
            </div>
        `;
        
        document.body.appendChild(eduDiv);
        this.currentQuizAnswer = content.quiz.correct;
    }
    
    answerQuiz(selectedIndex) {
        const resultDiv = document.getElementById('quizResult');
        const continueBtn = document.querySelector('.continue-btn');
        const options = document.querySelectorAll('.quiz-option');
        
        // Desabilitar todas as opções
        options.forEach(option => option.disabled = true);
        
        if (selectedIndex === this.currentQuizAnswer) {
            // Som de acerto
            if (this.audioEnabled && window.audioManager) {
                window.audioManager.playSound('quizCorrect', 0.5);
            }
            
            resultDiv.innerHTML = '🎉 Correto! Você está aprendendo muito bem!';
            resultDiv.className = 'quiz-result correct';
            options[selectedIndex].classList.add('correct');
        } else {
            // Som de erro
            if (this.audioEnabled && window.audioManager) {
                window.audioManager.playSound('quizWrong', 0.4);
            }
            
            resultDiv.innerHTML = `❌ Ops! A resposta correta é: ${document.querySelectorAll('.quiz-option')[this.currentQuizAnswer].textContent}`;
            resultDiv.className = 'quiz-result incorrect';
            options[selectedIndex].classList.add('incorrect');
            options[this.currentQuizAnswer].classList.add('correct');
        }
        
        resultDiv.style.display = 'block';
        continueBtn.style.display = 'block';
        
        // Adicionar pontos de bônus por resposta correta
        if (selectedIndex === this.currentQuizAnswer) {
            this.levelScore += 200;
        }
    }
    
    continueToNextLevel() {
        const eduDiv = document.querySelector('.educational-content');
        if (eduDiv) {
            eduDiv.remove();
        }
        this.nextLevel();
    }
    
    closeEducationalContent() {
        const eduDiv = document.querySelector('.educational-content');
        if (eduDiv) {
            eduDiv.remove();
        }
    }
    
    nextLevel() {
        console.log('=== NEXT LEVEL DEBUG ===');
        console.log('Nível atual antes:', this.currentLevel);
        console.log('Progressão atual antes:', this.progression.currentLevel);
        
        // Em modo infinito, sempre permite avançar para o próximo nível
        this.currentLevel++;
        this.progression.currentLevel++;
        
        console.log('Nível atual depois:', this.currentLevel);
        console.log('Progressão atual depois:', this.progression.currentLevel);
        
        // Atualizar metas dinamicamente ANTES de inicializar o nível
        this.updateProgressionGoals();
        console.log('Metas atualizadas:', this.progression.levelGoals);
        
        this.closeLevelComplete();
        
        // Garantir que currentLevel está sincronizado
        console.log('Chamando initializeLevel com nível:', this.currentLevel);
        this.initializeLevel(this.currentLevel);
        
        // Forçar atualização da UI com as novas metas
        this.updateLevelUI(this.currentLevel);
        console.log('UI atualizada com novas metas');
        
        // Mostrar mensagem de progresso a cada 5 níveis
        if (this.currentLevel % 5 === 0) {
            this.showMilestoneMessage(this.currentLevel);
        }
        
        console.log('=== FIM NEXT LEVEL DEBUG ===');
    }
    
    updateProgressionGoals() {
        console.log('DEBUG: updateProgressionGoals chamada para nível', this.progression.currentLevel);
        const goals = this.progression.levelGoals;
        const multipliers = this.progression.multipliers;
        const level = this.progression.currentLevel;
        
        // Progressão mais suave e equilibrada
        const progressionFactor = 1 + (level - 1) * 0.15; // Crescimento de 15% por nível
        
        // Atualizar metas com base no nível atual
        goals.energyTarget = Math.floor(15 * progressionFactor); // Base de 15 energias
        goals.timeLimit = Math.max(45, Math.floor(120 - (level - 1) * 3)); // Reduz 3s por nível, mín 45s
        goals.comboTarget = Math.floor(3 + (level - 1) * 0.5); // Aumenta combo gradualmente
        goals.survivalTime = Math.floor(30 + (level - 1) * 5); // Aumenta tempo de sobrevivência
        
        console.log('DEBUG: updateProgressionGoals - energyTarget atualizado para:', goals.energyTarget);
        
        // Ajustar dificuldade baseada em marcos
        if (this.progression.milestones.includes(level)) {
            this.unlockMilestoneRewards(level);
        }
        
        // Aumentar multiplicadores de forma mais gradual
        if (level % 3 === 0) { // A cada 3 níveis em vez de 5
            multipliers.energy += 0.05; // Menor incremento
            multipliers.combo += 0.05;
            multipliers.survival += 0.05;
            multipliers.time = Math.max(0.8, multipliers.time - 0.02); // Redução menor
        }
        
        // Garantir que os objetivos sejam desafiadores mas alcançáveis
        goals.energyTarget = Math.min(goals.energyTarget, 50); // Máximo de 50 energias
        goals.comboTarget = Math.min(goals.comboTarget, 15); // Máximo combo de 15
    }
    
    unlockMilestoneRewards(level) {
        const rewards = this.progression.rewards;
        
        switch(level) {
            case 10:
                rewards.extraLife = true;
                this.lives = Math.min(this.maxLives + 1, this.lives + 1);
                this.showAchievement("Vida Extra Desbloqueada!", "🛡️");
                break;
            case 25:
                rewards.shieldBonus = true;
                this.shield.maxCount += 2;
                this.showAchievement("Escudos Aprimorados!", "⚡");
                break;
            case 50:
                rewards.timeBonus = true;
                this.progression.levelGoals.timeLimit += 30;
                this.showAchievement("Bônus de Tempo!", "⏰");
                break;
            case 100:
                this.maxLives++;
                this.lives = this.maxLives;
                this.showAchievement("Mestre Eco-Herói!", "🏆");
                break;
            case 200:
                this.jumpPower += 3;
                this.showAchievement("Super Pulo Desbloqueado!", "🚀");
                break;
            case 500:
                this.showAchievement("Lenda Ecológica!", "👑");
                break;
        }
    }
    
    showProgressionUpdate() {
        const goals = this.progression.levelGoals;
        const level = this.progression.currentLevel;
        
        const updateDiv = document.createElement('div');
        updateDiv.className = 'progression-update';
        updateDiv.innerHTML = `
            <div class="progression-content">
                <h3>🎯 Nível ${level} - Novas Metas!</h3>
                <div class="goals-list">
                    <p>🔋 Energia: ${goals.energyTarget} itens</p>
                    <p>⏱️ Tempo: ${goals.timeLimit}s</p>
                    <p>🔥 Combo: ${goals.comboTarget}x</p>
                    <p>💪 Sobrevivência: ${goals.survivalTime}s</p>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" class="continue-btn">
                    Continuar! 🚀
                </button>
            </div>
        `;
        
        document.body.appendChild(updateDiv);
        
        // Auto-remover após 5 segundos
        setTimeout(() => {
            if (updateDiv.parentElement) {
                updateDiv.remove();
            }
        }, 5000);
    }
    
    showAchievement(title, icon) {
        const achievementDiv = document.createElement('div');
        achievementDiv.className = 'achievement-popup';
        achievementDiv.innerHTML = `
            <div class="achievement-content">
                <div class="achievement-icon">${icon}</div>
                <h3>${title}</h3>
                <p>Conquista Desbloqueada!</p>
            </div>
        `;
        
        document.body.appendChild(achievementDiv);
        
        // Adicionar à lista de conquistas
        this.progression.achievements.push({
            title: title,
            icon: icon,
            level: this.progression.currentLevel,
            timestamp: Date.now()
        });
        
        // Remover após 3 segundos
        setTimeout(() => {
            if (achievementDiv.parentElement) {
                achievementDiv.remove();
            }
        }, 3000);
    }

    showMilestoneMessage(level) {
        const milestones = {
            5: "🌟 Parabéns! Você é um verdadeiro EcoHerói!",
            10: "🏆 Incrível! Você dominou as energias renováveis!",
            15: "🌍 Fantástico! Você está salvando o planeta!",
            20: "⚡ Extraordinário! Você é uma lenda verde!",
            25: "🌱 Épico! Você é o guardião supremo da natureza!"
        };
        
        const message = milestones[level] || `🎉 Nível ${level} alcançado! Continue sua jornada ecológica!`;
        
        // Criar elemento de mensagem de marco
        const milestoneDiv = document.createElement('div');
        milestoneDiv.className = 'milestone-message';
        milestoneDiv.innerHTML = `
            <div class="milestone-content">
                <h2>${message}</h2>
                <p>Você completou ${level} níveis de aventura ecológica!</p>
                <p>As metas continuam aumentando. Você está pronto para o desafio?</p>
                <button onclick="this.parentElement.parentElement.remove()" class="continue-btn">Continuar Jornada</button>
            </div>
        `;
        
        milestoneDiv.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;
        
        milestoneDiv.querySelector('.milestone-content').style.cssText = `
            background: linear-gradient(135deg, #4CAF50, #2E7D32);
            padding: 30px;
            border-radius: 15px;
            text-align: center;
            color: white;
            max-width: 400px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        `;
        
        document.body.appendChild(milestoneDiv);
        
        // Som de conquista
        if (this.audioEnabled && window.audioManager) {
            window.audioManager.playSound('achievement', 0.7);
        }
    }
    
    restartLevel() {
        this.closeLevelComplete();
        this.resetGame();
        this.gameState = 'playing';
        this.showScreen('gameScreen');
        this.initializeLevel(this.currentLevel);
    }
    
    closeLevelComplete() {
        const complete = document.querySelector('.level-complete');
        if (complete) {
            complete.remove();
        }
    }
    
    showFinalVictory() {
        this.gameState = 'finalVictory';
        this.showFinalVictoryScreen();
    }
    
    showFinalVictoryScreen() {
        this.showScreen('victoryScreen');
        
        // Atualizar pontuação final
        const finalScoreElement = document.getElementById('finalScore');
        if (finalScoreElement) {
            finalScoreElement.textContent = this.calculateTotalScore();
        }
        
        // Atualizar nível final
        const finalLevelElement = document.getElementById('finalLevel');
        if (finalLevelElement) {
            finalLevelElement.textContent = this.currentLevel;
        }
        
        // Calcular e exibir tempo total
        const finalTimeElement = document.getElementById('finalTime');
        if (finalTimeElement) {
            const totalTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
            const minutes = Math.floor(totalTime / 60);
            const seconds = totalTime % 60;
            finalTimeElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
        
        // Atualizar combo máximo

        
        // Atualizar energias coletadas
        const solarCountElement = document.getElementById('solarCount');
        if (solarCountElement) {
            solarCountElement.textContent = this.energyCollected.solar || 0;
        }
        
        const windCountElement = document.getElementById('windCount');
        if (windCountElement) {
            windCountElement.textContent = this.energyCollected.wind || 0;
        }
        
        const hydroCountElement = document.getElementById('hydroCount');
        if (hydroCountElement) {
            hydroCountElement.textContent = this.energyCollected.hydro || 0;
        }
        
        const bioCountElement = document.getElementById('bioCount');
        if (bioCountElement) {
            bioCountElement.textContent = this.energyCollected.bio || 0;
        }
        
        const geoCountElement = document.getElementById('geoCount');
        if (geoCountElement) {
            geoCountElement.textContent = this.energyCollected.geo || 0;
        }
    }
    
    showInstructions() {
        this.showScreen('instructionsScreen');
    }
    
    showMainMenu() {
        this.gameState = 'menu';
        // Redirecionar para a página de jogos
        window.location.href = 'games.html';
    }
    
    pauseGame() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            this.showScreen('pauseScreen');
        }
    }
    
    resumeGame() {
        if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.showScreen('gameScreen');
        }
    }
    
    restartGame() {
        this.resetGame();
        this.gameState = 'playing';
        this.showScreen('gameScreen');
    }
    
    resetGame() {
        // Resetar posição do jogador
        this.player.x = 50;
        this.player.y = 300;
        this.player.velocityX = 0;
        this.player.velocityY = 0;
        
        // Resetar energia coletada
        this.energyCollected = { solar: 0, wind: 0, hydro: 0 };
        
        // Resetar itens de energia
        this.energyItems.forEach(item => {
            item.collected = false;
        });
        
        this.currentLevel = 1;
        this.updateUI();
    }
    
    showScreen(screenId) {
        // Esconder todas as telas
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Mostrar tela específica
        document.getElementById(screenId).classList.add('active');
    }
    
    updateUI() {
        document.getElementById('solarCount').textContent = this.energyCollected.solar;
        document.getElementById('windCount').textContent = this.energyCollected.wind;
        document.getElementById('hydroCount').textContent = this.energyCollected.hydro;
        document.getElementById('currentLevel').textContent = this.currentLevel;
        
        // Atualizar indicador de progresso
        const totalCollected = this.energyCollected.solar + this.energyCollected.wind + this.energyCollected.hydro;
        const progressPercent = Math.round((totalCollected / this.totalEnergyNeeded) * 100);
        
        document.getElementById('progressPercent').textContent = progressPercent;
        document.getElementById('progressFill').style.width = progressPercent + '%';
        
        // Adicionar efeito de celebração quando atingir marcos
        if (progressPercent === 25 || progressPercent === 50 || progressPercent === 75) {
            this.celebrateProgress();
        }
    }
    
    celebrateProgress() {
        // Efeito de celebração visual
        const progressIndicator = document.querySelector('.progress-indicator');
        progressIndicator.classList.add('celebrate');
        
        setTimeout(() => {
            progressIndicator.classList.remove('celebrate');
        }, 600);
        
        // Mostrar mensagem de encorajamento
        this.showEncouragementMessage();
    }
    
    showEncouragementMessage() {
        const messages = [
            "🎉 Muito bem! Continue coletando energia limpa!",
            "⭐ Excelente trabalho, EcoHerói!",
            "🌟 Você está salvando o planeta!",
            "💚 Parabéns! Energia renovável é o futuro!"
        ];
        
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        
        const messageElement = document.createElement('div');
        messageElement.className = 'encouragement-message';
        messageElement.textContent = randomMessage;
        messageElement.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
            color: white;
            padding: 20px 30px;
            border-radius: 25px;
            font-size: 1.3rem;
            font-weight: bold;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            z-index: 2000;
            animation: bounceIn 0.6s ease, fadeOut 0.5s ease 2s;
            text-align: center;
            max-width: 400px;
        `;
        
        document.body.appendChild(messageElement);
        
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement);
            }
        }, 2500);
    }
    
    showEnergyInfo(type) {
        const info = this.energyInfo[type];
        document.getElementById('energyTitle').textContent = info.title;
        document.getElementById('energyDescription').textContent = info.description;
        document.getElementById('energyInfo').classList.remove('hidden');
        
        // Auto-esconder após 4 segundos
        setTimeout(() => {
            this.hideEnergyInfo();
        }, 4000);
    }
    
    hideEnergyInfo() {
        document.getElementById('energyInfo').classList.add('hidden');
    }
    
    handleInput() {
        if (this.gameState !== 'playing') return;
        
        // Movimento horizontal (funciona tanto no chão quanto no ar)
        if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) {
            // Controle no ar é um pouco reduzido para realismo
            const airControl = this.player.onGround ? 1.0 : 0.8;
            this.player.velocityX = -this.moveSpeed * airControl;
            // Som de passos apenas quando se move no chão
            if (this.player.onGround && window.audioManager) {
                this.playFootstepSound();
            }
        } else if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) {
            // Controle no ar é um pouco reduzido para realismo
            const airControl = this.player.onGround ? 1.0 : 0.8;
            this.player.velocityX = this.moveSpeed * airControl;
            // Som de passos apenas quando se move no chão
            if (this.player.onGround && window.audioManager) {
                this.playFootstepSound();
            }
        } else {
            // Aplicar atrito diferente no ar vs no chão
            const currentFriction = this.player.onGround ? this.friction : 0.95; // Menos atrito no ar
            this.player.velocityX *= currentFriction;
        }
        
        // Pulo (incluindo pulo duplo)
        if ((this.keys['ArrowUp'] || this.keys[' '] || this.keys['w'] || this.keys['W'])) {
            // Verificar se pode pular (no chão ou ainda tem pulos restantes)
            if (this.player.onGround || this.player.jumpsRemaining > 0) {
                // Se não está no chão, usar um pulo do ar
                if (!this.player.onGround) {
                    this.player.jumpsRemaining--;
                }
                
                this.player.velocityY = -this.jumpPower;
                this.player.onGround = false;
                
                // Som de pulo
                if (this.audioEnabled && window.audioManager) {
                    window.audioManager.playSound('jump', 0.3);
                }
                
                // Prevenir múltiplos pulos na mesma tecla pressionada
                this.keys['ArrowUp'] = false;
                this.keys[' '] = false;
                this.keys['w'] = false;
                this.keys['W'] = false;
            }
        }
        
        // Ativar escudo com tecla S
        if ((this.keys['s'] || this.keys['S']) && this.shield.count > 0 && !this.shield.active) {
            this.activateShield();
        }
    }
    
    playFootstepSound() {
        // Controlar frequência dos sons de passos
        if (!this.audioEnabled) return;
        if (!this.lastFootstepTime) this.lastFootstepTime = 0;
        const now = Date.now();
        
        // Tocar som de passo a cada 300ms para evitar spam
        if (now - this.lastFootstepTime > 300) {
            window.audioManager.playSound('footstep', 0.2);
            this.lastFootstepTime = now;
        }
    }
    

    
    updatePhysics() {
        if (this.gameState !== 'playing') return;
        
        // Atualizar câmera horizontal (seguir jogador)
        this.updateCamera();
        
        // Atualizar inimigos
        this.updateEnemies();
        
        // Atualizar plataformas que estão desabando
        this.updateCollapsingPlatforms();
        
        // Atualizar plataformas móveis
        this.updateMovingPlatforms();
        
        // Aplicar gravidade
        this.player.velocityY += this.gravity;
        
        // Atualizar zonas de vento (após input, antes da posição)
        this.updateWindZones();
        
        // Atualizar posição
        this.player.x += this.player.velocityX;
        this.player.y += this.player.velocityY;
        
        // Verificar colisões com plataformas
        this.checkPlatformCollisions();
        
        // Verificar colisões com plataformas móveis
        this.checkMovingPlatformCollisions();
        
        // Verificar colisões com itens de energia
        this.checkEnergyCollisions();
        
        // Verificar colisões com obstáculos mortais
        this.checkDeathCollisions();
        
        // Verificar colisões com inimigos
        this.checkEnemyCollisions();
        
        // Verificar colisões com itens de escudo
        this.checkShieldCollisions();
        
        // Atualizar sistema de escudo
        this.updateShield();
        
        // Spawn dinâmico de itens e inimigos
        this.updateDynamicSpawning();
        
        // Atualizar dificuldade progressiva
        this.updateDifficulty();
        
        // Verificar limites da tela
        this.checkBoundaries();
        
        // Verificar condição de vitória
        this.checkWinCondition();
        
        // Atualizar timer das dicas educativas
        this.updateEducationalTips();
        
        // Atualizar spawn de novos itens
        this.updateItemSpawning();
    }
    
    updateCamera() {
        // Câmera segue o jogador horizontalmente
        const targetCameraX = this.player.x - this.canvas.width / 3;
        this.camera.x = Math.max(0, Math.min(targetCameraX, this.worldWidth - this.canvas.width));
        
        // Auto-scroll opcional
        if (this.autoScroll) {
            this.camera.x += this.scrollSpeed;
            if (this.camera.x > this.worldWidth - this.canvas.width) {
                this.camera.x = this.worldWidth - this.canvas.width;
            }
        }
    }
    
    updateEnemies() {
        this.enemies.forEach(enemy => {
            // Verificar se o inimigo está próximo ao jogador (otimização)
            const distanceToPlayer = Math.abs(enemy.x - this.player.x);
            if (distanceToPlayer > this.canvas.width * 2) {
                return; // Pular inimigos muito distantes
            }
            
            // Espinhos são estáticos
            if (enemy.type === 'spikes') {
                return;
            }
            
            // Movimento horizontal para todos os tipos
            enemy.x += enemy.velocityX;
            
            // Lógica específica para obstáculos voadores
            if (enemy.type === 'bird' || enemy.type === 'drone') {
                // Movimento ondulante vertical
                const time = Date.now() * 0.003 + enemy.waveOffset;
                enemy.y = enemy.originalY + Math.sin(time) * 30;
                
                // Velocidade ligeiramente diferente para drones
                if (enemy.type === 'drone') {
                    enemy.y += Math.cos(time * 0.7) * 15;
                }
            }
            
            // Inverter direção nos limites
            if (enemy.x <= enemy.minX || enemy.x >= enemy.maxX - enemy.width) {
                enemy.velocityX *= -1;
            }
            
            // Manter dentro dos limites
            enemy.x = Math.max(enemy.minX, Math.min(enemy.x, enemy.maxX - enemy.width));
        });
    }
    
    updateCollapsingPlatforms() {
        this.platforms.forEach((platform, index) => {
            if (platform.unstable && platform.collapsing) {
                platform.collapseTimer--;
                
                // Efeito visual de tremor
                if (platform.collapseTimer > 30) {
                    platform.x += (Math.random() - 0.5) * 2;
                    platform.y += (Math.random() - 0.5) * 1;
                }
                // Efeito de queda
                else if (platform.collapseTimer > 0) {
                    platform.y += 2;
                    platform.originalY += 2;
                }
                // Remover plataforma após desabar
                else {
                    this.platforms.splice(index, 1);
                }
            }
        });
    }
    
    updateWindZones() {
        this.windZones.forEach(zone => {
            // Atualizar timer de partículas
            zone.particleTimer++;
            
            // Gerar novas partículas de vento (menos frequente e limitado)
            if (zone.particleTimer % 12 === 0 && zone.particles.length < 10) { // A cada 12 frames, máximo 10 partículas
                zone.particles.push({
                    x: zone.x + (zone.direction > 0 ? 0 : zone.width),
                    y: zone.y + Math.random() * zone.height,
                    velocityX: zone.direction * (2 + Math.random() * 2),
                    velocityY: (Math.random() - 0.5) * 0.5,
                    life: 45, // Duração reduzida da partícula
                    maxLife: 45
                });
            }
            
            // Atualizar partículas existentes (otimizado)
            for (let i = zone.particles.length - 1; i >= 0; i--) {
                const particle = zone.particles[i];
                particle.x += particle.velocityX;
                particle.y += particle.velocityY;
                particle.life--;
                
                // Remover partículas que expiraram
                if (particle.life <= 0) {
                    zone.particles.splice(i, 1);
                }
            }
            
            // Verificar se o jogador está na zona de vento
            if (this.player.x + this.player.width > zone.x &&
                this.player.x < zone.x + zone.width &&
                this.player.y + this.player.height > zone.y &&
                this.player.y < zone.y + zone.height) {
                
                // Aplicar força do vento ao jogador de forma mais efetiva
                // Usar uma força maior para superar o atrito
                const windForce = zone.force * 1.5; // Aumentar a força
                this.player.velocityX += windForce;
                
                // Limitar a velocidade máxima do vento
                const maxWindSpeed = this.moveSpeed * 1.2;
                if (zone.direction > 0) {
                    this.player.velocityX = Math.min(this.player.velocityX, maxWindSpeed);
                } else {
                    this.player.velocityX = Math.max(this.player.velocityX, -maxWindSpeed);
                }
            }
        });
    }
    
    checkDeathCollisions() {
        // Verificar apenas queda fora do mundo
        if (this.player.y > this.canvas.height + 100) {
            this.playerDeath('fall');
        }
    }
    
    checkEnemyCollisions() {
        this.enemies.forEach((enemy, index) => {
            if (this.player.x < enemy.x + enemy.width &&
                this.player.x + this.player.width > enemy.x &&
                this.player.y < enemy.y + enemy.height &&
                this.player.y + this.player.height > enemy.y) {
                
                // Verificar se o jogador está pulando em cima do inimigo
                const playerBottom = this.player.y + this.player.height;
                const enemyTop = enemy.y;
                const playerCenterX = this.player.x + this.player.width / 2;
                const enemyCenterX = enemy.x + enemy.width / 2;
                
                // Se o jogador está caindo e acerta o topo do inimigo
                if (this.player.velocityY > 0 && 
                    playerBottom - 10 <= enemyTop + 15 && 
                    Math.abs(playerCenterX - enemyCenterX) < enemy.width * 0.8) {
                    
                    // Matar inimigo
                    this.killEnemy(index, enemy);
                    
                    // Fazer o jogador pular após matar o inimigo
                    this.player.velocityY = -8;
                    
                } else {
                    // Colisão lateral - jogador morre (a menos que tenha escudo)
                    if (this.shield && this.shield.active) {
                        this.useShield();
                    } else {
                        this.playerDeath('enemy');
                    }
                }
            }
        });
    }
    
    playerDeath(cause) {
        this.lives--;
        
        // Rastrear queda para objetivos se a causa for queda
        if (cause === 'fall') {
            this.fallCount++;
        }
        
        // Som de morte do jogador
        if (this.audioEnabled && window.audioManager) {
            window.audioManager.playSound('playerDeath', 0.6);
        }
        
        // Efeito visual de morte
        this.createDeathEffect(this.player.x, this.player.y);
        
        if (this.lives <= 0) {
            this.gameOver(cause);
        } else {
            this.respawnPlayer();
            // Verificar progresso dos objetivos após morte
            this.checkObjectiveProgress();
        }
    }
    
    killEnemy(index, enemy) {
        // Som de morte do inimigo
        if (this.audioEnabled && window.audioManager) {
            window.audioManager.playSound('enemyDeath', 0.4);
        }
        
        // Efeito visual de morte do inimigo
        this.createEnemyDeathEffect(enemy.x, enemy.y);
        
        // Remover inimigo
        this.enemies.splice(index, 1);
        
        // Pontuação por matar inimigo
        this.energyCollected.solar += 1;
        
        // Chance de dropar escudo
        if (Math.random() < 0.3) { // 30% de chance
            this.spawnShieldItem(enemy.x, enemy.y);
        }
    }
    
    createEnemyDeathEffect(x, y) {
        const particles = [];
        for (let i = 0; i < 8; i++) {
            particles.push({
                x: x + Math.random() * 30,
                y: y + Math.random() * 30,
                velocityX: (Math.random() - 0.5) * 6,
                velocityY: (Math.random() - 0.5) * 6,
                life: 30,
                color: '#FFD700'
            });
        }
        
        this.deathEffects.push({
            particles: particles,
            duration: 30
        });
    }
    
    spawnShieldItem(x, y) {
        if (!this.shieldItems) this.shieldItems = [];
        
        this.shieldItems.push({
            x: x,
            y: y - 20,
            width: 25,
            height: 25,
            collected: false,
            bobOffset: 0
        });
    }
    
    useShield() {
        if (this.shield.active) {
            this.shield.active = false;
            this.shield.timer = 0;
            
            // Som de quebra do escudo
            if (this.audioEnabled && window.audioManager) {
                window.audioManager.playSound('shieldBreak', 0.6);
            }
            
            // Efeito visual de escudo quebrado
            this.createShieldBreakEffect();
        }
    }
    
    createShieldBreakEffect() {
        const particles = [];
        for (let i = 0; i < 12; i++) {
            particles.push({
                x: this.player.x + this.player.width / 2,
                y: this.player.y + this.player.height / 2,
                velocityX: (Math.random() - 0.5) * 8,
                velocityY: (Math.random() - 0.5) * 8,
                life: 25,
                color: '#00FFFF'
            });
        }
        
        this.deathEffects.push({
             particles: particles,
             duration: 25
         });
     }
     
     checkShieldCollisions() {
         if (!this.shieldItems) return;
         
         this.shieldItems.forEach((item, index) => {
             if (!item.collected &&
                 this.player.x < item.x + item.width &&
                 this.player.x + this.player.width > item.x &&
                 this.player.y < item.y + item.height &&
                 this.player.y + this.player.height > item.y) {
                 
                 // Coletar escudo
                item.collected = true;
                this.shield.count = Math.min(this.shield.count + 1, this.shield.maxCount);
                
                // Som de coleta de escudo
                if (this.audioEnabled && window.audioManager) {
                    window.audioManager.playSound('collectShield', 0.5);
                }
                
                // Efeito visual de coleta
                this.createCollectEffect(item.x, item.y);
                 
                 // Remover item
                 this.shieldItems.splice(index, 1);
             }
         });
     }
     
     updateShield() {
         // Atualizar timer do escudo ativo
         if (this.shield.active) {
             this.shield.timer -= 16; // Assumindo 60 FPS
             if (this.shield.timer <= 0) {
                 this.shield.active = false;
             }
         }
         
         // Ativar escudo automaticamente se disponível e jogador em perigo
         if (!this.shield.active && this.shield.count > 0) {
             // Verificar se há inimigos próximos
             const nearbyEnemies = this.enemies.filter(enemy => 
                 Math.abs(enemy.x - this.player.x) < 100 && 
                 Math.abs(enemy.y - this.player.y) < 50
             );
             
             if (nearbyEnemies.length > 0) {
                 this.activateShield();
             }
         }
         
         // Atualizar animação dos itens de escudo
         if (this.shieldItems) {
             this.shieldItems.forEach(item => {
                 item.bobOffset += 0.1;
                 item.y += Math.sin(item.bobOffset) * 0.5;
             });
         }
     }
     
     activateShield() {
         if (this.shield.count > 0) {
             this.shield.active = true;
             this.shield.timer = this.shield.duration;
             this.shield.count--;
             
             // Som de ativação do escudo
             if (this.audioEnabled && window.audioManager) {
                 window.audioManager.playSound('shieldActivate', 0.5);
             }
         }
     }
     
     updateDynamicSpawning() {
        // Limpar itens coletados que estão muito longe para trás (otimização)
        this.energyItems = this.energyItems.filter(item => 
            !item.collected || (item.x > this.player.x - 800)
        );
        
        // Spawn de novos inimigos baseado na posição do jogador
        if (Math.random() < this.difficulty.spawnRate && this.enemies.length < this.difficulty.maxEnemies) {
            const spawnX = this.player.x + 400 + Math.random() * 200; // Spawn à frente do jogador
            const spawnY = 340; // No chão
            
            this.enemies.push({
                x: spawnX,
                y: spawnY,
                width: 30,
                height: 30,
                velocityX: -this.difficulty.enemySpeed,
                direction: -1,
                color: '#8B0000',
                minX: spawnX - 100,
                maxX: spawnX + 100
            });
        }
        
        // Contar itens visíveis não coletados na área próxima ao jogador
        const visibleItems = this.energyItems.filter(item => 
            !item.collected && 
            item.x > this.player.x - 200 && 
            item.x < this.player.x + 800
        ).length;
        
        // Spawn de novos itens de energia - aumentar chance se há poucos itens visíveis
        const spawnChance = visibleItems < 3 ? 0.03 : 0.01; // 3% se poucos itens, 1% normal
        if (Math.random() < spawnChance) {
            const spawnX = this.player.x + 300 + Math.random() * 400;
            const spawnY = 200 + Math.random() * 100;
            
            const energyTypes = ['solar', 'wind', 'hydro'];
            const randomType = energyTypes[Math.floor(Math.random() * energyTypes.length)];
            
            // Definir emoji baseado no tipo
            let emoji;
            switch(randomType) {
                case 'solar': emoji = '☀️'; break;
                case 'wind': emoji = '💨'; break;
                case 'hydro': emoji = '💧'; break;
                default: emoji = '⚡'; break;
            }
            
            this.energyItems.push({
                x: spawnX,
                y: spawnY,
                width: 20,
                height: 20,
                type: randomType,
                emoji: emoji,
                collected: false,
                bobOffset: Math.random() * Math.PI * 2
            });
        }
    }
     
     updateDifficulty() {
         // Aumentar dificuldade baseado na distância percorrida
         const distanceTraveled = Math.floor(this.player.x / 500);
         const newLevel = Math.min(distanceTraveled + 1, 10);
         
         if (newLevel > this.difficulty.level) {
             this.difficulty.level = newLevel;
             this.difficulty.enemySpeed = 1 + (newLevel - 1) * 0.3;
             this.difficulty.spawnRate = Math.min(0.02 + (newLevel - 1) * 0.005, 0.05);
             this.difficulty.maxEnemies = Math.min(3 + Math.floor((newLevel - 1) / 2), 8);
             
             // Mostrar mensagem de aumento de dificuldade
             this.showDifficultyIncrease(newLevel);
         }
     }
     
     showDifficultyIncrease(level) {
         // Criar efeito visual de aumento de dificuldade
         const message = document.createElement('div');
         message.textContent = `Nível de Dificuldade ${level}!`;
         message.style.position = 'fixed';
         message.style.top = '50%';
         message.style.left = '50%';
         message.style.transform = 'translate(-50%, -50%)';
         message.style.color = '#FF4444';
         message.style.fontSize = '24px';
         message.style.fontWeight = 'bold';
         message.style.zIndex = '1000';
         message.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
         
         document.body.appendChild(message);
         
         setTimeout(() => {
             document.body.removeChild(message);
         }, 2000);
     }
    
    createDeathEffect(x, y) {
        // Limitar número de efeitos simultâneos para melhor performance
        this.deathEffects = this.deathEffects || [];
        if (this.deathEffects.length >= 3) {
            this.deathEffects.shift(); // Remove o efeito mais antigo
        }
        
        // Efeito visual simples de morte
        const effect = {
            x: x,
            y: y,
            particles: [],
            duration: 45 // Duração reduzida
        };
        
        // Criar menos partículas para melhor performance
        for (let i = 0; i < 6; i++) {
            effect.particles.push({
                x: x + this.player.width / 2,
                y: y + this.player.height / 2,
                velocityX: (Math.random() - 0.5) * 8,
                velocityY: (Math.random() - 0.5) * 8,
                life: 25, // Vida reduzida
                color: '#FF4444'
            });
        }
        
        this.deathEffects.push(effect);
    }
    
    respawnPlayer() {
        // Encontrar último checkpoint seguro
        let respawnX = 50;
        
        // Procurar plataforma segura mais próxima atrás do jogador
        for (let i = this.platforms.length - 1; i >= 0; i--) {
            const platform = this.platforms[i];
            if (platform.x < this.player.x && platform.y === 370) {
                respawnX = platform.x + 20;
                break;
            }
        }
        
        this.player.x = respawnX;
        this.player.y = 300;
        this.player.velocityX = 0;
        this.player.velocityY = 0;
        
        // Atualizar UI de vidas
        this.updateLivesDisplay();
        
        // Mostrar mensagem de respawn
        this.showRespawnMessage();
    }
    
    gameOver(reason = 'lives') {
        this.gameState = 'gameOver';
        this.showGameOverScreen(reason);
    }
    
    showGameOverScreen(reason = 'lives') {
        this.showScreen('gameOverScreen');
        
        // Atualizar pontuação final
        const gameOverScoreElement = document.getElementById('gameOverScore');
        if (gameOverScoreElement) {
            gameOverScoreElement.textContent = this.calculateTotalScore();
        }
        
        // Atualizar razão da derrota
        const defeatReasonElement = document.getElementById('defeatReason');
        if (defeatReasonElement) {
            let reasonText = '';
            switch(reason) {
                case 'lives':
                    reasonText = 'Você perdeu todas as vidas!';
                    break;
                case 'time':
                    reasonText = 'O tempo acabou!';
                    break;
                case 'fall':
                    reasonText = 'Você caiu no abismo!';
                    break;
                case 'enemy':
                    reasonText = 'Você foi derrotado por um inimigo!';
                    break;
                default:
                    reasonText = 'Game Over!';
            }
            defeatReasonElement.textContent = reasonText;
        }
        
        // Atualizar estatísticas
        const levelElement = document.getElementById('gameOverLevel');
        if (levelElement) {
            levelElement.textContent = this.currentLevel;
        }
        
        const timeElement = document.getElementById('gameOverTime');
        if (timeElement) {
            const totalTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
            const minutes = Math.floor(totalTime / 60);
            const seconds = totalTime % 60;
            timeElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
        
        const energyElement = document.getElementById('gameOverEnergy');
        if (energyElement) {
            energyElement.textContent = this.totalEnergyCollected || 0;
        }
        
        // Adicionar efeitos visuais e atualizar dados
        setTimeout(() => {
            this.createDefeatEffects();
            this.updateDefeatScreenData();
            this.animateProgressBars();
        }, 100);
    }
    
    updateLivesDisplay() {
        const livesElement = document.getElementById('livesDisplay');
        if (livesElement) {
            livesElement.textContent = '❤️'.repeat(this.lives) + '🖤'.repeat(this.maxLives - this.lives);
        }
    }
    
    showRespawnMessage() {
        const message = document.createElement('div');
        message.className = 'respawn-message';
        message.textContent = `Vidas restantes: ${this.lives}`;
        message.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(255, 68, 68, 0.9);
            color: white;
            padding: 20px;
            border-radius: 10px;
            font-size: 18px;
            z-index: 1000;
            animation: fadeInOut 2s ease-in-out;
        `;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 2000);
    }
    
    updateMovingPlatforms() {
        this.movingPlatforms.forEach(platform => {
            platform.x += platform.speed * platform.direction;
            
            // Inverter direção quando atingir os limites
            if (platform.x <= platform.minX || platform.x + platform.width >= platform.maxX) {
                platform.direction *= -1;
            }
        });
    }
    
    checkMovingPlatformCollisions() {
        this.movingPlatforms.forEach(platform => {
            // Verificar colisão horizontal
            if (this.player.x < platform.x + platform.width &&
                this.player.x + this.player.width > platform.x) {
                
                // Verificar colisão vertical apenas quando o jogador está caindo e vem de cima
                if (this.player.velocityY > 0 && 
                    this.player.y < platform.y && 
                    this.player.y + this.player.height > platform.y &&
                    this.player.y + this.player.height < platform.y + platform.height) {
                    
                    // Colisão por cima (jogador pousando na plataforma)
                    this.player.y = platform.y - this.player.height;
                    this.player.velocityY = 0;
                    this.player.onGround = true;
                    this.player.jumpsRemaining = this.player.maxJumps; // Reset pulos ao tocar o chão
                    
                    // Rastrear uso de plataforma móvel para objetivos
                    if (!platform.used) {
                        platform.used = true;
                        this.movingPlatformsUsed++;
                    }
                    
                    // Mover jogador junto com a plataforma
                    this.player.x += platform.speed * platform.direction;
                }
                // Colisão por baixo (apenas quando subindo e batendo na plataforma)
                else if (this.player.velocityY < 0 && 
                         this.player.y > platform.y + platform.height &&
                         this.player.y < platform.y + platform.height + 10) {
                    this.player.y = platform.y + platform.height;
                    this.player.velocityY = 0;
                }
            }
            
            // Verificar colisões laterais apenas quando há sobreposição vertical significativa
            if (this.player.y < platform.y + platform.height - 5 &&
                this.player.y + this.player.height > platform.y + 5) {
                
                // Colisão lateral esquerda
                if (this.player.velocityX > 0 && 
                    this.player.x < platform.x && 
                    this.player.x + this.player.width > platform.x) {
                    this.player.x = platform.x - this.player.width;
                    this.player.velocityX = 0;
                }
                // Colisão lateral direita
                else if (this.player.velocityX < 0 && 
                         this.player.x > platform.x + platform.width &&
                         this.player.x < platform.x + platform.width) {
                    this.player.x = platform.x + platform.width;
                    this.player.velocityX = 0;
                }
                
                // Verificar se o jogador pisou em uma plataforma instável
                if (platform.unstable && !platform.collapsing && 
                    this.player.y + this.player.height <= platform.y + 5 &&
                    this.player.velocityY >= 0) {
                    platform.collapsing = true;
                    platform.collapseTimer = 60; // 1 segundo a 60 FPS
                }
            }
        });
    }
    
    updateEducationalTips() {
        this.tipTimer++;
        
        // Mostrar uma nova dica a cada 10 segundos (600 frames a 60fps)
        if (this.tipTimer >= 600) {
            this.showEducationalTip();
            this.tipTimer = 0;
        }
    }
    
    showEducationalTip() {
        const tip = this.educationalTips[this.currentTipIndex];
        
        // Criar elemento de dica temporário
        const tipElement = document.createElement('div');
        tipElement.className = 'educational-tip';
        tipElement.textContent = tip;
        tipElement.style.cssText = `
            position: fixed;
            top: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 255, 255, 0.95);
            padding: 15px 25px;
            border-radius: 20px;
            font-size: 1.1rem;
            font-weight: bold;
            color: #2d3436;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
            z-index: 1000;
            animation: slideDown 0.5s ease, fadeOut 0.5s ease 3s;
            max-width: 400px;
            text-align: center;
        `;
        
        document.body.appendChild(tipElement);
        
        // Remover dica após 4 segundos
        setTimeout(() => {
            if (tipElement.parentNode) {
                tipElement.parentNode.removeChild(tipElement);
            }
        }, 4000);
        
        // Avançar para próxima dica
        this.currentTipIndex = (this.currentTipIndex + 1) % this.educationalTips.length;
    }
    
    checkPlatformCollisions() {
        this.player.onGround = false;
        
        this.platforms.forEach(platform => {
            // Verificar colisão horizontal
            if (this.player.x < platform.x + platform.width &&
                this.player.x + this.player.width > platform.x) {
                
                // Verificar colisão vertical apenas quando o jogador está caindo e vem de cima
                if (this.player.velocityY > 0 && 
                    this.player.y < platform.y && 
                    this.player.y + this.player.height > platform.y &&
                    this.player.y + this.player.height < platform.y + platform.height) {
                    
                    // Colisão por cima (jogador pousando na plataforma)
                    this.player.y = platform.y - this.player.height;
                    this.player.velocityY = 0;
                    this.player.onGround = true;
                }
                // Colisão por baixo (apenas quando subindo e batendo na plataforma)
                else if (this.player.velocityY < 0 && 
                         this.player.y > platform.y + platform.height &&
                         this.player.y < platform.y + platform.height + 10) {
                    this.player.y = platform.y + platform.height;
                    this.player.velocityY = 0;
                }
            }
            
            // Verificar colisões laterais apenas quando há sobreposição vertical significativa
            if (this.player.y < platform.y + platform.height - 5 &&
                this.player.y + this.player.height > platform.y + 5) {
                
                // Colisão lateral esquerda
                if (this.player.velocityX > 0 && 
                    this.player.x < platform.x && 
                    this.player.x + this.player.width > platform.x) {
                    this.player.x = platform.x - this.player.width;
                    this.player.velocityX = 0;
                }
                // Colisão lateral direita
                else if (this.player.velocityX < 0 && 
                         this.player.x > platform.x + platform.width &&
                         this.player.x < platform.x + platform.width) {
                    this.player.x = platform.x + platform.width;
                    this.player.velocityX = 0;
                }
            }
        });
    }
    
    checkEnergyCollisions() {
        this.energyItems.forEach(item => {
            if (!item.collected &&
                this.player.x < item.x + 30 &&
                this.player.x + this.player.width > item.x &&
                this.player.y < item.y + 30 &&
                this.player.y + this.player.height > item.y) {
                
                // Coletar energia
                item.collected = true;
                this.energyCollected[item.type]++;
                this.totalEnergyCollected++;
                
                // Pontuação base
                const basePoints = 50;
                this.levelScore += basePoints;
                this.totalScore += basePoints;
                
                this.updateUI();
                this.updateScoreDisplay();
                
                // Verificar progresso dos objetivos
                this.checkObjectiveProgress();
                
                // Sons de coleta específicos por tipo de energia
                if (this.audioEnabled && window.audioManager) {
                    // Som específico por tipo de energia
                    switch(item.type) {
                        case 'solar':
                            window.audioManager.playSound('collectSolar', 0.4);
                            break;
                        case 'wind':
                            window.audioManager.playSound('collectWind', 0.4);
                            break;
                        case 'hydro':
                            window.audioManager.playSound('collectHydro', 0.4);
                            break;
                        default:
                            window.audioManager.playSound('collectEnergy', 0.4);
                    }
                    
                    // Sons de combo removidos
                }
                
                // Mostrar informação educativa
                this.showEnergyInfo(item.type);
                
                // Efeito visual de coleta
                this.createCollectEffect(item.x, item.y);
            }
        });
    }
    
    createCollectEffect(x, y) {
        // Criar efeito visual simples de coleta
        const effect = {
            x: x,
            y: y,
            scale: 1,
            opacity: 1,
            duration: 30
        };
        
        // Animar efeito (implementação simplificada)
        let frame = 0;
        const animate = () => {
            if (frame < effect.duration) {
                frame++;
                requestAnimationFrame(animate);
            }
        };
        animate();
    }
    
    checkBoundaries() {
        // Limites horizontais - usar worldWidth para permitir movimento pelo mundo inteiro
        if (this.player.x < 0) {
            this.player.x = 0;
            this.player.velocityX = 0;
        } else if (this.player.x + this.player.width > this.worldWidth) {
            this.player.x = this.worldWidth - this.player.width;
            this.player.velocityX = 0;
        }
        
        // Limite inferior (perder vida se cair no buraco)
        if (this.player.y > this.canvas.height) {
            this.playerDeath('fall');
        }
    }
    

    
    checkWinCondition() {
        // Verificar se o nível atual foi completado
        if (this.checkLevelCompletion()) {
            return; // O método checkLevelCompletion já lida com a conclusão
        }
        
        // Verificar limite de tempo se houver
        const config = this.levelConfigs[this.currentLevel] || this.generateDynamicLevelConfig(this.currentLevel);
        if (config && config.timeLimit) {
            this.updateTimer();
        }
    }
    
    showWinScreen() {
        // Atualizar pontuação final
        document.getElementById('finalSolar').textContent = this.energyCollected.solar;
        document.getElementById('finalWind').textContent = this.energyCollected.wind;
        document.getElementById('finalHydro').textContent = this.energyCollected.hydro;
        
        this.showScreen('victoryScreen');
        
        // Adicionar efeitos visuais e atualizar dados
        setTimeout(() => {
            this.createVictoryParticles();
            this.updateVictoryScreenData();
            this.animateProgressBars();
        }, 100);
    }
    
    render() {
        if (this.gameState !== 'playing') return;
        
        // Limpar canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Salvar contexto para aplicar câmera
        this.ctx.save();
        this.ctx.translate(-this.camera.x, -this.camera.y);
        
        // Desenhar fundo
        this.drawBackground();
        
        // Desenhar plataformas
        this.drawPlatforms();
        
        // Desenhar buracos visuais com sombras
        this.drawVisualHoles();
        
        // Desenhar inimigos
        this.drawEnemies();
        
        // Desenhar zonas de vento
        this.drawWindZones();
        
        // Desenhar plataformas móveis
        this.drawMovingPlatforms();
        
        // Desenhar itens de energia
        this.drawEnergyItems();
        
        // Desenhar itens de escudo
        this.drawShieldItems();
        
        // Desenhar efeitos de morte
        this.drawDeathEffects();
        
        // Desenhar jogador
        this.drawPlayer();
        
        // Restaurar contexto
        this.ctx.restore();
        
        // Desenhar UI (sem câmera)
        this.drawUI();
    }
    
    drawBackground() {
        // Céu expandido para o mundo inteiro
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.7, '#98FB98');
        gradient.addColorStop(1, '#228B22');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(this.camera.x, 0, this.canvas.width, this.canvas.height);
        
        // Nuvens distribuídas pelo mundo
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        
        // Nuvens em diferentes posições
        const cloudPositions = [
            { x: 100, y: 50 },
            { x: 600, y: 80 },
            { x: 1200, y: 60 },
            { x: 1800, y: 70 },
            { x: 2400, y: 55 },
            { x: 3000, y: 65 }
        ];
        
        cloudPositions.forEach(cloud => {
             this.ctx.beginPath();
             this.ctx.arc(cloud.x, cloud.y, 20, 0, Math.PI * 2);
             this.ctx.arc(cloud.x + 20, cloud.y, 25, 0, Math.PI * 2);
             this.ctx.arc(cloud.x + 40, cloud.y, 20, 0, Math.PI * 2);
             this.ctx.fill();
         });
     }
     
     drawVisualHoles() {
          if (!this.visualHoles) return;
          
          this.visualHoles.forEach(hole => {
              // Desenhar sombra do buraco (efeito de profundidade)
              this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
              this.ctx.fillRect(hole.x, hole.y, hole.width, hole.height);
              
              // Adicionar gradiente para efeito de profundidade
              const gradient = this.ctx.createLinearGradient(hole.x, hole.y, hole.x, hole.y + hole.height);
              gradient.addColorStop(0, 'rgba(0, 0, 0, 0.1)');
              gradient.addColorStop(1, 'rgba(0, 0, 0, 0.4)');
              this.ctx.fillStyle = gradient;
              this.ctx.fillRect(hole.x, hole.y, hole.width, hole.height);
              
              // Bordas com sombra
              this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
              this.ctx.lineWidth = 2;
              this.ctx.strokeRect(hole.x, hole.y, hole.width, hole.height);
          });
      }
     
     drawEnemies() {
        this.enemies.forEach(enemy => {
            // Verificar se o inimigo está visível na tela (culling)
            if (enemy.x + enemy.width < this.camera.x || 
                enemy.x > this.camera.x + this.canvas.width ||
                enemy.y + enemy.height < this.camera.y || 
                enemy.y > this.camera.y + this.canvas.height) {
                return; // Pular inimigos fora da tela
            }
            
            if (enemy.type === 'spikes') {
                 // Desenhar espinhos
                 this.ctx.fillStyle = enemy.color;
                 const spikeCount = 3;
                 const spikeWidth = enemy.width / spikeCount;
                 
                 for (let i = 0; i < spikeCount; i++) {
                     const x = enemy.x + i * spikeWidth;
                     this.ctx.beginPath();
                     this.ctx.moveTo(x, enemy.y + enemy.height);
                     this.ctx.lineTo(x + spikeWidth / 2, enemy.y);
                     this.ctx.lineTo(x + spikeWidth, enemy.y + enemy.height);
                     this.ctx.closePath();
                     this.ctx.fill();
                 }
             } else if (enemy.type === 'bird') {
                 // Desenhar pássaro
                 this.ctx.fillStyle = enemy.color;
                 
                 // Corpo do pássaro (oval)
                 this.ctx.beginPath();
                 this.ctx.ellipse(enemy.x + enemy.width/2, enemy.y + enemy.height/2, 
                                 enemy.width/2, enemy.height/3, 0, 0, 2 * Math.PI);
                 this.ctx.fill();
                 
                 // Asas (movimento)
                 const wingFlap = Math.sin(Date.now() * 0.01) * 5;
                 this.ctx.fillStyle = '#654321';
                 this.ctx.fillRect(enemy.x - 5, enemy.y + 5 + wingFlap, 8, 3);
                 this.ctx.fillRect(enemy.x + enemy.width - 3, enemy.y + 5 - wingFlap, 8, 3);
                 
                 // Olho
                 this.ctx.fillStyle = '#FFFFFF';
                 this.ctx.fillRect(enemy.x + 8, enemy.y + 3, 4, 4);
                 this.ctx.fillStyle = '#000000';
                 this.ctx.fillRect(enemy.x + 9, enemy.y + 4, 2, 2);
             } else if (enemy.type === 'drone') {
                 // Desenhar drone
                 this.ctx.fillStyle = enemy.color;
                 this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
                 
                 // Hélices (girando)
                 const rotation = Date.now() * 0.02;
                 this.ctx.fillStyle = '#333333';
                 
                 // Hélice esquerda
                 this.ctx.save();
                 this.ctx.translate(enemy.x + 5, enemy.y - 3);
                 this.ctx.rotate(rotation);
                 this.ctx.fillRect(-8, -1, 16, 2);
                 this.ctx.restore();
                 
                 // Hélice direita
                 this.ctx.save();
                 this.ctx.translate(enemy.x + enemy.width - 5, enemy.y - 3);
                 this.ctx.rotate(rotation);
                 this.ctx.fillRect(-8, -1, 16, 2);
                 this.ctx.restore();
                 
                 // LED vermelho
                 this.ctx.fillStyle = '#FF0000';
                 this.ctx.fillRect(enemy.x + enemy.width/2 - 1, enemy.y + 2, 2, 2);
             } else {
                 // Inimigo padrão (criatura vermelha)
                 this.ctx.fillStyle = enemy.color;
                 this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
                 
                 // Olhos
                 this.ctx.fillStyle = '#FFFFFF';
                 this.ctx.fillRect(enemy.x + 5, enemy.y + 5, 6, 6);
                 this.ctx.fillRect(enemy.x + 19, enemy.y + 5, 6, 6);
                 
                 // Pupilas
                 this.ctx.fillStyle = '#000000';
                 this.ctx.fillRect(enemy.x + 7, enemy.y + 7, 2, 2);
                 this.ctx.fillRect(enemy.x + 21, enemy.y + 7, 2, 2);
                 
                 // Emoji de perigo
                 this.ctx.fillStyle = '#FFFFFF';
                 this.ctx.font = '20px Arial';
                 this.ctx.textAlign = 'center';
                 this.ctx.fillText('👾', enemy.x + enemy.width / 2, enemy.y + enemy.height - 5);
             }
         });
     }
    
    drawWindZones() {
        this.windZones.forEach(zone => {
            // Verificar se a zona está visível na tela (culling)
            if (zone.x + zone.width < this.camera.x || 
                zone.x > this.camera.x + this.canvas.width ||
                zone.y + zone.height < this.camera.y || 
                zone.y > this.camera.y + this.canvas.height) {
                return; // Pular zonas fora da tela
            }
            
            // Desenhar zona de vento semi-transparente
            this.ctx.save();
            this.ctx.globalAlpha = 0.1;
            this.ctx.fillStyle = zone.direction > 0 ? '#87CEEB' : '#FFB6C1'; // Azul para direita, rosa para esquerda
            this.ctx.fillRect(
                zone.x - this.camera.x,
                zone.y - this.camera.y,
                zone.width,
                zone.height
            );
            this.ctx.restore();
            
            // Desenhar bordas da zona
            this.ctx.strokeStyle = zone.direction > 0 ? '#4682B4' : '#FF69B4';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([5, 5]);
            this.ctx.strokeRect(
                zone.x - this.camera.x,
                zone.y - this.camera.y,
                zone.width,
                zone.height
            );
            this.ctx.setLineDash([]);
            
            // Desenhar partículas de vento
            zone.particles.forEach(particle => {
                const alpha = particle.life / particle.maxLife;
                this.ctx.save();
                this.ctx.globalAlpha = alpha;
                this.ctx.fillStyle = '#FFFFFF';
                this.ctx.beginPath();
                this.ctx.arc(
                    particle.x - this.camera.x,
                    particle.y - this.camera.y,
                    2,
                    0,
                    Math.PI * 2
                );
                this.ctx.fill();
                this.ctx.restore();
            });
            
            // Desenhar seta indicando direção do vento
            const arrowX = zone.x + zone.width / 2 - this.camera.x;
            const arrowY = zone.y + zone.height / 2 - this.camera.y;
            
            this.ctx.save();
            this.ctx.strokeStyle = zone.direction > 0 ? '#4682B4' : '#FF69B4';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            
            // Linha principal da seta
            this.ctx.moveTo(arrowX - 20 * zone.direction, arrowY);
            this.ctx.lineTo(arrowX + 20 * zone.direction, arrowY);
            
            // Ponta da seta
            this.ctx.moveTo(arrowX + 20 * zone.direction, arrowY);
            this.ctx.lineTo(arrowX + 15 * zone.direction, arrowY - 5);
            this.ctx.moveTo(arrowX + 20 * zone.direction, arrowY);
            this.ctx.lineTo(arrowX + 15 * zone.direction, arrowY + 5);
            
            this.ctx.stroke();
            this.ctx.restore();
        });
    }
    
    drawDeathEffects() {
         if (!this.deathEffects) return;
         
         this.deathEffects.forEach((effect, index) => {
             effect.particles.forEach(particle => {
                 if (particle.life > 0) {
                     this.ctx.fillStyle = particle.color;
                     this.ctx.fillRect(particle.x - 2, particle.y - 2, 4, 4);
                     
                     // Atualizar partícula
                     particle.x += particle.velocityX;
                     particle.y += particle.velocityY;
                     particle.velocityY += 0.3; // Gravidade
                     particle.life--;
                 }
             });
             
             // Remover efeito quando terminar
             effect.duration--;
             if (effect.duration <= 0) {
                 this.deathEffects.splice(index, 1);
             }
         });
     }
     
     drawUI() {
          // Desenhar vidas
          this.ctx.fillStyle = '#FFFFFF';
          this.ctx.font = '20px Arial';
          this.ctx.textAlign = 'left';
          this.ctx.fillText(`Vidas: ${'❤️'.repeat(this.lives)}${'🖤'.repeat(this.maxLives - this.lives)}`, 10, 30);
          
          // Desenhar escudos
          this.ctx.fillStyle = '#00FFFF';
          this.ctx.fillText(`Escudos: ${'🛡️'.repeat(this.shield.count)}`, 10, 60);
          
          // Desenhar escudo ativo
          if (this.shield.active) {
              this.ctx.fillStyle = '#FFFF00';
              this.ctx.fillText(`Escudo Ativo: ${Math.ceil(this.shield.timer / 1000)}s`, 10, 90);
          }
          
          // Desenhar nível de dificuldade
          this.ctx.fillStyle = '#FF6666';
          this.ctx.font = '16px Arial';
          this.ctx.fillText(`Dificuldade: ${this.difficulty.level}`, 10, 120);
          
          // Desenhar posição do jogador (debug)
          this.ctx.fillStyle = '#000000';
          this.ctx.font = '14px Arial';
          this.ctx.fillText(`Posição: ${Math.floor(this.player.x)}, ${Math.floor(this.player.y)}`, 10, 150);
          this.ctx.fillText(`Câmera: ${Math.floor(this.camera.x)}`, 10, 170);
      }
    
    drawPlatforms() {
        this.platforms.forEach(platform => {
            // Verificar se a plataforma está visível na tela (culling)
            if (platform.x + platform.width < this.camera.x || 
                platform.x > this.camera.x + this.canvas.width ||
                platform.y + platform.height < this.camera.y || 
                platform.y > this.camera.y + this.canvas.height) {
                return; // Pular plataformas fora da tela
            }
            
            // Plataformas instáveis têm aparência diferente
            if (platform.unstable) {
                // Cor mais clara e efeito de rachadura
                this.ctx.fillStyle = platform.collapsing ? '#D2691E' : platform.color;
                this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
                
                // Borda vermelha para indicar perigo
                this.ctx.strokeStyle = platform.collapsing ? '#FF4500' : '#8B4513';
                this.ctx.lineWidth = 2;
                this.ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
                
                // Adicionar linhas de rachadura se estiver desabando
                if (platform.collapsing) {
                    this.ctx.strokeStyle = '#8B0000';
                    this.ctx.lineWidth = 1;
                    this.ctx.beginPath();
                    this.ctx.moveTo(platform.x + platform.width * 0.3, platform.y);
                    this.ctx.lineTo(platform.x + platform.width * 0.2, platform.y + platform.height);
                    this.ctx.moveTo(platform.x + platform.width * 0.7, platform.y);
                    this.ctx.lineTo(platform.x + platform.width * 0.8, platform.y + platform.height);
                    this.ctx.stroke();
                }
            } else {
                // Plataformas normais
                this.ctx.fillStyle = platform.color;
                this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
                
                // Adicionar borda
                this.ctx.strokeStyle = '#2F5233';
                this.ctx.lineWidth = 2;
                this.ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
            }
        });
    }
    
    drawMovingPlatforms() {
        this.movingPlatforms.forEach(platform => {
            // Plataforma móvel com gradiente
            const gradient = this.ctx.createLinearGradient(
                platform.x, platform.y, 
                platform.x + platform.width, platform.y + platform.height
            );
            gradient.addColorStop(0, '#FF6B6B');
            gradient.addColorStop(0.5, '#FF8E53');
            gradient.addColorStop(1, '#FF6B6B');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // Borda brilhante para indicar movimento
            this.ctx.strokeStyle = '#FFD93D';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
            
            // Indicador de direção
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.font = '16px Arial';
            this.ctx.textAlign = 'center';
            const arrow = platform.direction > 0 ? '→' : '←';
            this.ctx.fillText(arrow, platform.x + platform.width/2, platform.y + platform.height/2 + 6);
        });
    }
    
    drawEnergyItems() {
        this.energyItems.forEach(item => {
            if (!item.collected) {
                // Verificação de segurança para emoji
                let emoji = item.emoji;
                if (!emoji || emoji === 'undefined') {
                    // Fallback baseado no tipo
                    switch(item.type) {
                        case 'solar': emoji = '☀️'; break;
                        case 'wind': emoji = '💨'; break;
                        case 'hydro': emoji = '💧'; break;
                        default: emoji = '⚡'; break;
                    }
                }
                
                // Efeito de flutuação
                const float = Math.sin(Date.now() * 0.005 + item.x * 0.01) * 3;
                
                this.ctx.font = '24px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(emoji, item.x + 15, item.y + 20 + float);
                
                // Brilho ao redor do item
                this.ctx.shadowColor = this.getEnergyColor(item.type);
                this.ctx.shadowBlur = 10;
                this.ctx.fillText(emoji, item.x + 15, item.y + 20 + float);
                this.ctx.shadowBlur = 0;
            }
        });
    }
    
    getEnergyColor(type) {
        switch(type) {
            case 'solar': return '#f39c12';
            case 'wind': return '#74b9ff';
            case 'hydro': return '#00b894';
            default: return '#ffffff';
        }
    }
    
    drawShieldItems() {
        if (!this.shieldItems) return;
        
        this.shieldItems.forEach(item => {
            if (!item.collected) {
                // Efeito de flutuação
                item.bobOffset += 0.1;
                const bobY = item.y + Math.sin(item.bobOffset) * 2;
                
                // Desenhar escudo
                this.ctx.fillStyle = '#00FFFF';
                this.ctx.fillRect(item.x, bobY, item.width, item.height);
                
                // Borda brilhante
                this.ctx.strokeStyle = '#FFFFFF';
                this.ctx.lineWidth = 2;
                this.ctx.strokeRect(item.x, bobY, item.width, item.height);
                
                // Emoji de escudo
                this.ctx.fillStyle = '#FFFFFF';
                this.ctx.font = '20px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText('🛡️', item.x + item.width / 2, bobY + item.height - 2);
            }
        });
    }
    
    drawPlayer() {
        // Efeito de escudo ativo
        if (this.shield.active) {
            this.ctx.strokeStyle = '#00FFFF';
            this.ctx.lineWidth = 3;
            this.ctx.setLineDash([5, 5]);
            this.ctx.strokeRect(this.player.x - 5, this.player.y - 5, this.player.width + 10, this.player.height + 10);
            this.ctx.setLineDash([]);
        }
        
        // Desenhar sombra
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        this.ctx.fillRect(this.player.x + 5, this.player.y + this.player.height + 2, this.player.width - 10, 5);
        
        // Desenhar jogador como emoji (mais nítido)
        this.ctx.font = 'bold 32px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#000000'; // Cor sólida para melhor contraste
        this.ctx.fillText(this.player.emoji, this.player.x + this.player.width/2, this.player.y + this.player.height - 5);
        
        // Efeito de movimento mais sutil e nítido
        if (Math.abs(this.player.velocityX) > 1) {
            this.ctx.fillStyle = '#87CEEB'; // Azul claro sólido em vez de transparente
            this.ctx.fillRect(this.player.x - 5, this.player.y, 2, this.player.height);
        }
    }
    
    gameLoop() {
        const now = performance.now();
        
        // Controle de FPS - limitar a 60 FPS
        if (!this.lastFrameTime) this.lastFrameTime = now;
        const deltaTime = now - this.lastFrameTime;
        
        if (deltaTime >= 16.67) { // ~60 FPS
            this.handleInput();
            this.updatePhysics();
            this.render();
            
            this.lastFrameTime = now;
        }
        
        requestAnimationFrame(() => this.gameLoop());
    }

    // Efeitos visuais para telas de vitória e derrota
    createVictoryParticles() {
        const particlesContainer = document.querySelector('.victory-particles');
        if (!particlesContainer) return;

        // Limpar partículas existentes
        particlesContainer.innerHTML = '';

        // Criar confetes
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'absolute';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = this.getRandomColor();
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = '-10px';
            confetti.style.borderRadius = '50%';
            confetti.style.animation = `confettiFall ${2 + Math.random() * 3}s linear infinite`;
            confetti.style.animationDelay = Math.random() * 2 + 's';
            particlesContainer.appendChild(confetti);
        }

        // Criar estrelas brilhantes
        for (let i = 0; i < 20; i++) {
            const star = document.createElement('div');
            star.innerHTML = '✨';
            star.style.position = 'absolute';
            star.style.fontSize = '20px';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.animation = `starTwinkle ${1 + Math.random() * 2}s ease-in-out infinite`;
            star.style.animationDelay = Math.random() * 2 + 's';
            particlesContainer.appendChild(star);
        }
    }

    createDefeatEffects() {
        // Tela de derrota simplificada - sem efeitos visuais
        // Função mantida para compatibilidade mas não faz nada
    }

    getRandomColor() {
        const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    animateProgressBars() {
        // Animar barras de progresso de energia na tela de vitória
        const energyBars = document.querySelectorAll('.energy-progress-fill');
        energyBars.forEach((bar, index) => {
            setTimeout(() => {
                const percentage = Math.min((this.energyCollected[Object.keys(this.energyCollected)[index]] || 0) * 10, 100);
                bar.style.width = percentage + '%';
            }, index * 200);
        });

        // Animar barras de análise na tela de derrota
        const analysisBars = document.querySelectorAll('.analysis-progress-fill');
        analysisBars.forEach((bar, index) => {
            setTimeout(() => {
                let percentage = 0;
                if (bar.classList.contains('score-progress')) {
                    percentage = Math.min((this.score / 1000) * 100, 100);
                } else if (bar.classList.contains('level-progress')) {
                    percentage = Math.min((this.currentLevel / 10) * 100, 100);
                } else if (bar.classList.contains('energy-progress')) {
                    const totalEnergy = Object.values(this.energyCollected).reduce((a, b) => a + b, 0);
                    percentage = Math.min((totalEnergy / 50) * 100, 100);
                } else if (bar.classList.contains('time-progress')) {
                    percentage = Math.min((this.gameTime / 300) * 100, 100); // 5 minutos máximo
                }
                bar.style.width = percentage + '%';
            }, index * 300);
        });
    }

    updateVictoryScreenData() {
        // Atualizar dados da tela de vitória
        const elements = {
            'final-score': this.score.toLocaleString(),
            'final-level': this.currentLevel,
            'total-energies': Object.values(this.energyCollected).reduce((a, b) => a + b, 0),
            'total-time': this.formatTime(this.gameTime),
            'highest-combo': this.highestCombo || 0,
            'solar-collected': this.energyCollected.solar || 0,
            'wind-collected': this.energyCollected.wind || 0,
            'hydro-collected': this.energyCollected.hydro || 0,
            'co2-saved': Math.floor((Object.values(this.energyCollected).reduce((a, b) => a + b, 0)) * 2.3),
            'trees-planted': Math.floor((Object.values(this.energyCollected).reduce((a, b) => a + b, 0)) * 0.5),
            'energy-generated': Math.floor((Object.values(this.energyCollected).reduce((a, b) => a + b, 0)) * 1.8)
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });

        // Determinar medalha e rank
        const medalElement = document.querySelector('.medal-display');
        const rankElement = document.querySelector('.rank-display');
        
        if (medalElement && rankElement) {
            let medal = '🥉';
            let rank = 'Iniciante Ecológico';
            
            if (this.score >= 5000) {
                medal = '🥇';
                rank = 'Herói Ambiental';
            } else if (this.score >= 3000) {
                medal = '🥈';
                rank = 'Guardião Verde';
            }
            
            medalElement.textContent = medal;
            rankElement.textContent = rank;
        }
    }

    updateDefeatScreenData() {
        // Tela de derrota simplificada - não mostra progresso
        // Apenas atualiza a mensagem de derrota se necessário
        const defeatReason = document.getElementById('defeatReason');
        if (defeatReason) {
            defeatReason.textContent = 'Game Over';
        }
    }
}

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    const game = new EcoHeroGame();
    window.game = game; // Tornar o jogo acessível globalmente
    
    // Event listener para o botão de toggle do painel de objetivos
    const objectivesToggle = document.getElementById('toggleObjectives');
    const objectivesContent = document.getElementById('objectivesContent');
    
    if (objectivesToggle && objectivesContent) {
        // Definir estado inicial
        objectivesToggle.textContent = '🔽';
        objectivesToggle.title = 'Minimizar Objetivos';
        
        objectivesToggle.addEventListener('click', () => {
            const isExpanded = objectivesContent.style.display !== 'none';
            objectivesContent.style.display = isExpanded ? 'none' : 'block';
            
            if (isExpanded) {
                objectivesToggle.textContent = '🔼';
                objectivesToggle.title = 'Expandir Objetivos';
            } else {
                objectivesToggle.textContent = '🔽';
                objectivesToggle.title = 'Minimizar Objetivos';
            }
        });
    }
    
    // Event listeners para tela de derrota
    const tryAgainBtn = document.getElementById('tryAgainBtn');
    if (tryAgainBtn) {
        tryAgainBtn.addEventListener('click', () => {
            game.restartLevel();
        });
    }
    
    const backToMenuBtn3 = document.getElementById('backToMenuBtn3');
    if (backToMenuBtn3) {
        backToMenuBtn3.addEventListener('click', () => {
            game.showMainMenu();
        });
    }
    
    // Event listeners para tela de vitória
    const playAgainBtn = document.getElementById('playAgainBtn');
    if (playAgainBtn) {
        playAgainBtn.addEventListener('click', () => {
            game.restartGame();
        });
    }
    
    const backToMenuBtn4 = document.getElementById('backToMenuBtn4');
    if (backToMenuBtn4) {
        backToMenuBtn4.addEventListener('click', () => {
            game.showMainMenu();
        });
    }
    
    // Event listener para o botão de áudio
    const audioBtn = document.getElementById('audioBtn');
    if (audioBtn) {
        audioBtn.addEventListener('click', async () => {
            try {
                if (!game.audioInitialized) {
                    // Tentar inicializar o áudio
                    await window.audioManager.forceInitialize();
                    game.audioInitialized = true;
                    game.audioEnabled = true;
                    
                    // Atualizar visual do botão
                    audioBtn.classList.add('active');
                    audioBtn.innerHTML = '🔊 Som Ativo';
                    audioBtn.title = 'Som ativado';
                    
                    // Tocar som de confirmação
                    window.audioManager.playSound('shieldActivate');
                    
                    console.log('Áudio inicializado com sucesso!');
                } else {
                    // Toggle do áudio
                    game.audioEnabled = !game.audioEnabled;
                    
                    if (game.audioEnabled) {
                        audioBtn.classList.add('active');
                        audioBtn.classList.remove('disabled');
                        audioBtn.innerHTML = '🔊 Som Ativo';
                        audioBtn.title = 'Som ativado';
                        window.audioManager.playSound('shieldActivate');
                    } else {
                        audioBtn.classList.remove('active');
                        audioBtn.classList.add('disabled');
                        audioBtn.innerHTML = '🔇 Som Desativado';
                        audioBtn.title = 'Som desativado';
                    }
                }
            } catch (error) {
                console.error('Erro ao inicializar áudio:', error);
                audioBtn.classList.add('disabled');
                audioBtn.innerHTML = '🔇 Erro no Som';
                audioBtn.title = 'Erro ao ativar áudio - ' + error.message;
            }
        });
    }
});