// EcoCity Game - JavaScript Implementation
// Debug timestamp: 2024-12-19 15:30:00
// Cache Buster: v2.0.1 - Fixed addEventListener error
class EcoCityGame {
    constructor() {
        this.gameState = {
            score: 0,
            level: 1,
            population: 0,
            happiness: 100,
            pollution: 0,
            gameStartTime: Date.now(),  // Tempo de início do jogo
            resources: {
                energy: 200,        // Aumentado de 100 para 200
                money: 2500,        // Aumentado de 1000 para 2500  
                materials: 150,     // Aumentado de 50 para 150
                research: 25        // Aumentado de 0 para 25
            },
            buildings: [],
            selectedBuilding: null,
            gameRunning: false,
            levelProgress: 0,
            levelTarget: 100,
            lastAutoSave: Date.now(),
            autoSaveInterval: 300000, // 5 minutes in milliseconds
            objectives: [
                { id: 1, text: "Construa 3 painéis solares", target: 3, current: 0, type: "solar", completed: false },
                { id: 2, text: "Alcance 500 habitantes", target: 500, current: 0, type: "population", completed: false },
                { id: 3, text: "Mantenha poluição abaixo de 30", target: 30, current: 0, type: "pollution", completed: false },
                { id: 4, text: "Gere 200 pontos de pesquisa", target: 200, current: 0, type: "research", completed: false }
            ],
            achievements: [
                { id: 1, name: "Primeiro Passo", description: "Construa seu primeiro edifício", unlocked: false },
                { id: 2, name: "Cidade Verde", description: "Tenha 5 edifícios de energia renovável", unlocked: false },
                { id: 3, name: "Metrópole Sustentável", description: "Alcance 1000 habitantes", unlocked: false },
                { id: 4, name: "Inovador", description: "Desbloqueie todas as tecnologias", unlocked: false }
            ],
            economy: {
                marketCycle: 0,
                priceMultipliers: {
                    money: 1.0,
                    materials: 1.0,
                    energy: 1.0,
                    research: 1.0
                },
                trends: {
                    money: 'stable',
                    materials: 'stable', 
                    energy: 'stable',
                    research: 'stable'
                },
                lastUpdate: Date.now(),
                updateInterval: 30000, // 30 seconds
                volatility: 0.1 // How much prices can fluctuate
            },
            research: {
                availablePoints: 0,
                technologies: {
                    solarEfficiency: { name: "Eficiência Solar", cost: 50, unlocked: false, description: "Aumenta produção de energia solar em 25%" },
                    windOptimization: { name: "Otimização Eólica", cost: 75, unlocked: false, description: "Reduz custo de turbinas eólicas em 20%" },
                    greenBuilding: { name: "Construção Verde", cost: 100, unlocked: false, description: "Reduz poluição de edifícios residenciais" },
                    smartGrid: { name: "Rede Inteligente", cost: 150, unlocked: false, description: "Reduz consumo de energia em 15%" },
                    recycling: { name: "Reciclagem Avançada", cost: 120, unlocked: false, description: "Reduz custo de materiais em 10%" },
                    hydroPower: { name: "Energia Hidráulica", cost: 200, unlocked: false, description: "Desbloqueia usinas hidrelétricas" },
                    geothermalTech: { name: "Tecnologia Geotérmica", cost: 300, unlocked: false, description: "Desbloqueia energia geotérmica" },
                    ecoVillages: { name: "Eco Vilas", cost: 180, unlocked: false, description: "Desbloqueia eco vilas" },
                    greenMalls: { name: "Shoppings Verdes", cost: 250, unlocked: false, description: "Desbloqueia shoppings verdes" },
                    advancedLab: { name: "Laboratório Avançado", cost: 400, unlocked: false, description: "Desbloqueia centro de tecnologia" }
                },
                queue: [],
                researchSpeed: 1.0
            },
            events: {
                lastEventTime: Date.now(),
                eventInterval: 60000, // 1 minute between events
                activeEvents: [],
                eventHistory: []
            },
            achievements: {
                unlocked: [],
                progress: {},
                notifications: []
            }
        };

        this.buildingTypes = {
            energy: {
                solar: { name: "Painel Solar", icon: "☀️", cost: { money: 120, materials: 20 }, energy: 25, pollution: -2, research: 5 },
                wind: { name: "Turbina Eólica", icon: "💨", cost: { money: 180, materials: 30 }, energy: 35, pollution: -1, research: 8 },
                hydro: { name: "Usina Hidrelétrica", icon: "🌊", cost: { money: 300, materials: 50 }, energy: 60, pollution: -3, research: 12 },
                geothermal: { name: "Energia Geotérmica", icon: "🌋", cost: { money: 500, materials: 70, research: 30 }, energy: 80, pollution: -5, research: 20 }
            },
            residential: {
                house: { name: "Casa Ecológica", icon: "🏠", cost: { money: 100, materials: 15 }, population: 4, energy: -5, happiness: 5 },
                apartment: { name: "Apartamento Verde", icon: "🏢", cost: { money: 250, materials: 35 }, population: 12, energy: -10, happiness: 3 },
                ecoVillage: { name: "Eco Vila", icon: "🏘️", cost: { money: 400, materials: 55, research: 20 }, population: 20, energy: -8, happiness: 8 }
            },
            commercial: {
                shop: { name: "Loja Sustentável", icon: "🏪", cost: { money: 150, materials: 25 }, money: 60, materials: 5, energy: -8, happiness: 2 },
                market: { name: "Mercado Orgânico", icon: "🛒", cost: { money: 250, materials: 40 }, money: 100, materials: 8, energy: -12, happiness: 4 },
                mall: { name: "Shopping Verde", icon: "🏬", cost: { money: 500, materials: 70, research: 25 }, money: 180, materials: 12, energy: -20, happiness: 6 }
            },
            research: {
                lab: { name: "Laboratório", icon: "🔬", cost: { money: 180, materials: 30 }, research: 15, energy: -10 },
                techCenter: { name: "Centro de Tecnologia", icon: "🏭", cost: { money: 500, materials: 80, research: 50 }, research: 35, energy: -25, happiness: 5 },
                university: { name: "Universidade", icon: "🎓", cost: { money: 700, materials: 100, research: 100 }, research: 50, energy: -30, happiness: 8, population: 5 }
            }
        };

        this.eventDefinitions = {
            // Eventos positivos
            solarFlare: {
                name: "Erupção Solar",
                type: "positive",
                icon: "☀️",
                description: "Uma erupção solar aumenta a eficiência dos painéis solares",
                probability: 0.15,
                duration: 30000, // 30 segundos
                effects: { energyMultiplier: 1.5 },
                requirements: { minLevel: 1 }
            },
            windStorm: {
                name: "Tempestade de Vento",
                type: "positive", 
                icon: "💨",
                description: "Ventos fortes aumentam a produção das turbinas eólicas",
                probability: 0.12,
                duration: 25000,
                effects: { windMultiplier: 2.0 },
                requirements: { minLevel: 2 }
            },
            techBreakthrough: {
                name: "Descoberta Científica",
                type: "positive",
                icon: "🔬",
                description: "Uma descoberta científica acelera a pesquisa",
                probability: 0.1,
                duration: 45000,
                effects: { researchMultiplier: 1.8 },
                requirements: { minLevel: 2 }
            },
            
            // Eventos negativos/desastres
            earthquake: {
                name: "Terremoto",
                type: "disaster",
                icon: "🌍",
                description: "Um terremoto danifica edifícios e reduz a felicidade",
                probability: 0.08,
                duration: 20000,
                effects: { 
                    happinessReduction: 20,
                    buildingDamage: 0.1,
                    repairCost: 500
                },
                requirements: { minLevel: 3 }
            },
            drought: {
                name: "Seca",
                type: "disaster",
                icon: "🏜️",
                description: "Uma seca reduz a eficiência das usinas hidrelétricas",
                probability: 0.1,
                duration: 60000,
                effects: { hydroMultiplier: 0.3 },
                requirements: { minLevel: 3 }
            },
            economicCrisis: {
                name: "Crise Econômica",
                type: "disaster",
                icon: "📉",
                description: "Uma crise econômica aumenta os custos de construção",
                probability: 0.12,
                duration: 40000,
                effects: { costMultiplier: 1.5 },
                requirements: { minLevel: 2 }
            },
            
            // Eventos neutros/escolhas
            investmentOffer: {
                name: "Oferta de Investimento",
                type: "choice",
                icon: "💰",
                description: "Uma empresa oferece investimento em troca de poluição",
                probability: 0.15,
                choices: [
                    { text: "Aceitar", effects: { money: 1000, pollution: 30 } },
                    { text: "Recusar", effects: { happiness: 10 } }
                ],
                requirements: { minLevel: 2 }
            }
        };

        this.levelDefinitions = {
            1: {
                name: "Cidade Nascente",
                description: "Construa os primeiros edifícios sustentáveis",
                target: 100,
                rewards: { money: 500, materials: 50 },
                challenges: ["Construa 3 painéis solares", "Alcance 50 habitantes"],
                unlockedBuildings: ["energy.solar", "residential.house", "commercial.shop"],
                maxPollution: 50,
                bonusMultiplier: 1.0
            },
            2: {
                name: "Vila Ecológica",
                description: "Expanda com tecnologias verdes",
                target: 250,
                rewards: { money: 1000, materials: 100, research: 25 },
                challenges: ["Construa 2 turbinas eólicas", "Alcance 150 habitantes", "Mantenha felicidade acima de 80"],
                unlockedBuildings: ["energy.wind", "residential.apartment", "research.lab"],
                maxPollution: 40,
                bonusMultiplier: 1.2
            },
            3: {
                name: "Cidade Verde",
                description: "Desenvolva pesquisa e inovação",
                target: 500,
                rewards: { money: 2000, materials: 200, research: 75 },
                challenges: ["Construa 1 usina hidrelétrica", "Alcance 300 habitantes", "Gere 100 pontos de pesquisa"],
                unlockedBuildings: ["energy.hydro", "commercial.market", "residential.ecoVillage"],
                maxPollution: 30,
                bonusMultiplier: 1.5
            },
            4: {
                name: "Metrópole Sustentável",
                description: "Domine as tecnologias avançadas",
                target: 1000,
                rewards: { money: 5000, materials: 500, research: 200 },
                challenges: ["Construa 1 energia geotérmica", "Alcance 500 habitantes", "Construa centro de tecnologia"],
                unlockedBuildings: ["energy.geothermal", "commercial.mall", "research.techCenter"],
                maxPollution: 20,
                bonusMultiplier: 2.0
            },
            5: {
                name: "Utopia Ecológica",
                description: "Alcance a perfeição sustentável",
                target: 2000,
                rewards: { money: 10000, materials: 1000, research: 500 },
                challenges: ["Alcance 1000 habitantes", "Mantenha poluição abaixo de 10", "Felicidade acima de 95"],
                unlockedBuildings: ["research.university"],
                maxPollution: 10,
                bonusMultiplier: 3.0
            }
        };

        this.currentCategory = 'energy';
        this.gridSize = { width: 12, height: 8 };
        this.cityGrid = Array(this.gridSize.height).fill().map(() => Array(this.gridSize.width).fill(null));
        
        // Tutorial system
        this.tutorialState = {
            currentStep: 0,
            completed: false,
            steps: [
                {
                    id: 'welcome',
                    title: 'Bem-vindo ao EcoCity!',
                    content: 'Construa uma cidade sustentável gerenciando recursos e mantendo seus habitantes felizes.',
                    target: null,
                    action: 'click'
                },
                {
                    id: 'select-building',
                    title: 'Selecione um Edifício',
                    content: 'Clique em um painel solar para começar a construir.',
                    target: '.building-item[data-building="solar"]',
                    action: 'click'
                },
                {
                    id: 'place-building',
                    title: 'Coloque o Edifício',
                    content: 'Clique em um espaço vazio no grid para construir.',
                    target: '.grid-cell.can-build',
                    action: 'click'
                },
                {
                    id: 'check-resources',
                    title: 'Monitore os Recursos',
                    content: 'Observe como seus recursos mudam após construir.',
                    target: '.resources-panel',
                    action: 'wait'
                },
                {
                    id: 'build-house',
                    title: 'Construa Habitações',
                    content: 'Agora construa uma casa para aumentar a população.',
                    target: '.building-item[data-building="house"]',
                    action: 'click'
                }
            ]
        };

        this.contextualTips = {
            lowEnergy: {
                condition: () => this.gameState.resources.energy < 50,
                message: '⚡ ENERGIA CRÍTICA! Sua cidade precisa de mais energia renovável. Dica: Painéis solares (💰120) são baratos para começar, turbinas eólicas (💰180) são mais eficientes.',
                priority: 'high'
            },
            negativeEnergy: {
                condition: () => this.gameState.resources.energy < 0,
                message: '🚨 COLAPSO ENERGÉTICO! Sua cidade está consumindo mais energia do que produz! Construa fontes de energia IMEDIATAMENTE ou remova edifícios que consomem energia.',
                priority: 'critical'
            },
            lowMoney: {
                condition: () => this.gameState.resources.money < 100,
                message: '💰 Recursos financeiros baixos! Estratégia: Construa lojas sustentáveis (💰150) ou mercados orgânicos (💰250) para gerar renda passiva.',
                priority: 'medium'
            },
            highPollution: {
                condition: () => this.gameState.pollution > 70,
                message: '🏭 ALERTA DE POLUIÇÃO! Poluição acima de 70% reduz felicidade drasticamente. Solução: Construa mais energia renovável e evite edifícios poluentes.',
                priority: 'high'
            },
            criticalPollution: {
                condition: () => this.gameState.pollution > 90,
                message: '☠️ EMERGÊNCIA AMBIENTAL! Poluição crítica! Sua cidade está à beira do colapso ecológico. Pare de construir edifícios poluentes AGORA!',
                priority: 'critical'
            },
            lowHappiness: {
                condition: () => this.gameState.happiness < 60,
                message: '😟 Cidadãos insatisfeitos! Felicidade baixa afeta produtividade. Soluções: Reduza poluição, mantenha energia abundante, construa eco vilas.',
                priority: 'medium'
            },
            criticalHappiness: {
                condition: () => this.gameState.happiness < 30,
                message: '😡 REVOLTA IMINENTE! Felicidade crítica! Cidadãos podem abandonar a cidade. Ação urgente: Reduza poluição e aumente energia renovável.',
                priority: 'critical'
            },
            noResearch: {
                condition: () => this.gameState.resources.research < 10 && this.gameState.level > 1,
                message: '🔬 Invista em pesquisa! Laboratórios (💰180) desbloqueiam tecnologias que melhoram eficiência e reduzem custos. Pesquisa é chave para níveis avançados.',
                priority: 'low'
            },
            energyBalance: {
                condition: () => {
                    const energyProduction = this.gameState.buildings
                        .filter(b => ['solar', 'wind', 'hydro', 'geothermal'].includes(b.type))
                        .reduce((sum, b) => sum + (this.buildingTypes[b.category][b.type].energy || 0), 0);
                    const energyConsumption = this.gameState.buildings
                        .reduce((sum, b) => sum + Math.abs(this.buildingTypes[b.category][b.type].energy || 0), 0) - energyProduction;
                    return energyProduction > 0 && energyConsumption > energyProduction * 0.8;
                },
                message: '⚖️ ATENÇÃO: Balanço energético apertado! Você está próximo do limite. Construa mais fontes de energia antes de expandir.',
                priority: 'medium'
            },
            goodProgress: {
                condition: () => this.gameState.happiness > 80 && this.gameState.pollution < 30 && this.gameState.resources.energy > 100,
                message: '🌟 Excelente gestão! Sua cidade está prosperando com alta felicidade, baixa poluição e energia abundante. Continue assim!',
                priority: 'low'
            },
            researchOpportunity: {
                condition: () => this.gameState.resources.research > 100 && Object.values(this.gameState.research.technologies).filter(t => !t.unlocked && this.gameState.resources.research >= t.cost).length > 0,
                message: '🧪 Oportunidade de pesquisa! Você tem pontos suficientes para desbloquear novas tecnologias. Acesse o painel de pesquisa!',
                priority: 'medium'
            },
            levelProgression: {
                condition: () => {
                    const completedObjectives = this.gameState.objectives.filter(obj => obj.completed).length;
                    const totalObjectives = this.gameState.objectives.length;
                    return completedObjectives >= totalObjectives * 0.7 && completedObjectives < totalObjectives;
                },
                message: '🎯 Quase lá! Você completou a maioria dos objetivos. Foque nos objetivos restantes para avançar de nível!',
                priority: 'medium'
            },
            economicGrowth: {
                condition: () => this.gameState.population > 200 && this.gameState.resources.money < 500,
                message: '📈 Crescimento populacional! Com mais habitantes, você precisa de mais infraestrutura comercial para sustentar a economia.',
                priority: 'medium'
            }
        };

        this.achievementDefinitions = {
            firstBuilding: {
                id: 'firstBuilding',
                name: 'Primeiro Passo',
                description: 'Construa seu primeiro edifício',
                icon: '🏗️',
                condition: () => this.gameState.buildings.length >= 1,
                reward: { money: 100 },
                category: 'construction'
            },
            greenCity: {
                id: 'greenCity',
                name: 'Cidade Verde',
                description: 'Mantenha poluição abaixo de 20 por 5 minutos',
                icon: '🌱',
                condition: () => this.gameState.achievements.progress.greenCityTime >= 300000,
                reward: { happiness: 10, research: 50 },
                category: 'environment'
            },
            energyIndependent: {
                id: 'energyIndependent',
                name: 'Independência Energética',
                description: 'Produza 100% de energia renovável',
                icon: '⚡',
                condition: () => {
                    const totalEnergy = this.gameState.resources.energy;
                    const renewableEnergy = this.gameState.buildings
                        .filter(b => ['solar', 'wind', 'hydro', 'geothermal'].includes(b.type))
                        .reduce((sum, b) => sum + (this.buildingTypes[b.category][b.type].energy || 0), 0);
                    return totalEnergy > 0 && renewableEnergy >= totalEnergy;
                },
                reward: { money: 500, research: 100 },
                category: 'energy'
            },
            happyCitizens: {
                id: 'happyCitizens',
                name: 'Cidadãos Felizes',
                description: 'Alcance 90% de felicidade',
                icon: '😊',
                condition: () => this.gameState.happiness >= 90,
                reward: { money: 300, materials: 50 },
                category: 'social'
            },
            researcher: {
                id: 'researcher',
                name: 'Pesquisador',
                description: 'Desbloqueie 5 tecnologias',
                icon: '🔬',
                condition: () => {
                    return Object.values(this.gameState.research.technologies)
                        .filter(tech => tech.unlocked).length >= 5;
                },
                reward: { research: 200 },
                category: 'research'
            },
            ecoMaster: {
                id: 'ecoMaster',
                name: 'Mestre Ecológico',
                description: 'Complete o nível 5 com 80% de felicidade',
                icon: '🏆',
                condition: () => this.gameState.level >= 5 && this.gameState.happiness >= 80,
                reward: { money: 1000, materials: 200, research: 300 },
                category: 'master'
            },
            builder: {
                id: 'builder',
                name: 'Construtor',
                description: 'Construa 25 edifícios',
                icon: '🏘️',
                condition: () => this.gameState.buildings.length >= 25,
                reward: { materials: 100 },
                category: 'construction'
            },
            survivor: {
                id: 'survivor',
                name: 'Sobrevivente',
                description: 'Sobreviva a 3 eventos aleatórios',
                icon: '🛡️',
                condition: () => this.gameState.events.eventHistory.length >= 3,
                reward: { money: 200, happiness: 5 },
                category: 'events'
            }
        };

        this.init();
    }

