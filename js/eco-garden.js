// EcoPlanta - Energia Renovável JavaScript
// Jogo educativo para crianças de 7 anos sobre energia renovável e sustentabilidade

class EcoGarden {
    constructor() {
        this.score = 0;
        this.plantsCount = 0;
        this.waterLevel = 100;
        this.energyLevel = 50;
        this.currentMode = null;
        this.selectedSeed = null;
        this.plants = new Map();
        this.energyProducers = new Map();
        this.achievements = [];
        this.playerLevel = 1;
        this.lastLevelShown = 1; // Controle para evitar mostrar o mesmo nível múltiplas vezes
        this.objectives = new Map();
        this.completedObjectives = new Set();
        
        // Sistema da Casa Inteligente
        this.smartHouse = {
            totalLights: 4,
            lightsOn: 4,
            energyEfficiency: 0.8, // 80% de eficiência
            lastEnergyLevel: 100
        };
        
        this.quizQuestions = [
            {
                question: "Qual é uma fonte de energia renovável?",
                options: ["Energia solar", "Carvão", "Petróleo", "Gás natural"],
                correct: 0,
                explanation: "A energia solar é renovável porque vem do sol e nunca acaba!"
            },
            {
                question: "O que os painéis solares fazem?",
                options: ["Esquentam água", "Transformam luz em energia", "Fazem vento", "Plantam sementes"],
                correct: 1,
                explanation: "Os painéis solares captam a luz do sol e transformam em energia elétrica!"
            },
            {
                question: "Por que a energia renovável é importante?",
                options: ["É mais cara", "Não polui o meio ambiente", "É mais difícil", "Faz barulho"],
                correct: 1,
                explanation: "A energia renovável não polui e ajuda a proteger nosso planeta!"
            },
            {
                question: "O que faz as turbinas eólicas funcionarem?",
                options: ["Água", "Vento", "Fogo", "Terra"],
                correct: 1,
                explanation: "As turbinas eólicas usam a força do vento para gerar energia limpa!"
            },
            {
                question: "O que é biomassa?",
                options: ["Energia do vento", "Energia de plantas e restos orgânicos", "Energia do sol", "Energia da água"],
                correct: 1,
                explanation: "Biomassa é energia feita de plantas e materiais orgânicos que podem ser renovados!"
            },
            {
                question: "Qual dessas ações economiza energia?",
                options: ["Deixar luzes acesas", "Usar lâmpadas LED", "Deixar TV ligada", "Abrir a geladeira sempre"],
                correct: 1,
                explanation: "Lâmpadas LED gastam muito menos energia que lâmpadas normais!"
            },
            {
                question: "O que acontece quando usamos energia renovável?",
                options: ["Poluímos mais", "Protegemos a natureza", "Gastamos mais dinheiro", "Fazemos barulho"],
                correct: 1,
                explanation: "Energia renovável protege a natureza porque não polui o ar nem a água!"
            },
            {
                question: "Onde podemos instalar painéis solares?",
                options: ["Debaixo da terra", "No telhado das casas", "Dentro de casa", "Na água"],
                correct: 1,
                explanation: "Painéis solares ficam no telhado para receber mais luz do sol!"
            }
        ];
        
        this.seedTypes = {
            sunflower: { icon: '🌻', growTime: 120000, points: 10, energy: 5, stages: ['🌱', '🌿', '🌻'] },
            biomass: { icon: '🌾', growTime: 300000, points: 25, energy: 15, stages: ['🌱', '🌿', '🌾'] },
            corn: { icon: '🌽', growTime: 180000, points: 15, energy: 8, stages: ['🌱', '🌿', '🌽'] },
            algae: { icon: '🟢', growTime: 240000, points: 20, energy: 10, stages: ['🌱', '🟢', '🟢'] }
        };

        this.soundManager = new SoundManager();
        this.init();
    }

    init() {
        this.createGarden();
        this.setupEventListeners();
        this.initializeObjectives();
        this.updateUI();
        this.startGameLoop();
        this.startWeatherEvents();
        this.soundManager.playBackgroundMusic();
        
        // Mostrar instruções automaticamente no início
        setTimeout(() => {
            this.showHelp();
        }, 1000);
    }

    createGarden() {
        const gardenGrid = document.getElementById('garden-grid');
        gardenGrid.innerHTML = '';
        
        // Criar 12 vasos (3x4 grid)
        for (let i = 0; i < 12; i++) {
            const pot = document.createElement('div');
            pot.className = 'pot empty';
            pot.dataset.potId = i;
            pot.addEventListener('click', () => this.handlePotClick(i));
            gardenGrid.appendChild(pot);
        }
    }

    setupEventListeners() {
        // Botões de controle
        document.getElementById('plant-btn').addEventListener('click', () => this.setMode('plant'));
        document.getElementById('water-btn').addEventListener('click', () => this.setMode('water'));
        document.getElementById('solar-btn').addEventListener('click', () => this.setMode('solar'));
        document.getElementById('wind-btn').addEventListener('click', () => this.setMode('wind'));
        document.getElementById('hydro-btn').addEventListener('click', () => this.setMode('hydro'));
        document.getElementById('harvest-btn').addEventListener('click', () => this.setMode('harvest'));
        document.getElementById('collect-water-btn').addEventListener('click', () => this.collectWaterFromHydro());

        // Seleção de sementes
        document.querySelectorAll('.seed-card').forEach(card => {
            card.addEventListener('click', () => this.selectSeed(card.dataset.seed));
        });

        document.getElementById('close-seeds').addEventListener('click', () => this.closeSeedSelection());

        // Modais
        document.getElementById('help-btn').addEventListener('click', () => this.showHelp());
        document.getElementById('help-close').addEventListener('click', () => this.closeHelp());
        
        // Achievement popup
        document.querySelector('.achievement-close').addEventListener('click', () => this.closeAchievement());

        // Controles de som
        document.getElementById('mute-btn').addEventListener('click', () => this.toggleMute());
        document.getElementById('music-btn').addEventListener('click', () => this.toggleMusic());
        document.getElementById('volume-slider').addEventListener('input', (e) => this.setVolume(e.target.value));
        
        // Toggle de objetivos
        document.getElementById('toggle-objectives').addEventListener('click', () => {
            const objectivesList = document.getElementById('objectives-list');
            const toggleBtn = document.getElementById('toggle-objectives');
            objectivesList.classList.toggle('collapsed');
            
            // Atualizar ícone do botão
            if (objectivesList.classList.contains('collapsed')) {
                toggleBtn.textContent = '▶️'; // Ícone quando recolhido
                toggleBtn.title = 'Expandir Objetivos';
            } else {
                toggleBtn.textContent = '▼'; // Ícone quando expandido
                toggleBtn.title = 'Recolher Objetivos';
            }
        });
    }

