// EcoMath - Jogo de Lógica Matemática sobre Energia Renovável
class EcoMathGame {
    constructor() {
        this.currentLevel = 1;
        this.currentProblem = 0;
        this.score = 0;
        this.energy = 100;
        this.totalProblems = 5;
        this.problems = [];
        this.currentScreen = 'welcome';
        this.audioEnabled = true;
        this.audioConfig = null;
        this.correctAnswers = 0;
        this.totalAnswers = 0;
        this.consecutiveErrors = 0;
        this.usedProblemIndices = []; // Array para rastrear problemas já usados
        this.feedbackClosed = false;
        
        // Tipos de energia renovável
        this.energyTypes = [
            { name: 'Solar', icon: '☀️', color: '#FFD700' },
            { name: 'Eólica', icon: '💨', color: '#87CEEB' },
            { name: 'Hidrelétrica', icon: '💧', color: '#4169E1' }
        ];
        
        this.achievements = [
            { name: 'Especialista em Energia Solar', icon: '☀️', condition: 'solar_master' },
            { name: 'Mestre dos Ventos', icon: '💨', condition: 'wind_master' },
            { name: 'Guardião das Águas', icon: '💧', condition: 'hydro_master' },
            { name: 'Eco Matemático', icon: '🌱', condition: 'eco_master' },
            { name: 'Calculadora Humana', icon: '🧮', condition: 'perfect_score' }
        ];
        
        this.init();
    }
    
    async init() {
        this.setupEventListeners();
        await this.initializeAudio();
        this.showScreen('welcome');
    }
    