    init() {
        console.log('Starting init...');
        this.createCityGrid();
        this.updateBuildingMenu();
        console.log('About to call setupEventListeners...');
        this.setupEventListeners();
        console.log('setupEventListeners completed, calling generateLevelObjectives...');
        this.generateLevelObjectives(); // Generate objectives for level 1
        this.updateUI();
        this.startGameLoop();
        this.showInstructions();
    }

    createCityGrid() {
        console.log('Starting createCityGrid...');
        const cityGridElement = document.getElementById('city-grid');
        console.log('cityGridElement:', cityGridElement);
        
        if (!cityGridElement) {
            console.error('Element city-grid not found');
            return;
        }
        
        console.log('Clearing cityGridElement innerHTML...');
        cityGridElement.innerHTML = '';
        
        console.log('Creating grid cells...');
        for (let row = 0; row < this.gridSize.height; row++) {
            for (let col = 0; col < this.gridSize.width; col++) {
                console.log(`Creating cell ${row},${col}...`);
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                console.log(`Adding event listeners to cell ${row},${col}...`);
                try {
                    cell.addEventListener('click', (e) => this.handleCellClick(row, col, e));
                    cell.addEventListener('contextmenu', (e) => {
                        e.preventDefault();
                        this.handleCellClick(row, col, e);
                    });
                    cell.addEventListener('mouseenter', (e) => this.showCellTooltip(e, row, col));
                    cell.addEventListener('mouseleave', () => this.hideCellTooltip());
                    
                    // Drag and drop events
                    cell.addEventListener('dragover', (e) => this.handleDragOver(e, row, col));
                    cell.addEventListener('dragleave', (e) => this.handleDragLeave(e, row, col));
                    cell.addEventListener('drop', (e) => this.handleDrop(e, row, col));
                    
                    console.log(`Appending cell ${row},${col} to grid...`);
                    cityGridElement.appendChild(cell);
                } catch (error) {
                    console.error(`Error adding event listeners to cell ${row},${col}:`, error);
                    throw error;
                }
            }
        }
        console.log('createCityGrid completed successfully');
    }

    setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // Função auxiliar para adicionar event listener com verificação
        const safeAddEventListener = (selector, event, handler, options = {}) => {
            try {
                const element = document.querySelector(selector);
                if (element) {
                    console.log(`✓ Adding ${event} listener to ${selector}`);
                    element.addEventListener(event, handler, options);
                    return true;
                } else {
                    console.warn(`⚠ Element not found: ${selector}`);
                    return false;
                }
            } catch (error) {
                console.error(`❌ Error adding listener to ${selector}:`, error);
                return false;
            }
        };

        // Função auxiliar para adicionar event listeners a múltiplos elementos
        const safeAddEventListenerAll = (selector, event, handler, options = {}) => {
            try {
                const elements = document.querySelectorAll(selector);
                console.log(`Found ${elements.length} elements for selector: ${selector}`);
                
                elements.forEach((element, index) => {
                    if (element && typeof element.addEventListener === 'function') {
                        console.log(`✓ Adding ${event} listener to ${selector}[${index}]`);
                        element.addEventListener(event, handler, options);
                    } else {
                        console.error(`❌ Invalid element at ${selector}[${index}]:`, element);
                    }
                });
                
                return elements.length;
            } catch (error) {
                console.error(`❌ Error adding listeners to ${selector}:`, error);
                return 0;
            }
        };

        // Verificar elementos principais primeiro
        console.log('Checking main game elements...');
        const mainElements = [
            '#city-grid',
            '#buildings-grid', 
            '#start-game-btn',
            '#save-btn',
            '#load-btn',
            '#export-btn',
            '#import-btn',
            '#tutorial-btn',
            '#audioToggle'
        ];

        mainElements.forEach(selector => {
            const element = document.querySelector(selector);
            console.log(`${selector}: ${element ? '✓ Found' : '❌ Not found'}`);
        });

        // Adicionar event listeners com verificações
        console.log('Adding event listeners...');

        // Botão de iniciar jogo
        safeAddEventListener('#start-game-btn', 'click', () => {
            this.closeInstructions();
            this.showMessage('🎮 Bem-vindo ao EcoCity! Comece construindo painéis solares para gerar energia.', 'success');
        });

        // Botões de controle
        safeAddEventListener('#save-btn', 'click', () => this.saveGame());
        safeAddEventListener('#load-btn', 'click', () => this.loadGame());
        safeAddEventListener('#export-btn', 'click', () => this.exportSave());
        safeAddEventListener('#tutorial-btn', 'click', () => this.startTutorial());
        safeAddEventListener('#audioToggle', 'click', () => toggleAudio());

        // Input de importação
        safeAddEventListener('#import-input', 'change', (e) => {
            if (e.target.files.length > 0) {
                this.importSave(e.target.files[0]);
            }
        });

        // Botões de categoria de construção
        const categoryCount = safeAddEventListenerAll('.category-btn', 'click', (e) => {
            const category = e.currentTarget?.dataset?.category || e.target?.dataset?.category;
            if (category) {
                this.selectCategory(category);
            }
        });

        // Botões de construção
        const buildingCount = safeAddEventListenerAll('.building-btn', 'click', (e) => {
            const buildingType = e.target.dataset.building;
            const category = e.target.dataset.category;
            if (buildingType && category) {
                this.selectBuilding(buildingType, category);
            }
        });