    setMode(mode) {
        // Remover modo ativo anterior
        document.querySelectorAll('.control-btn').forEach(btn => btn.classList.remove('active'));
        
        if (this.currentMode === mode) {
            this.currentMode = null;
            return;
        }

        this.currentMode = mode;
        document.getElementById(`${mode}-btn`).classList.add('active');

        if (mode === 'plant') {
            this.showSeedSelection();
        }
        
        // Destacar botão ativo
        if (mode === 'hydro') {
            document.getElementById('hydro-btn').classList.add('active');
        }

        this.soundManager.playSound('click');
    }

    showSeedSelection() {
        document.getElementById('seed-selection').classList.add('active');
    }

    closeSeedSelection() {
        document.getElementById('seed-selection').classList.remove('active');
        this.currentMode = null;
        document.querySelectorAll('.control-btn').forEach(btn => btn.classList.remove('active'));
    }

    selectSeed(seedType) {
        this.selectedSeed = seedType;
        this.closeSeedSelection();
        this.currentMode = 'plant';
        document.getElementById('plant-btn').classList.add('active');
        this.soundManager.playSound('select');
    }

    handlePotClick(potId) {
        const pot = document.querySelector(`[data-pot-id="${potId}"]`);
        const plant = this.plants.get(potId);

        switch (this.currentMode) {
            case 'plant':
                this.plantSeed(potId, pot);
                break;
            case 'water':
                this.waterPlant(potId, pot, plant);
                break;
            case 'solar':
                this.installSolarPanel(potId, pot);
                break;
            case 'wind':
                this.installWindTurbine(potId, pot);
                break;
            case 'hydro':
                this.installHydroelectric(potId, pot);
                break;
            case 'harvest':
                this.harvestPlant(potId, pot, plant);
                break;
        }
    }

    plantSeed(potId, pot) {
        if (!this.selectedSeed || this.plants.has(potId)) return;

        const seedData = this.seedTypes[this.selectedSeed];
        
        // Verificar se tem energia suficiente para plantar
        const energyCost = seedData.energy > 10 ? 8 : 3; // Plantas maiores custam mais energia
        if (this.energyLevel < energyCost) {
            this.showAutoInfo('error', 'Energia Insuficiente!', 
                `Você precisa de ${energyCost} de energia para plantar ${seedData.name}.`,
                'Dica: Colha plantas maduras ou instale equipamentos de energia!'
            );
            return;
        }
        
        // Consumir energia
        this.energyLevel -= energyCost;
        const plant = {
            type: this.selectedSeed,
            stage: 0,
            plantedAt: Date.now(),
            lastWatered: Date.now(),
            lastSunned: Date.now(),
            needsWater: false,
            needsSun: false,
            readyToHarvest: false
        };

        this.plants.set(potId, plant);
        this.plantsCount++;
        
        pot.classList.remove('empty');
        pot.innerHTML = `
            <div class="plant">${seedData.stages[0]}</div>
            <div class="growth-stage">Plantado</div>
        `;

        this.createParticles(pot, ['🌱', '✨', '💚']);
        this.soundManager.playSound('plant');
        
        // Mostrar informações automáticas sobre biomassa
        if (seedData.energy > 10) {
            this.showAutoInfo('biomass', 
                'Planta de Biomassa!', 
                'A biomassa usa materiais orgânicos como plantas para gerar energia. É renovável porque as plantas podem ser replantadas!',
                'A biomassa pode reduzir as emissões de CO₂ em até 90%!'
            );
        } else {
            this.showAutoInfo('biomass', 
                'Planta Energética!', 
                'Plantas pequenas crescem rapidamente e são perfeitas para iniciantes. Elas também contribuem para a energia renovável!',
                'Plantas absorvem CO₂ do ar e ajudam a limpar o meio ambiente!'
            );
        }
        
        this.updateUI();
        this.checkAchievements();
        this.updateObjective('plant_variety', 1);
        this.updateObjective('plants_count');

        // Reset mode
        this.currentMode = null;
        this.selectedSeed = null;
        document.querySelectorAll('.control-btn').forEach(btn => btn.classList.remove('active'));
    }

    waterPlant(potId, pot, plant) {
        if (!plant || this.waterLevel <= 0 || this.energyLevel < 5) return;

        plant.lastWatered = Date.now();
        plant.needsWater = false;
        this.waterLevel = Math.max(0, this.waterLevel - 10);
        this.energyLevel = Math.max(0, this.energyLevel - 5);

        const plantElement = pot.querySelector('.plant');
        if (plantElement) {
            plantElement.classList.remove('needs-water');
        }

        this.createParticles(pot, ['💧', '💙', '✨']);
        this.soundManager.playSound('water');
        this.updateUI();
    }

