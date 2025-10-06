class EcoSonsGame {
    constructor() {
        this.currentLevel = 1;
        this.score = 0;
        this.lives = 3;
        this.difficulty = 'easy';
        this.currentQuestion = 0;
        this.questionsPerLevel = 2;
        this.currentSound = null;
        this.currentAudio = null;
        this.correctAnswers = 0;
        this.totalAnswers = 0;
        this.questionsAnsweredInLevel = 0;
        this.maxLevel = 3;
        this.gameStarted = false;
        
        // Sistema de escalação automática
        this.difficultyThresholds = {
            easy: { minCorrect: 0, maxCorrect: 3 },
            medium: { minCorrect: 4, maxCorrect: 7 },
            hard: { minCorrect: 8, maxCorrect: Infinity }
        };
        
        // Sistema de explicações para cada tipo de energia
        this.energyExplanations = {
            'Energia Eólica': {
                description: 'A Energia Eólica utiliza a força do vento para gerar eletricidade através de turbinas. É uma das fontes mais limpas e abundantes de energia renovável.',
                benefits: 'Não produz poluição, é inesgotável e tem baixo custo de manutenção.',
                icon: '💨'
            },
            'Energia Solar': {
                description: 'A Energia Solar converte luz solar diretamente em eletricidade através de painéis fotovoltaicos.',
                benefits: 'Fonte inesgotável, silenciosa e pode ser instalada em residências.',
                icon: '☀️'
            },
            'Energia Solar Fotovoltaica': {
                description: 'A Energia Solar Fotovoltaica converte luz solar diretamente em eletricidade através de painéis solares.',
                benefits: 'Tecnologia limpa, silenciosa e com vida útil de mais de 25 anos.',
                icon: '☀️'
            },
            'Energia Hidrelétrica': {
                description: 'A Energia Hidrelétrica aproveita o movimento da água para gerar eletricidade através de turbinas.',
                benefits: 'Fonte renovável, confiável e pode armazenar energia através de reservatórios.',
                icon: '💧'
            },
            'Energia de Biomassa': {
                description: 'A Energia de Biomassa utiliza matéria orgânica como madeira, restos vegetais e dejetos para gerar energia.',
                benefits: 'Aproveita resíduos orgânicos, reduz lixo e é carbono neutro.',
                icon: '🌱'
            },
            'Energia Geotérmica': {
                description: 'A Energia Geotérmica aproveita o calor interno da Terra para gerar eletricidade.',
                benefits: 'Fonte constante, não depende do clima e tem baixa emissão de gases.',
                icon: '🌋'
            },
            'Energia das Marés': {
                description: 'A Energia das Marés aproveita o movimento das ondas e marés para gerar eletricidade.',
                benefits: 'Fonte previsível, constante e não ocupa espaço terrestre.',
                icon: '🌊'
            },
            'Energia Eólica de Alta Potência': {
                description: 'Turbinas eólicas de grande porte que aproveitam ventos fortes para gerar mais energia.',
                benefits: 'Alta eficiência, pode gerar energia para milhares de casas.',
                icon: '💨'
            },
            'Turbina Eólica': {
                description: 'Equipamento que converte energia cinética do vento em energia elétrica através de rotores.',
                benefits: 'Tecnologia madura, eficiente e com baixo impacto ambiental.',
                icon: '⚡'
            },
            'Energia Nuclear': {
                description: 'A Energia Nuclear utiliza reações nucleares para gerar calor e produzir eletricidade.',
                benefits: 'Alta densidade energética, baixa emissão de carbono durante operação.',
                icon: '⚛️'
            },
            'Energia Fóssil': {
                description: 'Energia obtida através da queima de combustíveis fósseis como carvão, petróleo e gás.',
                benefits: 'Tecnologia estabelecida, mas com alto impacto ambiental.',
                icon: '🏭'
            },
            'Painel Solar': {
                description: 'Dispositivo que converte luz solar em eletricidade através de células fotovoltaicas.',
                benefits: 'Instalação flexível, manutenção mínima e vida útil longa.',
                icon: '☀️'
            },
            'Usina Nuclear': {
                description: 'Instalação que gera eletricidade através de reações nucleares controladas.',
                benefits: 'Produção constante de energia, independente do clima.',
                icon: '⚛️'
            }
        };

        // Sistema de perguntas por nível (10 níveis)
        this.questions = [
            // Nível 1 - Introdução às Energias Renováveis
            { 
                sound: 'wind', 
                question: 'Que tipo de energia renovável este som representa?', 
                options: ['Energia Eólica', 'Energia Solar', 'Energia Hidrelétrica'], 
                correct: 0, 
                level: 1,
                explanation: 'Energia Eólica utiliza a força do vento para gerar eletricidade através de turbinas. É uma das fontes mais limpas e abundantes de energia renovável.',
                info: 'O vento é causado pelo aquecimento desigual da Terra pelo sol, criando correntes de ar que podem ser aproveitadas para gerar energia limpa.'
            },
            { 
                sound: 'water', 
                question: 'Este som de água corrente indica qual fonte de energia?', 
                options: ['Energia Geotérmica', 'Energia Hidrelétrica', 'Energia Eólica'], 
                correct: 1, 
                level: 1,
                explanation: 'Energia Hidrelétrica aproveita o movimento da água para gerar eletricidade através de turbinas em usinas.',
                info: 'A água em movimento possui energia cinética que pode ser convertida em energia elétrica, sendo uma das fontes mais antigas de energia renovável.'
            },
            
            // Nível 2 - Biomassa e Energia Solar
            { 
                sound: 'birds', 
                question: 'O canto dos pássaros em uma floresta sugere qual tipo de energia?', 
                options: ['Energia de Biomassa', 'Energia Nuclear', 'Energia Fóssil'], 
                correct: 0, 
                level: 2,
                explanation: 'Energia de Biomassa utiliza matéria orgânica como madeira, restos vegetais e dejetos para gerar energia.',
                info: 'As florestas são fontes de biomassa renovável, onde a matéria orgânica pode ser queimada ou decomposta para produzir energia.'
            },
            { 
                sound: 'solar', 
                question: 'Este som eletrônico sutil representa qual tecnologia energética?', 
                options: ['Energia Solar Fotovoltaica', 'Energia Eólica', 'Energia Hidrelétrica'], 
                correct: 0, 
                level: 2,
                explanation: 'Energia Solar Fotovoltaica converte luz solar diretamente em eletricidade através de painéis solares.',
                info: 'Os painéis solares contêm células fotovoltaicas que geram uma pequena corrente elétrica quando expostas à luz solar.'
            },
            
            // Nível 3 - Energia Eólica Avançada
            { 
                sound: 'strongWind', 
                question: 'Este vento forte é ideal para gerar qual tipo de energia?', 
                options: ['Energia Solar', 'Energia Eólica de Alta Potência', 'Energia Hidrelétrica'], 
                correct: 1, 
                level: 3,
                explanation: 'Ventos fortes são ideais para turbinas eólicas de grande porte que geram mais energia.',
                info: 'A potência gerada por uma turbina eólica aumenta com o cubo da velocidade do vento, tornando ventos fortes muito valiosos.'
            },
            { 
                sound: 'turbine', 
                question: 'Este som mecânico indica o funcionamento de qual equipamento?', 
                options: ['Turbina Eólica', 'Painel Solar', 'Usina Nuclear'], 
                correct: 0, 
                level: 3,
                explanation: 'Turbinas Eólicas convertem energia cinética do vento em energia elétrica através de rotores.',
                info: 'As turbinas modernas podem ter rotores de até 180 metros de diâmetro e gerar energia para milhares de casas.'
            },
            
            // Nível 4 - Energia das Águas
            { 
                sound: 'waves', 
                question: 'O som das ondas do mar representa qual fonte energética?', 
                options: ['Energia das Marés', 'Energia Solar', 'Energia Eólica'], 
                correct: 0, 
                level: 4,
                explanation: 'Energia das Marés aproveita o movimento das ondas e marés para gerar eletricidade.',
                info: 'As marés são causadas pela atração gravitacional da lua e do sol, criando uma fonte previsível de energia renovável.'
            },
            { 
                sound: 'rain', 
                question: 'A chuva contribui principalmente para qual tipo de energia renovável?', 
                options: ['Energia Eólica', 'Energia Hidrelétrica', 'Energia Geotérmica'], 
                correct: 1, 
                level: 4,
                explanation: 'A chuva alimenta rios e reservatórios que são essenciais para usinas hidrelétricas.',
                info: 'O ciclo da água, alimentado pela energia solar, garante o fluxo constante de água necessário para a geração hidrelétrica.'
            },
            
            // Nível 5 - Biomassa e Combustão
            { 
                sound: 'forest', 
                question: 'Este ambiente florestal é fonte de qual tipo de energia?', 
                options: ['Energia de Biomassa', 'Energia Solar', 'Energia Nuclear'], 
                correct: 0, 
                level: 5,
                explanation: 'Florestas fornecem biomassa através de madeira, galhos e restos vegetais para geração de energia.',
                info: 'A biomassa florestal é considerada carbono-neutro, pois as árvores absorvem CO2 durante o crescimento.'
            },
            { 
                sound: 'fire', 
                question: 'O som de fogo crepitante indica qual processo energético?', 
                options: ['Combustão de Biomassa', 'Energia Solar', 'Energia Eólica'], 
                correct: 0, 
                level: 5,
                explanation: 'A combustão de biomassa libera energia armazenada na matéria orgânica para gerar calor e eletricidade.',
                info: 'A queima controlada de biomassa em usinas especializadas é mais eficiente e limpa que a queima tradicional.'
            },
            
            // Nível 6 - Energia Geotérmica Básica
            { 
                sound: 'underground', 
                question: 'Este som subterrâneo profundo sugere qual fonte de energia?', 
                options: ['Energia Geotérmica', 'Energia Solar', 'Energia Eólica'], 
                correct: 0, 
                level: 6,
                explanation: 'Energia Geotérmica aproveita o calor natural do interior da Terra para gerar eletricidade.',
                info: 'O núcleo da Terra mantém temperaturas de milhares de graus, fornecendo uma fonte constante de energia térmica.'
            },
            { 
                sound: 'volcano', 
                question: 'Este som vulcânico representa qual tipo de energia renovável?', 
                options: ['Energia Geotérmica Vulcânica', 'Energia Solar', 'Energia das Marés'], 
                correct: 0, 
                level: 6,
                explanation: 'Regiões vulcânicas oferecem acesso direto ao calor geotérmico para geração de energia.',
                info: 'Países como Islândia e Nova Zelândia aproveitam a atividade vulcânica para suprir grande parte de suas necessidades energéticas.'
            },
            
            // Nível 7 - Hidrelétrica Avançada
            { 
                sound: 'water', 
                question: 'Em uma usina hidrelétrica, este som de água indica:', 
                options: ['Vazamento', 'Geração de Energia', 'Manutenção'], 
                correct: 1, 
                level: 7,
                explanation: 'O som da água passando pelas turbinas indica o processo ativo de geração de energia elétrica.',
                info: 'Usinas hidrelétricas podem operar por mais de 100 anos e fornecer energia limpa e confiável para milhões de pessoas.'
            },
            { 
                sound: 'strongWind', 
                question: 'Ventos de alta velocidade são mais eficientes em:', 
                options: ['Áreas Urbanas', 'Offshore (Mar)', 'Vales Protegidos'], 
                correct: 1, 
                level: 7,
                explanation: 'Ventos offshore são mais fortes e constantes, tornando as turbinas marítimas mais eficientes.',
                info: 'Parques eólicos offshore podem gerar 2-3 vezes mais energia que os terrestres devido aos ventos mais fortes e constantes.'
            },
            
            // Nível 8 - Energia Solar Avançada
            { 
                sound: 'solar', 
                question: 'A eficiência dos painéis solares é maior em:', 
                options: ['Dias Nublados', 'Dias Ensolarados e Frios', 'Noites Claras'], 
                correct: 1, 
                level: 8,
                explanation: 'Painéis solares são mais eficientes em dias ensolarados e temperaturas mais baixas.',
                info: 'Temperaturas muito altas podem reduzir a eficiência dos painéis solares, por isso locais com sol e clima ameno são ideais.'
            },
            { 
                sound: 'birds', 
                question: 'A preservação da fauna em projetos de energia renovável é:', 
                options: ['Desnecessária', 'Fundamental', 'Opcional'], 
                correct: 1, 
                level: 8,
                explanation: 'A preservação da fauna é fundamental para projetos sustentáveis de energia renovável.',
                info: 'Projetos modernos incluem corredores ecológicos e medidas de proteção para minimizar impactos na vida selvagem.'
            },
            
            // Nível 9 - Integração de Sistemas
            { 
                sound: 'wind', 
                question: 'A combinação de energia eólica com outras fontes renováveis:', 
                options: ['Reduz Eficiência', 'Aumenta Confiabilidade', 'É Impossível'], 
                correct: 1, 
                level: 9,
                explanation: 'Sistemas híbridos combinam diferentes fontes renováveis para garantir fornecimento constante de energia.',
                info: 'A integração de solar, eólica e hidrelétrica cria sistemas mais resilientes e confiáveis de energia limpa.'
            },
            { 
                sound: 'waves', 
                question: 'Tecnologias de energia das ondas estão sendo desenvolvidas para:', 
                options: ['Substituir Todas as Outras', 'Complementar Outras Fontes', 'Uso Apenas Industrial'], 
                correct: 1, 
                level: 9,
                explanation: 'Energia das ondas complementa outras fontes renováveis, especialmente em regiões costeiras.',
                info: 'A energia das ondas tem potencial para fornecer energia constante, já que as ondas são mais previsíveis que vento e sol.'
            },
            
            // Nível 10 - Futuro das Energias Renováveis
            { 
                sound: 'underground', 
                question: 'O futuro da energia geotérmica inclui:', 
                options: ['Apenas Regiões Vulcânicas', 'Tecnologias de Perfuração Profunda', 'Substituição por Solar'], 
                correct: 1, 
                level: 10,
                explanation: 'Novas tecnologias permitem acessar energia geotérmica em qualquer lugar através de perfurações profundas.',
                info: 'Sistemas geotérmicos aprimorados (EGS) podem criar reservatórios artificiais de calor em rochas secas e quentes.'
            },
            { 
                sound: 'fire', 
                question: 'A biomassa do futuro incluirá:', 
                options: ['Apenas Madeira', 'Algas e Resíduos Urbanos', 'Combustíveis Fósseis'], 
                correct: 1, 
                level: 10,
                explanation: 'Biomassa avançada utilizará algas, resíduos urbanos e agrícolas para produção de energia limpa.',
                info: 'Algas podem produzir 30 vezes mais energia por hectare que culturas tradicionais, revolucionando a biomassa.'
            }
        ];
        
        // Sons reais de energia renovável
        this.gameData = {
            easy: [
                {
                    sound: 'https://www.soundjay.com/misc/sounds/wind-chimes-1.mp3',
                    fallbackSound: 'wind',
                    question: 'Que tipo de energia este som de vento representa?',
                    options: ['Energia Eólica', 'Energia Solar', 'Energia Hidrelétrica'],
                    correct: 0,
                    explanation: 'O vento gira as turbinas eólicas para gerar energia limpa e renovável!'
                },
                {
                    sound: 'https://www.soundjay.com/nature/sounds/water-stream-1.mp3',
                    fallbackSound: 'water',
                    question: 'Este som de água corrente gera qual tipo de energia?',
                    options: ['Energia Solar', 'Energia Hidrelétrica', 'Biomassa'],
                    correct: 1,
                    explanation: 'A água em movimento nas hidrelétricas gera energia limpa!'
                },
                {
                    sound: 'https://www.soundjay.com/nature/sounds/forest-birds-1.mp3',
                    fallbackSound: 'birds',
                    question: 'Quando ouvimos pássaros cantando, qual energia funciona melhor?',
                    options: ['Energia Solar', 'Energia Eólica', 'Carvão'],
                    correct: 0,
                    explanation: 'Os pássaros cantam durante o dia, quando o sol está forte para energia solar!'
                }
            ],
            medium: [
                {
                    sound: 'https://www.soundjay.com/nature/sounds/wind-howling-1.mp3',
                    fallbackSound: 'strongWind',
                    question: 'Este som de vento forte é ideal para qual energia?',
                    options: ['Energia Solar', 'Energia Eólica', 'Energia Hidrelétrica', 'Biomassa'],
                    correct: 1,
                    explanation: 'Ventos fortes fazem as turbinas eólicas girarem mais rápido, gerando mais energia!'
                },
                {
                    sound: 'https://www.soundjay.com/nature/sounds/rain-heavy-1.mp3',
                    fallbackSound: 'rain',
                    question: 'Este som de chuva forte beneficia qual tipo de energia?',
                    options: ['Energia Eólica', 'Energia Hidrelétrica', 'Energia Solar', 'Energia Geotérmica'],
                    correct: 1,
                    explanation: 'Chuvas fortes enchem reservatórios e aumentam a geração hidrelétrica!'
                },
                {
                    sound: 'https://www.soundjay.com/nature/sounds/ocean-waves-1.mp3',
                    fallbackSound: 'waves',
                    question: 'Este som do mar pode gerar qual energia renovável?',
                    options: ['Energia das Marés', 'Energia Solar', 'Energia Eólica', 'Biomassa'],
                    correct: 0,
                    explanation: 'As ondas do mar podem ser convertidas em energia através de usinas maremotrizes!'
                },
                {
                    sound: 'https://www.soundjay.com/nature/sounds/forest-ambience-1.mp3',
                    fallbackSound: 'forest',
                    question: 'Este ambiente florestal é fonte de qual energia?',
                    options: ['Energia Solar', 'Energia Eólica', 'Biomassa', 'Energia Hidrelétrica'],
                    correct: 2,
                    explanation: 'Florestas fornecem madeira e resíduos orgânicos para biomassa!'
                }
            ],
            hard: [
                {
                    sound: 'https://www.soundjay.com/industrial/sounds/turbine-1.mp3',
                    fallbackSound: 'turbine',
                    question: 'Este som de turbina industrial indica qual energia?',
                    options: ['Energia Eólica', 'Energia Hidrelétrica', 'Energia Geotérmica', 'Energia Solar', 'Biomassa'],
                    correct: 0,
                    explanation: 'Turbinas eólicas fazem este som característico ao converter vento em energia!'
                },
                {
                    sound: 'https://www.soundjay.com/nature/sounds/underground-water-1.mp3',
                    fallbackSound: 'underground',
                    question: 'Este som subterrâneo está relacionado a qual energia?',
                    options: ['Energia Solar', 'Energia Eólica', 'Energia Geotérmica', 'Energia das Marés', 'Biomassa'],
                    correct: 2,
                    explanation: 'Água subterrânea aquecida pela Terra gera energia geotérmica!'
                },
                {
                    sound: 'https://www.soundjay.com/nature/sounds/crackling-fire-1.mp3',
                    fallbackSound: 'fire',
                    question: 'Este som de fogo controlado representa qual energia renovável?',
                    options: ['Energia Solar', 'Biomassa', 'Energia Eólica', 'Energia Hidrelétrica', 'Energia Geotérmica'],
                    correct: 1,
                    explanation: 'A queima controlada de biomassa (madeira, resíduos) gera energia renovável!'
                },
                {
                    sound: 'https://www.soundjay.com/electronic/sounds/solar-panel-1.mp3',
                    fallbackSound: 'solar',
                    question: 'Este som eletrônico sutil é de qual tecnologia energética?',
                    options: ['Energia Eólica', 'Energia Hidrelétrica', 'Energia Solar', 'Energia Geotérmica', 'Biomassa'],
                    correct: 2,
                    explanation: 'Painéis solares fazem sons eletrônicos sutis ao converter luz em energia!'
                },
                {
                    sound: 'https://www.soundjay.com/nature/sounds/volcano-1.mp3',
                    fallbackSound: 'volcano',
                    question: 'Este som vulcânico indica potencial para qual energia?',
                    options: ['Energia Solar', 'Energia Eólica', 'Energia Geotérmica', 'Energia das Marés', 'Biomassa'],
                    correct: 2,
                    explanation: 'Atividade vulcânica indica calor geotérmico que pode ser convertido em energia!'
                }
            ]
        };
        
        // Limites de tempo por dificuldade
        this.timeLimit = {
            easy: 0,     // Sem limite
            medium: 30,  // 30 segundos
            hard: 20     // 20 segundos
        };
        
        this.timeLeft = 0;
        this.timer = null;
        this.audioContext = null;
        this.useUnifiedSystem = false;
    }

    init() {
        this.checkUnifiedSystem();
        this.initAudioContext();
        this.setupEventListeners();
        this.updateStats();
    }

    checkUnifiedSystem() {
        if (window.audioUnified && window.audioManager) {
            this.useUnifiedSystem = true;
            console.log('EcoSons: Usando sistema de áudio unificado');
        }
    }

    async initAudioContext() {
        if (this.useUnifiedSystem) {
            await window.audioUnified.init();
            return;
        }

        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API não suportada');
        }
    }

    setupEventListeners() {
        // Configurar seletores de dificuldade
        const difficultyButtons = document.querySelectorAll('.difficulty-btn');
        difficultyButtons.forEach(btn => {
            btn.addEventListener('click', () => this.selectDifficulty(btn));
        });

        // Configurar botão de iniciar
        const startButton = document.querySelector('.start-button');
        if (startButton) {
            startButton.addEventListener('click', () => this.startGame());
        }
    }

    selectDifficulty(button) {
        // Remover classe active de todos os botões
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Adicionar classe active ao botão selecionado
        button.classList.add('active');
        
        // Mapear dificuldades do HTML para o JavaScript
        const difficultyMap = {
            'facil': 'easy',
            'medio': 'medium',
            'dificil': 'hard'
        };
        
        this.difficulty = difficultyMap[button.dataset.difficulty] || 'easy';
        
        // Atualizar botão de início
        const startButton = document.querySelector('.start-button');
        if (startButton) {
            startButton.style.display = 'block';
            startButton.style.opacity = '1';
        }
    }

    startGame() {
        this.currentLevel = 1;
        this.score = 0;
        this.lives = 3;
        this.currentQuestion = 0;
        this.correctAnswers = 0;
        this.totalAnswers = 0;
        this.questionsAnsweredInLevel = 0; // Resetar contador
        
        // Começar sempre no fácil para escalação automática
        this.difficulty = 'easy';
        
        document.getElementById('instructionsScreen').style.display = 'none';
        document.getElementById('gameArea').style.display = 'block';
        
        this.updateStats();
        this.loadQuestion();
    }

    loadQuestion() {
        // Filtrar perguntas do nível atual
        const levelQuestions = this.questions.filter(q => q.level === this.currentLevel);
        
        if (levelQuestions.length === 0) {
            console.error(`Nenhuma pergunta encontrada para o nível ${this.currentLevel}`);
            // Se não há perguntas para este nível, avançar para o próximo
            this.questionsAnsweredInLevel = this.questionsPerLevel;
            this.nextQuestion();
            return;
        }

        // Verificar se já respondeu todas as perguntas do nível
        if (this.questionsAnsweredInLevel >= this.questionsPerLevel) {
            this.nextQuestion();
            return;
        }
        
        const question = levelQuestions[this.questionsAnsweredInLevel];
        if (!question) {
            // Se não há mais perguntas neste nível, forçar avanço
            this.questionsAnsweredInLevel = this.questionsPerLevel;
            this.nextQuestion();
            return;
        }
        
        this.currentSound = question;

        // Atualizar descrição do som
        const soundDescEl = document.getElementById('soundDescription');
        if (soundDescEl) {
            soundDescEl.textContent = question.question;
        }
        
        // Criar botões de opção (inicialmente ocultos)
        const optionsContainer = document.getElementById('optionsArea');
        if (optionsContainer) {
            optionsContainer.innerHTML = '';
            optionsContainer.style.opacity = '0';
            optionsContainer.style.transform = 'translateY(20px)';
            
            question.options.forEach((option, index) => {
                const optionCard = document.createElement('div');
                optionCard.className = 'option-card';
                optionCard.style.pointerEvents = 'none'; // Desabilitar cliques inicialmente
                optionCard.innerHTML = `
                    <span class="option-icon">${this.getEnergyIcon(option)}</span>
                    <div class="option-title">${option}</div>
                `;
                optionCard.addEventListener('click', () => this.selectAnswer(index));
                optionsContainer.appendChild(optionCard);
            });
        }

        // Tocar som automaticamente
        this.playCurrentSound();
        
        // Mostrar opções após um breve delay (para o usuário ouvir o som primeiro)
        setTimeout(() => {
            if (optionsContainer) {
                optionsContainer.style.transition = 'all 0.5s ease';
                optionsContainer.style.opacity = '1';
                optionsContainer.style.transform = 'translateY(0)';
                
                // Reabilitar cliques nas opções
                const optionCards = optionsContainer.querySelectorAll('.option-card');
                optionCards.forEach(card => {
                    card.style.pointerEvents = 'auto';
                });
            }
        }, 1000); // 1 segundo para ouvir o som
    }

    checkDifficultyScaling() {
        // Escalação automática baseada na performance
        if (this.totalAnswers >= 3) {
            const accuracy = this.correctAnswers / this.totalAnswers;
            
            if (accuracy >= 0.8 && this.difficulty === 'easy') {
                this.difficulty = 'medium';
                this.showDifficultyUpgrade('Médio');
            } else if (accuracy >= 0.75 && this.difficulty === 'medium') {
                this.difficulty = 'hard';
                this.showDifficultyUpgrade('Difícil');
            } else if (accuracy < 0.5 && this.difficulty === 'hard') {
                this.difficulty = 'medium';
                this.showDifficultyDowngrade('Médio');
            } else if (accuracy < 0.3 && this.difficulty === 'medium') {
                this.difficulty = 'easy';
                this.showDifficultyDowngrade('Fácil');
            }
        }
    }

    showDifficultyUpgrade(newDifficulty) {
        this.showNotification(`🎉 Parabéns! Subindo para nível ${newDifficulty}!`, 'success');
    }

    showDifficultyDowngrade(newDifficulty) {
        this.showNotification(`📚 Voltando para nível ${newDifficulty} para praticar mais!`, 'info');
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 10px;
            color: white;
            font-weight: bold;
            z-index: 1000;
            animation: slideIn 0.5s ease-out;
        `;
        
        if (type === 'success') {
            notification.style.backgroundColor = '#4CAF50';
        } else if (type === 'info') {
            notification.style.backgroundColor = '#2196F3';
        }
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    getEnergyIcon(energyType) {
        const icons = {
            'Energia Eólica': '💨',
            'Energia Solar': '☀️',
            'Energia Hidrelétrica': '💧',
            'Biomassa': '🌱',
            'Energia Geotérmica': '🌋',
            'Energia das Marés': '🌊',
            'Carvão': '⚫',
            'Petróleo': '🛢️'
        };
        return icons[energyType] || '⚡';
    }

    playCurrentSound() {
        if (!this.currentSound) return;

        // Parar áudio anterior se existir
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio = null;
        }

        // Usar apenas sons sintéticos para evitar erros 404
        this.playSyntheticSound(this.currentSound.fallbackSound);

        // Configurar controles de áudio
        this.setupAudioControls();
    }

    playSyntheticSound(soundType) {
        console.log(`EcoSons: Tentando reproduzir som: ${soundType}`);
        console.log(`EcoSons: useUnifiedSystem = ${this.useUnifiedSystem}`);
        console.log(`EcoSons: window.audioUnified existe = ${!!window.audioUnified}`);
        
        // Tentar usar o sistema unificado primeiro
        if (this.useUnifiedSystem && window.audioUnified) {
            // Mapear sons do EcoSons para sons disponíveis no sistema unificado
            const soundMapping = {
                'wind': 'wind',
                'strongWind': 'wind',
                'water': 'water',
                'waves': 'hydro',
                'birds': 'levelComplete',
                'rain': 'water',
                'turbine': 'wind',
                'forest': 'levelComplete',
                'fire': 'energy',
                'solar': 'solar',
                'underground': 'energy',
                'volcano': 'energy'
            };
            
            const mappedSound = soundMapping[soundType] || 'energy';
            console.log(`EcoSons: Reproduzindo som ${soundType} -> ${mappedSound}`);
            
            const success = window.audioUnified.playSound(mappedSound, 1.0, 'ecosons');
            console.log(`EcoSons: Resultado da reprodução: ${success}`);
            
            if (success) {
                // Mostrar feedback visual de que o som está tocando
                this.showSoundFeedback(soundType);
                return;
            } else {
                console.log(`EcoSons: Falha ao reproduzir som via sistema unificado, usando fallback`);
            }
        } else {
            console.log(`EcoSons: Sistema unificado não disponível, usando fallback`);
        }

        if (!this.audioContext) return;

        const duration = 4;
        const now = this.audioContext.currentTime;

        switch(soundType) {
            case 'wind':
            case 'strongWind':
                this.createWindSound(duration, soundType === 'strongWind');
                break;
            case 'water':
                this.createWaterSound(duration);
                break;
            case 'waves':
                this.createWaveSound(duration);
                break;
            case 'birds':
                this.createBirdSound(duration);
                break;
            case 'rain':
                this.createRainSound(duration);
                break;
            case 'turbine':
                this.createTurbineSound(duration);
                break;
            case 'forest':
                this.createForestSound(duration);
                break;
            case 'fire':
                this.createFireSound(duration);
                break;
            case 'solar':
                this.createSolarSound(duration);
                break;
            case 'underground':
                this.createUndergroundSound(duration);
                break;
            case 'volcano':
                this.createVolcanoSound(duration);
                break;
            default:
                this.createGenericEnergySound(duration);
        }
    }

    createWindSound(duration, isStrong = false) {
        const now = this.audioContext.currentTime;
        
        // Criar ruído branco para base do vento
        const bufferSize = this.audioContext.sampleRate * duration;
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        
        const noiseSource = this.audioContext.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        
        // Filtro passa-baixa para simular vento
        const lowpass = this.audioContext.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(isStrong ? 800 : 400, now);
        lowpass.Q.setValueAtTime(0.5, now);
        
        // Modulação de amplitude para rajadas
        const lfo = this.audioContext.createOscillator();
        const lfoGain = this.audioContext.createGain();
        lfo.frequency.setValueAtTime(isStrong ? 3 : 1.5, now);
        lfoGain.gain.setValueAtTime(isStrong ? 0.4 : 0.2, now);
        
        const mainGain = this.audioContext.createGain();
        mainGain.gain.setValueAtTime(isStrong ? 0.6 : 0.4, now);
        mainGain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        // Conectar tudo
        lfo.connect(lfoGain);
        lfoGain.connect(mainGain.gain);
        noiseSource.connect(lowpass);
        lowpass.connect(mainGain);
        mainGain.connect(this.audioContext.destination);
        
        // Iniciar
        noiseSource.start(now);
        lfo.start(now);
        noiseSource.stop(now + duration);
        lfo.stop(now + duration);
    }

    createWaterSound(duration) {
        const now = this.audioContext.currentTime;
        
        // Ruído rosa para água corrente
        const bufferSize = this.audioContext.sampleRate * duration;
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
            output[i] *= 0.11;
            b6 = white * 0.115926;
        }
        
        const waterSource = this.audioContext.createBufferSource();
        waterSource.buffer = noiseBuffer;
        
        // Filtros para simular água
        const highpass = this.audioContext.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.setValueAtTime(200, now);
        
        const lowpass = this.audioContext.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(2000, now);
        
        const gain = this.audioContext.createGain();
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        waterSource.connect(highpass);
        highpass.connect(lowpass);
        lowpass.connect(gain);
        gain.connect(this.audioContext.destination);
        
        waterSource.start(now);
        waterSource.stop(now + duration);
    }

    createWaveSound(duration) {
        const now = this.audioContext.currentTime;
        
        // Ondas do mar com múltiplas frequências
        for (let i = 0; i < 3; i++) {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(50 + i * 30, now);
            
            // Modulação para simular ondas
            const lfo = this.audioContext.createOscillator();
            const lfoGain = this.audioContext.createGain();
            lfo.frequency.setValueAtTime(0.3 + i * 0.1, now);
            lfoGain.gain.setValueAtTime(20, now);
            
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            
            gain.gain.setValueAtTime(0.2 / (i + 1), now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
            
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            
            osc.start(now);
            lfo.start(now);
            osc.stop(now + duration);
            lfo.stop(now + duration);
        }
        
        // Adicionar ruído de espuma
        this.addFoamNoise(duration);
    }

    createBirdSound(duration) {
        const now = this.audioContext.currentTime;
        
        // Múltiplos pássaros cantando
        const birdFreqs = [800, 1200, 1600, 2000];
        
        birdFreqs.forEach((baseFreq, index) => {
            setTimeout(() => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                
                osc.type = 'square';
                osc.frequency.setValueAtTime(baseFreq, now);
                
                // Melodia do pássaro
                const melody = [1, 1.2, 0.8, 1.5, 1];
                melody.forEach((mult, i) => {
                    osc.frequency.setValueAtTime(baseFreq * mult, now + i * 0.2);
                });
                
                gain.gain.setValueAtTime(0, now);
                gain.gain.linearRampToValueAtTime(0.3, now + 0.1);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 1);
                
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                
                osc.start(now);
                osc.stop(now + 1);
            }, index * 300);
        });
    }

    createRainSound(duration) {
        const now = this.audioContext.currentTime;
        
        // Ruído branco filtrado para chuva
        const bufferSize = this.audioContext.sampleRate * duration;
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * 0.3;
        }
        
        const rainSource = this.audioContext.createBufferSource();
        rainSource.buffer = noiseBuffer;
        
        // Filtro para simular chuva
        const bandpass = this.audioContext.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.setValueAtTime(1000, now);
        bandpass.Q.setValueAtTime(0.5, now);
        
        const gain = this.audioContext.createGain();
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        rainSource.connect(bandpass);
        bandpass.connect(gain);
        gain.connect(this.audioContext.destination);
        
        rainSource.start(now);
        rainSource.stop(now + duration);
    }

    createTurbineSound(duration) {
        const now = this.audioContext.currentTime;
        
        // Som mecânico de turbina
        const baseFreq = 120;
        
        // Frequência fundamental
        const osc1 = this.audioContext.createOscillator();
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(baseFreq, now);
        
        // Harmônicos
        const osc2 = this.audioContext.createOscillator();
        osc2.type = 'square';
        osc2.frequency.setValueAtTime(baseFreq * 2, now);
        
        const osc3 = this.audioContext.createOscillator();
        osc3.type = 'triangle';
        osc3.frequency.setValueAtTime(baseFreq * 3, now);
        
        // Modulação para vibração mecânica
        const lfo = this.audioContext.createOscillator();
        const lfoGain = this.audioContext.createGain();
        lfo.frequency.setValueAtTime(5, now);
        lfoGain.gain.setValueAtTime(10, now);
        
        lfo.connect(lfoGain);
        lfoGain.connect(osc1.frequency);
        
        // Ganhos
        const gain1 = this.audioContext.createGain();
        const gain2 = this.audioContext.createGain();
        const gain3 = this.audioContext.createGain();
        const masterGain = this.audioContext.createGain();
        
        gain1.gain.setValueAtTime(0.4, now);
        gain2.gain.setValueAtTime(0.2, now);
        gain3.gain.setValueAtTime(0.1, now);
        masterGain.gain.setValueAtTime(0.5, now);
        masterGain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        // Conectar
        osc1.connect(gain1);
        osc2.connect(gain2);
        osc3.connect(gain3);
        gain1.connect(masterGain);
        gain2.connect(masterGain);
        gain3.connect(masterGain);
        masterGain.connect(this.audioContext.destination);
        
        // Iniciar
        osc1.start(now);
        osc2.start(now);
        osc3.start(now);
        lfo.start(now);
        osc1.stop(now + duration);
        osc2.stop(now + duration);
        osc3.stop(now + duration);
        lfo.stop(now + duration);
    }

    createForestSound(duration) {
        const now = this.audioContext.currentTime;
        
        // Ambiente florestal com folhas
        const bufferSize = this.audioContext.sampleRate * duration;
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * 0.1;
        }
        
        const forestSource = this.audioContext.createBufferSource();
        forestSource.buffer = noiseBuffer;
        
        const lowpass = this.audioContext.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(500, now);
        
        const gain = this.audioContext.createGain();
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        forestSource.connect(lowpass);
        lowpass.connect(gain);
        gain.connect(this.audioContext.destination);
        
        forestSource.start(now);
        forestSource.stop(now + duration);
        
        // Adicionar alguns pássaros distantes
        setTimeout(() => this.createBirdSound(2), 1000);
    }

    createFireSound(duration) {
        const now = this.audioContext.currentTime;
        
        // Som de fogo crepitante
        const bufferSize = this.audioContext.sampleRate * duration;
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            // Ruído com picos aleatórios para simular crepitar
            let sample = Math.random() * 2 - 1;
            if (Math.random() < 0.01) {
                sample *= 3; // Picos ocasionais
            }
            output[i] = sample * 0.2;
        }
        
        const fireSource = this.audioContext.createBufferSource();
        fireSource.buffer = noiseBuffer;
        
        const highpass = this.audioContext.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.setValueAtTime(300, now);
        
        const gain = this.audioContext.createGain();
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        fireSource.connect(highpass);
        highpass.connect(gain);
        gain.connect(this.audioContext.destination);
        
        fireSource.start(now);
        fireSource.stop(now + duration);
    }

    createSolarSound(duration) {
        const now = this.audioContext.currentTime;
        
        // Som eletrônico sutil de painéis solares
        const osc = this.audioContext.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2000, now);
        
        // Modulação sutil
        const lfo = this.audioContext.createOscillator();
        const lfoGain = this.audioContext.createGain();
        lfo.frequency.setValueAtTime(0.5, now);
        lfoGain.gain.setValueAtTime(50, now);
        
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        
        const gain = this.audioContext.createGain();
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        
        osc.start(now);
        lfo.start(now);
        osc.stop(now + duration);
        lfo.stop(now + duration);
    }

    createUndergroundSound(duration) {
        const now = this.audioContext.currentTime;
        
        // Som subterrâneo profundo
        const osc = this.audioContext.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(60, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + duration);
        
        const gain = this.audioContext.createGain();
        gain.gain.setValueAtTime(0.6, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        // Adicionar reverb
        const convolver = this.audioContext.createConvolver();
        const impulseBuffer = this.createReverbImpulse(2, 3);
        convolver.buffer = impulseBuffer;
        
        osc.connect(gain);
        gain.connect(convolver);
        convolver.connect(this.audioContext.destination);
        
        osc.start(now);
        osc.stop(now + duration);
    }

    createVolcanoSound(duration) {
        const now = this.audioContext.currentTime;
        
        // Som vulcânico com baixas frequências
        const osc1 = this.audioContext.createOscillator();
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(80, now);
        
        const osc2 = this.audioContext.createOscillator();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(120, now);
        
        // Ruído para simular atividade vulcânica
        const bufferSize = this.audioContext.sampleRate * duration;
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * 0.3;
        }
        
        const noiseSource = this.audioContext.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        
        const gain1 = this.audioContext.createGain();
        const gain2 = this.audioContext.createGain();
        const noiseGain = this.audioContext.createGain();
        const masterGain = this.audioContext.createGain();
        
        gain1.gain.setValueAtTime(0.3, now);
        gain2.gain.setValueAtTime(0.2, now);
        noiseGain.gain.setValueAtTime(0.1, now);
        masterGain.gain.setValueAtTime(0.5, now);
        masterGain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        osc1.connect(gain1);
        osc2.connect(gain2);
        noiseSource.connect(noiseGain);
        gain1.connect(masterGain);
        gain2.connect(masterGain);
        noiseGain.connect(masterGain);
        masterGain.connect(this.audioContext.destination);
        
        osc1.start(now);
        osc2.start(now);
        noiseSource.start(now);
        osc1.stop(now + duration);
        osc2.stop(now + duration);
        noiseSource.stop(now + duration);
    }

    createGenericEnergySound(duration) {
        const now = this.audioContext.currentTime;
        
        const osc = this.audioContext.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        
        const gain = this.audioContext.createGain();
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        
        osc.start(now);
        osc.stop(now + duration);
    }

    addFoamNoise(duration) {
        const now = this.audioContext.currentTime;
        
        const bufferSize = this.audioContext.sampleRate * duration;
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * 0.1;
        }
        
        const foamSource = this.audioContext.createBufferSource();
        foamSource.buffer = noiseBuffer;
        
        const highpass = this.audioContext.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.setValueAtTime(2000, now);
        
        const gain = this.audioContext.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        foamSource.connect(highpass);
        highpass.connect(gain);
        gain.connect(this.audioContext.destination);
        
        foamSource.start(now);
        foamSource.stop(now + duration);
    }

    createReverbImpulse(duration, decay) {
        const sampleRate = this.audioContext.sampleRate;
        const length = sampleRate * duration;
        const impulse = this.audioContext.createBuffer(2, length, sampleRate);
        
        for (let channel = 0; channel < 2; channel++) {
            const channelData = impulse.getChannelData(channel);
            for (let i = 0; i < length; i++) {
                const n = length - i;
                channelData[i] = (Math.random() * 2 - 1) * Math.pow(n / length, decay);
            }
        }
        
        return impulse;
    }

    showSoundFeedback(soundType) {
        // Mostrar feedback visual de que o som está tocando
        const soundDescEl = document.getElementById('soundDescription');
        if (soundDescEl) {
            const originalText = soundDescEl.textContent;
            soundDescEl.style.color = '#4CAF50';
            soundDescEl.style.fontWeight = 'bold';
            
            // Adicionar ícone de som
            const soundIcon = '🔊';
            if (!soundDescEl.textContent.includes(soundIcon)) {
                soundDescEl.textContent = `${soundIcon} ${originalText}`;
            }
            
            // Restaurar após 2 segundos
            setTimeout(() => {
                soundDescEl.style.color = '';
                soundDescEl.style.fontWeight = '';
                soundDescEl.textContent = originalText;
            }, 2000);
        }
        
        // Adicionar efeito visual no botão de reproduzir som
        const playButton = document.querySelector('.play-sound-btn');
        if (playButton) {
            playButton.style.backgroundColor = '#4CAF50';
            playButton.style.transform = 'scale(1.1)';
            
            setTimeout(() => {
                playButton.style.backgroundColor = '';
                playButton.style.transform = '';
            }, 1000);
        }
    }

    setupAudioControls() {
        const playBtn = document.getElementById('playSoundBtn');
        if (playBtn) {
            playBtn.onclick = () => this.playCurrentSound();
        }
    }

    selectAnswer(selectedIndex) {
        this.totalAnswers++;
        this.questionsAnsweredInLevel++;
        const isCorrect = selectedIndex === this.currentSound.correct;
        

        
        if (isCorrect) {
            this.score += 10 * this.currentLevel; // Pontuação aumenta com o nível
            this.correctAnswers++;
        } else {
            this.lives--;
        }

        // Destacar resposta selecionada e mostrar resposta correta
        const optionCards = document.querySelectorAll('.option-card');
        optionCards.forEach((card, index) => {
            if (index === selectedIndex) {
                card.style.backgroundColor = isCorrect ? '#4CAF50' : '#f44336';
                card.style.color = 'white';
                card.classList.add(isCorrect ? 'correct' : 'incorrect');
            } else if (index === this.currentSound.correct) {
                // Sempre mostrar a resposta correta
                card.style.backgroundColor = '#4CAF50';
                card.style.color = 'white';
                card.classList.add('correct');
                card.style.border = '3px solid #2E7D32';
            }
            card.style.pointerEvents = 'none';
        });

        this.updateStats();

        // Parar timer se estiver rodando
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }

        // Mostrar explicação da energia escolhida
        const selectedEnergyType = this.currentSound.options[selectedIndex];
        setTimeout(() => {
            this.showEnergyExplanation(selectedEnergyType, isCorrect);
        }, 1500);

        // Verificar game over
        if (this.lives <= 0) {
            setTimeout(() => {
                this.gameOver();
            }, 4000); // Mais tempo para ler a explicação
        }
    }

    updateStats() {
        const currentLevelEl = document.getElementById('currentLevel');
        const currentScoreEl = document.getElementById('currentScore');
        const correctAnswersEl = document.getElementById('correctAnswers');
        const currentLivesEl = document.getElementById('currentLives');
        
        if (currentLevelEl) currentLevelEl.textContent = this.currentLevel;
        if (currentScoreEl) currentScoreEl.textContent = this.score;
        if (correctAnswersEl) correctAnswersEl.textContent = this.correctAnswers;
        if (currentLivesEl) currentLivesEl.textContent = this.lives;
    }

    startTimer() {
        const timerDisplay = document.getElementById('timer');
        if (!timerDisplay) return;

        this.timer = setInterval(() => {
            this.timeLeft--;
            timerDisplay.textContent = `⏰ ${this.timeLeft}s`;

            if (this.timeLeft <= 0) {
                clearInterval(this.timer);
                this.timer = null;
                this.selectAnswer(-1); // Resposta incorreta por tempo esgotado
            }
        }, 1000);
    }

    showEducationalFeedback(isCorrect, questionData) {
        document.getElementById('gameArea').style.display = 'none';
        document.getElementById('feedbackArea').style.display = 'block';
        
        const feedbackIcon = document.getElementById('feedbackIcon');
        const feedbackTitle = document.getElementById('feedbackTitle');
        const feedbackExplanation = document.getElementById('feedbackExplanation');
        
        if (isCorrect) {
            feedbackIcon.textContent = '🎉';
            feedbackTitle.textContent = 'Parabéns! Resposta Correta!';
            feedbackTitle.style.color = '#4CAF50';
        } else {
            feedbackIcon.textContent = '💡';
            feedbackTitle.textContent = 'Vamos Aprender!';
            feedbackTitle.style.color = '#FF9800';
        }
        
        // Mostrar explicação completa e informações educativas
        const correctOption = questionData.options[questionData.correct];
        const fullExplanation = `
            <div style="margin-bottom: 15px;">
                <strong>✅ Resposta Correta:</strong> ${correctOption}
            </div>
            <div style="margin-bottom: 15px;">
                <strong>📚 Explicação:</strong><br>
                ${questionData.explanation}
            </div>
            <div style="background: #f0f8ff; padding: 10px; border-radius: 8px; border-left: 4px solid #2196F3;">
                <strong>🌱 Saiba Mais:</strong><br>
                ${questionData.info}
            </div>
        `;
        
        feedbackExplanation.innerHTML = fullExplanation;
    }

    nextQuestion() {
        // Esconder todas as áreas de feedback e jogo
        document.getElementById('feedbackArea').style.display = 'none';
        document.getElementById('gameArea').style.display = 'none';
        
        // Verificar se completou as questões do nível atual
        if (this.questionsAnsweredInLevel >= this.questionsPerLevel) {
            // Resetar contador e avançar nível
            this.questionsAnsweredInLevel = 0;
            this.currentLevel++;
            
            if (this.currentLevel > this.maxLevel) {
                this.gameComplete();
                return;
            }
            
            // Recuperar uma vida
            this.lives = Math.min(this.lives + 1, 5);
            
            // Mostrar notificação de novo nível
            this.showLevelUpNotification();
            
            setTimeout(() => {
                document.getElementById('gameArea').style.display = 'block';
                this.updateStats();
                this.loadQuestion();
            }, 3000);
        } else {
            // Continuar no mesmo nível
            document.getElementById('gameArea').style.display = 'block';
            this.updateStats();
            this.loadQuestion();
        }
    }



    showEnergyExplanation(energyType, isCorrect) {
        const explanation = this.energyExplanations[energyType];
        if (!explanation) {
            // Fallback para energias não catalogadas
            this.showEducationalFeedback(isCorrect, this.currentSound);
            return;
        }

        const feedbackArea = document.getElementById('feedbackArea');
        if (!feedbackArea) return;

        const resultText = isCorrect ? 'Correto!' : 'Incorreto!';
        const resultColor = isCorrect ? '#4CAF50' : '#f44336';
        const resultIcon = isCorrect ? '✅' : '❌';

        feedbackArea.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <div style="font-size: 48px; margin-bottom: 15px;">${explanation.icon}</div>
                <div style="font-size: 24px; font-weight: bold; color: ${resultColor}; margin-bottom: 15px;">
                    ${resultIcon} ${resultText}
                </div>
                <h3 style="color: #2E7D32; margin-bottom: 15px;">${energyType}</h3>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 10px; margin-bottom: 15px;">
                    <p style="font-size: 16px; line-height: 1.5; margin-bottom: 10px;">
                        <strong>Como funciona:</strong><br>
                        ${explanation.description}
                    </p>
                    <p style="font-size: 14px; color: #666; line-height: 1.4;">
                        <strong>Benefícios:</strong><br>
                        ${explanation.benefits}
                    </p>
                </div>
                ${isCorrect ? 
                    `<div style="background: #e8f5e8; padding: 10px; border-radius: 8px; color: #2E7D32;">
                        <strong>Parabéns!</strong> Você escolheu a energia correta!
                    </div>` : 
                    `<div style="background: #ffeaea; padding: 10px; border-radius: 8px; color: #c62828;">
                        <strong>Não foi dessa vez!</strong> Mas agora você aprendeu sobre ${energyType}!
                    </div>`
                }
                <button onclick="nextQuestion()" style="
                    background: linear-gradient(135deg, #4CAF50, #45a049);
                    color: white;
                    border: none;
                    padding: 12px 24px;
                    border-radius: 25px;
                    font-size: 16px;
                    font-weight: bold;
                    cursor: pointer;
                    margin-top: 20px;
                    box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
                    transition: all 0.3s ease;
                " onmouseover="this.style.transform='translateY(-2px)'" 
                   onmouseout="this.style.transform='translateY(0)'">
                    Próxima Pergunta ➡️
                </button>
            </div>
        `;

        feedbackArea.style.display = 'block';
        document.getElementById('gameArea').style.display = 'none';
    }

    showLevelUpNotification() {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #4CAF50, #45a049);
            color: white;
            padding: 30px;
            border-radius: 15px;
            text-align: center;
            font-size: 24px;
            font-weight: bold;
            box-shadow: 0 8px 32px rgba(0,0,0,0.3);
            z-index: 2000;
            animation: levelUpPulse 3s ease-in-out;
        `;
        
        notification.innerHTML = `
            <div style="font-size: 48px; margin-bottom: 10px;">🎉</div>
            <div>NÍVEL ${this.currentLevel}!</div>
            <div style="font-size: 16px; margin-top: 10px; opacity: 0.9;">
                ${this.getLevelDescription(this.currentLevel)}
            </div>
            <div style="font-size: 14px; margin-top: 10px; opacity: 0.8;">
                +1 Vida Recuperada! ❤️
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    }

    getLevelDescription(level) {
        const descriptions = {
            2: "Biomassa e Energia Solar",
            3: "Energia Eólica Avançada", 
            4: "Energia das Águas",
            5: "Biomassa e Combustão",
            6: "Energia Geotérmica Básica",
            7: "Hidrelétrica Avançada",
            8: "Energia Solar Avançada",
            9: "Integração de Sistemas",
            10: "Futuro das Energias Renováveis"
        };
        return descriptions[level] || "Novo Desafio!";
    }

    gameComplete() {
        document.getElementById('gameArea').style.display = 'none';
        document.getElementById('feedbackArea').style.display = 'none';
        
        // Criar tela de conclusão do jogo
        const completionScreen = document.createElement('div');
        completionScreen.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            z-index: 1000;
        `;
        
        completionScreen.innerHTML = `
            <div style="font-size: 72px; margin-bottom: 20px;">🏆</div>
            <h1 style="font-size: 48px; margin-bottom: 20px;">PARABÉNS!</h1>
            <h2 style="font-size: 24px; margin-bottom: 30px;">Você completou todos os 10 níveis!</h2>
            <div style="background: rgba(255,255,255,0.2); padding: 20px; border-radius: 15px; margin-bottom: 30px;">
                <div style="font-size: 20px; margin-bottom: 10px;">📊 Estatísticas Finais:</div>
                <div>Pontuação Total: ${this.score} pontos</div>
                <div>Respostas Corretas: ${this.correctAnswers}/${this.totalAnswers}</div>
                <div>Taxa de Acerto: ${Math.round((this.correctAnswers/this.totalAnswers)*100)}%</div>
            </div>
            <button onclick="restartGame()" style="
                background: #4CAF50;
                color: white;
                border: none;
                padding: 15px 30px;
                font-size: 18px;
                border-radius: 25px;
                cursor: pointer;
                margin: 10px;
            ">🔄 Jogar Novamente</button>
            <button onclick="goToMenu()" style="
                background: #2196F3;
                color: white;
                border: none;
                padding: 15px 30px;
                font-size: 18px;
                border-radius: 25px;
                cursor: pointer;
                margin: 10px;
            ">🏠 Menu Principal</button>
        `;
        
        document.body.appendChild(completionScreen);
    }

    levelComplete() {
        document.getElementById('gameArea').style.display = 'none';
        document.getElementById('levelCompleteScreen').style.display = 'block';
        
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('finalLevel').textContent = this.currentLevel;
    }

    gameOver() {
        document.getElementById('gameArea').style.display = 'none';
        document.getElementById('feedbackArea').style.display = 'none';
        document.getElementById('gameOverScreen').style.display = 'block';
        
        // Atualizar estatísticas finais
        const gameOverScoreEl = document.getElementById('gameOverScore');
        const gameOverLevelEl = document.getElementById('gameOverLevel');
        
        if (gameOverScoreEl) gameOverScoreEl.textContent = this.score;
        if (gameOverLevelEl) gameOverLevelEl.textContent = this.currentLevel;
    }
}

// Instância global do jogo
let gameInstance;

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    gameInstance = new EcoSonsGame();
    gameInstance.init();
});

// Funções globais chamadas pelos botões onclick no HTML
function nextQuestion() {
    if (gameInstance) {
        gameInstance.nextQuestion();
    }
}

function nextLevel() {
    if (gameInstance) {
        gameInstance.currentLevel++;
        gameInstance.questionsAnsweredInLevel = 0;
        gameInstance.lives = 3; // Restaurar vidas
        document.getElementById('levelCompleteScreen').style.display = 'none';
        document.getElementById('gameArea').style.display = 'block';
        gameInstance.updateStats();
        gameInstance.loadQuestion();
    }
}

function startGame() {
    if (gameInstance) {
        gameInstance.startGame();
    }
}

function restartGame() {
    if (gameInstance) {
        document.getElementById('gameOverScreen').style.display = 'none';
        gameInstance.startGame();
    }
}

function goToMenu() {
    window.location.href = 'games.html';
}

// Botão de voltar usa onclick no HTML
function goBack() {
    window.location.href = 'games.html';
}