    setupEventListeners() {
        // Aguardar um pouco para garantir que o DOM esteja completamente carregado
        setTimeout(() => {
            // Botões principais
            const startButton = document.getElementById('startGame');
            if (startButton) {
                startButton.addEventListener('click', () => {
                    this.playSound('click');
                    this.startGame();
                });
            }
        }, 100);
        document.getElementById('nextLevel').addEventListener('click', () => {
            this.playSound('click');
            this.nextLevel();
        });
        document.getElementById('playAgain').addEventListener('click', () => {
            this.playSound('click');
            this.playAgain();
        });
        document.getElementById('backToMenu').addEventListener('click', () => {
            this.playSound('click');
            this.backToMenu();
        });
        
        // Event listeners para tela de Game Over
        document.getElementById('tryAgain').addEventListener('click', () => {
            this.playAgain();
        });

        document.getElementById('backToMenuGameOver').addEventListener('click', () => {
            this.backToMenu();
        });
        
        // Controles
        document.getElementById('helpBtn').addEventListener('click', () => {
            this.playSound('click');
            this.showHelp();
        });
        document.getElementById('audioToggle').addEventListener('click', () => {
            this.playSound('click');
            this.toggleAudio();
        });
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.playSound('click');
            this.pauseGame();
        });
        
        // Modais
        document.getElementById('continueFeedback').addEventListener('click', () => {
            this.playSound('click');
            this.closeFeedback();
        });
        document.getElementById('closeHelp').addEventListener('click', () => {
            this.playSound('click');
            this.closeHelp();
        });
        
        // Fechar modais clicando fora
        document.getElementById('feedbackModal').addEventListener('click', (e) => {
            if (e.target.id === 'feedbackModal') {
                this.playSound('click');
                this.closeFeedback();
            }
        });
        document.getElementById('helpModal').addEventListener('click', (e) => {
            if (e.target.id === 'helpModal') {
                this.playSound('click');
                this.closeHelp();
            }
        });
    }
    
    async initializeAudio() {
        try {
            // Carrega o sistema de áudio existente
            const audioModule = await import('../audio/audio-config.js');
            this.audioConfig = audioModule.default || audioModule;
        } catch (error) {
            console.log('Sistema de áudio não encontrado, continuando sem sons');
        }
        
        if (window.audioManager && !window.audioManager.isInitialized) {
            await window.audioManager.forceInitialize();
        }
    }
    
    playSound(type) {
        if (!this.audioEnabled) return;
        
        // Usar o novo sistema de áudio se disponível
        if (this.audioConfig) {
            try {
                switch(type) {
                    case 'click':
                        this.audioConfig.playClickSound();
                        break;
                    case 'achievement':
                        this.audioConfig.playLevelUpSound();
                        break;
                    case 'error':
                        this.audioConfig.playNotificationSound();
                        break;
                    case 'levelUp':
                        this.audioConfig.playVictorySound();
                        break;
                    case 'streak':
                        this.audioConfig.playStreakSound();
                        break;
                    case 'perfect':
                        this.audioConfig.playPerfectSound();
                        break;
                    case 'timeWarning':
                        this.audioConfig.playTimeWarningSound();
                        break;
                    case 'ambient':
                        this.audioConfig.playAmbientSound(this.currentLevel);
                        break;
                    default:
                        this.audioConfig.playHoverSound();
                }
            } catch (error) {
                console.log('Erro ao reproduzir som:', error);
            }
        }
        
        // Fallback para o sistema antigo
        if (window.audioManager) {
            window.audioManager.playSound(type);
        }
    }
    
    toggleAudio() {
        this.audioEnabled = !this.audioEnabled;
        const btn = document.getElementById('audioToggle');
        btn.textContent = this.audioEnabled ? '🔊 Som' : '🔇 Som';
        
        if (window.audioManager) {
            window.audioManager.enabled = this.audioEnabled;
        }
    }
    
    showScreen(screenName) {
        // Esconder todas as telas
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Mostrar tela específica
        const targetScreen = document.getElementById(screenName + 'Screen');
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.currentScreen = screenName;
        }
    }
    
    startGame() {
        this.playSound('click');
        
        // Parar timer anterior se existir
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        
        // Resetar todas as variáveis do jogo
        this.currentLevel = 1;
        this.currentProblem = 0;
        this.score = 0;
        this.energy = 100;
        this.correctAnswers = 0;
        this.totalAnswers = 0;
        this.consecutiveErrors = 0;
        this.streak = 0;
        this.maxStreak = 0;
        this.usedProblemIndices.length = 0;
        
        this.generateProblems();
        this.showScreen('game');
        this.displayProblem();
        this.updateStats();
        
        // Iniciar timer
        this.timeLeft = 60;
        this.timer = setInterval(() => {
            this.updateTimer();
        }, 1000);
        
        // Som ambiente para começar o jogo
        setTimeout(() => {
            this.playSound('ambient');
        }, 500);
    }
    
    generateProblems() {
        this.problems = [];
        this.usedProblemIndices = []; // Array para rastrear problemas já usados
        const energyType = this.energyTypes[(this.currentLevel - 1) % this.energyTypes.length];
        
        for (let i = 0; i < this.totalProblems; i++) {
            const problem = this.createProblem(this.currentLevel, energyType, i + 1);
            this.problems.push(problem);
        }
    }

    createProblem(level, energyType, problemNumber) {
        // Progressão sequencial: nível 1 = dificuldade 1, nível 2 = dificuldade 2, etc.
        const difficulty = level;
        let problem = {};
        
        switch (energyType.name) {
            case 'Solar':
                problem = this.createSolarProblem(difficulty, problemNumber);
                break;
            case 'Eólica':
                problem = this.createWindProblem(difficulty, problemNumber);
                break;
            case 'Hidrelétrica':
                problem = this.createHydroProblem(difficulty, problemNumber);
                break;
        }
        
        problem.energyType = energyType;
        return problem;
    }

    createSolarProblem(difficulty, problemNumber) {
        const problems = [
            // Nível 1 - Multiplicação simples
            [
                () => {
                    const panels = Math.floor(Math.random() * 8) + 3; // 3-10 painéis
                    const kwPerPanel = Math.floor(Math.random() * 3) + 3; // 3-5 kW
                    const answer = panels * kwPerPanel;
                    
                    return {
                        text: `Uma fazenda solar tem ${panels} painéis solares. Cada painel gera ${kwPerPanel} kW de energia por hora. Quantos kW de energia são gerados em 1 hora?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(panels),
                        explanation: `${panels} painéis × ${kwPerPanel} kW = ${answer} kW de energia solar`
                    };
                },
                () => {
                    const length = Math.floor(Math.random() * 8) + 4;
                    const width = Math.floor(Math.random() * 6) + 3;
                    const panelsPerM2 = Math.floor(Math.random() * 2) + 2;
                    const answer = length * width * panelsPerM2;
                    
                    return {
                        text: `Um telhado retangular tem ${length}m de comprimento e ${width}m de largura. Cabem ${panelsPerM2} painéis solares por m². Quantos painéis cabem no total?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(Math.min(answer, 12)),
                        explanation: `${length}m × ${width}m × ${panelsPerM2} painéis/m² = ${answer} painéis solares`
                    };
                },
                () => {
                    const houses = Math.floor(Math.random() * 4) + 2; // 2-5 casas
                    const panelsPerHouse = Math.floor(Math.random() * 3) + 4; // 4-6 painéis
                    const answer = houses * panelsPerHouse;
                    
                    return {
                        text: `Um condomínio tem ${houses} casas. Cada casa tem ${panelsPerHouse} painéis solares. Quantos painéis solares há no total?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(Math.min(answer, 12)),
                        explanation: `${houses} casas × ${panelsPerHouse} painéis = ${answer} painéis solares`
                    };
                }
            ],
            // Nível 2 - Multiplicação com tempo
            [
                () => {
                    const panels = Math.floor(Math.random() * 6) + 4; // 4-9 painéis
                    const kwPerPanel = Math.floor(Math.random() * 2) + 4; // 4-5 kW
                    const hours = Math.floor(Math.random() * 3) + 2; // 2-4 horas
                    const answer = panels * kwPerPanel * hours;
                    
                    return {
                        text: `Uma escola tem ${panels} painéis solares. Cada painel produz ${kwPerPanel} kW por hora. Quanta energia será produzida em ${hours} horas de sol?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(panels),
                        explanation: `${panels} painéis × ${kwPerPanel} kW × ${hours} horas = ${answer} kW`
                    };
                },
                () => {
                    const panels = Math.floor(Math.random() * 5) + 3; // 3-7 painéis
                    const kwPerPanel = 5;
                    const days = Math.floor(Math.random() * 3) + 2; // 2-4 dias
                    const hoursPerDay = 8;
                    const answer = panels * kwPerPanel * days * hoursPerDay;
                    
                    return {
                        text: `Uma casa tem ${panels} painéis de ${kwPerPanel} kW cada. Em ${days} dias de sol (8 horas por dia), quanta energia será produzida?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(panels),
                        explanation: `${panels} × ${kwPerPanel} × ${days} × 8 = ${answer} kW`
                    };
                },
                () => {
                    const morning = Math.floor(Math.random() * 4) + 2; // 2-5 painéis
                    const afternoon = Math.floor(Math.random() * 4) + 3; // 3-6 painéis
                    const kwPerPanel = 4;
                    const hours = 6;
                    const answer = (morning + afternoon) * kwPerPanel * hours;
                    
                    return {
                        text: `De manhã funcionam ${morning} painéis e à tarde ${afternoon} painéis. Cada painel produz ${kwPerPanel} kW por hora. Em ${hours} horas, quanta energia é produzida?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(morning + afternoon),
                        explanation: `(${morning} + ${afternoon}) × ${kwPerPanel} × ${hours} = ${answer} kW`
                    };
                }
            ],
            // Nível 3 - Adição e multiplicação
            [
                () => {
                    const house1Panels = Math.floor(Math.random() * 4) + 3; // 3-6 painéis
                    const house2Panels = Math.floor(Math.random() * 4) + 3; // 3-6 painéis
                    const kwPerPanel = Math.floor(Math.random() * 2) + 4; // 4-5 kW
                    const answer = (house1Panels + house2Panels) * kwPerPanel;
                    
                    return {
                        text: `A casa A tem ${house1Panels} painéis solares e a casa B tem ${house2Panels} painéis. Cada painel gera ${kwPerPanel} kW. Qual é a produção total de energia?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(house1Panels + house2Panels),
                        explanation: `(${house1Panels} + ${house2Panels}) painéis × ${kwPerPanel} kW = ${house1Panels + house2Panels} × ${kwPerPanel} = ${answer} kW`
                    };
                },
                () => {
                    const building1 = Math.floor(Math.random() * 6) + 5; // 5-10 painéis
                    const building2 = Math.floor(Math.random() * 6) + 5; // 5-10 painéis
                    const building3 = Math.floor(Math.random() * 6) + 5; // 5-10 painéis
                    const kwPerPanel = 3;
                    const answer = (building1 + building2 + building3) * kwPerPanel;
                    
                    return {
                        text: `Três prédios têm ${building1}, ${building2} e ${building3} painéis solares respectivamente. Cada painel produz ${kwPerPanel} kW. Qual é a produção total?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(Math.min(building1 + building2 + building3, 12)),
                        explanation: `(${building1} + ${building2} + ${building3}) × ${kwPerPanel} = ${building1 + building2 + building3} × ${kwPerPanel} = ${answer} kW`
                    };
                },
                () => {
                    const panels = Math.floor(Math.random() * 8) + 6; // 6-13 painéis
                    const brokenPanels = Math.floor(Math.random() * 3) + 1; // 1-3 painéis quebrados
                    const workingPanels = panels - brokenPanels;
                    const kwPerPanel = 5;
                    const answer = workingPanels * kwPerPanel;
                    
                    return {
                        text: `Uma fazenda tem ${panels} painéis solares, mas ${brokenPanels} estão quebrados. Cada painel funcionando produz ${kwPerPanel} kW. Qual é a produção atual?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(workingPanels),
                        explanation: `${panels} - ${brokenPanels} = ${workingPanels} painéis × ${kwPerPanel} kW = ${answer} kW`
                    };
                }
            ],
            // Nível 4 - Economia de energia (corrigindo unidades)
            [
                () => {
                    const panels = Math.floor(Math.random() * 6) + 5; // 5-10 painéis
                    const costPerKw = Math.floor(Math.random() * 3) + 2; // R$ 2-4 por kW
                    const kwPerPanel = Math.floor(Math.random() * 2) + 3; // 3-4 kW
                    const hours = Math.floor(Math.random() * 4) + 6; // 6-9 horas
                    const totalKw = panels * kwPerPanel * hours;
                    const answer = totalKw * costPerKw;
                    
                    return {
                        text: `Uma empresa tem ${panels} painéis solares de ${kwPerPanel} kW cada. Em ${hours} horas de sol, economizam R$ ${costPerKw} por kW gerado. Quanto economizam no total?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(panels),
                        explanation: `${panels} × ${kwPerPanel} × ${hours} = ${totalKw} kW, então ${totalKw} × R$ ${costPerKw} = R$ ${answer}`
                    };
                },
                () => {
                    const panels = Math.floor(Math.random() * 4) + 6; // 6-9 painéis
                    const kwPerPanel = 4;
                    const hours = 10;
                    const costPerKw = 3;
                    const days = Math.floor(Math.random() * 3) + 2; // 2-4 dias
                    const totalKw = panels * kwPerPanel * hours * days;
                    const answer = totalKw * costPerKw;
                    
                    return {
                        text: `Uma escola tem ${panels} painéis de ${kwPerPanel} kW. Em ${days} dias (${hours}h de sol/dia), economizam R$ ${costPerKw} por kW. Quanto economizam?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(panels),
                        explanation: `${panels} × ${kwPerPanel} × ${hours} × ${days} = ${totalKw} kW × R$ ${costPerKw} = R$ ${answer}`
                    };
                },
                () => {
                    const oldBill = Math.floor(Math.random() * 200) + 300; // R$ 300-499
                    const reduction = Math.floor(Math.random() * 30) + 40; // 40-69%
                    const savings = Math.floor(oldBill * reduction / 100);
                    const answer = oldBill - savings;
                    
                    return {
                        text: `A conta de luz era R$ ${oldBill}. Com painéis solares, reduziu ${reduction}%. Qual é o valor da nova conta?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(8),
                        explanation: `R$ ${oldBill} - (${reduction}% de R$ ${oldBill}) = R$ ${oldBill} - R$ ${savings} = R$ ${answer}`
                    };
                }
            ],
            // Nível 5 - Problemas com frações e porcentagens
            [
                () => {
                    const totalPanels = (Math.floor(Math.random() * 4) + 2) * 4; // múltiplo de 4
                    const fraction = Math.floor(Math.random() * 2) + 2; // 1/2 ou 1/3
                    const workingPanels = totalPanels / fraction;
                    const kwPerPanel = Math.floor(Math.random() * 3) + 4; // 4-6 kW
                    const answer = workingPanels * kwPerPanel;
                    
                    return {
                        text: `Um parque solar tem ${totalPanels} painéis. Apenas 1/${fraction} dos painéis está funcionando hoje. Se cada painel produz ${kwPerPanel} kW, qual a produção atual?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(workingPanels),
                        explanation: `${totalPanels} ÷ ${fraction} = ${workingPanels} painéis funcionando × ${kwPerPanel} kW = ${answer} kW`
                    };
                },
                () => {
                    const totalPanels = Math.floor(Math.random() * 20) + 20; // 20-39 painéis
                    const percentage = [25, 50, 75][Math.floor(Math.random() * 3)]; // 25%, 50% ou 75%
                    const workingPanels = totalPanels * percentage / 100;
                    const kwPerPanel = 5;
                    const answer = workingPanels * kwPerPanel;
                    
                    return {
                        text: `Uma fazenda tem ${totalPanels} painéis solares. Hoje ${percentage}% estão funcionando. Cada painel produz ${kwPerPanel} kW. Qual é a produção atual?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(Math.min(workingPanels, 12)),
                        explanation: `${percentage}% de ${totalPanels} = ${workingPanels} painéis × ${kwPerPanel} kW = ${answer} kW`
                    };
                },
                () => {
                    const panels = Math.floor(Math.random() * 6) + 8; // 8-13 painéis
                    const normalKw = 4;
                    const boostKw = 6;
                    const normalHours = 6;
                    const boostHours = 4;
                    const answer = (panels * normalKw * normalHours) + (panels * boostKw * boostHours);
                    
                    return {
                        text: `${panels} painéis produzem ${normalKw} kW por ${normalHours}h normais e ${boostKw} kW por ${boostHours}h de pico. Qual é a produção total do dia?`,
                        answer: answer,
                        options: this.generateOptions(answer),
                        visual: this.createSolarVisual(panels),
                        explanation: `(${panels} × ${normalKw} × ${normalHours}) + (${panels} × ${boostKw} × ${boostHours}) = ${panels * normalKw * normalHours} + ${panels * boostKw * boostHours} = ${answer} kW`
                    };
                }
            ]
        ];
        
        // Seleciona o nível correto (1-5) e evita repetição
        const levelProblems = problems[Math.min(difficulty - 1, problems.length - 1)];
        
        // Sistema para evitar repetição de problemas no mesmo nível
        if (!this.usedProblemIndices[difficulty - 1]) {
            this.usedProblemIndices[difficulty - 1] = [];
        }
        
        let problemIndex;
        let attempts = 0;
        do {
            problemIndex = Math.floor(Math.random() * levelProblems.length);
            attempts++;
        } while (this.usedProblemIndices[difficulty - 1].includes(problemIndex) && attempts < 10);
        
        // Se todos os problemas foram usados, reseta a lista
        if (this.usedProblemIndices[difficulty - 1].length >= levelProblems.length) {
            this.usedProblemIndices[difficulty - 1] = [];
        }
        
        this.usedProblemIndices[difficulty - 1].push(problemIndex);
        
        return levelProblems[problemIndex]();
    }

    createWindProblem(difficulty, problemNumber) {
        const problems = [
            // Nível 1 - Multiplicação simples
            () => {
                const turbines = Math.floor(Math.random() * 6) + 2; // 2-7 turbinas
                const kwPerTurbine = Math.floor(Math.random() * 5) + 8; // 8-12 kW
                const answer = turbines * kwPerTurbine;
                
                return {
                    text: `Um parque eólico tem ${turbines} turbinas de vento. Cada turbina gera ${kwPerTurbine} kW quando há vento. Qual é a produção total?`,
                    answer: answer,
                    options: this.generateOptions(answer),
                    visual: this.createWindVisual(turbines),
                    explanation: `${turbines} turbinas × ${kwPerTurbine} kW = ${answer} kW de energia eólica`
                };
            },
            // Nível 2 - Divisão simples
            () => {
                const totalKw = (Math.floor(Math.random() * 4) + 3) * 10; // 30, 40, 50, 60 kW
                const turbines = Math.floor(Math.random() * 3) + 3; // 3-5 turbinas
                const answer = totalKw / turbines;
                
                return {
                    text: `Um parque eólico produz ${totalKw} kW de energia com ${turbines} turbinas iguais. Quantos kW cada turbina produz?`,
                    answer: answer,
                    options: this.generateOptions(answer),
                    visual: this.createWindVisual(turbines),
                    explanation: `${totalKw} kW ÷ ${turbines} turbinas = ${answer} kW por turbina`
                };
            },
            // Nível 3 - Problemas com porcentagem simples
            () => {
                const turbines = Math.floor(Math.random() * 4) + 4; // 4-7 turbinas
                const kwPerTurbine = 10;
                const workingTurbines = Math.floor(turbines * 0.75); // 75% funcionando
                const answer = workingTurbines * kwPerTurbine;
                
                return {
                    text: `Um parque tem ${turbines} turbinas de ${kwPerTurbine} kW cada. Hoje apenas ${workingTurbines} turbinas estão funcionando. Qual é a produção atual?`,
                    answer: answer,
                    options: this.generateOptions(answer),
                    visual: this.createWindVisual(workingTurbines),
                    explanation: `${workingTurbines} turbinas funcionando × ${kwPerTurbine} kW = ${answer} kW`
                };
            }
        ];
        
        const problemIndex = Math.min(difficulty - 1, problems.length - 1);
        return problems[problemIndex]();
    }
    
    createHydroProblem(difficulty, problemNumber) {
        const problems = [
            // Nível 1 - Multiplicação simples
            () => {
                const generators = Math.floor(Math.random() * 4) + 2; // 2-5 geradores
                const kwPerGenerator = Math.floor(Math.random() * 10) + 15; // 15-24 kW
                const answer = generators * kwPerGenerator;
                
                return {
                    text: `Uma usina hidrelétrica tem ${generators} geradores. Cada gerador produz ${kwPerGenerator} kW. Qual é a produção total da usina?`,
                    answer: answer,
                    options: this.generateOptions(answer),
                    visual: this.createHydroVisual(generators),
                    explanation: `${generators} geradores × ${kwPerGenerator} kW = ${answer} kW de energia hidrelétrica`
                };
            },
            // Nível 2 - Adição e subtração
            () => {
                const morning = Math.floor(Math.random() * 20) + 30; // 30-49 kW
                const afternoon = Math.floor(Math.random() * 20) + 40; // 40-59 kW
                const evening = Math.floor(Math.random() * 15) + 25; // 25-39 kW
                const answer = morning + afternoon + evening;
                
                return {
                    text: `Uma pequena hidrelétrica produz ${morning} kW de manhã, ${afternoon} kW à tarde e ${evening} kW à noite. Qual é a produção total do dia?`,
                    answer: answer,
                    options: this.generateOptions(answer),
                    visual: this.createHydroVisual(3),
                    explanation: `${morning} + ${afternoon} + ${evening} = ${answer} kW no total`
                };
            },
            // Nível 3 - Multiplicação com múltiplos fatores
            () => {
                const turbines = Math.floor(Math.random() * 3) + 2; // 2-4 turbinas
                const kwPerTurbine = Math.floor(Math.random() * 5) + 20; // 20-24 kW
                const days = Math.floor(Math.random() * 3) + 2; // 2-4 dias
                const answer = turbines * kwPerTurbine * days;
                
                return {
                    text: `Uma usina tem ${turbines} turbinas de ${kwPerTurbine} kW cada. Quanta energia será produzida em ${days} dias?`,
                    answer: answer,
                    options: this.generateOptions(answer),
                    visual: this.createHydroVisual(turbines),
                    explanation: `${turbines} turbinas × ${kwPerTurbine} kW × ${days} dias = ${answer} kW`
                };
            }
        ];
        
        const problemIndex = Math.min(difficulty - 1, problems.length - 1);
        return problems[problemIndex]();
    }
    
    generateOptions(correctAnswer) {
        const options = [correctAnswer];
        
        // Gerar 3 opções incorretas
        while (options.length < 4) {
            let wrongAnswer;
            const variation = Math.floor(Math.random() * 3);
            
            switch (variation) {
                case 0:
                    // Erro comum: esquecer de multiplicar
                    wrongAnswer = Math.floor(correctAnswer / 2) + Math.floor(Math.random() * 10);
                    break;
                case 1:
                    // Erro comum: multiplicar errado
                    wrongAnswer = correctAnswer + Math.floor(Math.random() * 20) - 10;
                    break;
                case 2:
                    // Erro comum: somar em vez de multiplicar
                    wrongAnswer = Math.floor(correctAnswer * 0.3) + Math.floor(Math.random() * 15);
                    break;
            }
            
            if (wrongAnswer > 0 && !options.includes(wrongAnswer)) {
                options.push(wrongAnswer);
            }
        }
        
        // Embaralhar opções
        return this.shuffleArray(options);
    }
    
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
    
    createSolarVisual(count) {
        const items = [];
        for (let i = 0; i < Math.min(count, 12); i++) {
            items.push('☀️');
        }
        return items;
    }
    
    createWindVisual(count) {
        const items = [];
        for (let i = 0; i < Math.min(count, 10); i++) {
            items.push('💨');
        }
        return items;
    }
    
    createHydroVisual(count) {
        const items = [];
        for (let i = 0; i < Math.min(count, 8); i++) {
            items.push('💧');
        }
        return items;
    }
    
    displayProblem() {
        const problem = this.problems[this.currentProblem];
        
        // Atualizar cabeçalho do problema
        document.getElementById('problemTitle').textContent = `Problema ${this.currentProblem + 1}`;
        document.getElementById('energyIcon').textContent = problem.energyType.icon;
        document.getElementById('energyName').textContent = problem.energyType.name;
        
        // Atualizar texto do problema
        document.getElementById('problemText').textContent = problem.text;
        
        // Criar visualização
        const visualAid = document.getElementById('visualAid');
        visualAid.innerHTML = '';
        problem.visual.forEach(item => {
            const visualItem = document.createElement('div');
            visualItem.className = 'visual-item';
            visualItem.textContent = item;
            visualAid.appendChild(visualItem);
        });
        
        // Criar opções de resposta com unidades corretas
        const answerOptions = document.getElementById('answerOptions');
        answerOptions.innerHTML = '';
        problem.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'answer-option';
            
            // Determinar a unidade correta baseada no tipo de problema
            let unit = 'kW';
            if (problem.text.includes('economizam') || problem.text.includes('economia') || 
                problem.text.includes('conta') || problem.text.includes('R$')) {
                unit = 'R$';
            } else if (problem.text.includes('painéis') && !problem.text.includes('produz') && !problem.text.includes('gera')) {
                unit = 'painéis';
            }
            
            optionElement.textContent = unit === 'R$' ? `R$ ${option}` : `${option} ${unit}`;
            optionElement.addEventListener('click', () => this.selectAnswer(option, problem.answer));
            answerOptions.appendChild(optionElement);
        });
        
        // Limpar área de cálculo
        document.getElementById('calculationNotes').value = '';
        
        // Atualizar progresso
        this.updateProgress();
    }
    
    selectAnswer(selectedAnswer, correctAnswer) {
        this.playSound('click');
        
        // Desabilitar todas as opções
        const options = document.querySelectorAll('.answer-option');
        options.forEach(option => {
            option.style.pointerEvents = 'none';
            if (parseInt(option.textContent) === correctAnswer) {
                option.classList.add('correct');
            } else if (parseInt(option.textContent) === selectedAnswer && selectedAnswer !== correctAnswer) {
                option.classList.add('incorrect');
            }
        });
        
        // Calcular pontuação e estatísticas
        const isCorrect = selectedAnswer === correctAnswer;
        const points = isCorrect ? (this.currentLevel * 10) : 0;
        const energyGained = isCorrect ? 10 : -5;
        
        this.score += points;
        this.energy = Math.max(0, Math.min(100, this.energy + energyGained));
        this.totalAnswers++;
        
        if (isCorrect) {
            this.correctAnswers++;
            this.consecutiveErrors = 0;
        } else {
            this.consecutiveErrors++;
        }
        
        // Tocar som baseado no resultado e desempenho
        if (isCorrect) {
            // Sons especiais baseados no streak
            if (this.streak >= 5) {
                this.playSound('perfect');
            } else if (this.streak >= 3) {
                this.playSound('streak');
            } else {
                this.playSound('achievement');
            }
        } else {
            this.playSound('error');
        }
        
        // Mostrar feedback
        setTimeout(() => {
            this.showFeedback(isCorrect, points, correctAnswer);
        }, 1000);
        
        this.updateStats();
    }
    
    updateTimer() {
        if (this.timeLeft > 0) {
            this.timeLeft--;
            this.updateUI();
            
            // Avisos sonoros para tempo restante
            if (this.timeLeft === 10 || this.timeLeft === 5) {
                this.playSound('timeWarning');
            }
            
            if (this.timeLeft === 0) {
                this.endGame();
            }
        }
    }
    
    showFeedback(isCorrect, points, correctAnswer) {
        const modal = document.getElementById('feedbackModal');
        const icon = document.getElementById('feedbackIcon');
        const title = document.getElementById('feedbackTitle');
        const message = document.getElementById('feedbackMessage');
        const explanation = document.getElementById('feedbackExplanation');
        const answerArea = document.querySelector('.answer-area');
        const problem = this.problems[this.currentProblem];
        
        // Determinar a unidade correta para a resposta
        let unit = 'kW';
        if (problem.text.includes('economizam') || problem.text.includes('economia') || 
            problem.text.includes('conta') || problem.text.includes('R$')) {
            unit = 'R$';
        } else if (problem.text.includes('painéis') && !problem.text.includes('produz') && !problem.text.includes('gera')) {
            unit = 'painéis';
        }
        
        if (isCorrect) {
            this.playSound('achievement');
            icon.textContent = '✅';
            title.textContent = 'Correto!';
            message.textContent = `Excelente! Você ganhou ${points} pontos e gerou energia limpa!`;
            icon.style.color = '#4CAF50';
            title.style.color = '#4CAF50';
            answerArea?.classList.add('correct-feedback');
            
            // Remover classe após animação
            setTimeout(() => {
                answerArea?.classList.remove('correct-feedback');
            }, 600);
        } else {
            this.playSound('error');
            icon.textContent = '❌';
            title.textContent = 'Ops!';
            const correctAnswerText = unit === 'R$' ? `R$ ${correctAnswer}` : `${correctAnswer} ${unit}`;
            message.textContent = `Não foi dessa vez. A resposta correta era ${correctAnswerText}.`;
            icon.style.color = '#f44336';
            title.style.color = '#f44336';
            answerArea?.classList.add('wrong-feedback');
            
            // Remover classe após animação
            setTimeout(() => {
                answerArea?.classList.remove('wrong-feedback');
            }, 500);
        }
        
        explanation.textContent = this.problems[this.currentProblem].explanation;
        modal.classList.add('active');
        this.feedbackClosed = false; // Resetar flag para permitir fechar o feedback
    }
    
    closeFeedback() {
        if (this.feedbackClosed) return; // Evitar chamadas duplas
        
        this.feedbackClosed = true;
        document.getElementById('feedbackModal').classList.remove('active');
        this.nextProblem();
    }
    
    nextProblem() {
        this.currentProblem++;
        
        if (this.currentProblem >= this.totalProblems) {
            this.endLevel();
        } else {
            this.displayProblem();
        }
    }
    
    endLevel() {
        // Verificar se o jogador passou de nível ou perdeu
        const accuracy = this.totalAnswers > 0 ? (this.correctAnswers / this.totalAnswers) * 100 : 0;
        const hasLowEnergy = this.energy <= 20;
        const hasTooManyErrors = this.consecutiveErrors >= 3;
        const hasLowAccuracy = accuracy < 40;
        
        // Condições de derrota
        if (hasLowEnergy || hasTooManyErrors || hasLowAccuracy) {
            this.playSound('error');
            this.showGameOver();
            return;
        }
        
        // Condições de vitória
        this.playSound('levelUp');
        
        // Calcular estatísticas
        const energyGenerated = this.score * 2; // 2 kW por ponto
        const co2Saved = Math.floor(energyGenerated * 0.5); // 0.5 kg CO2 por kW
        
        // Atualizar tela de resultados
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('energyGenerated').textContent = energyGenerated;
        document.getElementById('co2Saved').textContent = co2Saved;
        
        // Verificar conquistas
        const achievement = this.checkAchievements();
        if (achievement) {
            document.getElementById('achievementText').textContent = achievement.name;
            document.getElementById('achievement').style.display = 'flex';
        } else {
            document.getElementById('achievement').style.display = 'none';
        }
        
        // Configurar botões baseado no nível atual
        const nextLevelBtn = document.getElementById('nextLevel');
        const playAgainBtn = document.getElementById('playAgain');
        const backToMenuBtn = document.getElementById('backToMenu');
        
        if (this.currentLevel < this.maxLevel) {
            // Ainda há níveis para jogar
            nextLevelBtn.style.display = 'inline-block';
            nextLevelBtn.textContent = `➡️ Nível ${this.currentLevel + 1}`;
        } else {
            // Último nível completado
            nextLevelBtn.style.display = 'none';
        }
        
        // Sempre mostrar opções de jogar novamente e voltar ao menu
        playAgainBtn.style.display = 'inline-block';
        backToMenuBtn.style.display = 'inline-block';
        
        this.showScreen('results');
    }
    
    checkAchievements() {
        // Lógica simples de conquistas
        const energyType = this.problems[0].energyType.name;
        const perfectScore = this.score === (this.currentLevel * 10 * this.totalProblems);
        
        if (perfectScore) {
            return this.achievements.find(a => a.condition === 'perfect_score');
        }
        
        if (energyType === 'Solar' && this.score >= 40) {
            return this.achievements.find(a => a.condition === 'solar_master');
        }
        
        if (energyType === 'Eólica' && this.score >= 40) {
            return this.achievements.find(a => a.condition === 'wind_master');
        }
        
        if (energyType === 'Hidrelétrica' && this.score >= 40) {
            return this.achievements.find(a => a.condition === 'hydro_master');
        }
        
        if (this.currentLevel >= 3) {
            return this.achievements.find(a => a.condition === 'eco_master');
        }
        
        return null;
    }
    
    nextLevel() {
        this.playSound('click');
        this.currentLevel++;
        this.currentProblem = 0;
        this.playSound('levelUp');
        
        // Resetar estatísticas do nível
        this.correctAnswers = 0;
        this.totalAnswers = 0;
        this.consecutiveErrors = 0;
        this.usedProblemIndices.length = 0;
        
        // Efeito visual de level up
        const levelDisplay = document.querySelector('.level-display');
        levelDisplay?.classList.add('level-up-feedback');
        setTimeout(() => {
            levelDisplay?.classList.remove('level-up-feedback');
        }, 1000);
        
        this.generateProblems();
        this.showScreen('game');
        this.displayProblem();
        this.updateStats();
        
        // Reiniciar timer para o novo nível
        if (this.timer) {
            clearInterval(this.timer);
        }
        this.timeLeft = 60;
        this.timer = setInterval(() => {
            this.updateTimer();
        }, 1000);
        
        // Som ambiente específico para o novo nível
        setTimeout(() => {
            this.playSound('ambient');
        }, 1500);
    }
    
    playAgain() {
        this.playSound('click');
        this.startGame();
    }
    
    endGame() {
        // Parar o timer
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        
        // Fim de jogo por tempo esgotado
        this.showGameOver('Tempo esgotado! Você precisa ser mais rápido para resolver os problemas.');
    }
    
    showGameOver(customReason = null) {
        // Determinar a razão da derrota
        let reason = '';
        if (customReason) {
            reason = customReason;
        } else if (this.energy <= 20) {
            reason = 'Sua energia acabou! Você precisa acertar mais problemas para gerar energia renovável.';
        } else if (this.consecutiveErrors >= 3) {
            reason = 'Muitos erros consecutivos! Revise os conceitos de energia renovável.';
        } else {
            const accuracy = (this.correctAnswers / this.totalAnswers) * 100;
            reason = `Precisão muito baixa (${accuracy.toFixed(1)}%)! Você precisa de pelo menos 40% de acertos.`;
        }
        
        // Atualizar elementos da tela de game over
        document.getElementById('gameOverReason').textContent = reason;
        document.getElementById('gameOverScore').textContent = this.score;
        document.getElementById('gameOverAccuracy').textContent = 
            this.totalAnswers > 0 ? `${((this.correctAnswers / this.totalAnswers) * 100).toFixed(1)}%` : '0%';
        
        this.showScreen('gameOver');
    }
    
    backToMenu() {
        this.playSound('click');
        // Redirecionar para a página de jogos
        window.location.href = 'games.html';
    }
    
    updateStats() {
        document.getElementById('currentLevel').textContent = this.currentLevel;
        document.getElementById('score').textContent = this.score;
        document.getElementById('energy').textContent = this.energy;
    }
    
    updateProgress() {
        const progress = ((this.currentProblem + 1) / this.totalProblems) * 100;
        document.getElementById('progressFill').style.width = progress + '%';
        document.getElementById('currentProblem').textContent = this.currentProblem + 1;
        document.getElementById('totalProblems').textContent = this.totalProblems;
    }
    
    showHelp() {
        this.playSound('click');
        document.getElementById('helpModal').classList.add('active');
    }
    
    closeHelp() {
        document.getElementById('helpModal').classList.remove('active');
    }
    
    pauseGame() {
        this.playSound('click');
        // Implementar lógica de pausa se necessário
        alert('Jogo pausado! Clique OK para continuar.');
    }
}

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', async () => {
    const game = new EcoMathGame();
    await game.init();
});