    installSolarPanel(potId, pot) {
        if (this.energyLevel < 15) {
            this.showAutoInfo('error', 'Energia Insuficiente!', 
                'Você precisa de pelo menos 15 de energia para instalar um painel solar.',
                'Dica: Plante e colha algumas plantas primeiro!'
            );
            return;
        }

        if (this.energyProducers.has(potId) || this.plants.has(potId)) return;
        
        // Consumir energia para instalação
        this.energyLevel -= 15;

        const solarPanel = {
            type: 'solar',
            installedAt: Date.now(),
            energyProduction: 3,
            isActive: true
        };

        this.energyProducers.set(potId, solarPanel);
        
        pot.classList.remove('empty');
        pot.innerHTML = `
            <div class="solar-panel energy-equipment">☀️</div>
            <div class="energy-info">+3 ⚡/min</div>
        `;

        // Efeito de instalação com animação
        const solarElement = pot.querySelector('.solar-panel');
        solarElement.style.transform = 'scale(0)';
        solarElement.style.transition = 'all 0.3s ease';
        
        setTimeout(() => {
            solarElement.style.transform = 'scale(1)';
            this.createParticles(pot, ['⚡', '☀️', '✨']);
        }, 100);

        this.createParticles(pot, ['☀️', '⚡', '✨']);
        this.soundManager.playSound('plant');
        
        // Conectar à casa inteligente
        setTimeout(() => {
            this.connectToSmartHouse(pot, 'solar');
        }, 1000);
        this.showAutoInfo('solar', 
            'Painel Solar Instalado!', 
            'Os painéis solares convertem luz solar em energia elétrica limpa e renovável. Eles funcionam melhor em dias ensolarados!',
            'O sol fornece mais energia em 1 hora do que o mundo usa em 1 ano!'
        );
        this.updateUI();
        this.updateObjective('renewable_equipment', 1);
        this.updateObjective('energy_level');

        // Reset mode
        this.currentMode = null;
        document.querySelectorAll('.control-btn').forEach(btn => btn.classList.remove('active'));
    }

    installWindTurbine(potId, pot) {
        if (this.energyLevel < 25) {
            this.showAutoInfo('error', 'Energia Insuficiente!', 
                'Você precisa de pelo menos 25 de energia para instalar uma turbina eólica.',
                'Dica: Plante mais girassóis para gerar energia inicial!'
            );
            return;
        }

        if (this.energyProducers.has(potId) || this.plants.has(potId)) return;

        this.energyLevel -= 25;
        this.score += 30;

        const windTurbine = {
            type: 'wind',
            installedAt: Date.now(),
            energyProduction: 5,
            isActive: true
        };

        this.energyProducers.set(potId, windTurbine);
        
        pot.classList.remove('empty');
        pot.innerHTML = `
            <div class="wind-turbine energy-equipment">💨</div>
            <div class="energy-info">+5 ⚡/min</div>
        `;

        // Efeito de instalação com animação rotativa
        const windElement = pot.querySelector('.wind-turbine');
        windElement.style.transform = 'scale(0) rotate(0deg)';
        windElement.style.transition = 'all 0.5s ease';
        
        setTimeout(() => {
            windElement.style.transform = 'scale(1) rotate(360deg)';
            windElement.style.animation = 'spin 3s linear infinite';
            this.createParticles(pot, ['💨', '⚡', '🌪️']);
        }, 100);

        this.createParticles(pot, ['💨', '⚡', '✨']);
        this.soundManager.playSound('plant');
        
        // Conectar à casa inteligente
        setTimeout(() => {
            this.connectToSmartHouse(pot, 'wind');
        }, 1000);
        this.showAutoInfo('wind', 
            'Turbina Eólica Instalada!', 
            'As turbinas eólicas capturam a energia do vento e a convertem em eletricidade. Elas funcionam melhor em locais com vento constante!',
            'Uma turbina eólica pode gerar energia para 1.400 casas!'
        );
        this.updateUI();
        this.updateObjective('renewable_equipment', 1);
        this.updateObjective('energy_level');

        // Reset mode
        this.currentMode = null;
        document.querySelectorAll('.control-btn').forEach(btn => btn.classList.remove('active'));
    }

    installHydroelectric(potId, pot) {
        if (this.energyLevel < 35) {
            this.showAutoInfo('error', 'Energia Insuficiente!', 
                'Você precisa de pelo menos 35 de energia para instalar uma hidrelétrica.',
                'Dica: Hidrelétricas são mais caras mas muito eficientes!'
            );
            return;
        }

        if (this.energyProducers.has(potId) || this.plants.has(potId)) return;

        this.energyLevel -= 35;
        this.score += 50;

        const hydroelectric = {
            type: 'hydro',
            installedAt: Date.now(),
            energyProduction: 8,
            isActive: true,
            waterCapacity: 100,
            currentWater: 100
        };

        this.energyProducers.set(potId, hydroelectric);
        
        pot.classList.remove('empty');
        pot.innerHTML = `
            <div class="hydroelectric energy-equipment">🌊</div>
            <div class="energy-info">+8 ⚡/min</div>
        `;

        // Efeito de instalação com animação de água
        const hydroElement = pot.querySelector('.hydroelectric');
        hydroElement.style.transform = 'scale(0)';
        hydroElement.style.transition = 'all 0.5s ease';
        
        setTimeout(() => {
            hydroElement.style.transform = 'scale(1)';
            this.createParticles(pot, ['🌊', '⚡', '💧']);
        }, 100);

        this.createParticles(pot, ['🌊', '⚡', '✨']);
        this.soundManager.playSound('plant');
        
        // Conectar à casa inteligente
        setTimeout(() => {
            this.connectToSmartHouse(pot, 'hydro');
        }, 1000);
        this.showAutoInfo('hydro', 
            'Hidrelétrica Instalada!', 
            'As hidrelétricas usam a força da água para gerar energia limpa e renovável. Elas são muito eficientes e podem fornecer água!',
            'Hidrelétricas fornecem 16% da energia mundial!'
        );
        this.updateUI();
        this.updateObjective('renewable_equipment', 1);
        this.updateObjective('energy_level');

        // Reset mode
        this.currentMode = null;
        document.querySelectorAll('.control-btn').forEach(btn => btn.classList.remove('active'));
    }

    collectWaterFromHydro() {
        let waterCollected = 0;
        
        this.energyProducers.forEach((producer, potId) => {
            if (producer.type === 'hydro' && producer.currentWater > 20) {
                const waterToCollect = Math.min(20, producer.currentWater);
                producer.currentWater -= waterToCollect;
                waterCollected += waterToCollect;
                
                // Reduzir eficiência temporariamente
                producer.energyProduction = Math.max(2, producer.energyProduction - 2);
                
                const pot = document.querySelector(`[data-pot-id="${potId}"]`);
                this.createParticles(pot, ['💧', '🌊', '✨']);
                
                // Restaurar eficiência após 30 segundos
                setTimeout(() => {
                    producer.energyProduction = 8;
                    producer.currentWater = Math.min(100, producer.currentWater + 10);
                }, 30000);
            }
        });
        
        if (waterCollected > 0) {
            this.waterLevel = Math.min(100, this.waterLevel + waterCollected);
            this.soundManager.playSound('water');
            this.showAutoInfo('hydro', 
                `Água Coletada! +${waterCollected}💧`, 
                'Você coletou água da hidrelétrica! A produção de energia será reduzida temporariamente.',
                'Hidrelétricas podem fornecer água e energia ao mesmo tempo!'
            );
            this.updateUI();
        } else {
            this.showAutoInfo('error', 
                'Sem Água Disponível!', 
                'Suas hidrelétricas não têm água suficiente para coletar. Aguarde um pouco.',
                'Hidrelétricas precisam de tempo para acumular água!'
            );
        }
    }