        console.log(`Event listeners setup completed. Categories: ${categoryCount}, Buildings: ${buildingCount}`);
    }

    // Seleciona a categoria e atualiza o menu
    selectCategory(category) {
        const mapped = category === 'special' ? 'research' : category;
        if (!this.buildingTypes[mapped]) {
            console.error(`Categoria inválida: ${category}`);
            return;
        }
        this.currentCategory = mapped;
        // Atualiza visual dos botões
        document.querySelectorAll('.category-btn').forEach(btn => {
            const btnCat = btn.dataset.category;
            btn.classList.toggle('active', btnCat === category || btnCat === mapped);
        });
        // Limpa seleção se mudou de categoria
        if (this.gameState.selectedBuilding && this.gameState.selectedBuilding.category !== mapped) {
            this.gameState.selectedBuilding = null;
            document.querySelectorAll('.building-item').forEach(item => item.classList.remove('selected'));
            document.querySelectorAll('.grid-cell').forEach(cell => cell.classList.remove('can-build'));
            this.updateBuildingInfo();
        }
        this.updateBuildingMenu();
    }

    updateBuildingMenu() {
        const buildingsGrid = document.getElementById('buildings-grid');
        if (!buildingsGrid) {
            console.error('Element buildings-grid not found');
            return;
        }
        buildingsGrid.innerHTML = '';
        
        const buildings = this.buildingTypes[this.currentCategory];
        
        Object.entries(buildings).forEach(([key, building]) => {
            // Check if building is unlocked
            if (!this.isBuildingUnlocked(this.currentCategory, key)) {
                const lockedElement = document.createElement('div');
                lockedElement.className = 'building-item locked';
                lockedElement.innerHTML = `
                    <div class="building-icon">🔒</div>
                    <div class="building-name">${building.name}</div>
                    <div class="building-cost">Bloqueado</div>
                `;
                buildingsGrid.appendChild(lockedElement);
                return;
            }
            
            const buildingElement = document.createElement('div');
            buildingElement.className = 'building-item';
            buildingElement.dataset.buildingType = key;
            buildingElement.dataset.category = this.currentCategory;
            
            const canAfford = this.canAffordBuilding(building);
            if (!canAfford) {
                buildingElement.style.opacity = '0.5';
                buildingElement.style.cursor = 'not-allowed';
            }
            
            const adjustedCost = this.getAdjustedCost(building);
            const costDisplay = Object.entries(adjustedCost).map(([resource, amount]) => {
                const available = this.gameState.resources[resource] || 0;
                const hasEnough = available >= amount;
                const colorClass = hasEnough ? 'sufficient' : 'insufficient';
                return `<span class="resource-cost ${colorClass}">${this.getResourceIcon(resource)} ${amount}/${available}</span>`;
            }).join(' ');
            
            buildingElement.innerHTML = `
                <div class="building-icon">${building.icon}</div>
                <div class="building-name">${building.name}</div>
                <div class="building-cost">
                    ${costDisplay}
                </div>
            `;
            
            if (canAfford) {
                // Click to select
                buildingElement.addEventListener('click', (e) => {
                    this.selectBuilding(key, this.currentCategory, e);
                });
                
                // Drag and drop functionality
                buildingElement.draggable = true;
                buildingElement.addEventListener('dragstart', (e) => {
                    this.handleDragStart(e, key, this.currentCategory);
                });
                buildingElement.addEventListener('dragend', (e) => {
                    this.handleDragEnd(e);
                });
            }
            
            buildingsGrid.appendChild(buildingElement);
        });
    }

    getResourceIcon(resource) {
        const icons = {
            money: '💰',
            materials: '🔨',
            energy: '⚡',
            research: '🔬'
        };
        return icons[resource] || '❓';
    }

    canAffordBuilding(building) {
        console.log(`💰 Checking affordability for ${building.name}`);
        const adjustedCost = this.getAdjustedCost(building);
        console.log(`💸 Adjusted cost:`, adjustedCost);
        console.log(`🏦 Current resources:`, this.gameState.resources);
        
        const canAfford = Object.entries(adjustedCost).every(([resource, amount]) => {
            const available = this.gameState.resources[resource] || 0;
            const hasEnough = available >= amount;
            
            console.log(`📊 ${resource}: ${available}/${amount} ${hasEnough ? '✅' : '❌'}`);
            
            return hasEnough;
        });
        
        console.log(`💰 Can afford ${building.name}: ${canAfford ? '✅' : '❌'}`);
        return canAfford;
    }

    selectBuilding(buildingType, category, event) {
        const clickedItem = event?.currentTarget || event?.target?.closest('.building-item');
        
        // Check if clicking on already selected building
        if (this.gameState.selectedBuilding && 
            this.gameState.selectedBuilding.type === buildingType && 
            this.gameState.selectedBuilding.category === category) {
            // Deselect
            this.gameState.selectedBuilding = null;
            if (clickedItem) clickedItem.classList.remove('selected');
            document.querySelectorAll('.grid-cell').forEach(cell => {
                cell.classList.remove('can-build');
            });
            this.updateBuildingInfo();
            return;
        }
        
        // Remove previous selection
        document.querySelectorAll('.building-item').forEach(item => {
            item.classList.remove('selected');
        });
        
        // Add selection to clicked building
        if (clickedItem) clickedItem.classList.add('selected');
        
        this.gameState.selectedBuilding = { type: buildingType, category: category };
        this.updateBuildingInfo();
        this.highlightValidCells();
    }

    updateBuildingInfo() {
        const infoElement = document.getElementById('building-info');
        
        if (this.gameState.selectedBuilding) {
            const building = this.buildingTypes[this.gameState.selectedBuilding.category][this.gameState.selectedBuilding.type];
            const adjustedCost = this.getAdjustedCost(building);
            
            // Get building description and tips
            const buildingDescriptions = {
                solar: "Painéis solares que convertem luz solar em energia limpa. Mais eficientes durante o dia.",
                wind: "Turbinas eólicas que geram energia através do vento. Produção constante e confiável.",
                hydro: "Usina hidrelétrica que aproveita a força da água. Alta produção, mas requer investimento inicial alto.",
                biomass: "Planta de biomassa que converte resíduos orgânicos em energia sustentável.",
                house: "Residência básica que abriga famílias. Fornece população e felicidade moderada.",
                apartment: "Prédio residencial que comporta mais famílias em menos espaço.",
                ecoHouse: "Casa ecológica com tecnologias sustentáveis. Maior felicidade e menor poluição.",
                shop: "Loja local que gera renda e atende às necessidades básicas da população.",
                market: "Mercado que oferece variedade de produtos e serviços, gerando mais renda.",
                mall: "Shopping center que atrai visitantes e gera alta renda, mas consome mais energia.",
                lab: "Laboratório de pesquisa que desenvolve novas tecnologias sustentáveis.",
                techCenter: "Centro de tecnologia avançado que acelera significativamente a pesquisa.",
                university: "Universidade que forma profissionais e impulsiona a inovação tecnológica."
            };
            
            const description = buildingDescriptions[this.gameState.selectedBuilding.type] || "Edifício especial para sua cidade sustentável.";
            
            // Calculate efficiency and environmental impact
            const efficiency = this.calculateBuildingEfficiency(building);
            const environmentalImpact = this.calculateEnvironmentalImpact(building);
            
            infoElement.innerHTML = `
                <div class="building-info-detailed">
                    <div class="building-header">
                        <h4>${building.icon} ${building.name}</h4>
                        <div class="building-category">${this.getCategoryName(this.gameState.selectedBuilding.category)}</div>
                    </div>
                    
                    <div class="building-description">
                        <p>${description}</p>
                    </div>
                    
                    <div class="building-stats">
                        <div class="stat-group">
                            <h5>💰 Custo de Construção</h5>
                            <ul class="cost-list">
                                ${Object.entries(adjustedCost).map(([resource, amount]) => {
                                    const originalCost = building.cost[resource];
                                    const trend = this.gameState.economy.trends[resource];
                                    const trendIcon = this.getMarketTrendIcon(trend);
                                    const priceChange = amount !== originalCost ? 
                                        `<span class="price-change ${trend}">${trendIcon} ${amount}</span>` : 
                                        amount;
                                    return `<li>${this.getResourceIcon(resource)} ${this.getResourceName(resource)}: ${priceChange}</li>`;
                                }).join('')}
                            </ul>
                        </div>
                        
                        <div class="stat-group">
                            <h5>📊 Produção e Efeitos</h5>
                            <ul class="effects-list">
                                ${Object.entries(building).filter(([key]) => 
                                    !['name', 'icon', 'cost', 'description'].includes(key)
                                ).map(([effect, value]) => 
                                    `<li class="effect-item ${value > 0 ? 'positive' : value < 0 ? 'negative' : 'neutral'}">
                                        ${this.getEffectIcon(effect)} ${this.getEffectName(effect)}: 
                                        <span class="effect-value">${value > 0 ? '+' : ''}${value}</span>
                                        ${this.getEffectUnit(effect)}
                                    </li>`
                                ).join('')}
                            </ul>
                        </div>
                        
                        <div class="stat-group">
                            <h5>🎯 Análise de Performance</h5>
                            <div class="performance-metrics">
                                <div class="metric">
                                    <span class="metric-label">Eficiência:</span>
                                    <div class="metric-bar">
                                        <div class="metric-fill" style="width: ${efficiency}%"></div>
                                    </div>
                                    <span class="metric-value">${efficiency}%</span>
                                </div>
                                <div class="metric">
                                    <span class="metric-label">Impacto Ambiental:</span>
                                    <div class="metric-bar environmental">
                                        <div class="metric-fill ${environmentalImpact > 70 ? 'good' : environmentalImpact > 40 ? 'medium' : 'poor'}" 
                                             style="width: ${environmentalImpact}%"></div>
                                    </div>
                                    <span class="metric-value">${environmentalImpact}%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="building-action">
                        <p class="action-hint">💡 <em>Clique em uma célula verde para construir!</em></p>
                    </div>
                </div>
            `;
        } else {
            infoElement.innerHTML = `
                <div class="no-selection">
                    <h4>🏗️ Selecione um Edifício</h4>
                    <p>Escolha um tipo de construção no menu acima para ver informações detalhadas, custos e benefícios.</p>
                    <div class="selection-tips">
                        <h5>💡 Dicas:</h5>
                        <ul>
                            <li>⚡ Comece com fontes de energia renovável</li>
                            <li>🏠 Construa residências para aumentar a população</li>
                            <li>🏢 Adicione comércios para gerar renda</li>
                            <li>🔬 Invista em pesquisa para desbloquear tecnologias</li>
                        </ul>
                    </div>
                </div>
            `;
        }
    }

    getResourceName(resource) {
        const names = {
            money: 'Dinheiro',
            materials: 'Materiais',
            energy: 'Energia',
            research: 'Pesquisa'
        };
        return names[resource] || resource;
    }

    getEffectName(effect) {
        const names = {
            energy: 'Energia',
            population: 'População',
            happiness: 'Felicidade',
            pollution: 'Poluição',
            money: 'Renda',
            research: 'Pesquisa'
        };
        return names[effect] || effect;
    }

    getEffectIcon(effect) {
        const icons = {
            energy: '⚡',
            population: '👥',
            happiness: '😊',
            pollution: '🌫️',
            money: '💰',
            research: '🔬'
        };
        return icons[effect] || '📊';
    }

    getEffectUnit(effect) {
        const units = {
            energy: ' kW',
            population: ' pessoas',
            happiness: '%',
            pollution: '%',
            money: ' por turno',
            research: ' pontos'
        };
        return units[effect] || '';
    }

    getCategoryName(category) {
        const names = {
            energy: 'Energia Renovável',
            residential: 'Residencial',
            commercial: 'Comercial',
            research: 'Pesquisa & Tecnologia'
        };
        return names[category] || category;
    }

    calculateBuildingEfficiency(building) {
        let efficiency = 50; // Base efficiency
        
        // Energy buildings are more efficient
        if (building.energy > 0) {
            efficiency += 30;
        }
        
        // Research buildings boost efficiency
        if (building.research > 0) {
            efficiency += 25;
        }
        
        // Eco-friendly buildings
        if (building.pollution < 0) {
            efficiency += 20;
        }
        
        // High happiness buildings
        if (building.happiness > 50) {
            efficiency += 15;
        }
        
        return Math.min(100, efficiency);
    }

    calculateEnvironmentalImpact(building) {
        let impact = 50; // Base impact
        
        // Renewable energy is good for environment
        if (building.energy > 0) {
            impact += 30;
        }
        
        // Pollution reduces environmental impact
        if (building.pollution > 0) {
            impact -= building.pollution * 2;
        } else if (building.pollution < 0) {
            impact += Math.abs(building.pollution) * 3;
        }
        
        // Research helps environment
        if (building.research > 0) {
            impact += 15;
        }
        
        return Math.max(0, Math.min(100, impact));
    }

    highlightValidCells() {
        document.querySelectorAll('.grid-cell').forEach(cell => {
            cell.classList.remove('can-build');
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            
            if (this.gameState.selectedBuilding && this.cityGrid[row][col] === null) {
                cell.classList.add('can-build');
            }
        });
    }

    // Drag and Drop Functions
    handleDragStart(e, buildingType, category) {
        this.dragData = { buildingType, category };
        e.target.classList.add('dragging');
        
        // Create drag image
        const dragImage = e.target.cloneNode(true);
        dragImage.style.transform = 'rotate(5deg) scale(0.8)';
        document.body.appendChild(dragImage);
        e.dataTransfer.setDragImage(dragImage, 50, 50);
        
        // Remove drag image after a short delay
        setTimeout(() => {
            if (document.body.contains(dragImage)) {
                document.body.removeChild(dragImage);
            }
        }, 0);
        
        // Highlight valid cells
        this.highlightValidCellsForDrag(buildingType, category);
    }

    handleDragEnd(e) {
        e.target.classList.remove('dragging');
        this.dragData = null;
        
        // Remove all drag-related classes
        document.querySelectorAll('.grid-cell').forEach(cell => {
            cell.classList.remove('drag-over', 'invalid-drop', 'can-build');
        });
    }

    handleDragOver(e, row, col) {
        e.preventDefault();
        
        if (!this.dragData) return;
        
        const cell = e.target;
        const building = this.buildingTypes[this.dragData.category][this.dragData.buildingType];
        
        // Remove previous drag states
        document.querySelectorAll('.grid-cell').forEach(c => {
            c.classList.remove('drag-over', 'invalid-drop');
        });
        
        // Check if can place building here
        if (this.cityGrid[row][col] === null && this.canAffordBuilding(building)) {
            cell.classList.add('drag-over');
        } else {
            cell.classList.add('invalid-drop');
        }
    }

    handleDragLeave(e, row, col) {
        const cell = e.target;
        cell.classList.remove('drag-over', 'invalid-drop');
    }

    handleDrop(e, row, col) {
        e.preventDefault();
        
        if (!this.dragData) return;
        
        const building = this.buildingTypes[this.dragData.category][this.dragData.buildingType];
        
        // Check if can place building
        if (this.cityGrid[row][col] === null && this.canAffordBuilding(building)) {
            // Set selected building and place it
            this.gameState.selectedBuilding = {
                type: this.dragData.buildingType,
                category: this.dragData.category
            };
            this.placeBuildingWithAnimation(row, col);
        } else {
            this.showMessage('Não é possível construir aqui!', 'error');
        }
        
        // Clean up
        this.dragData = null;
        document.querySelectorAll('.grid-cell').forEach(cell => {
            cell.classList.remove('drag-over', 'invalid-drop', 'can-build');
        });
    }

    highlightValidCellsForDrag(buildingType, category) {
        const building = this.buildingTypes[category][buildingType];
        
        document.querySelectorAll('.grid-cell').forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            
            if (this.cityGrid[row][col] === null && this.canAffordBuilding(building)) {
                cell.classList.add('can-build');
            }
        });
    }

    handleCellClick(row, col, event) {
        // Right click or click on occupied cell deselects
        if (event.button === 2 || this.cityGrid[row][col] !== null) {
            if (this.gameState.selectedBuilding) {
                this.gameState.selectedBuilding = null;
                document.querySelectorAll('.building-item').forEach(item => {
                    item.classList.remove('selected');
                });
                document.querySelectorAll('.grid-cell').forEach(cell => {
                    cell.classList.remove('can-build');
                });
                this.updateBuildingInfo();
            }
            return;
        }
        
        // Place building if one is selected and cell is empty
        if (this.gameState.selectedBuilding && this.cityGrid[row][col] === null) {
            this.placeBuilding(row, col);
        }
    }

    placeBuilding(row, col) {
        this.placeBuildingWithAnimation(row, col);
    }

    placeBuildingWithAnimation(row, col) {
        const building = this.buildingTypes[this.gameState.selectedBuilding.category][this.gameState.selectedBuilding.type];
        
        if (!this.canAffordBuilding(building)) {
            this.showMessage('Recursos insuficientes!', 'error');
            return;
        }
        
        // Deduct costs with animation (using dynamic pricing)
        const adjustedCost = this.getAdjustedCost(building);
        Object.entries(adjustedCost).forEach(([resource, amount]) => {
            this.gameState.resources[resource] -= amount;
            this.animateResourceChange(resource, -amount);
        });
        
        // Place building
        const buildingData = {
            ...building,
            type: this.gameState.selectedBuilding.type,
            category: this.gameState.selectedBuilding.category,
            row: row,
            col: col,
            id: Date.now()
        };
        
        this.cityGrid[row][col] = buildingData;
        this.gameState.buildings.push(buildingData);
        
        // Update grid visual with animation
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        cell.innerHTML = building.icon;
        cell.classList.add('occupied', 'building-placed', 'building-placed-animation');
        cell.classList.remove('can-build');
        
        // Remove animation class after animation completes
        setTimeout(() => {
            cell.classList.remove('building-placed-animation');
        }, 600);
        
        // Update UI and menus immediately after construction
        this.updateUI();
        this.updateBuildingMenu(); // Update menu to reflect new resource state
        this.updateBuildingInfo(); // Update building info panel
        
        // Keep selection active and highlight available cells
        this.highlightValidCells();
        
        this.checkObjectives();
        this.checkAchievements();
        
        // Create detailed construction message
        const effects = [];
        if (building.energy > 0) effects.push(`+${building.energy} energia`);
        if (building.energy < 0) effects.push(`${building.energy} energia`);
        if (building.money > 0) effects.push(`+${building.money} renda/turno`);
        if (building.population > 0) effects.push(`+${building.population} população`);
        if (building.happiness > 0) effects.push(`+${building.happiness} felicidade`);
        if (building.happiness < 0) effects.push(`${building.happiness} felicidade`);
        if (building.pollution > 0) effects.push(`+${building.pollution} poluição`);
        if (building.pollution < 0) effects.push(`${building.pollution} poluição`);
        if (building.research > 0) effects.push(`+${building.research} pesquisa/turno`);
        
        const effectsText = effects.length > 0 ? ` | Efeitos: ${effects.join(', ')}` : '';
        
        this.showMessage(`✅ ${building.name} construído!${effectsText} | Recursos: 💰${this.gameState.resources.money} 🔨${this.gameState.resources.materials}`, 'success');
        
        // Play construction sound effect (if available)
        this.playSound('construction');
    }

    animateResourceChange(resource, amount) {
        const resourceElement = document.getElementById(resource);
        if (resourceElement) {
            resourceElement.classList.add('resource-update');
            setTimeout(() => {
                resourceElement.classList.remove('resource-update');
            }, 500);
        }
    }

    playSound(soundType) {
        // Usar o novo sistema de áudio se disponível
        if (window.audioManager) {
            // Mapear tipos de som antigos para novos
            const soundMap = {
                'construction': 'build',
                'achievement': 'objective',
                'build': 'build',
                'demolish': 'demolish',
                'upgrade': 'upgrade',
                'click': 'click',
                'notification': 'notification',
                'levelUp': 'levelUp',
                'victory': 'victory',
                'defeat': 'defeat',
                'money': 'money',
                'energy': 'energy',
                'materials': 'materials'
            };
            
            const mappedSound = soundMap[soundType] || soundType;
            window.audioManager.playSound(mappedSound);
        }
        
        // Manter efeitos visuais para alguns sons importantes
        if (soundType === 'construction' || soundType === 'build') {
            // Create a temporary visual effect
            const effect = document.createElement('div');
            effect.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                font-size: 2rem;
                color: #4CAF50;
                pointer-events: none;
                z-index: 10000;
                animation: soundEffect 0.5s ease-out;
            `;
            effect.textContent = '🔨';
            document.body.appendChild(effect);
            
            setTimeout(() => {
                if (document.body.contains(effect)) {
                    document.body.removeChild(effect);
                }
            }, 500);
        } else if (soundType === 'achievement' || soundType === 'objective') {
            // Create achievement sound effect
            const effect = document.createElement('div');
            effect.style.cssText = `
                position: fixed;
                top: 30%;
                left: 50%;
                transform: translate(-50%, -50%);
                font-size: 3rem;
                color: #ffd700;
                pointer-events: none;
                z-index: 10000;
                animation: achievementEffect 1s ease-out;
            `;
            effect.textContent = '🏆';
            document.body.appendChild(effect);
            
            setTimeout(() => {
                if (document.body.contains(effect)) {
                    document.body.removeChild(effect);
                }
            }, 1000);
        }
    }

    showCellTooltip(event, row, col) {
        const building = this.cityGrid[row][col];
        if (building) {
            const tooltip = this.createTooltip();
            tooltip.innerHTML = `
                <strong>${building.icon} ${building.name}</strong><br>
                Posição: (${row + 1}, ${col + 1})
            `;
            tooltip.style.left = event.pageX + 10 + 'px';
            tooltip.style.top = event.pageY - 10 + 'px';
            tooltip.classList.add('show');
        }
    }

    hideCellTooltip() {
        const tooltip = document.querySelector('.tooltip');
        if (tooltip) {
            tooltip.classList.remove('show');
        }
    }

    createTooltip() {
        let tooltip = document.querySelector('.tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            document.body.appendChild(tooltip);
        }
        return tooltip;
    }

    startGameLoop() {
        this.gameState.gameRunning = true;
        this.gameLoop();
    }

    gameLoop() {
        if (!this.gameState.gameRunning) return;
        
        this.processBuildings();
        this.updateUI();
        this.checkGameConditions();
        
        // Auto-save every 5 minutes
        const now = Date.now();
        if (now - this.gameState.lastAutoSave >= this.gameState.autoSaveInterval) {
            this.autoSave();
            this.gameState.lastAutoSave = now;
        }
        
        // Check for contextual tips
        this.checkContextualTips();
        
        // Update dynamic economy
        this.updateEconomy();
        
        // Check for random events
        this.checkRandomEvents();
        
        setTimeout(() => this.gameLoop(), 3000); // Update every 3 seconds
    }

    processBuildings() {
        let totalEnergy = 0;
        let totalPopulation = 0;
        let totalHappiness = 0;
        let totalPollution = 0;
        let totalMoney = 0;
        let totalMaterials = 0;
        let totalResearch = 0;
        
        this.gameState.buildings.forEach(building => {
            let energyProduction = building.energy || 0;
            let researchProduction = building.research || 0;
            
            // Apply event multipliers
            if (building.type === 'solar' && this.gameState.events.energyMultiplier) {
                energyProduction *= this.gameState.events.energyMultiplier;
            }
            if (building.type === 'wind' && this.gameState.events.windMultiplier) {
                energyProduction *= this.gameState.events.windMultiplier;
            }
            if (building.type === 'hydro' && this.gameState.events.hydroMultiplier) {
                energyProduction *= this.gameState.events.hydroMultiplier;
            }
            if (this.gameState.events.researchMultiplier) {
                researchProduction *= this.gameState.events.researchMultiplier;
            }
            
            totalEnergy += energyProduction;
            totalResearch += researchProduction;
            
            if (building.population) totalPopulation += building.population;
            if (building.happiness) totalHappiness += building.happiness;
            if (building.pollution) totalPollution += building.pollution;
            if (building.money) totalMoney += building.money;
            if (building.materials) totalMaterials += building.materials;
        });
        
        // Update resources
        this.gameState.resources.energy += totalEnergy;
        this.gameState.resources.money += totalMoney;
        this.gameState.resources.materials += totalMaterials;
        this.gameState.resources.research += totalResearch;
        
        // Add research points from research buildings
        if (totalResearch > 0) {
            this.gameState.research.availablePoints += Math.floor(totalResearch / 10);
        }
        
        // Update city stats
        this.gameState.population = totalPopulation;
        this.gameState.happiness = Math.max(0, Math.min(100, 100 + totalHappiness - Math.floor(totalPopulation / 10)));
        this.gameState.pollution = Math.max(0, totalPollution * -1); // Convert negative pollution to positive
        
        // Calculate score
        this.gameState.score = Math.floor(
            this.gameState.population * 10 + 
            this.gameState.happiness * 5 + 
            this.gameState.resources.research * 2 - 
            this.gameState.pollution * 3
        );
        
        // Level progression
        const newLevel = Math.floor(this.gameState.score / 1000) + 1;
        if (newLevel > this.gameState.level) {
            this.gameState.level = newLevel;
            this.showMessage(`Nível ${this.gameState.level} alcançado!`, 'success');
        }
    }

    updateUI() {
        // Update header
        document.getElementById('score').textContent = this.gameState.score;
        document.getElementById('level').textContent = this.gameState.level;
        
        // Update level information
        const currentLevel = this.levelDefinitions[this.gameState.level];
        if (currentLevel) {
            const levelNameElement = document.getElementById('level-name');
            const levelDescElement = document.getElementById('level-description');
            const progressElement = document.getElementById('level-progress');
            const progressPercentageElement = document.getElementById('progress-percentage');
            
            if (levelNameElement) levelNameElement.textContent = currentLevel.name;
            if (levelDescElement) levelDescElement.textContent = currentLevel.description;
            if (progressElement) progressElement.style.width = `${this.gameState.levelProgress}%`;
            if (progressPercentageElement) progressPercentageElement.textContent = Math.floor(this.gameState.levelProgress);
            
            // Show progression status
            console.log(`🎯 NÍVEL ${this.gameState.level}: ${currentLevel.name}`);
            console.log(`📋 Edifícios disponíveis:`, currentLevel.unlockedBuildings);
            console.log(`📊 Progresso atual: ${Math.floor(this.gameState.levelProgress)}%`);
            
            // Check if can advance
            const canAdvance = this.canAdvanceLevel();
            if (canAdvance) {
                console.log(`🎉 PODE AVANÇAR! Complete mais objetivos para subir de nível!`);
            } else {
                console.log(`⏳ Para avançar para o nível ${this.gameState.level + 1}, complete pelo menos 3 dos 4 objetivos!`);
            }
        }
        
        // Update resources (ensure no negative values)
        Object.entries(this.gameState.resources).forEach(([resource, amount]) => {
            // Prevent negative resources
            if (amount < 0) {
                console.warn(`Recurso ${resource} estava negativo: ${amount}, corrigindo para 0`);
                this.gameState.resources[resource] = 0;
                amount = 0;
            }
            
            const element = document.getElementById(resource);
            if (element) {
                element.textContent = Math.floor(amount);
            }
        });
        
        // Update city stats
        document.getElementById('population').textContent = this.gameState.population;
        document.getElementById('happiness').textContent = this.gameState.happiness + '%';
        document.getElementById('pollution').textContent = this.gameState.pollution;
        
        // Update objectives
        this.updateObjectives();
        
        // Update achievements
        this.updateAchievements();
        
        // Update research panel
        this.updateResearchPanel();
    }

    updateObjectives() {
        const objectivesList = document.getElementById('objectives-list');
        objectivesList.innerHTML = '';
        
        this.gameState.objectives.forEach(objective => {
            const li = document.createElement('li');
            li.textContent = objective.text;
            
            if (objective.completed) {
                li.classList.add('completed');
            }
            
            objectivesList.appendChild(li);
        });
    }

    updateAchievements() {
        const achievementsList = document.getElementById('achievements-list');
        achievementsList.innerHTML = '';
        
        Object.values(this.achievementDefinitions).forEach(achievement => {
            const isUnlocked = this.gameState.achievements.unlocked.includes(achievement.id);
            
            const div = document.createElement('div');
            div.className = 'achievement';
            
            if (isUnlocked) {
                div.classList.add('unlocked');
            }
            
            div.innerHTML = `
                <span class="achievement-icon">${isUnlocked ? achievement.icon : '🔒'}</span>
                <div class="achievement-info">
                    <strong class="achievement-name">${achievement.name}</strong>
                    <div class="achievement-description">${achievement.description}</div>
                    ${isUnlocked ? `<div class="achievement-reward">Recompensa: ${this.formatReward(achievement.reward)}</div>` : ''}
                </div>
                <div class="achievement-category">${this.getCategoryIcon(achievement.category)}</div>
            `;
            
            achievementsList.appendChild(div);
        });
    }

    checkObjectives() {
        this.gameState.objectives.forEach(objective => {
            if (objective.completed) return;
            
            let current = 0;
            
            switch (objective.type) {
                case 'solar':
                    current = this.gameState.buildings.filter(b => b.type === 'solar').length;
                    console.log(`Objetivo Solar: ${current}/${objective.target} painéis solares`);
                    break;
                case 'shop':
                    current = this.gameState.buildings.filter(b => b.type === 'shop').length;
                    console.log(`Objetivo Loja: ${current}/${objective.target} lojas sustentáveis`);
                    break;
                case 'population':
                    current = this.gameState.population;
                    console.log(`Objetivo População: ${current}/${objective.target} habitantes`);
                    break;
                case 'pollution':
                    current = this.gameState.pollution;
                    console.log(`Objetivo Poluição: ${current}/${objective.target} (deve ser menor)`);
                    if (current <= objective.target) {
                        objective.completed = true;
                        objective.current = current;
                        this.showMessage(`✅ Objetivo completado: ${objective.text}`, 'success');
                        console.log(`Objetivo de poluição completado!`);
                    }
                    return;
                case 'research':
                    current = this.gameState.resources.research;
                    console.log(`Objetivo Pesquisa: ${current}/${objective.target} pontos`);
                    break;
                case 'happiness':
                    current = this.gameState.happiness;
                    console.log(`Objetivo Felicidade: ${current}/${objective.target} (deve ser maior)`);
                    if (current >= objective.target) {
                        objective.completed = true;
                        objective.current = current;
                        this.showMessage(`✅ Objetivo completado: ${objective.text}`, 'success');
                        console.log(`Objetivo de felicidade completado!`);
                    }
                    return;
            }
            
            objective.current = current;
            
            if (current >= objective.target && !objective.completed) {
                objective.completed = true;
                this.showMessage(`✅ Objetivo completado: ${objective.text}`, 'success');
                console.log(`Objetivo ${objective.type} completado: ${current}/${objective.target}`);
            }
        });
        
        // Log progresso geral
        const completedCount = this.gameState.objectives.filter(obj => obj.completed).length;
        console.log(`Objetivos completados: ${completedCount}/${this.gameState.objectives.length} (precisa de 3 para avançar)`);
    }

    checkAchievements() {
        // Update progress for time-based achievements
        this.updateAchievementProgress();
        
        Object.values(this.achievementDefinitions).forEach(achievement => {
            if (this.gameState.achievements.unlocked.includes(achievement.id)) return;
            
            try {
                if (achievement.condition()) {
                    this.unlockAchievement(achievement);
                }
            } catch (error) {
                console.warn(`Error checking achievement ${achievement.id}:`, error);
            }
        });
    }

    updateAchievementProgress() {
        const now = Date.now();
        
        // Track time for green city achievement
        if (this.gameState.pollution < 20) {
            if (!this.gameState.achievements.progress.greenCityStartTime) {
                this.gameState.achievements.progress.greenCityStartTime = now;
            }
            this.gameState.achievements.progress.greenCityTime = 
                now - this.gameState.achievements.progress.greenCityStartTime;
        } else {
            this.gameState.achievements.progress.greenCityStartTime = null;
            this.gameState.achievements.progress.greenCityTime = 0;
        }
    }

    unlockAchievement(achievement) {
        this.gameState.achievements.unlocked.push(achievement.id);
        
        // Apply rewards
        if (achievement.reward) {
            Object.entries(achievement.reward).forEach(([resource, amount]) => {
                if (resource === 'happiness') {
                    this.gameState.happiness = Math.min(100, this.gameState.happiness + amount);
                } else if (this.gameState.resources[resource] !== undefined) {
                    this.gameState.resources[resource] += amount;
                    this.animateResourceChange(resource, amount);
                }
            });
        }
        
        // Show achievement notification
        this.showAchievementNotification(achievement);
        this.playSound('achievement');
    }

    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-popup">
                <div class="achievement-header">
                    <span class="achievement-icon-large">${achievement.icon}</span>
                    <div>
                        <h3>Conquista Desbloqueada!</h3>
                        <h4>${achievement.name}</h4>
                    </div>
                </div>
                <p>${achievement.description}</p>
                <div class="achievement-reward">Recompensa: ${this.formatReward(achievement.reward)}</div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);
        
        // Add to notifications queue
        this.gameState.achievements.notifications.push({
            achievement: achievement,
            timestamp: Date.now()
        });
    }

    formatReward(reward) {
        if (!reward) return 'Nenhuma';
        
        return Object.entries(reward)
            .map(([resource, amount]) => {
                const icon = this.getResourceIcon(resource) || this.getEffectIcon(resource) || '📊';
                return `${icon} +${amount}`;
            })
            .join(', ');
    }

    getCategoryIcon(category) {
        const icons = {
            construction: '🏗️',
            environment: '🌱',
            energy: '⚡',
            social: '👥',
            research: '🔬',
            master: '🏆',
            events: '🎲'
        };
        return icons[category] || '📋';
    }

    checkGameConditions() {
        // Check level progression
        this.checkLevelProgression();
        
        // Check different victory conditions
        const victoryType = this.checkVictoryConditions();
        if (victoryType) {
            return; // Victory achieved, game ended
        }
        
        // Check lose conditions
        if (this.gameState.happiness <= 0) {
            this.endGame(false, 'Game Over! A população está muito infeliz.');
            return;
        }
        
        const currentLevel = this.levelDefinitions[this.gameState.level];
        if (currentLevel && this.gameState.pollution >= currentLevel.maxPollution + 20) {
            this.endGame(false, 'Game Over! A poluição atingiu níveis críticos para este nível.');
            return;
        }
        
        if (this.gameState.resources.energy < 0 && this.gameState.population > 0) {
            this.endGame(false, 'Game Over! Falta de energia para sustentar a população.');
            return;
        }
        
        if (this.gameState.resources.money < 0 && this.gameState.resources.money < -500) {
            this.endGame(false, 'Game Over! Falência financeira.');
            return;
        }
    }

    checkVictoryConditions() {
        // Vitória Ecológica - Cidade super sustentável
        if (this.gameState.level >= 4 && 
            this.gameState.pollution <= 5 && 
            this.gameState.happiness >= 90 && 
            this.gameState.population >= 500) {
            this.endGame(true, 'Você criou uma utopia ecológica perfeita!', 'ecological');
            return 'ecological';
        }
        
        // Vitória Econômica - Império financeiro
        if (this.gameState.level >= 4 && 
            this.gameState.resources.money >= 10000 && 
            this.gameState.score >= 5000) {
            this.endGame(true, 'Você construiu um império econômico próspero!', 'economic');
            return 'economic';
        }
        
        // Vitória Populacional - Metrópole massiva
        if (this.gameState.level >= 4 && 
            this.gameState.population >= 2000 && 
            this.gameState.happiness >= 75) {
            this.endGame(true, 'Você criou uma metrópole feliz e próspera!', 'population');
            return 'population';
        }
        
        // Vitória Científica - Avanço tecnológico
        if (this.gameState.level >= 4 && 
            this.gameState.resources.research >= 1000 && 
            this.gameState.achievements.filter(ach => ach.unlocked).length >= 8) {
            this.endGame(true, 'Você liderou a humanidade através da inovação!', 'research');
            return 'research';
        }
        
        // Vitória Relâmpago - Completar rapidamente
        const playTime = Date.now() - (this.gameState.gameStartTime || Date.now());
        if (this.gameState.level >= 3 && 
            playTime < 600000 && // 10 minutos
            this.gameState.score >= 2000) {
            this.endGame(true, 'Você completou o jogo em tempo recorde!', 'speed');
            return 'speed';
        }
        
        // Vitória Padrão - Completar todos os níveis
        if (this.gameState.level >= 5 && 
            this.gameState.score >= 3000 && 
            this.gameState.population >= 800) {
            this.endGame(true, 'Você completou todos os níveis com sucesso!', 'standard');
            return 'standard';
        }
        
        return null; // Nenhuma condição de vitória atendida
    }

    checkLevelProgression() {
        const currentLevel = this.levelDefinitions[this.gameState.level];
        if (!currentLevel) return;

        // Calculate progress based on score, population, and objectives
        let progress = 0;
        const scoreProgress = Math.min(this.gameState.score / currentLevel.target * 50, 50);
        const populationProgress = Math.min(this.gameState.population / (currentLevel.target / 2) * 30, 30);
        const objectiveProgress = this.gameState.objectives.filter(obj => obj.completed).length * 5;
        
        progress = scoreProgress + populationProgress + objectiveProgress;
        this.gameState.levelProgress = Math.min(progress, 100);

        console.log(`=== PROGRESSO DO NÍVEL ===`);
        console.log(`Score: ${this.gameState.score}/${currentLevel.target} (${scoreProgress.toFixed(1)}%)`);
        console.log(`População: ${this.gameState.population}/${currentLevel.target / 2} (${populationProgress.toFixed(1)}%)`);
        console.log(`Objetivos: ${this.gameState.objectives.filter(obj => obj.completed).length}/4 (${objectiveProgress}%)`);
        console.log(`Progresso total: ${this.gameState.levelProgress.toFixed(1)}%`);
        console.log(`Poluição: ${this.gameState.pollution}/${currentLevel.maxPollution || 'sem limite'}`);

        // Check if level is complete
        if (this.gameState.levelProgress >= 100 && this.canAdvanceLevel()) {
            console.log(`🎉 NÍVEL COMPLETO! Avançando para o próximo nível...`);
            this.advanceLevel();
        } else if (this.gameState.levelProgress >= 100) {
            console.log(`⚠️ Progresso 100% mas não pode avançar. Verifique objetivos e poluição.`);
        }
    }

    canAdvanceLevel() {
        const currentLevel = this.levelDefinitions[this.gameState.level];
        if (!currentLevel) {
            console.log(`❌ Nível atual não encontrado: ${this.gameState.level}`);
            return false;
        }

        // Check pollution limit
        const pollutionOk = this.gameState.pollution <= (currentLevel.maxPollution || Infinity);
        console.log(`Poluição OK: ${pollutionOk} (${this.gameState.pollution}/${currentLevel.maxPollution || 'sem limite'})`);
        
        if (!pollutionOk) {
            console.log(`❌ Não pode avançar: poluição muito alta!`);
            return false;
        }

        // Check if enough objectives are completed
        const completedObjectives = this.gameState.objectives.filter(obj => obj.completed).length;
        const totalObjectives = this.gameState.objectives.length;
        // Para níveis com 3 objetivos, precisa de pelo menos 2. Para níveis com mais objetivos, precisa de pelo menos 3
        const requiredObjectives = totalObjectives <= 3 ? Math.max(2, totalObjectives - 1) : 3;
        const objectivesOk = completedObjectives >= requiredObjectives;
        
        console.log(`Objetivos OK: ${objectivesOk} (${completedObjectives}/${requiredObjectives} completados)`);
        
        if (!objectivesOk) {
            console.log(`❌ Não pode avançar: precisa completar pelo menos ${requiredObjectives} objetivos!`);
            console.log(`Objetivos pendentes:`);
            this.gameState.objectives.forEach(obj => {
                if (!obj.completed) {
                    console.log(`  - ${obj.text} (${obj.current || 0}/${obj.target})`);
                }
            });
        }

        return pollutionOk && objectivesOk;
    }

    advanceLevel() {
        const currentLevel = this.levelDefinitions[this.gameState.level];
        const nextLevel = this.levelDefinitions[this.gameState.level + 1];
        
        if (!nextLevel) {
            this.showMessage('Você completou todos os níveis! Continue jogando para alcançar a perfeição!', 'achievement');
            return;
        }

        // Give rewards
        Object.entries(currentLevel.rewards).forEach(([resource, amount]) => {
            this.gameState.resources[resource] = (this.gameState.resources[resource] || 0) + amount;
        });

        // Advance level
        this.gameState.level++;
        this.gameState.levelProgress = 0;
        this.gameState.levelTarget = nextLevel.target;

        // Update objectives for new level
        this.generateLevelObjectives();

        // Show level up message
        this.showMessage(`🎉 Nível ${this.gameState.level} desbloqueado: ${nextLevel.name}!`, 'achievement');
        this.showMessage(`Novos edifícios disponíveis!`, 'success');

        // Update UI
        this.updateBuildingMenu();
        this.updateUI();
    }

    generateLevelObjectives() {
        const currentLevel = this.levelDefinitions[this.gameState.level];
        if (!currentLevel) return;

        // Clear old objectives and create new ones based on level
        this.gameState.objectives = [];
        
        switch(this.gameState.level) {
            case 1:
                this.gameState.objectives = [
                    { id: 1, text: "Construa 2 painéis solares", target: 2, current: 0, type: "solar", completed: false },
                    { id: 2, text: "Alcance 20 habitantes", target: 20, current: 0, type: "population", completed: false },
                    { id: 3, text: "Construa 1 loja sustentável", target: 1, current: 0, type: "shop", completed: false },
                    { id: 4, text: "Mantenha felicidade acima de 60", target: 60, current: 0, type: "happiness", completed: false }
                ];
                break;
            case 2:
                this.gameState.objectives = [
                    { id: 1, text: "Construa 2 turbinas eólicas", target: 2, current: 0, type: "wind", completed: false },
                    { id: 2, text: "Alcance 150 habitantes", target: 150, current: 0, type: "population", completed: false },
                    { id: 3, text: "Mantenha felicidade acima de 80", target: 80, current: 0, type: "happiness", completed: false }
                ];
                break;
            case 3:
                this.gameState.objectives = [
                    { id: 1, text: "Construa 1 usina hidrelétrica", target: 1, current: 0, type: "hydro", completed: false },
                    { id: 2, text: "Alcance 300 habitantes", target: 300, current: 0, type: "population", completed: false },
                    { id: 3, text: "Gere 100 pontos de pesquisa", target: 100, current: 0, type: "research", completed: false }
                ];
                break;
            case 4:
                this.gameState.objectives = [
                    { id: 1, text: "Construa 1 energia geotérmica", target: 1, current: 0, type: "geothermal", completed: false },
                    { id: 2, text: "Alcance 500 habitantes", target: 500, current: 0, type: "population", completed: false },
                    { id: 3, text: "Construa centro de tecnologia", target: 1, current: 0, type: "techCenter", completed: false }
                ];
                break;
            case 5:
                this.gameState.objectives = [
                    { id: 1, text: "Alcance 1000 habitantes", target: 1000, current: 0, type: "population", completed: false },
                    { id: 2, text: "Mantenha poluição abaixo de 10", target: 10, current: 0, type: "pollution", completed: false },
                    { id: 3, text: "Mantenha felicidade acima de 95", target: 95, current: 0, type: "happiness", completed: false }
                ];
                break;
        }
    }

    isBuildingUnlocked(category, type) {
        const currentLevel = this.levelDefinitions[this.gameState.level];
        if (!currentLevel) {
            console.log(`🔓 Building ${category}.${type} unlocked - no level definition`);
            return true;
        }

        const buildingKey = `${category}.${type}`;
        console.log(`🔍 Checking unlock for ${buildingKey} at level ${this.gameState.level}`);
        
        // Check all previous levels for unlocked buildings
        for (let level = 1; level <= this.gameState.level; level++) {
            const levelDef = this.levelDefinitions[level];
            if (levelDef && levelDef.unlockedBuildings.includes(buildingKey)) {
                console.log(`✅ Building ${buildingKey} unlocked at level ${level}`);
                return true;
            }
        }
        
        // Check technology unlocks
        const techUnlocks = {
            'energy.hydro': 'hydroPower',
            'energy.geothermal': 'geothermalTech',
            'residential.ecoVillage': 'ecoVillages',
            'commercial.mall': 'greenMalls',
            'research.techCenter': 'advancedLab'
        };
        
        const requiredTech = techUnlocks[buildingKey];
        if (requiredTech && this.isTechnologyUnlocked(requiredTech)) {
            console.log(`🔬 Building ${buildingKey} unlocked via technology ${requiredTech}`);
            return true;
        }
        
        console.log(`🔒 Building ${buildingKey} is LOCKED`);
        console.log(`📊 Current level: ${this.gameState.level}`);
        console.log(`📋 Available buildings for level ${this.gameState.level}:`, currentLevel.unlockedBuildings);
        return false;
    }

    endGame(won, reason = '', victoryType = 'standard') {
        this.gameState.gameRunning = false;
        this.gameState.gameEndTime = Date.now();
        this.gameState.totalPlayTime = this.gameState.gameEndTime - (this.gameState.gameStartTime || this.gameState.gameEndTime);
        
        // Tocar som de vitória ou derrota
        if (won) {
            this.playSound('victory');
        } else {
            this.playSound('gameOver');
        }
        
        // Calcular estatísticas finais
        const finalStats = this.calculateFinalStatistics();
        
        // Determinar tipo de vitória
        const victoryData = this.getVictoryTypeData(victoryType, finalStats);
        
        this.showVictoryScreen(won, reason, victoryData, finalStats);
    }

    calculateFinalStatistics() {
        const totalBuildings = this.gameState.buildings.length;
        const buildingsByType = {};
        
        // Contar edifícios por tipo
        this.gameState.buildings.forEach(building => {
            buildingsByType[building.type] = (buildingsByType[building.type] || 0) + 1;
        });
        
        // Calcular eficiência energética
        const energyProduction = this.gameState.buildings.reduce((total, building) => {
            const buildingData = this.buildingTypes[building.category]?.[building.type];
            return total + (buildingData?.energy || 0);
        }, 0);
        
        // Calcular sustentabilidade
        const sustainabilityScore = Math.max(0, 100 - this.gameState.pollution + (this.gameState.happiness - 50));
        
        // Calcular tempo de jogo em minutos
        const playTimeMinutes = Math.floor(this.gameState.totalPlayTime / 60000);
        
        return {
            totalBuildings,
            buildingsByType,
            energyProduction,
            sustainabilityScore,
            playTimeMinutes,
            completedObjectives: this.gameState.objectives.filter(obj => obj.completed).length,
            totalObjectives: this.gameState.objectives.length,
            achievementsUnlocked: this.gameState.achievements.filter(ach => ach.unlocked).length,
            finalEfficiency: Math.round((energyProduction / Math.max(1, this.gameState.population)) * 100)
        };
    }

    getVictoryTypeData(victoryType, stats) {
        const victoryTypes = {
            'standard': {
                title: '🎉 Vitória Padrão!',
                description: 'Você completou todos os níveis com sucesso!',
                icon: '🏆',
                color: '#4CAF50'
            },
            'ecological': {
                title: '🌱 Vitória Ecológica!',
                description: 'Você criou uma utopia sustentável com poluição mínima!',
                icon: '🌿',
                color: '#2E7D32'
            },
            'economic': {
                title: '💰 Vitória Econômica!',
                description: 'Você construiu um império econômico próspero!',
                icon: '💎',
                color: '#FF9800'
            },
            'population': {
                title: '👥 Vitória Populacional!',
                description: 'Você criou uma metrópole feliz e próspera!',
                icon: '🏙️',
                color: '#3F51B5'
            },
            'research': {
                title: '🔬 Vitória Científica!',
                description: 'Você liderou a humanidade através da inovação!',
                icon: '🧪',
                color: '#9C27B0'
            },
            'speed': {
                title: '⚡ Vitória Relâmpago!',
                description: 'Você completou o jogo em tempo recorde!',
                icon: '🚀',
                color: '#FF5722'
            }
        };
        
        return victoryTypes[victoryType] || victoryTypes['standard'];
    }

    showVictoryScreen(won, reason, victoryData, finalStats) {
        // Criar ou atualizar modal de vitória
        let modal = document.getElementById('victory-modal');
        if (!modal) {
            modal = this.createVictoryModal();
        }
        
        // Atualizar conteúdo do modal
        const title = modal.querySelector('.victory-title');
        const description = modal.querySelector('.victory-description');
        const statsContainer = modal.querySelector('.victory-stats');
        
        if (won) {
            title.textContent = victoryData.title;
            title.style.color = victoryData.color;
            description.textContent = victoryData.description;
            
            // Atualizar estatísticas
            statsContainer.innerHTML = this.generateVictoryStatsHTML(finalStats, victoryData);
        } else {
            title.textContent = '😞 Fim de Jogo';
            title.style.color = '#f44336';
            description.textContent = reason || 'Tente novamente e construa uma cidade mais sustentável!';
            
            // Mostrar estatísticas de derrota
            statsContainer.innerHTML = this.generateDefeatStatsHTML(finalStats);
        }
        
        modal.classList.remove('hidden');
        modal.style.display = 'flex';
    }

    createVictoryModal() {
        const modal = document.createElement('div');
        modal.id = 'victory-modal';
        modal.className = 'victory-modal hidden';
        modal.innerHTML = `
            <div class="victory-content">
                <div class="victory-header">
                    <h1 class="victory-title"></h1>
                    <p class="victory-description"></p>
                </div>
                <div class="victory-stats"></div>
                <div class="victory-actions">
                    <button onclick="game.restartGame()" class="victory-btn restart-btn">
                        🔄 Jogar Novamente
                    </button>
                    <button onclick="game.shareResults()" class="victory-btn share-btn">
                        📤 Compartilhar
                    </button>
                    <button onclick="game.closeVictoryModal()" class="victory-btn close-btn">
                        ❌ Fechar
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        return modal;
    }

    generateVictoryStatsHTML(stats, victoryData) {
        return `
            <div class="stats-grid">
                <div class="stat-card primary">
                    <div class="stat-icon">${victoryData.icon}</div>
                    <div class="stat-content">
                        <div class="stat-value">${this.gameState.score.toLocaleString()}</div>
                        <div class="stat-label">Pontuação Final</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">🏢</div>
                    <div class="stat-content">
                        <div class="stat-value">${this.gameState.level}</div>
                        <div class="stat-label">Nível Alcançado</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">👥</div>
                    <div class="stat-content">
                        <div class="stat-value">${this.gameState.population.toLocaleString()}</div>
                        <div class="stat-label">População</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">😊</div>
                    <div class="stat-content">
                        <div class="stat-value">${this.gameState.happiness}%</div>
                        <div class="stat-label">Felicidade</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">🌱</div>
                    <div class="stat-content">
                        <div class="stat-value">${Math.round(stats.sustainabilityScore)}</div>
                        <div class="stat-label">Sustentabilidade</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">⚡</div>
                    <div class="stat-content">
                        <div class="stat-value">${stats.energyProduction}</div>
                        <div class="stat-label">Energia Produzida</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">🏗️</div>
                    <div class="stat-content">
                        <div class="stat-value">${stats.totalBuildings}</div>
                        <div class="stat-label">Edifícios Construídos</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">🎯</div>
                    <div class="stat-content">
                        <div class="stat-value">${stats.completedObjectives}/${stats.totalObjectives}</div>
                        <div class="stat-label">Objetivos Completados</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">🏆</div>
                    <div class="stat-content">
                        <div class="stat-value">${stats.achievementsUnlocked}</div>
                        <div class="stat-label">Conquistas</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">⏱️</div>
                    <div class="stat-content">
                        <div class="stat-value">${stats.playTimeMinutes}min</div>
                        <div class="stat-label">Tempo de Jogo</div>
                    </div>
                </div>
            </div>
            
            <div class="building-breakdown">
                <h3>🏗️ Edifícios Construídos</h3>
                <div class="building-list">
                    ${Object.entries(stats.buildingsByType).map(([type, count]) => 
                        `<div class="building-item">
                            <span class="building-name">${this.getBuildingDisplayName(type)}</span>
                            <span class="building-count">${count}</span>
                        </div>`
                    ).join('')}
                </div>
            </div>
        `;
    }

    generateDefeatStatsHTML(stats) {
        return `
            <div class="stats-grid defeat">
                <div class="stat-card">
                    <div class="stat-icon">📊</div>
                    <div class="stat-content">
                        <div class="stat-value">${this.gameState.score.toLocaleString()}</div>
                        <div class="stat-label">Pontuação</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">🏢</div>
                    <div class="stat-content">
                        <div class="stat-value">${this.gameState.level}</div>
                        <div class="stat-label">Nível Alcançado</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">👥</div>
                    <div class="stat-content">
                        <div class="stat-value">${this.gameState.population.toLocaleString()}</div>
                        <div class="stat-label">População</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">⏱️</div>
                    <div class="stat-content">
                        <div class="stat-value">${stats.playTimeMinutes}min</div>
                        <div class="stat-label">Tempo Jogado</div>
                    </div>
                </div>
            </div>
            
            <div class="tips-section">
                <h3>💡 Dicas para Melhorar</h3>
                <ul class="tips-list">
                    ${this.generateGameTips()}
                </ul>
            </div>
        `;
    }

    getBuildingDisplayName(type) {
        const names = {
            'solar': 'Painel Solar',
            'wind': 'Turbina Eólica',
            'hydro': 'Hidrelétrica',
            'geothermal': 'Geotérmica',
            'house': 'Casa',
            'apartment': 'Apartamento',
            'ecoVillage': 'Vila Ecológica',
            'shop': 'Loja',
            'market': 'Mercado',
            'mall': 'Shopping',
            'lab': 'Laboratório',
            'techCenter': 'Centro Tecnológico',
            'university': 'Universidade'
        };
        return names[type] || type;
    }

    generateGameTips() {
        const tips = [
            'Equilibre produção de energia com o crescimento populacional',
            'Mantenha a felicidade alta construindo edifícios residenciais de qualidade',
            'Invista em pesquisa para desbloquear tecnologias avançadas',
            'Monitore a poluição e use edifícios sustentáveis',
            'Complete objetivos para avançar mais rapidamente de nível'
        ];
        
        return tips.map(tip => `<li>${tip}</li>`).join('');
    }

    closeVictoryModal() {
        const modal = document.getElementById('victory-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
        }
    }

    shareResults() {
        const shareText = `🏆 Acabei de completar Eco City! 
📊 Pontuação: ${this.gameState.score.toLocaleString()}
🏢 Nível: ${this.gameState.level}
👥 População: ${this.gameState.population.toLocaleString()}
😊 Felicidade: ${this.gameState.happiness}%
🌱 Poluição: ${this.gameState.pollution}

Jogue você também! 🎮`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Meus resultados no Eco City',
                text: shareText
            });
        } else {
            navigator.clipboard.writeText(shareText).then(() => {
                this.showMessage('Resultados copiados para a área de transferência!', 'success');
            });
        }
    }

    restartGame() {
        // Reset game state
        this.gameState = {
            score: 0,
            level: 1,
            population: 0,
            happiness: 100,
            pollution: 0,
            resources: {
                energy: 100,
                money: 1000,
                materials: 50,
                research: 0
            },
            buildings: [],
            selectedBuilding: null,
            gameRunning: false,
            objectives: [
                { id: 1, text: "Construa 3 painéis solares", target: 3, current: 0, type: "solar", completed: false },
                { id: 2, text: "Alcance 500 habitantes", target: 500, current: 0, type: "population", completed: false },
                { id: 3, text: "Mantenha poluição abaixo de 30", target: 30, current: 0, type: "pollution", completed: false },
                { id: 4, text: "Gere 200 pontos de pesquisa", target: 200, current: 0, type: "research", completed: false }
            ],
            achievements: [
                { id: 1, name: "Primeiro Passo", description: "Construa seu primeiro edifício", unlocked: false },
                { id: 2, name: "Cidade Verde", description: "Tenha 5 edifícios de energia renovável", unlocked: false },
                { id: 3, name: "Metrópole Sustentável", description: "Alcance 1000 habitantes", unlocked: false },
                { id: 4, name: "Inovador", description: "Desbloqueie todas as tecnologias", unlocked: false }
            ]
        };
        
        // Reset grid
        this.cityGrid = Array(this.gridSize.height).fill().map(() => Array(this.gridSize.width).fill(null));
        
        // Reset UI
        this.createCityGrid();
        this.updateBuildingMenu();
        this.updateUI();
        
        // Hide modals
        document.getElementById('gameOverModal').classList.add('hidden');
        
        // Restart game loop
        this.startGameLoop();
    }

    showInstructions() {
        document.getElementById('instructions-modal').classList.remove('hidden');
    }

    closeInstructions() {
        document.getElementById('instructions-modal').classList.add('hidden');
    }

    showMessage(text, type = 'info') {
        // Create notification container if it doesn't exist
        let notificationContainer = document.getElementById('notification-container');
        if (!notificationContainer) {
            notificationContainer = document.createElement('div');
            notificationContainer.id = 'notification-container';
            notificationContainer.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                max-width: 300px;
            `;
            document.body.appendChild(notificationContainer);
        }

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = text;
        notification.style.cssText = `
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : type === 'achievement' ? '#FF9800' : '#2196F3'};
            color: white;
            padding: 12px 16px;
            margin-bottom: 10px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transform: translateX(100%);
            transition: transform 0.3s ease;
            font-weight: 500;
            position: relative;
            overflow: hidden;
        `;

        // Add icon based on type
        const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'achievement' ? '🏆' : 'ℹ️';
        notification.innerHTML = `${icon} ${text}`;

        notificationContainer.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);

        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Save/Load System
    saveGame() {
        try {
            const saveData = {
                gameState: this.gameState,
                timestamp: Date.now(),
                version: '1.0'
            };
            localStorage.setItem('ecoCitySave', JSON.stringify(saveData));
            this.showMessage('Jogo salvo com sucesso!', 'success');
            return true;
        } catch (error) {
            this.showMessage('Erro ao salvar o jogo!', 'error');
            console.error('Save error:', error);
            return false;
        }
    }

    loadGame() {
        try {
            const saveData = localStorage.getItem('ecoCitySave');
            if (!saveData) {
                this.showMessage('Nenhum save encontrado!', 'info');
                return false;
            }

            const parsedData = JSON.parse(saveData);
            if (parsedData.gameState) {
                this.gameState = { ...this.gameState, ...parsedData.gameState };
                this.updateUI();
                this.updateBuildingMenu();
                this.renderCity();
                this.showMessage('Jogo carregado com sucesso!', 'success');
                return true;
            }
        } catch (error) {
            this.showMessage('Erro ao carregar o jogo!', 'error');
            console.error('Load error:', error);
        }
        return false;
    }

    autoSave() {
        if (this.gameState.gameRunning) {
            this.saveGame();
        }
    }

    exportSave() {
        try {
            const saveData = {
                gameState: this.gameState,
                timestamp: Date.now(),
                version: '1.0'
            };
            const dataStr = JSON.stringify(saveData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(dataBlob);
            link.download = `eco-city-save-${new Date().toISOString().slice(0, 10)}.json`;
            link.click();
            
            this.showMessage('Save exportado com sucesso!', 'success');
        } catch (error) {
            this.showMessage('Erro ao exportar save!', 'error');
            console.error('Export error:', error);
        }
    }

    importSave(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const saveData = JSON.parse(e.target.result);
                if (saveData.gameState) {
                    this.gameState = { ...this.gameState, ...saveData.gameState };
                    this.updateUI();
                    this.updateBuildingMenu();
                    this.renderCity();
                    this.showMessage('Save importado com sucesso!', 'success');
                }
            } catch (error) {
                this.showMessage('Arquivo de save inválido!', 'error');
                console.error('Import error:', error);
            }
        };
        reader.readAsText(file);
    }

    // Tutorial System
    startTutorial() {
        if (this.tutorialState.completed) return;
        this.showTutorialStep(this.tutorialState.currentStep);
    }

    showTutorialStep(stepIndex) {
        const step = this.tutorialState.steps[stepIndex];
        if (!step) {
            this.completeTutorial();
            return;
        }

        this.createTutorialOverlay(step);
        
        if (step.target) {
            this.highlightElement(step.target);
        }
    }

    createTutorialOverlay(step) {
        // Remove existing overlay
        const existingOverlay = document.getElementById('tutorial-overlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }

        const overlay = document.createElement('div');
        overlay.id = 'tutorial-overlay';
        overlay.className = 'tutorial-overlay';
        
        const tooltip = document.createElement('div');
        tooltip.className = 'tutorial-tooltip';
        tooltip.innerHTML = `
            <div class="tutorial-header">
                <h3>${step.title}</h3>
                <span class="tutorial-step">${this.tutorialState.currentStep + 1}/${this.tutorialState.steps.length}</span>
            </div>
            <div class="tutorial-content">
                <p>${step.content}</p>
            </div>
            <div class="tutorial-actions">
                <button class="tutorial-btn skip-btn">Pular Tutorial</button>
                <button class="tutorial-btn next-btn">Próximo</button>
            </div>
        `;

        overlay.appendChild(tooltip);
        document.body.appendChild(overlay);

        // Position tooltip
        if (step.target) {
            const targetElement = document.querySelector(step.target);
            if (targetElement) {
                this.positionTutorialTooltip(tooltip, targetElement);
            }
        } else {
            tooltip.style.position = 'fixed';
            tooltip.style.top = '50%';
            tooltip.style.left = '50%';
            tooltip.style.transform = 'translate(-50%, -50%)';
        }

        // Add event listeners
        tooltip.querySelector('.skip-btn').addEventListener('click', () => {
            this.completeTutorial();
        });

        tooltip.querySelector('.next-btn').addEventListener('click', () => {
            this.nextTutorialStep();
        });
    }

    positionTutorialTooltip(tooltip, targetElement) {
        const rect = targetElement.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        
        let top = rect.bottom + 10;
        let left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
        
        // Adjust if tooltip goes off screen
        if (left < 10) left = 10;
        if (left + tooltipRect.width > window.innerWidth - 10) {
            left = window.innerWidth - tooltipRect.width - 10;
        }
        if (top + tooltipRect.height > window.innerHeight - 10) {
            top = rect.top - tooltipRect.height - 10;
        }
        
        tooltip.style.position = 'fixed';
        tooltip.style.top = top + 'px';
        tooltip.style.left = left + 'px';
    }

    highlightElement(selector) {
        // Remove existing highlights
        document.querySelectorAll('.tutorial-highlight').forEach(el => {
            el.classList.remove('tutorial-highlight');
        });

        const element = document.querySelector(selector);
        if (element) {
            element.classList.add('tutorial-highlight');
        }
    }

    nextTutorialStep() {
        this.tutorialState.currentStep++;
        this.showTutorialStep(this.tutorialState.currentStep);
    }

    completeTutorial() {
        this.tutorialState.completed = true;
        const overlay = document.getElementById('tutorial-overlay');
        if (overlay) {
            overlay.remove();
        }
        
        // Remove highlights
        document.querySelectorAll('.tutorial-highlight').forEach(el => {
            el.classList.remove('tutorial-highlight');
        });

        this.showMessage('Tutorial concluído! Boa sorte construindo sua cidade sustentável!', 'success');
    }

    // Contextual Tips System
    checkContextualTips() {
        const activeTips = [];
        
        Object.entries(this.contextualTips).forEach(([key, tip]) => {
            if (tip.condition()) {
                activeTips.push({ key, ...tip });
            }
        });

        // Sort by priority (critical > high > medium > low)
        activeTips.sort((a, b) => {
            const priorities = { critical: 4, high: 3, medium: 2, low: 1 };
            return priorities[b.priority] - priorities[a.priority];
        });

        // Show highest priority tip
        if (activeTips.length > 0) {
            this.showContextualTip(activeTips[0]);
        }
    }

    showContextualTip(tip) {
        // Don't show tips during tutorial
        if (!this.tutorialState.completed) return;

        const now = Date.now();
        
        // Critical tips can be shown more frequently (every 10 seconds)
        // Other tips follow the normal 30-second cooldown
        const cooldownTime = tip.priority === 'critical' ? 10000 : 30000;
        
        if (this.lastTipTime && now - this.lastTipTime < cooldownTime) {
            // Allow critical tips to override non-critical ones
            if (tip.priority !== 'critical') return;
        }
        
        this.lastTipTime = now;
        
        // Use different message types based on priority
        const messageType = tip.priority === 'critical' ? 'error' : 
                           tip.priority === 'high' ? 'warning' : 'info';
        
        this.showMessage(tip.message, messageType);
    }

    // Dynamic Economy System
    updateEconomy() {
        const now = Date.now();
        const economy = this.gameState.economy;
        
        if (now - economy.lastUpdate < economy.updateInterval) {
            return;
        }

        economy.marketCycle += 1;
        economy.lastUpdate = now;

        // Update price multipliers based on market conditions
        Object.keys(economy.priceMultipliers).forEach(resource => {
            const currentMultiplier = economy.priceMultipliers[resource];
            const trend = economy.trends[resource];
            
            // Generate market fluctuation
            const baseChange = (Math.random() - 0.5) * economy.volatility;
            let trendInfluence = 0;
            
            switch(trend) {
                case 'rising':
                    trendInfluence = 0.02;
                    break;
                case 'falling':
                    trendInfluence = -0.02;
                    break;
                case 'stable':
                    trendInfluence = 0;
                    break;
            }
            
            const totalChange = baseChange + trendInfluence;
            const newMultiplier = Math.max(0.5, Math.min(2.0, currentMultiplier + totalChange));
            
            economy.priceMultipliers[resource] = newMultiplier;
            
            // Update trends based on price movement
            if (newMultiplier > currentMultiplier + 0.01) {
                economy.trends[resource] = 'rising';
            } else if (newMultiplier < currentMultiplier - 0.01) {
                economy.trends[resource] = 'falling';
            } else {
                economy.trends[resource] = 'stable';
            }
        });

        // Show market update notification
        this.showMarketUpdate();
    }

    showMarketUpdate() {
        const economy = this.gameState.economy;
        const significantChanges = [];
        
        Object.keys(economy.priceMultipliers).forEach(resource => {
            const multiplier = economy.priceMultipliers[resource];
            const trend = economy.trends[resource];
            
            if (multiplier > 1.2) {
                significantChanges.push(`${this.getResourceIcon(resource)} ${this.getResourceName(resource)}: Alto (${this.getMarketTrendIcon(trend)})`);
            } else if (multiplier < 0.8) {
                significantChanges.push(`${this.getResourceIcon(resource)} ${this.getResourceName(resource)}: Baixo (${this.getMarketTrendIcon(trend)})`);
            }
        });

        if (significantChanges.length > 0) {
            this.showMessage(`📈 Mercado: ${significantChanges.join(', ')}`, 'info');
        }
    }

    getAdjustedCost(building) {
        const adjustedCost = {};
        const economy = this.gameState.economy;
        
        Object.keys(building.cost).forEach(resource => {
            const baseCost = building.cost[resource];
            const multiplier = economy.priceMultipliers[resource] || 1.0;
            adjustedCost[resource] = Math.ceil(baseCost * multiplier);
        });
        
        return adjustedCost;
    }

    getMarketTrendIcon(trend) {
        switch(trend) {
            case 'rising': return '📈';
            case 'falling': return '📉';
            case 'stable': return '➡️';
            default: return '➡️';
        }
    }

    // Research System Functions
    updateResearchPanel() {
        const researchPointsElement = document.getElementById('research-points');
        const technologiesContainer = document.getElementById('research-technologies');
        
        researchPointsElement.textContent = this.gameState.research.availablePoints;
        
        technologiesContainer.innerHTML = '';
        
        Object.entries(this.gameState.research.technologies).forEach(([techId, tech]) => {
            const techElement = document.createElement('div');
            techElement.className = 'technology-item';
            
            if (tech.unlocked) {
                techElement.classList.add('unlocked');
            } else if (this.gameState.research.availablePoints >= tech.cost) {
                techElement.classList.add('affordable');
            } else {
                techElement.classList.add('unaffordable');
            }
            
            techElement.innerHTML = `
                <div class="technology-name">
                    <span>${tech.name}</span>
                    <span class="technology-cost">🧪 ${tech.cost}</span>
                </div>
                <div class="technology-description">${tech.description}</div>
                <div class="technology-status"></div>
            `;
            
            if (!tech.unlocked && this.gameState.research.availablePoints >= tech.cost) {
                techElement.addEventListener('click', () => this.researchTechnology(techId));
            }
            
            technologiesContainer.appendChild(techElement);
        });
    }

    researchTechnology(techId) {
        const tech = this.gameState.research.technologies[techId];
        
        if (tech.unlocked || this.gameState.research.availablePoints < tech.cost) {
            return;
        }
        
        this.gameState.research.availablePoints -= tech.cost;
        tech.unlocked = true;
        
        this.applyTechnologyEffects(techId);
        this.updateResearchPanel();
        this.updateBuildingMenu();
        
        this.showMessage(`Tecnologia "${tech.name}" pesquisada!`, 'success');
    }

    applyTechnologyEffects(techId) {
        switch(techId) {
            case 'solarEfficiency':
                // Increase solar panel efficiency
                this.buildingTypes.energy.solar.energy = Math.floor(this.buildingTypes.energy.solar.energy * 1.25);
                break;
            case 'windOptimization':
                // Reduce wind turbine cost
                Object.keys(this.buildingTypes.energy.wind.cost).forEach(resource => {
                    this.buildingTypes.energy.wind.cost[resource] = Math.floor(this.buildingTypes.energy.wind.cost[resource] * 0.8);
                });
                break;
            case 'greenBuilding':
                // Reduce residential pollution
                Object.values(this.buildingTypes.residential).forEach(building => {
                    if (building.pollution) building.pollution -= 1;
                });
                break;
            case 'smartGrid':
                // Reduce energy consumption
                Object.values(this.buildingTypes.residential).forEach(building => {
                    if (building.energy < 0) building.energy = Math.floor(building.energy * 0.85);
                });
                Object.values(this.buildingTypes.commercial).forEach(building => {
                    if (building.energy < 0) building.energy = Math.floor(building.energy * 0.85);
                });
                break;
            case 'recycling':
                // Reduce material costs globally
                this.gameState.research.materialDiscount = 0.1;
                break;
        }
    }

    isTechnologyUnlocked(techId) {
        return this.gameState.research.technologies[techId]?.unlocked || false;
    }

    addResearchPoints(amount) {
        this.gameState.research.availablePoints += amount;
        this.updateResearchPanel();
    }

    // Event System Functions
    checkRandomEvents() {
        const now = Date.now();
        const timeSinceLastEvent = now - this.gameState.events.lastEventTime;
        
        if (timeSinceLastEvent >= this.gameState.events.eventInterval) {
            this.triggerRandomEvent();
            this.gameState.events.lastEventTime = now;
        }
        
        // Update active events
        this.updateActiveEvents();
    }

    triggerRandomEvent() {
        const availableEvents = Object.entries(this.eventDefinitions).filter(([id, event]) => {
            return event.requirements.minLevel <= this.gameState.level && 
                   Math.random() < event.probability;
        });

        if (availableEvents.length > 0) {
            const [eventId, eventData] = availableEvents[Math.floor(Math.random() * availableEvents.length)];
            this.activateEvent(eventId, eventData);
        }
    }

    activateEvent(eventId, eventData) {
        const activeEvent = {
            id: eventId,
            ...eventData,
            startTime: Date.now(),
            endTime: Date.now() + eventData.duration
        };

        this.gameState.events.activeEvents.push(activeEvent);
        this.gameState.events.eventHistory.push({
            id: eventId,
            name: eventData.name,
            timestamp: Date.now()
        });

        this.showEventNotification(activeEvent);
        this.applyEventEffects(activeEvent);
    }

    showEventNotification(event) {
        if (event.type === 'choice') {
            this.showEventChoice(event);
        } else {
            const typeClass = event.type === 'positive' ? 'success' : 
                            event.type === 'disaster' ? 'error' : 'info';
            
            this.showMessage(
                `${event.icon} ${event.name}: ${event.description}`,
                typeClass
            );
        }
    }

    showEventChoice(event) {
        const modal = document.createElement('div');
        modal.className = 'event-choice-modal';
        modal.innerHTML = `
            <div class="event-choice-content">
                <h3>${event.icon} ${event.name}</h3>
                <p>${event.description}</p>
                <div class="event-choices">
                    ${event.choices.map((choice, index) => 
                        `<button class="choice-btn" data-choice="${index}">
                            ${choice.text}
                        </button>`
                    ).join('')}
                </div>
            </div>
        `;

        modal.addEventListener('click', (e) => {
            if (e.target.classList.contains('choice-btn')) {
                const choiceIndex = parseInt(e.target.dataset.choice);
                this.handleEventChoice(event, choiceIndex);
                modal.remove();
            }
        });

        document.body.appendChild(modal);
    }

    handleEventChoice(event, choiceIndex) {
        const choice = event.choices[choiceIndex];
        this.applyEventEffects({ effects: choice.effects });
        
        this.showMessage(
            `Você escolheu: ${choice.text}`,
            'info'
        );
    }

    applyEventEffects(event) {
        const effects = event.effects;
        
        if (effects.money) {
            this.gameState.resources.money += effects.money;
        }
        if (effects.pollution) {
            this.gameState.stats.pollution += effects.pollution;
        }
        if (effects.happiness) {
            this.gameState.stats.happiness += effects.happiness;
        }
        if (effects.happinessReduction) {
            this.gameState.stats.happiness -= effects.happinessReduction;
        }
        if (effects.repairCost) {
            this.gameState.resources.money -= effects.repairCost;
        }
        
        // Store multipliers for building calculations
        if (effects.energyMultiplier) {
            this.gameState.events.energyMultiplier = effects.energyMultiplier;
        }
        if (effects.windMultiplier) {
            this.gameState.events.windMultiplier = effects.windMultiplier;
        }
        if (effects.hydroMultiplier) {
            this.gameState.events.hydroMultiplier = effects.hydroMultiplier;
        }
        if (effects.researchMultiplier) {
            this.gameState.events.researchMultiplier = effects.researchMultiplier;
        }
        if (effects.costMultiplier) {
            this.gameState.events.costMultiplier = effects.costMultiplier;
        }
    }

    updateActiveEvents() {
        const now = Date.now();
        this.gameState.events.activeEvents = this.gameState.events.activeEvents.filter(event => {
            if (now >= event.endTime) {
                this.endEvent(event);
                return false;
            }
            return true;
        });
    }

    endEvent(event) {
        // Reset multipliers when event ends
        if (event.effects.energyMultiplier) {
            delete this.gameState.events.energyMultiplier;
        }
        if (event.effects.windMultiplier) {
            delete this.gameState.events.windMultiplier;
        }
        if (event.effects.hydroMultiplier) {
            delete this.gameState.events.hydroMultiplier;
        }
        if (event.effects.researchMultiplier) {
            delete this.gameState.events.researchMultiplier;
        }
        if (event.effects.costMultiplier) {
            delete this.gameState.events.costMultiplier;
        }

        this.showMessage(
            `${event.icon} ${event.name} terminou`,
            'info'
        );
    }
}

// Global function for panel expansion
function togglePanel(panelId) {
    const panel = document.querySelector(`.${panelId}`);
    if (panel) {
        panel.classList.toggle('collapsed');
        
        // Save panel state to localStorage
        const isCollapsed = panel.classList.contains('collapsed');
        localStorage.setItem(`panel-${panelId}`, isCollapsed ? 'collapsed' : 'expanded');
    }
}

// Initialize panel states from localStorage
function initializePanelStates() {
    const panels = ['resources-panel', 'building-menu', 'info-panel'];
    panels.forEach(panelId => {
        const savedState = localStorage.getItem(`panel-${panelId}`);
        const panel = document.querySelector(`.${panelId}`);
        if (panel && savedState === 'collapsed') {
            panel.classList.add('collapsed');
        }
    });
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.ecoCityGame = new EcoCityGame();
    initializePanelStates();
    initializeAudio();
});

// Inicializar sistema de áudio
function initializeAudio() {
    // Aguardar interação do usuário para ativar áudio
    document.addEventListener('click', function() {
        if (window.audioManager) {
            window.audioManager.resume();
            // Música de fundo removida a pedido do usuário
            // window.audioManager.playMusic('background');
        }
    }, { once: true });
}

// Função para alternar áudio
function toggleAudio() {
    if (window.audioManager) {
        window.audioManager.toggle();
        const button = document.getElementById('audioToggle');
        const icon = button.querySelector('.btn-icon');
        
        if (window.audioManager.enabled) {
            icon.textContent = '🔊';
            button.querySelector('.btn-text').textContent = 'Som';
            // Música de fundo removida a pedido do usuário
            // window.audioManager.playMusic('background');
        } else {
            icon.textContent = '🔇';
            button.querySelector('.btn-text').textContent = 'Mudo';
        }
    }
}