    giveSun(potId, pot, plant) {
        if (!plant) return;

        plant.lastSunned = Date.now();
        plant.needsSun = false;

        const plantElement = pot.querySelector('.plant');
        if (plantElement) {
            plantElement.classList.remove('needs-sun');
        }

        this.createParticles(pot, ['☀️', '🌟', '✨']);
        this.soundManager.playSound('sun');
        this.updateUI();
    }

    harvestPlant(potId, pot, plant) {
        if (!plant || !plant.readyToHarvest) return;

        const seedData = this.seedTypes[plant.type];
        this.score += seedData.points;
        this.energyLevel += seedData.energy;
        this.plantsCount--;

        // Remover planta
        this.plants.delete(potId);
        pot.classList.add('empty');
        pot.innerHTML = '';

        this.createParticles(pot, ['🌟', '🎉', '⚡', seedData.icon]);
        this.soundManager.playSound('harvest');
        
        // Mostrar informações sobre a energia coletada
        this.showAutoInfo('biomass', 
            `Energia Coletada! +${seedData.energy}⚡`, 
            `Você acabou de coletar ${seedData.energy} unidades de energia renovável! Esta energia limpa pode ser usada para plantar mais ou instalar equipamentos.`,
            'A energia renovável nunca acaba e não polui o meio ambiente!'
        );
        
        this.updateUI();
        this.checkAchievements();
        this.updateObjective('energy_collected', seedData.energy);
        this.updateObjective('score_target');
        this.updateObjective('plants_count');
        this.updateObjective('energy_level');
    }

    updatePlants() {
        const now = Date.now();
        
        this.plants.forEach((plant, potId) => {
            const pot = document.querySelector(`[data-pot-id="${potId}"]`);
            const seedData = this.seedTypes[plant.type];
            const plantElement = pot.querySelector('.plant');
            const stageElement = pot.querySelector('.growth-stage');
            
            // Calcular estágio de crescimento
            const growthProgress = (now - plant.plantedAt) / seedData.growTime;
            const newStage = Math.min(Math.floor(growthProgress * seedData.stages.length), seedData.stages.length - 1);
            
            if (newStage > plant.stage) {
                plant.stage = newStage;
                plantElement.textContent = seedData.stages[newStage];
                
                // Animação suave de crescimento
                plantElement.style.transition = 'transform 0.5s ease, opacity 0.5s ease';
                plantElement.classList.add('grow', 'growing');
                
                // Efeito de brilho durante crescimento
                this.createParticles(pot, ['✨', '🌟', '💚']);
                
                setTimeout(() => {
                    plantElement.classList.remove('grow', 'growing');
                }, 2000);
                
                this.soundManager.playSound('grow');
            }

            // Verificar se está pronta para colheita
            if (growthProgress >= 1 && !plant.readyToHarvest) {
                plant.readyToHarvest = true;
                plantElement.classList.add('ready-harvest');
                plantElement.title = 'Clique para colher!';
                stageElement.textContent = 'Pronta!';
                
                // Efeito especial quando pronta para colher
                plantElement.style.animation = 'pulse 2s infinite';
                this.createParticles(pot, ['🌟', '✨', '🎉']);
            }

            // Verificar necessidades
            const timeSinceWater = now - plant.lastWatered;
            const timeSinceSun = now - plant.lastSunned;

            if (timeSinceWater > 60000 && !plant.needsWater) { // 1 minuto
                plant.needsWater = true;
                plantElement.classList.add('needs-water');
            }

            if (timeSinceSun > 90000 && !plant.needsSun) { // 1.5 minutos
                plant.needsSun = true;
                plantElement.classList.add('needs-sun');
            }

            // Atualizar estágio visual
            if (plant.readyToHarvest) {
                stageElement.textContent = 'Pronta!';
            } else if (plant.needsWater && plant.needsSun) {
                stageElement.textContent = 'Precisa água e sol';
            } else if (plant.needsWater) {
                stageElement.textContent = 'Precisa água';
            } else if (plant.needsSun) {
                stageElement.textContent = 'Precisa sol';
            } else {
                const stageNames = ['Plantado', 'Crescendo', 'Florescendo', 'Maduro'];
                stageElement.textContent = stageNames[plant.stage] || 'Crescendo';
            }
        });

        // Atualizar produção de energia
        this.energyProducers.forEach((producer, potId) => {
            if (producer.isActive) {
                // Produzir energia a cada minuto
                const timeSinceInstall = now - producer.installedAt;
                const energyGenerated = Math.floor(timeSinceInstall / 60000) * producer.energyProduction;
                
                if (energyGenerated > 0) {
                    this.energyLevel += producer.energyProduction / 60; // Energia por segundo
                    producer.installedAt = now; // Reset timer
                }
                
                // Regenerar água das hidrelétricas
                if (producer.type === 'hydro' && producer.currentWater < producer.waterCapacity) {
                    producer.currentWater = Math.min(producer.waterCapacity, producer.currentWater + 0.5);
                }
            }
        });

        // Limitar energia máxima
        this.energyLevel = Math.min(this.energyLevel, 100);

        // Regenerar água lentamente
        if (this.waterLevel < 100) {
            this.waterLevel = Math.min(100, this.waterLevel + 0.5);
        }
    }

    showAutoInfo(type, title, description, fact) {
        const panel = document.getElementById('auto-info-panel');
        const icon = document.getElementById('info-icon');
        const titleEl = document.getElementById('info-title');
        const descEl = document.getElementById('info-description');
        const factEl = document.getElementById('info-fact');
        
        // Definir ícones e cores baseados no tipo
        const infoData = {
            solar: { icon: '☀️', color: '#FFD700' },
            wind: { icon: '💨', color: '#87CEEB' },
            biomass: { icon: '🌾', color: '#90EE90' }
        };
        
        const data = infoData[type] || { icon: '⚡', color: '#FFD700' };
        
        icon.textContent = data.icon;
        titleEl.textContent = title;
        descEl.textContent = description;
        factEl.innerHTML = `💡 <strong>Fato:</strong> ${fact}`;
        
        panel.style.background = `linear-gradient(135deg, ${data.color}40, ${data.color}80)`;
        panel.classList.add('active');
        
        this.soundManager.playSound('success');
        
        // Auto-fechar após 5 segundos
        setTimeout(() => {
            panel.classList.remove('active');
        }, 5000);
    }

    checkAchievements() {
        const achievements = [
            { id: 'first-plant', condition: () => this.plantsCount >= 1, title: '🌱 Primeiro Jardineiro!', description: 'Você plantou sua primeira semente!', icon: '🌱' },
            { id: 'green-thumb', condition: () => this.plantsCount >= 3, title: '🌿 Jardineiro Iniciante', description: 'Plantou suas primeiras 3 plantas!', icon: '🌿' },
            { id: 'plant-collector', condition: () => this.plantsCount >= 5, title: '🌳 Dedão Verde!', description: 'Você tem 5 plantas crescendo!', icon: '🌳' },
            { id: 'master-gardener', condition: () => this.plantsCount >= 10, title: '🏆 Colecionador de Plantas!', description: 'Você tem um jardim cheio!', icon: '🏆' },
            { id: 'eco-apprentice', condition: () => this.score >= 50, title: '⭐ Eco Aprendiz', description: 'Alcançou 50 pontos!', icon: '⭐' },
            { id: 'eco-warrior', condition: () => this.score >= 100, title: '🎖️ Eco Guerreiro', description: 'Você ganhou 100 pontos!', icon: '🎖️' },
            { id: 'eco-champion', condition: () => this.score >= 200, title: '👑 Eco Campeão', description: 'Alcançou 200 pontos!', icon: '👑' },
            { id: 'green-engineer', condition: () => this.energyProducers.size >= 2, title: '⚡ Engenheiro Verde', description: 'Instalou 2 equipamentos de energia!', icon: '⚡' },
            { id: 'energy-master', condition: () => this.energyProducers.size >= 5, title: '🔋 Mestre da Energia', description: 'Instalou 5 equipamentos de energia!', icon: '🔋' },
            { id: 'solar-guardian', condition: () => this.energyLevel >= 80, title: '☀️ Guardião Solar', description: 'Acumulou muita energia limpa!', icon: '☀️' },
            { id: 'water-conservator', condition: () => this.waterLevel >= 90, title: '💧 Conservador da Água', description: 'Manteve a água em nível alto!', icon: '💧' }
        ];

        achievements.forEach(achievement => {
            if (!this.achievements.includes(achievement.id) && achievement.condition()) {
                this.achievements.push(achievement.id);
                this.showAchievement(achievement.title, achievement.description, achievement.icon);
                this.createCelebration();
            }
        });
    }

    // Sistema de Objetivos
    initializeObjectives() {
        const initialObjectives = [
            {
                id: 'first_steps',
                title: '🌱 Primeiros Passos',
                description: 'Plante 3 sementes diferentes',
                target: 3,
                current: 0,
                reward: 50,
                type: 'plant_variety'
            },
            {
                id: 'energy_collector',
                title: '⚡ Coletor de Energia',
                description: 'Colete 100 pontos de energia',
                target: 100,
                current: 0,
                reward: 75,
                type: 'energy_collected'
            },
            {
                id: 'point_hunter',
                title: '💰 Caçador de Pontos',
                description: 'Alcance 200 pontos',
                target: 200,
                current: 0,
                reward: 100,
                type: 'score_target'
            },
            {
                id: 'renewable_starter',
                title: '🔋 Energia Renovável',
                description: 'Instale um equipamento de energia renovável',
                target: 1,
                current: 0,
                reward: 150,
                type: 'renewable_equipment'
            }
        ];

        initialObjectives.forEach(obj => {
            this.objectives.set(obj.id, obj);
        });

        this.updateObjectivesDisplay();
    }

    updateObjective(type, value = 1) {
        let updated = false;
        
        this.objectives.forEach((objective, id) => {
            if (objective.type === type && !this.completedObjectives.has(id)) {
                if (type === 'score_target') {
                    objective.current = this.score;
                } else {
                    objective.current += value;
                }
                
                if (objective.current >= objective.target) {
                    this.completeObjective(id);
                }
                updated = true;
            }
        });

        if (updated) {
            this.updateObjectivesDisplay();
        }
    }

    completeObjective(objectiveId) {
        const objective = this.objectives.get(objectiveId);
        if (objective && !this.completedObjectives.has(objectiveId)) {
            this.completedObjectives.add(objectiveId);
            this.score += objective.reward;
            this.showObjectiveComplete(objective);
            this.checkLevelUp();
            this.generateNewObjective();
            this.updateUI();
        }
    }

    showObjectiveComplete(objective) {
        const notification = document.createElement('div');
        notification.className = 'objective-complete-notification';
        notification.innerHTML = `
            <div class="objective-complete-content">
                <h3>🎯 Objetivo Concluído!</h3>
                <p><strong>${objective.title}</strong></p>
                <p>Recompensa: +${objective.reward} pontos</p>
            </div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #4CAF50, #8BC34A);
            color: white;
            padding: 20px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            z-index: 10000;
            text-align: center;
            animation: objectivePopup 3s ease-in-out forwards;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    generateNewObjective() {
        const newObjectives = [
            {
                id: `garden_master_${Date.now()}`,
                title: '🌿 Mestre do Jardim',
                description: 'Tenha 10 plantas crescendo simultaneamente',
                target: 10,
                current: this.plantsCount,
                reward: 200,
                type: 'plants_count'
            },
            {
                id: `energy_master_${Date.now()}`,
                title: '⚡ Mestre da Energia',
                description: 'Acumule 150 de energia',
                target: 150,
                current: this.energyLevel,
                reward: 180,
                type: 'energy_level'
            },
            {
                id: `score_milestone_${Date.now()}`,
                title: '🏆 Marco de Pontos',
                description: `Alcance ${this.score + 300} pontos`,
                target: this.score + 300,
                current: this.score,
                reward: 250,
                type: 'score_target'
            }
        ];

        const randomObjective = newObjectives[Math.floor(Math.random() * newObjectives.length)];
        this.objectives.set(randomObjective.id, randomObjective);
        this.updateObjectivesDisplay();
    }

    checkLevelUp() {
        const newLevel = Math.floor(this.score / 200) + 1;
        if (newLevel > this.playerLevel && newLevel > this.lastLevelShown) {
            this.playerLevel = newLevel;
            this.lastLevelShown = newLevel;
            this.showLevelUp();
            // Bônus de energia por subir de nível
            this.energyLevel += 20;
            this.updateUI();
        }
    }

    showLevelUp() {
        const notification = document.createElement('div');
        notification.className = 'level-up-notification';
        notification.innerHTML = `
            <div class="level-up-content">
                <h2>🎉 NÍVEL ${this.playerLevel}!</h2>
                <p>Parabéns! Você subiu de nível!</p>
                <p>Bônus: +20 Energia</p>
            </div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #FFD700, #FFA500);
            color: #333;
            padding: 25px;
            border-radius: 20px;
            box-shadow: 0 15px 40px rgba(0,0,0,0.4);
            z-index: 10000;
            text-align: center;
            animation: levelUpAnimation 4s ease-in-out forwards;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 4000);
    }

    updateObjectivesDisplay() {
        const objectivesList = document.getElementById('objectives-list');
        if (!objectivesList) return;

        objectivesList.innerHTML = '';

        this.objectives.forEach((objective, id) => {
            if (!this.completedObjectives.has(id)) {
                const progress = Math.min((objective.current / objective.target) * 100, 100);
                
                const objectiveElement = document.createElement('div');
                objectiveElement.className = 'objective-item';
                objectiveElement.innerHTML = `
                    <div class="objective-title">
                        ${objective.title}
                        <span class="objective-reward">+${objective.reward}</span>
                    </div>
                    <div class="objective-description">${objective.description}</div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <div class="objective-progress">
                        <span>${objective.current}/${objective.target}</span>
                        <span>${Math.round(progress)}%</span>
                    </div>
                `;
                
                objectivesList.appendChild(objectiveElement);
            }
        });
    }

    showAchievement(title, description, icon = '🏆') {
        const popup = document.getElementById('achievement-popup');
        const titleEl = document.querySelector('.achievement-title');
        const textEl = document.getElementById('achievement-text');
        
        // Adicionar ícone ao título se não estiver presente
        titleEl.textContent = title;
        textEl.textContent = description;
        
        // Adicionar efeito visual especial
        popup.style.background = `linear-gradient(135deg, #FFD700, #FFA500, #FF6347)`;
        popup.classList.add('active', 'celebration');
        
        this.soundManager.playSound('achievement');
        
        // Remover classe de celebração após animação
        setTimeout(() => {
            popup.classList.remove('celebration');
        }, 1000);
    }

    closeAchievement() {
        const popup = document.getElementById('achievement-popup');
        popup.classList.remove('active', 'celebration');
        popup.style.background = '';
    }

    createCelebration() {
        // Criar efeito de fogos de artifício
        const celebrationEmojis = ['🎉', '🎊', '⭐', '✨', '🌟', '🎆', '🎇'];
        
        for (let i = 0; i < 15; i++) {
            setTimeout(() => {
                const emoji = celebrationEmojis[Math.floor(Math.random() * celebrationEmojis.length)];
                this.createParticles(document.body, [emoji]);
            }, i * 100);
        }
        
        // Efeito de tela inteira
        const overlay = document.createElement('div');
        overlay.className = 'celebration-overlay';
        overlay.innerHTML = '🎉🎊✨';
        document.body.appendChild(overlay);
        
        setTimeout(() => {
            overlay.remove();
        }, 2000);
    }

    showHelp() {
        document.getElementById('help-modal').classList.add('active');
    }

    closeHelp() {
        document.getElementById('help-modal').classList.remove('active');
    }

    startWeatherEvents() {
        // Eventos climáticos aleatórios a cada 15-30 segundos
        setInterval(() => {
            if (Math.random() < 0.3) { // 30% de chance
                this.triggerWeatherEvent();
            }
        }, 20000); // A cada 20 segundos
    }

    triggerWeatherEvent() {
        const events = [
            {
                type: 'sunny',
                icon: '☀️',
                text: 'Dia ensolarado! +2 energia solar!',
                effect: () => this.boostSolarEnergy()
            },
            {
                type: 'windy',
                icon: '💨',
                text: 'Vento forte! +2 energia eólica!',
                effect: () => this.boostWindEnergy()
            },
            {
                type: 'rain',
                icon: '🌧️',
                text: 'Chuva! Plantas crescem mais rápido!',
                effect: () => this.boostPlantGrowth()
            },
            {
                type: 'storm',
                icon: '⛈️',
                text: 'Tempestade! Muito vento e chuva!',
                effect: () => this.boostAllEnergy()
            }
        ];

        const event = events[Math.floor(Math.random() * events.length)];
        this.showWeatherEvent(event);
        event.effect();
    }

    showWeatherEvent(event) {
        const weatherEl = document.getElementById('weather-event');
        const iconEl = document.getElementById('weather-icon');
        const textEl = document.getElementById('weather-text');

        iconEl.textContent = event.icon;
        textEl.textContent = event.text;
        
        // Cores baseadas no tipo de evento
        const colors = {
            sunny: 'linear-gradient(135deg, #FFD700, #FFA500)',
            windy: 'linear-gradient(135deg, #87CEEB, #4682B4)',
            rain: 'linear-gradient(135deg, #4682B4, #2F4F4F)',
            storm: 'linear-gradient(135deg, #8B008B, #4B0082)'
        };

        weatherEl.style.background = colors[event.type];
        weatherEl.classList.add('active');

        this.soundManager.playSound('success');
        this.createParticles(weatherEl, [event.icon, '⭐', '✨']);

        // Auto-fechar após 3 segundos
        setTimeout(() => {
            weatherEl.classList.remove('active');
        }, 3000);
    }

    boostSolarEnergy() {
        this.energyProducers.forEach((producer, potId) => {
            if (producer.type === 'solar') {
                this.energyLevel += 2;
                this.createParticles(document.getElementById(potId), ['☀️', '⚡', '✨']);
            }
        });
        this.updateUI();
        this.updateObjective('energy_level');
    }

    boostWindEnergy() {
        this.energyProducers.forEach((producer, potId) => {
            if (producer.type === 'wind') {
                this.energyLevel += 2;
                this.createParticles(document.getElementById(potId), ['💨', '⚡', '✨']);
            }
        });
        this.updateUI();
        this.updateObjective('energy_level');
    }

    boostPlantGrowth() {
        this.plants.forEach((plant, potId) => {
            if (plant.stage < 3) {
                plant.growth += 20;
                this.createParticles(document.getElementById(potId), ['🌧️', '🌱', '💧']);
            }
        });
        this.waterLevel = Math.min(100, this.waterLevel + 10);
        this.updateUI();
    }

    boostAllEnergy() {
        this.energyLevel += 3;
        this.waterLevel = Math.min(100, this.waterLevel + 15);
        this.createParticles(document.body, ['⛈️', '⚡', '💧', '✨']);
        this.updateUI();
        this.updateObjective('energy_level');
    }

    showEducationalTip(message) {
        // Create tip element if it doesn't exist
        let tipElement = document.getElementById('educational-tip');
        if (!tipElement) {
            tipElement = document.createElement('div');
            tipElement.id = 'educational-tip';
            tipElement.className = 'educational-tip';
            document.body.appendChild(tipElement);
        }
        
        tipElement.textContent = message;
        tipElement.classList.add('active');
        
        // Auto-hide after 4 seconds
        setTimeout(() => {
            tipElement.classList.remove('active');
        }, 4000);
    }

    createParticles(element, emojis) {
        const rect = element.getBoundingClientRect();
        const particles = document.getElementById('particles');
        
        emojis.forEach((emoji, index) => {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.className = 'particle';
                particle.textContent = emoji;
                particle.style.left = (rect.left + rect.width / 2) + 'px';
                particle.style.top = (rect.top + rect.height / 2) + 'px';
                particles.appendChild(particle);
                
                setTimeout(() => particle.remove(), 3000);
            }, index * 200);
        });
    }

    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('plants-count').textContent = this.plantsCount;
        document.getElementById('water-level').textContent = Math.round(this.waterLevel);
        document.getElementById('energy-level').textContent = Math.round(this.energyLevel);
        document.getElementById('player-level').textContent = this.playerLevel;
        
        // Atualizar sistema da casa inteligente
        this.updateSmartHouse();
    }

    startGameLoop() {
        setInterval(() => {
            this.updatePlants();
            this.updateUI();
        }, 1000);
    }

    // Controles de som
    toggleMute() {
        this.soundManager.toggleMute();
        const btn = document.getElementById('mute-btn');
        btn.textContent = this.soundManager.isMuted ? '🔇' : '🔊';
        btn.classList.toggle('muted', this.soundManager.isMuted);
    }

    toggleMusic() {
        this.soundManager.toggleMusic();
        const btn = document.getElementById('music-btn');
        btn.textContent = this.soundManager.isMusicPlaying ? '🎵' : '🎶';
    }

    setVolume(value) {
        this.soundManager.setVolume(value / 100);
    }

    updateSmartHouse() {
        const energyLevel = this.energyLevel;
        const house = document.getElementById('smart-house');
        const windows = document.querySelectorAll('.window');
        
        // Verificar se o elemento existe antes de tentar modificá-lo
        if (!house) {
            return;
        }
        
        // Determinar quantas luzes devem estar acesas baseado na energia
        let lightsToTurnOn = 0;
        let lightIntensity = 'off';
        
        if (energyLevel >= 80) {
            // Energia alta: todas as luzes acesas em intensidade máxima
            lightsToTurnOn = 4;
            lightIntensity = 'lit';
            house.className = 'smart-house high-energy';
        } else if (energyLevel >= 50) {
            // Energia média: 3 luzes acesas em intensidade média
            lightsToTurnOn = 3;
            lightIntensity = 'dim';
            house.className = 'smart-house medium-energy';
        } else if (energyLevel >= 25) {
            // Energia baixa: 2 luzes acesas em intensidade baixa
            lightsToTurnOn = 2;
            lightIntensity = 'dim';
            house.className = 'smart-house low-energy';
        } else {
            // Energia crítica: apenas 1 luz acesa
            lightsToTurnOn = 1;
            lightIntensity = 'dim';
            house.className = 'smart-house low-energy';
        }
        
        // Atualizar as janelas/luzes
        windows.forEach((window, index) => {
            window.className = 'window';
            if (index < lightsToTurnOn) {
                window.classList.add(lightIntensity);
            } else {
                window.classList.add('off');
            }
        });
        
        // Atualizar informações da casa
        const houseEnergyElement = document.getElementById('house-energy-level');
        const lightsOnElement = document.getElementById('lights-on');
        
        if (houseEnergyElement) {
            houseEnergyElement.textContent = Math.round(energyLevel);
        }
        if (lightsOnElement) {
            lightsOnElement.textContent = lightsToTurnOn;
        }
        
        // Atualizar dados internos
        this.smartHouse.lightsOn = lightsToTurnOn;
        
        // Criar efeitos visuais quando a energia muda significativamente
        if (Math.abs(energyLevel - this.smartHouse.lastEnergyLevel) > 10) {
            this.createEnergyConnectionEffects();
            this.smartHouse.lastEnergyLevel = energyLevel;
        }
    }

    createEnergyConnectionEffects() {
        // Criar linhas de energia conectando painéis solares e turbinas à casa
        const house = document.getElementById('smart-house');
        const garden = document.getElementById('garden');
        
        // Remover conexões antigas
        document.querySelectorAll('.energy-connection').forEach(conn => conn.remove());
        
        // Criar novas conexões para cada produtor de energia
        this.energyProducers.forEach((producer, potId) => {
            const pot = document.querySelector(`[data-pot-id="${potId}"]`);
            if (pot && house) {
                this.createEnergyConnection(pot, house, producer.type);
            }
        });
    }

    createEnergyConnection(from, to, energyType) {
        const fromRect = from.getBoundingClientRect();
        const toRect = to.getBoundingClientRect();
        const gardenRect = document.getElementById('garden').getBoundingClientRect();
        
        const connection = document.createElement('div');
        connection.className = 'energy-connection';
        
        // Calcular posição e tamanho da linha
        const startX = fromRect.left + fromRect.width / 2 - gardenRect.left;
        const startY = fromRect.top + fromRect.height / 2 - gardenRect.top;
        const endX = toRect.left + toRect.width / 2 - gardenRect.left;
        const endY = toRect.top + toRect.height / 2 - gardenRect.top;
        
        const length = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
        const angle = Math.atan2(endY - startY, endX - startX) * 180 / Math.PI;
        
        connection.style.left = startX + 'px';
        connection.style.top = startY + 'px';
        connection.style.width = length + 'px';
        connection.style.transformOrigin = '0 50%';
        connection.style.transform = `rotate(${angle}deg)`;
        
        // Cor baseada no tipo de energia
        if (energyType === 'solar') {
            connection.style.background = 'linear-gradient(90deg, transparent, #FFD700, transparent)';
        } else if (energyType === 'wind') {
            connection.style.background = 'linear-gradient(90deg, transparent, #87CEEB, transparent)';
        }
        
        document.getElementById('garden').appendChild(connection);
        
        // Remover após animação
        setTimeout(() => {
            connection.remove();
        }, 3000);
    }

    connectToSmartHouse(pot, energyType) {
        const house = document.getElementById('smart-house');
        if (house) {
            this.createEnergyConnection(pot, house, energyType);
            
            // Mostrar feedback visual na casa
            house.classList.add('receiving-energy');
            setTimeout(() => {
                house.classList.remove('receiving-energy');
            }, 2000);
            
            // Aumentar energia imediatamente baseado no tipo
            let energyBonus = 5; // solar
            if (energyType === 'wind') energyBonus = 8;
            if (energyType === 'hydro') energyBonus = 12;
            
            this.energyLevel += energyBonus;
            this.updateUI();
            this.updateObjective('energy_level');
            
            const typeNames = {
                'solar': 'Painel Solar',
                'wind': 'Turbina Eólica', 
                'hydro': 'Hidrelétrica'
            };
            
            const energyNames = {
                'solar': 'energia solar',
                'wind': 'energia eólica',
                'hydro': 'energia hidrelétrica'
            };
            
            this.showAutoInfo(energyType, 
                `${typeNames[energyType]} Conectado!`, 
                `Sua ${energyNames[energyType]} agora está alimentando a casa inteligente!`,
                'Energia renovável conectada = casa mais sustentável!'
            );
        }
    }
}

// Sistema de Som
class SoundManager {
    constructor() {
        this.audioContext = null;
        this.isMuted = false;
        this.isMusicPlaying = false;
        this.volume = 0.5;
        this.musicGain = null;
        this.effectsGain = null;
        this.backgroundMusic = null;
        this.init();
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.setupGainNodes();
        } catch (error) {
            console.log('Audio não suportado:', error);
        }
    }

    setupGainNodes() {
        this.musicGain = this.audioContext.createGain();
        this.effectsGain = this.audioContext.createGain();
        
        this.musicGain.connect(this.audioContext.destination);
        this.effectsGain.connect(this.audioContext.destination);
        
        this.musicGain.gain.value = this.volume * 0.3;
        this.effectsGain.gain.value = this.volume;
    }

    playSound(type) {
        if (!this.audioContext || this.isMuted) return;

        const frequencies = {
            click: [800, 1000],
            select: [600, 800, 1000],
            plant: [400, 600, 800],
            water: [300, 400, 500],
            sun: [800, 1000, 1200],
            grow: [500, 700, 900],
            harvest: [600, 800, 1000, 1200],
            correct: [523, 659, 784],
            incorrect: [300, 250, 200],
            achievement: [523, 659, 784, 1047]
        };

        const freq = frequencies[type] || [440];
        this.playTone(freq, 0.2, this.effectsGain);
    }

    playTone(frequencies, duration, gainNode) {
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                
                oscillator.connect(gain);
                gain.connect(gainNode);
                
                oscillator.frequency.value = freq;
                oscillator.type = 'sine';
                
                gain.gain.setValueAtTime(0, this.audioContext.currentTime);
                gain.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.01);
                gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
                
                oscillator.start(this.audioContext.currentTime);
                oscillator.stop(this.audioContext.currentTime + duration);
            }, index * 100);
        });
    }

    playBackgroundMusic() {
        if (!this.audioContext || this.isMusicPlaying) return;

        this.isMusicPlaying = true;
        this.playMelody();
    }

    playMelody() {
        if (!this.isMusicPlaying || this.isMuted) {
            setTimeout(() => this.playMelody(), 5000);
            return;
        }

        const melody = [523, 587, 659, 698, 784, 698, 659, 587]; // Dó maior
        
        melody.forEach((freq, index) => {
            setTimeout(() => {
                if (this.isMusicPlaying && !this.isMuted) {
                    this.playTone([freq], 0.5, this.musicGain);
                }
            }, index * 600);
        });

        setTimeout(() => this.playMelody(), melody.length * 600 + 3000);
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.musicGain) {
            this.musicGain.gain.value = this.isMuted ? 0 : this.volume * 0.3;
        }
        if (this.effectsGain) {
            this.effectsGain.gain.value = this.isMuted ? 0 : this.volume;
        }
    }

    toggleMusic() {
        this.isMusicPlaying = !this.isMusicPlaying;
        if (!this.isMusicPlaying && this.musicGain) {
            this.musicGain.gain.value = 0;
        } else if (this.isMusicPlaying && this.musicGain && !this.isMuted) {
            this.musicGain.gain.value = this.volume * 0.3;
            this.playMelody();
        }
    }

    setVolume(value) {
        this.volume = value;
        if (this.musicGain && !this.isMuted) {
            this.musicGain.gain.value = this.volume * 0.3;
        }
        if (this.effectsGain && !this.isMuted) {
            this.effectsGain.gain.value = this.volume;
        }
    }
}

// Inicializar jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new EcoGarden();
});