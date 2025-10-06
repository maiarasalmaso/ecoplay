// Estado do jogo
let gameState = {
    score: 0,
    currentLevel: 1,
    energySources: [],
    correctMatches: 0,
    totalMatches: 0,
    gameStarted: false,
    isGameActive: false,
    currentDraggedItem: null,
    lives: 3,
    timeLeft: 30,
    timer: null,
    levelTargets: 0,
    levelProgress: 0,
    // Modo Memória: quando ativo, mostrar somente a cor nas zonas
    memoryMode: false
};

// Dados das fontes de energia
const energySources = [
    { id: 'solar', name: 'Energia Solar', color: '#FFD700', icon: '☀️', description: 'Energia do sol' },
    { id: 'wind', name: 'Energia Eólica', color: '#87CEEB', icon: '💨', description: 'Energia do vento' },
    { id: 'hydro', name: 'Energia Hidrelétrica', color: '#4169E1', icon: '💧', description: 'Energia da água' },
    { id: 'bio', name: 'Biomassa', color: '#228B22', icon: '🌱', description: 'Energia de plantas' },
    { id: 'geo', name: 'Energia Geotérmica', color: '#FF6347', icon: '🌋', description: 'Energia da Terra' },
    { id: 'ocean', name: 'Energia Oceânica', color: '#20B2AA', icon: '🌊', description: 'Energia das ondas' }
];

// Configurações dos níveis com objetivos claros e desafios progressivos (10 níveis!)
const levelConfigs = {
    1: {
        timeLimit: 60,
        targetMatches: 5,
        energyTypes: ['solar', 'wind'],
        description: 'INICIANTE: Primeiros Passos',
        objective: 'Combine 5 energias em 60 segundos',
        bonus: 100,
        difficulty: 'Muito Fácil',
        challenge: 'Aprenda as cores básicas'
    },
    2: {
        timeLimit: 55,
        targetMatches: 8,
        energyTypes: ['solar', 'wind'],
        description: 'NOVATO: Ganhando Ritmo',
        objective: 'Combine 8 energias em 55 segundos',
        bonus: 150,
        difficulty: 'Fácil',
        challenge: 'Acelere o ritmo!'
    },
    3: {
        timeLimit: 50,
        targetMatches: 10,
        energyTypes: ['solar', 'wind', 'hydro'],
        description: 'APRENDIZ: Nova Energia',
        objective: 'Combine 10 energias em 50 segundos',
        bonus: 250,
        difficulty: 'Médio',
        challenge: 'Hidrelétrica entra no jogo!'
    },
    4: {
        timeLimit: 45,
        targetMatches: 12,
        energyTypes: ['solar', 'wind', 'hydro'],
        description: 'PRATICANTE: Dominando Três',
        objective: 'Combine 12 energias em 45 segundos',
        bonus: 300,
        difficulty: 'Médio+',
        challenge: 'Menos tempo, mais precisão!'
    },
    5: {
        timeLimit: 42,
        targetMatches: 15,
        energyTypes: ['solar', 'wind', 'hydro', 'geo'],
        description: 'EXPERIENTE: Força da Terra',
        objective: 'Combine 15 energias em 42 segundos',
        bonus: 400,
        difficulty: 'Difícil',
        challenge: 'Geotérmica se junta à batalha!'
    },
    6: {
        timeLimit: 40,
        targetMatches: 18,
        energyTypes: ['solar', 'wind', 'hydro', 'geo'],
        description: 'AVANÇADO: Quatro Elementos',
        objective: 'Combine 18 energias em 40 segundos',
        bonus: 500,
        difficulty: 'Difícil+',
        challenge: 'Domine os quatro elementos!'
    },
    7: {
        timeLimit: 38,
        targetMatches: 20,
        energyTypes: ['solar', 'wind', 'hydro', 'geo', 'ocean'],
        description: 'ESPECIALISTA: Poder Oceânico',
        objective: 'Combine 20 energias em 38 segundos',
        bonus: 600,
        difficulty: 'Muito Difícil',
        challenge: 'O oceano traz novos desafios!'
    },
    8: {
        timeLimit: 35,
        targetMatches: 25,
        energyTypes: ['solar', 'wind', 'hydro', 'geo', 'ocean'],
        description: 'EXPERT: Velocidade Extrema',
        objective: 'Combine 25 energias em 35 segundos',
        bonus: 750,
        difficulty: 'Extremo',
        challenge: 'Velocidade e precisão máximas!'
    },
    9: {
        timeLimit: 32,
        targetMatches: 30,
        energyTypes: ['solar', 'wind', 'hydro', 'geo', 'ocean', 'bio'],
        description: 'MESTRE: Biomassa Suprema',
        objective: 'Combine 30 energias em 32 segundos',
        bonus: 900,
        difficulty: 'INSANO',
        challenge: 'Biomassa completa o arsenal!'
    },
    10: {
        timeLimit: 30,
        targetMatches: 35,
        energyTypes: ['solar', 'wind', 'hydro', 'geo', 'ocean', 'bio'],
        description: 'LENDA: Guardião das Energias',
        objective: 'Combine 35 energias em 30 segundos',
        bonus: 1500,
        difficulty: 'LENDÁRIO',
        challenge: 'Prove que é o verdadeiro Guardião das Energias Renováveis!'
    }
};

// Sons do jogo (usando Web Audio API para sons simples)
const sounds = {
    correct: () => playTone(523.25, 0.2), // C5
    wrong: () => playTone(220, 0.3), // A3
    victory: () => playVictorySound(),
    levelUp: () => playLevelUpSound(),
    gameOver: () => playGameOverSound(),
    drop: () => playTone(440, 0.1), // A4
    pickup: () => playTone(659.25, 0.1) // E5
};

// Função para tocar tons simples
function playTone(frequency, duration) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

// Som de vitória
function playVictorySound() {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((note, index) => {
        setTimeout(() => playTone(note, 0.3), index * 150);
    });
}

// Função para tocar som de level up
function playLevelUpSound() {
    const notes = [440, 523.25, 659.25]; // A4, C5, E5
    
    notes.forEach((frequency, index) => {
        setTimeout(() => {
            playTone(frequency, 0.2);
        }, index * 150);
    });
}

// Função para tocar som de game over
function playGameOverSound() {
    const notes = [220, 196, 174.61]; // A3, G3, F3
    
    notes.forEach((frequency, index) => {
        setTimeout(() => {
            playTone(frequency, 0.4);
        }, index * 300);
    });
}

// Inicializar o jogo
function initGame() {
    console.log('🎮 Inicializando jogo EcoCores');
    
    // Reset completo do estado do jogo
    gameState.isGameActive = true;
    gameState.gameStarted = true;
    gameState.currentLevel = 1;
    gameState.lives = 3;
    gameState.score = 0;
    gameState.correctMatches = 0;
    gameState.levelProgress = 0;
    gameState.errors = 0;
    gameState.combo = 0;
    gameState.consecutiveCorrect = 0;
    gameState.totalMatches = 0;
    gameState.levelStats = [];
    
    // Limpar timers anteriores se existirem
    if (gameState.timer) {
        clearInterval(gameState.timer);
        gameState.timer = null;
    }
    if (gameState.autoAdvanceTimer) {
        clearTimeout(gameState.autoAdvanceTimer);
        gameState.autoAdvanceTimer = null;
    }
    
    // Esconder telas de transição/game over se estiverem visíveis
    const levelTransition = document.getElementById('levelTransition');
    const gameOverScreen = document.getElementById('gameOverScreen');
    const finalVictoryScreen = document.getElementById('finalVictoryScreen');
    
    if (levelTransition) levelTransition.style.display = 'none';
    if (gameOverScreen) gameOverScreen.style.display = 'none';
    if (finalVictoryScreen) finalVictoryScreen.style.display = 'none';
    
    // Configurar nível inicial
    setupLevel(gameState.currentLevel);
    
    // Configurar event listeners (apenas uma vez)
    setupEventListeners();
    
    // Atualizar UI inicial
    updateScore();
    
    console.log('✅ Jogo inicializado com sucesso!');
}

// Configurar nível específico
function setupLevel(level) {
    console.log(`🔧 setupLevel chamado para nível ${level}`);
    
    const config = levelConfigs[level];
    if (!config) {
        console.error(`❌ Configuração não encontrada para nível ${level}`);
        return;
    }
    
    gameState.timeLeft = config.timeLimit;
    gameState.levelTargets = config.targetMatches;
    gameState.levelProgress = 0;
    
    // Debug: Log da configuração do nível
    console.log(`🎮 Configurando nível ${level}: Meta = ${config.targetMatches} combinações`);
    console.log(`📊 Estado inicial: progresso = ${gameState.levelProgress}, meta = ${gameState.levelTargets}`);
    console.log(`⏰ Tempo limite: ${config.timeLimit} segundos`);
    console.log(`🎯 Tipos de energia: ${config.energyTypes.join(', ')}`);
    
    // Limpar timer anterior
    if (gameState.timer) {
        clearInterval(gameState.timer);
        console.log(`🧹 Timer anterior limpo`);
    }
    
    // Criar zonas de cores baseadas no nível
    createColorZones(config.energyTypes);
    console.log(`🎨 Zonas de cores criadas`);
    
    // Criar fontes de energia
    createEnergyItems(config.energyTypes);
    console.log(`⚡ Itens de energia criados`);
    
    // Iniciar timer
    startTimer();
    console.log(`⏱️ Timer iniciado`);
    
    // Atualizar UI
    updateUI();
    console.log(`🖥️ UI atualizada`);
    
    console.log(`✅ setupLevel concluído para nível ${level}`);
}

// Configurar event listeners
function setupEventListeners() {
    console.log('🔧 Configurando event listeners');
    
    // Botão voltar
    const backButton = document.querySelector('.back-button');
    if (backButton) {
        backButton.addEventListener('click', goBack);
    }
    
    // Botão de iniciar jogo (se existir)
    const startButton = document.querySelector('.start-button');
    if (startButton) {
        startButton.addEventListener('click', startGame);
    }
    
    // Botão de continuar (transição de nível)
    const continueButton = document.querySelector('.continue-button');
    if (continueButton) {
        continueButton.addEventListener('click', startNextLevel);
    }
    
    // Botão de reiniciar (game over)
    const restartButton = document.querySelector('.restart-button');
    if (restartButton) {
        restartButton.addEventListener('click', initGame);
    }
    
    // Botão de jogar novamente (vitória final)
    const playAgainButton = document.querySelector('.play-again-button');
    if (playAgainButton) {
        playAgainButton.addEventListener('click', initGame);
    }

    // Toggle de Modo Memória
    const memoryToggle = document.getElementById('memoryModeToggle');
    if (memoryToggle) {
        memoryToggle.addEventListener('change', (e) => {
            gameState.memoryMode = !!e.target.checked;
            // Atualiza zonas de cor conforme o nível atual
            const currentConfig = levelConfigs[gameState.currentLevel];
            const currentEnergyTypes = currentConfig ? currentConfig.energyTypes : [];
            if (currentEnergyTypes.length) {
                createColorZones(currentEnergyTypes);
            }
        });
    }
    
    console.log('✅ Event listeners configurados');
}

// Iniciar o jogo
function startGame() {
    console.log('🚀 Iniciando jogo');
    gameState.gameStarted = true;
    gameState.isGameActive = true;
    gameState.score = 0;
    gameState.correctMatches = 0;
    gameState.currentLevel = 1;
    gameState.lives = 3;
    gameState.levelProgress = 0;
    gameState.levelTargets = 0;

    // Ler estado do Modo Memória ao iniciar
    const memoryToggle = document.getElementById('memoryModeToggle');
    gameState.memoryMode = memoryToggle ? !!memoryToggle.checked : false;
    
    // Esconder instruções e mostrar área do jogo
    document.getElementById('instructionsPanel').style.display = 'none';
    document.getElementById('gameArea').style.display = 'block';
    
    // Configurar primeiro nível
    setupLevel(1);
    
    // Adicionar efeito de partículas
    createParticles();
}

// Criar zonas de cores
function createColorZones(energyTypes) {
    const gameArea = document.getElementById('gameArea');
    const zonesContainer = gameArea.querySelector('.color-zones');
    
    // Limpar zonas existentes
    zonesContainer.innerHTML = '';
    
    energyTypes.forEach(energyId => {
        const energy = energySources.find(e => e.id === energyId);
        if (!energy) return;
        
        const zone = document.createElement('div');
        zone.className = 'color-zone';
        zone.dataset.energyType = energy.id;
        zone.dataset.color = energy.color;
        zone.style.backgroundColor = energy.color;
        
        const zoneContent = document.createElement('div');
        zoneContent.className = 'zone-content';
        
        if (!gameState.memoryMode) {
            zoneContent.innerHTML = `
                <div class="zone-icon">${energy.icon}</div>
                <div class="zone-label">${energy.name}</div>
            `;
        } else {
            // No modo memória, exibimos apenas a cor (sem ícone/label)
            zoneContent.innerHTML = '';
        }
        
        zone.appendChild(zoneContent);
        zonesContainer.appendChild(zone);
        
        // Event listeners para drop
        setupDropZone(zone);
    });
}

// Criar itens de energia
function createEnergyItems(energyTypes) {
    const container = document.getElementById('energySources');
    container.innerHTML = '';
    
    // Marcar tempo de início da pergunta para cálculo de velocidade
    gameState.questionStartTime = Date.now();
    
    // Embaralhar as fontes de energia do nível
    const levelSources = energyTypes.map(id => energySources.find(e => e.id === id)).filter(Boolean);
    const shuffledSources = [...levelSources].sort(() => Math.random() - 0.5);
    
    // Criar itens suficientes para completar o nível
    // Garantir que sempre há pelo menos 1 item de cada tipo disponível no nível
    const itemsToDisplay = [];
    
    // Primeiro, adicionar pelo menos 1 de cada tipo de energia do nível
    levelSources.forEach(source => {
        itemsToDisplay.push(source);
    });
    
    // Depois, adicionar itens extras aleatórios até atingir o número necessário
    const targetMatches = levelConfigs[gameState.currentLevel].targetMatches;
    const itemsNeeded = Math.max(targetMatches, levelSources.length);
    
    while (itemsToDisplay.length < itemsNeeded) {
        const randomSource = shuffledSources[Math.floor(Math.random() * shuffledSources.length)];
        itemsToDisplay.push(randomSource);
    }
    
    // Embaralhar a lista final
    itemsToDisplay.sort(() => Math.random() - 0.5);
    
    itemsToDisplay.forEach((source, index) => {
        const energyItem = document.createElement('div');
        energyItem.className = 'energy-item';
        energyItem.draggable = true;
        energyItem.dataset.energy = source.id;
        energyItem.dataset.color = source.color;
        energyItem.style.animationDelay = `${index * 0.1}s`;
        
        // Adicionar indicador de velocidade em níveis altos
        let speedIndicator = '';
        if (gameState.currentLevel >= 3) {
            speedIndicator = '<div class="speed-indicator">⚡</div>';
        }
        
        energyItem.innerHTML = `
            <div class="energy-icon">${source.icon}</div>
            <div class="energy-label">${source.name}</div>
            ${speedIndicator}
        `;
        
        // Event listeners para drag and drop
        energyItem.addEventListener('dragstart', handleDragStart);
        energyItem.addEventListener('dragend', handleDragEnd);
        
        // Event listeners para touch (mobile)
        energyItem.addEventListener('touchstart', handleTouchStart, { passive: false });
        energyItem.addEventListener('touchmove', handleTouchMove, { passive: false });
        energyItem.addEventListener('touchend', handleTouchEnd, { passive: false });
        
        container.appendChild(energyItem);
    });
}

// Configurar zona de drop
function setupDropZone(zone) {
    zone.addEventListener('dragover', allowDrop);
    zone.addEventListener('dragleave', (e) => {
        e.currentTarget.classList.remove('drag-over');
    });
    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
        
        const energyType = e.dataTransfer.getData('text/plain');
        const energyColor = e.dataTransfer.getData('color');
        const zoneColor = e.currentTarget.dataset.color;
        
        // Encontrar o elemento arrastado
        const draggedElement = document.querySelector(`[data-energy="${energyType}"]`);
        
        handleDrop(energyColor, zoneColor, draggedElement);
    });
}

// Handlers para drag and drop
function handleDragStart(e) {
    console.log('🎯 Iniciando arraste:', e.target.dataset.energy);
    e.target.classList.add('dragging');
    e.dataTransfer.setData('text/plain', e.target.dataset.energy);
    e.dataTransfer.setData('color', e.target.dataset.color);
    sounds.pickup();
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
}

// Handlers para touch (mobile)
let touchItem = null;
let touchOffset = { x: 0, y: 0 };

function handleTouchStart(e) {
    e.preventDefault();
    touchItem = e.target.closest('.energy-item');
    if (touchItem) {
        const touch = e.touches[0];
        const rect = touchItem.getBoundingClientRect();
        touchOffset.x = touch.clientX - rect.left;
        touchOffset.y = touch.clientY - rect.top;
        touchItem.classList.add('dragging');
        sounds.pickup();
    }
}

function handleTouchMove(e) {
    e.preventDefault();
    if (touchItem) {
        const touch = e.touches[0];
        touchItem.style.position = 'fixed';
        touchItem.style.left = (touch.clientX - touchOffset.x) + 'px';
        touchItem.style.top = (touch.clientY - touchOffset.y) + 'px';
        touchItem.style.zIndex = '1000';
        touchItem.style.pointerEvents = 'none';
    }
}

function handleTouchEnd(e) {
    e.preventDefault();
    if (touchItem) {
        const touch = e.changedTouches[0];
        const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
        const dropZone = elementBelow?.closest('.color-zone');
        
        if (dropZone) {
            const energyColor = touchItem.dataset.color;
            const zoneColor = dropZone.dataset.color;
            handleDrop(energyColor, zoneColor, touchItem);
        }
        
        // Reset do item
        touchItem.style.position = '';
        touchItem.style.left = '';
        touchItem.style.top = '';
        touchItem.style.zIndex = '';
        touchItem.style.pointerEvents = '';
        touchItem.classList.remove('dragging');
        touchItem = null;
    }
}

// Permitir drop
function allowDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

// Remover efeito visual quando sair da zona
document.querySelectorAll('.color-zone').forEach(zone => {
    zone.addEventListener('dragleave', (e) => {
        e.currentTarget.classList.remove('drag-over');
    });
    
    zone.addEventListener('dragover', allowDrop);
    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
        
        const energyType = e.dataTransfer.getData('text/plain');
        const energyColor = e.dataTransfer.getData('color');
        const zoneColor = e.currentTarget.dataset.color;
        
        // Encontrar o elemento arrastado
        const draggedElement = document.querySelector(`[data-energy="${energyType}"]`);
        
        handleDrop(energyColor, zoneColor, draggedElement);
    });
});

// Processar drop
function handleDrop(energyColor, zoneColor, draggedElement) {
    console.log(`🎯 Drop: ${energyColor} -> ${zoneColor}`);
    
    const isCorrect = energyColor === zoneColor;
    
    if (isCorrect) {
        handleCorrectMatch(draggedElement);
    } else {
        handleIncorrectMatch(draggedElement);
    }
}

// Processar acerto
function handleCorrectMatch(element) {
    console.log('✅ Acerto!');
    
    gameState.correctMatches++;
    
    // Sistema de combo e multiplicadores
    gameState.combo = (gameState.combo || 0) + 1;
    gameState.consecutiveCorrect = (gameState.consecutiveCorrect || 0) + 1;
    
    // Calcular pontuação com multiplicadores
    let basePoints = 100;
    let multiplier = 1;
    
    // Multiplicador por combo (máximo 3x)
    if (gameState.combo >= 10) {
        multiplier = 3;
    } else if (gameState.combo >= 5) {
        multiplier = 2;
    } else if (gameState.combo >= 3) {
        multiplier = 1.5;
    }
    
    // Bônus por velocidade (resposta rápida)
    const responseTime = Date.now() - (gameState.questionStartTime || Date.now());
    let speedBonus = 0;
    if (responseTime < 2000) { // Menos de 2 segundos
        speedBonus = Math.max(50, 100 - Math.floor(responseTime / 20));
    }
    
    // Bônus por nível (níveis mais altos valem mais)
    const levelBonus = gameState.currentLevel * 10;
    
    const totalPoints = Math.floor((basePoints + speedBonus + levelBonus) * multiplier);
    gameState.score += totalPoints;
    
    // Tocar som de acerto (com variação por combo)
    if (gameState.combo >= 5) {
        sounds.levelUp(); // Som especial para combo alto
    } else {
        sounds.correct();
    }
    
    // Feedback de pontuação com detalhes
    let feedbackText = `+${totalPoints} pontos!`;
    if (multiplier > 1) {
        feedbackText += ` (${multiplier}x combo!)`;
    }
    if (speedBonus > 0) {
        feedbackText += ` ⚡ Rápido!`;
    }
    
    showFeedback(feedbackText, 'correct');
    
    // Mostrar combo visual
    if (gameState.combo >= 3) {
        showComboFeedback(gameState.combo);
    }
    
    // Remover elemento
    element.style.animation = 'bounceOut 0.5s ease-in forwards';
    setTimeout(() => {
        element.remove();
        gameState.levelProgress++;
        updateScore();
        
        // Debug: Log do progresso
        console.log(`🎯 Progresso: ${gameState.levelProgress}/${gameState.levelTargets} (Nível ${gameState.currentLevel})`);
        
        // Verificar se completou o nível - verificação mais robusta
        const currentConfig = levelConfigs[gameState.currentLevel];
        const targetMatches = currentConfig ? currentConfig.targetMatches : gameState.levelTargets;
        
        if (gameState.levelProgress >= targetMatches) {
            console.log(`✅ Nível ${gameState.currentLevel} completado! Progresso: ${gameState.levelProgress}/${targetMatches}`);
            console.log(`🚀 Iniciando transição em 500ms...`);
            setTimeout(() => {
                console.log(`🎉 Executando completeLevel() agora!`);
                completeLevel();
            }, 500);
        } else {
            console.log(`⏳ Ainda faltam ${targetMatches - gameState.levelProgress} combinações para completar o nível`);
        }
    }, 500);
    
    // Criar partículas de celebração
    createCelebrationParticles(element);
}

// Completar nível
function completeLevel() {
    console.log(`🎉 FUNÇÃO completeLevel() EXECUTADA! Nível ${gameState.currentLevel} completado!`);
    
    // Limpar timer
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    // Calcular bônus baseado na performance
    const config = levelConfigs[gameState.currentLevel];
    let bonus = config.bonus;
    
    // Bônus por tempo restante (10 pontos por segundo)
    const timeBonus = gameState.timeLeft * 10;
    
    // Bônus por precisão (sem erros = 50% extra)
    const precisionBonus = gameState.errors === 0 ? Math.floor(bonus * 0.5) : 0;
    
    const totalBonus = bonus + timeBonus + precisionBonus;
    gameState.score += totalBonus;
    
    // Registrar estatísticas do nível
    gameState.levelStats = gameState.levelStats || [];
    gameState.levelStats[gameState.currentLevel] = {
        completed: true,
        timeUsed: config.timeLimit - gameState.timeLeft,
        errors: gameState.errors || 0,
        bonus: totalBonus,
        matches: gameState.correctMatches
    };
    
    // Tocar som de nível completado
    sounds.levelUp();
    showFeedback(`🎉 Nível ${gameState.currentLevel} Completo! +${totalBonus} pontos!`, 'level-complete');
    
    updateScore();
    
    // Verificar se é o último nível (VITÓRIA FINAL!)
    if (gameState.currentLevel >= 10) {
        setTimeout(() => {
            showFinalVictory();
        }, 1000);
    } else {
        // Mostrar transição com timer automático
        setTimeout(() => {
            showLevelTransitionWithAutoAdvance();
        }, 1000);
    }
}

// Game Over
function gameOver() {
    clearInterval(gameState.timer);
    gameState.isGameActive = false;
    sounds.gameOver();
    
    setTimeout(() => showGameOver(), 1000);
}

// Processar erro
function handleIncorrectMatch(element) {
    console.log('❌ Erro!');
    sounds.wrong();
    
    // Incrementar contador de erros
    gameState.errors = (gameState.errors || 0) + 1;
    
    // Quebrar combo
    gameState.combo = 0;
    gameState.consecutiveCorrect = 0;
    
    // Feedback visual melhorado
    showFeedback('❌ Tente novamente! Combo perdido!', 'incorrect');
    
    // Animação de erro
    element.style.animation = 'shake 0.5s ease-in-out';
    setTimeout(() => {
        element.style.animation = '';
    }, 500);
    
    // Penalidade de tempo progressiva baseada no nível
    const timePenalty = Math.min(5, 2 + gameState.currentLevel);
    gameState.timeLeft = Math.max(0, gameState.timeLeft - timePenalty);
    
    // Mostrar penalidade de tempo
    showFeedback(`-${timePenalty}s tempo`, 'time-penalty');
    
    updateTimerDisplay();
}

// Mostrar feedback
function showFeedback(message, type) {
    const feedbackArea = document.getElementById('feedbackArea');
    const feedbackElement = document.createElement('div');
    feedbackElement.className = `feedback-message ${type}`;
    feedbackElement.textContent = message;
    
    feedbackArea.appendChild(feedbackElement);
    
    setTimeout(() => {
        feedbackElement.remove();
    }, type === 'time-penalty' ? 1500 : 1000);
}

// Mostrar feedback de combo
function showComboFeedback(combo) {
    const feedbackArea = document.getElementById('feedbackArea');
    const comboElement = document.createElement('div');
    comboElement.className = 'combo-feedback';
    
    let comboMessage = '';
    let comboEmoji = '';
    
    if (combo >= 10) {
        comboMessage = 'COMBO INCRÍVEL!';
        comboEmoji = '🔥🔥🔥';
    } else if (combo >= 7) {
        comboMessage = 'COMBO FANTÁSTICO!';
        comboEmoji = '🔥🔥';
    } else if (combo >= 5) {
        comboMessage = 'COMBO EXCELENTE!';
        comboEmoji = '🔥';
    } else if (combo >= 3) {
        comboMessage = 'COMBO!';
        comboEmoji = '⚡';
    }
    
    comboElement.innerHTML = `
        <div class="combo-text">${comboMessage}</div>
        <div class="combo-count">${combo}x ${comboEmoji}</div>
    `;
    
    feedbackArea.appendChild(comboElement);
    
    setTimeout(() => {
        comboElement.remove();
    }, 2000);
}

// Iniciar timer do nível
function startTimer() {
    gameState.timer = setInterval(() => {
        gameState.timeLeft--;
        updateTimerDisplay();
        
        // Aviso quando restam 10 segundos
        if (gameState.timeLeft === 10) {
            const timerElement = document.querySelector('.timer-display');
            if (timerElement) {
                timerElement.classList.add('warning');
            }
        }
        
        // Tempo esgotado
        if (gameState.timeLeft <= 0) {
            clearInterval(gameState.timer);
            loseLife();
        }
    }, 1000);
}

// Atualizar display do timer
function updateTimerDisplay() {
    const timerElement = document.getElementById('timerValue');
    if (timerElement) {
        timerElement.textContent = gameState.timeLeft;
    }
}

// Perder uma vida
function loseLife() {
    gameState.lives--;
    sounds.wrong();
    
    if (gameState.lives <= 0) {
        gameOver();
    } else {
        // Resetar nível atual
        setupLevel(gameState.currentLevel);
        showLifeLostFeedback();
    }
    
    updateUI();
}

// Mostrar feedback de vida perdida
function showLifeLostFeedback() {
    createParticles(document.querySelector('.game-container'), '💔', '#ff6b6b');
    
    // Flash vermelho na tela
    document.body.style.background = 'rgba(255, 107, 107, 0.3)';
    setTimeout(() => {
        document.body.style.background = '';
    }, 200);
}

// Atualizar toda a UI
function updateUI() {
    updateScore();
    updateLivesDisplay();
    updateLevelDisplay();
    updateTimerDisplay();
    updateComboDisplay();
    updateStatsDisplay();
}

// Atualizar display de combo
function updateComboDisplay() {
    let comboElement = document.getElementById('combo-display');
    
    if (!comboElement) {
        // Criar elemento de combo se não existir
        comboElement = document.createElement('div');
        comboElement.id = 'combo-display';
        comboElement.className = 'combo-display';
        
        const gameInfo = document.querySelector('.game-info');
        if (gameInfo) {
            gameInfo.appendChild(comboElement);
        }
    }
    
    const combo = gameState.combo || 0;
    
    if (combo >= 3) {
        comboElement.style.display = 'block';
        
        let multiplier = 1;
        if (combo >= 10) multiplier = 3;
        else if (combo >= 5) multiplier = 2;
        else if (combo >= 3) multiplier = 1.5;
        
        comboElement.innerHTML = `
            <div class="combo-label">COMBO</div>
            <div class="combo-value">${combo}x</div>
            <div class="multiplier-label">${multiplier}x pontos</div>
        `;
        
        // Adicionar classe de animação baseada no combo
        comboElement.className = 'combo-display';
        if (combo >= 10) comboElement.classList.add('combo-epic');
        else if (combo >= 5) comboElement.classList.add('combo-great');
        else comboElement.classList.add('combo-good');
        
    } else {
        comboElement.style.display = 'none';
    }
}

// Atualizar display de estatísticas
function updateStatsDisplay() {
    let statsElement = document.getElementById('stats-display');
    
    if (!statsElement) {
        // Criar elemento de estatísticas se não existir
        statsElement = document.createElement('div');
        statsElement.id = 'stats-display';
        statsElement.className = 'stats-display';
        
        const gameInfo = document.querySelector('.game-info');
        if (gameInfo) {
            gameInfo.appendChild(statsElement);
        }
    }
    
    const totalAttempts = gameState.correctMatches + (gameState.errors || 0);
    const accuracy = totalAttempts > 0 ? Math.round((gameState.correctMatches / totalAttempts) * 100) : 100;
    
    statsElement.innerHTML = `
        <div class="stat-item">
            <span class="stat-icon">🎯</span>
            <span class="stat-value">${accuracy}%</span>
            <span class="stat-label">Precisão</span>
        </div>
        <div class="stat-item">
            <span class="stat-icon">⚡</span>
            <span class="stat-value">${gameState.errors || 0}</span>
            <span class="stat-label">Erros</span>
        </div>
    `;
}

// Atualizar pontuação
function updateScore() {
    const scoreElement = document.getElementById('scoreValue');
    if (scoreElement) {
        scoreElement.textContent = gameState.score;
    }
}

// Atualizar display de vidas
function updateLivesDisplay() {
    const livesElement = document.getElementById('livesValue');
    if (livesElement) {
        const hearts = '❤️'.repeat(gameState.lives) + '🖤'.repeat(3 - gameState.lives);
        livesElement.textContent = hearts;
    }
}

// Atualizar display do nível
function updateLevelDisplay() {
    const levelElement = document.getElementById('levelValue');
    if (levelElement) {
        levelElement.textContent = gameState.currentLevel;
    }
}

// Mostrar transição de nível
// Função original de transição (sem timer automático)
function showLevelTransition() {
    console.log(`🎯 Transição para nível ${gameState.currentLevel + 1}`);
    
    const config = levelConfigs[gameState.currentLevel];
    const nextConfig = levelConfigs[gameState.currentLevel + 1];
    const currentStats = gameState.levelStats[gameState.currentLevel];
    
    // Calcular performance do nível anterior
    const performance = calculateLevelPerformance(currentStats);
    
    // Atualizar informações da transição
    document.getElementById('completedLevel').textContent = gameState.currentLevel;
    document.getElementById('levelBonus').textContent = config.bonus;
    
    if (nextConfig) {
        document.getElementById('nextLevelNumber').textContent = gameState.currentLevel + 1;
        document.getElementById('nextLevelDescription').textContent = nextConfig.description;
    }
    
    // Adicionar informações de performance se existir container
    const performanceContainer = document.getElementById('levelPerformance');
    if (performanceContainer) {
        performanceContainer.innerHTML = `
            <div class="level-performance">
                <h3>📊 Performance do Nível</h3>
                <div class="performance-grid">
                    <div class="performance-item">
                        <div class="performance-icon">${performance.timeIcon}</div>
                        <div class="performance-label">Tempo</div>
                        <div class="performance-value">${performance.timeText}</div>
                    </div>
                    <div class="performance-item">
                        <div class="performance-icon">${performance.accuracyIcon}</div>
                        <div class="performance-label">Precisão</div>
                        <div class="performance-value">${performance.accuracyText}</div>
                    </div>
                    <div class="performance-item">
                        <div class="performance-icon">${performance.bonusIcon}</div>
                        <div class="performance-label">Bônus</div>
                        <div class="performance-value">+${currentStats.bonus}</div>
                    </div>
                </div>
                <div class="performance-rating">
                    <span class="rating-label">Avaliação:</span>
                    <span class="rating-value ${performance.ratingClass}">${performance.rating}</span>
                </div>
            </div>
        `;
    }
    
    // Adicionar barra de progresso se existir container
    const progressContainer = document.getElementById('levelProgress');
    if (progressContainer) {
        progressContainer.innerHTML = `
            <div class="progress-overview">
                <h4>🏆 Progresso Geral</h4>
                <div class="overall-progress">
                    <div class="progress-bar-container">
                        <div class="progress-bar" style="width: ${(gameState.currentLevel / 5) * 100}%"></div>
                        <div class="progress-text">${gameState.currentLevel}/5 Níveis</div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Mostrar tela de transição
    document.getElementById('levelTransition').style.display = 'flex';
    
    // Efeitos visuais baseados na performance
    if (performance.rating === 'Perfeito') {
        createVictoryParticles();
        setTimeout(() => createVictoryParticles(), 500);
    } else {
        createParticles(document.querySelector('.level-transition'), '⭐', '#ffd700');
    }
}

// Nova função com timer automático
function showLevelTransitionWithAutoAdvance() {
    // Primeiro mostrar a transição normal
    showLevelTransition();
    
    // Adicionar timer automático de 3 segundos
    let countdown = 3;
    gameState.autoAdvanceTimer = null;
    
    // Atualizar o botão para mostrar o countdown
    const continueButton = document.querySelector('.continue-button');
    if (continueButton) {
        const originalText = continueButton.textContent;
        
        // Função para atualizar o countdown
        const updateCountdown = () => {
            if (countdown > 0) {
                continueButton.textContent = `Próximo nível em ${countdown}s (ou clique aqui)`;
                countdown--;
                gameState.autoAdvanceTimer = setTimeout(updateCountdown, 1000);
            } else {
                // Avançar automaticamente
                startNextLevel();
            }
        };
        
        // Iniciar countdown
        updateCountdown();
        
        // Permitir que o jogador clique para pular imediatamente
        const skipHandler = () => {
            if (gameState.autoAdvanceTimer) {
                clearTimeout(gameState.autoAdvanceTimer);
                gameState.autoAdvanceTimer = null;
            }
            continueButton.textContent = originalText;
            continueButton.removeEventListener('click', skipHandler);
            startNextLevel();
        };
        
        // Remover event listener anterior e adicionar o novo
        continueButton.removeEventListener('click', startNextLevel);
        continueButton.addEventListener('click', skipHandler);
    }
}

// Calcular performance do nível
function calculateLevelPerformance(stats) {
    if (!stats) return { 
        rating: 'Bom', 
        ratingClass: 'good',
        timeIcon: '⏱️',
        timeText: 'N/A',
        accuracyIcon: '🎯',
        accuracyText: 'N/A',
        bonusIcon: '💰'
    };
    
    const config = levelConfigs[gameState.currentLevel];
    const timeUsed = stats.timeUsed;
    const timeLimit = config.timeLimit;
    const errors = stats.errors;
    
    // Avaliação de tempo
    let timeIcon = '⏱️';
    let timeText = `${timeUsed}s`;
    if (timeUsed <= timeLimit * 0.5) {
        timeIcon = '⚡';
        timeText += ' (Muito Rápido!)';
    } else if (timeUsed <= timeLimit * 0.75) {
        timeIcon = '🏃';
        timeText += ' (Rápido)';
    }
    
    // Avaliação de precisão
    let accuracyIcon = '🎯';
    let accuracyText = errors === 0 ? '100%' : `${Math.round((stats.matches / (stats.matches + errors)) * 100)}%`;
    if (errors === 0) {
        accuracyIcon = '🎯';
        accuracyText += ' (Perfeito!)';
    } else if (errors <= 2) {
        accuracyIcon = '👍';
        accuracyText += ' (Excelente)';
    }
    
    // Avaliação geral
    let rating = 'Bom';
    let ratingClass = 'good';
    let bonusIcon = '💰';
    
    if (errors === 0 && timeUsed <= timeLimit * 0.6) {
        rating = 'Perfeito';
        ratingClass = 'perfect';
        bonusIcon = '💎';
    } else if (errors <= 1 && timeUsed <= timeLimit * 0.75) {
        rating = 'Excelente';
        ratingClass = 'excellent';
        bonusIcon = '🏆';
    } else if (errors <= 3) {
        rating = 'Muito Bom';
        ratingClass = 'very-good';
        bonusIcon = '⭐';
    }
    
    return {
        timeIcon, timeText,
        accuracyIcon, accuracyText,
        bonusIcon,
        rating, ratingClass
    };
}

// Continuar para próximo nível
function startNextLevel() {
    console.log(`🚀 Iniciando próximo nível: ${gameState.currentLevel + 1}`);
    
    // Esconder tela de transição
    document.getElementById('levelTransition').style.display = 'none';
    
    // Avançar para próximo nível
    gameState.currentLevel++;
    
    // Resetar estado do nível
    gameState.errors = 0;
    gameState.correctMatches = 0;
    gameState.levelProgress = 0;
    gameState.isGameActive = true;
    
    // Limpar timers anteriores
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    if (gameState.autoAdvanceTimer) {
        clearTimeout(gameState.autoAdvanceTimer);
        gameState.autoAdvanceTimer = null;
    }
    
    // Configurar novo nível
    setupLevel(gameState.currentLevel);
    
    console.log(`✅ Nível ${gameState.currentLevel} configurado e iniciado!`);
}

// Mostrar tela de game over melhorada
function showGameOver() {
    // Calcular estatísticas do game over
    const totalErrors = gameState.errors || 0;
    const accuracy = gameState.correctMatches > 0 ? 
        Math.round((gameState.correctMatches / (gameState.correctMatches + totalErrors)) * 100) : 0;
    
    // Determinar mensagem motivacional baseada na performance
    let motivationalMessage = "";
    if (gameState.currentLevel >= 8) {
        motivationalMessage = "👑 Incrível! Você é quase uma lenda!";
    } else if (gameState.currentLevel >= 6) {
        motivationalMessage = "🔥 Fantástico! Você domina as energias!";
    } else if (gameState.currentLevel >= 4) {
        motivationalMessage = "⚡ Excelente progresso! Continue assim!";
    } else if (gameState.currentLevel >= 2) {
        motivationalMessage = "💪 Boa tentativa! Você está evoluindo!";
    } else {
        motivationalMessage = "🌱 Todo mestre começou como iniciante!";
    }
    
    // Atualizar estatísticas finais
    const finalLevelElement = document.getElementById('finalLevel');
    const gameOverScoreElement = document.getElementById('gameOverScore');
    const totalCorrectElement = document.getElementById('totalCorrect');
    
    if (finalLevelElement) finalLevelElement.textContent = gameState.currentLevel;
    if (gameOverScoreElement) gameOverScoreElement.textContent = gameState.score;
    if (totalCorrectElement) totalCorrectElement.textContent = gameState.correctMatches;
    
    // Adicionar estatísticas extras se existir container
    const extraStatsElement = document.getElementById('gameOverExtraStats');
    if (extraStatsElement) {
        extraStatsElement.innerHTML = `
            <div class="game-over-stats">
                <div class="stat-row">
                    <span>Precisão:</span>
                    <span>${accuracy}%</span>
                </div>
                <div class="stat-row">
                    <span>Erros:</span>
                    <span>${totalErrors}</span>
                </div>
                <div class="motivational-message">
                    ${motivationalMessage}
                </div>
            </div>
        `;
    }
    
    // Mostrar tela de game over
    const gameOverScreen = document.getElementById('gameOverScreen');
    if (gameOverScreen) {
        gameOverScreen.style.display = 'flex';
    }
    
    // Efeito de partículas melancólicas
    createParticles();
}

// Mostrar tela de vitória final com estatísticas
function showFinalVictory() {
    console.log('🏆 Vitória Final!');
    sounds.victory();
    
    // Calcular estatísticas finais
    const totalTime = gameState.levelStats ? 
        gameState.levelStats.reduce((sum, stat) => sum + (stat ? stat.timeUsed : 0), 0) : 0;
    const totalErrors = gameState.levelStats ? 
        gameState.levelStats.reduce((sum, stat) => sum + (stat ? stat.errors : 0), 0) : 0;
    const totalMatches = gameState.levelStats ? 
        gameState.levelStats.reduce((sum, stat) => sum + (stat ? stat.matches : 0), 0) : 0;
    
    // Determinar classificação
    let rank = "Iniciante";
    let rankEmoji = "🌱";
    if (gameState.score >= 15000) {
        rank = "Lenda das Energias";
        rankEmoji = "👑";
    } else if (gameState.score >= 12000) {
        rank = "Guardião Supremo";
        rankEmoji = "⚡";
    } else if (gameState.score >= 9000) {
        rank = "Mestre da Energia";
        rankEmoji = "🔥";
    } else if (gameState.score >= 6000) {
        rank = "Especialista";
        rankEmoji = "💫";
    } else if (gameState.score >= 3000) {
        rank = "Avançado";
        rankEmoji = "⭐";
    } else if (gameState.score >= 1500) {
        rank = "Intermediário";
        rankEmoji = "🌟";
    }
    
    const victoryScreen = document.getElementById('victoryScreen');
    const finalScore = document.getElementById('finalScore');
    
    // Atualizar conteúdo da tela de vitória
    finalScore.textContent = gameState.score;
    
    // Adicionar estatísticas detalhadas se existir container
    const statsContainer = document.getElementById('victoryStats');
    if (statsContainer) {
        statsContainer.innerHTML = `
            <div class="rank-display">
                <h3>${rankEmoji} ${rank} ${rankEmoji}</h3>
            </div>
            
            <div class="final-stats">
                <h4>📊 Estatísticas Finais</h4>
                <div class="stats-grid">
                    <div class="stat-item">
                        <span class="stat-label">Pontuação Total:</span>
                        <span class="stat-value">${gameState.score.toLocaleString()}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Níveis Completados:</span>
                        <span class="stat-value">10/10 ✅</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Combinações Corretas:</span>
                        <span class="stat-value">${totalMatches}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Tempo Total:</span>
                        <span class="stat-value">${Math.floor(totalTime / 60)}:${(totalTime % 60).toString().padStart(2, '0')}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Precisão:</span>
                        <span class="stat-value">${totalErrors === 0 ? '100%' : Math.round((totalMatches / (totalMatches + totalErrors)) * 100) + '%'}</span>
                    </div>
                </div>
            </div>
        `;
    }
    
    victoryScreen.style.display = 'flex';
    
    // Criar chuva de partículas épica
    createVictoryParticles();
    setTimeout(() => createVictoryParticles(), 1000);
    setTimeout(() => createVictoryParticles(), 2000);
    
    // Efeito de partículas de celebração
    createParticles();
}

// Reiniciar jogo
function resetGame() {
    console.log('🔄 Reiniciando jogo...');
    
    // Limpar timer
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    // Limpar timer de avanço automático
    if (gameState.autoAdvanceTimer) {
        clearTimeout(gameState.autoAdvanceTimer);
        gameState.autoAdvanceTimer = null;
    }
    
    // Reset completo do estado
    gameState.score = 0;
    gameState.correctMatches = 0;
    gameState.levelProgress = 0;
    gameState.currentLevel = 1;
    gameState.lives = 3;
    gameState.timeLeft = levelConfigs[1].timeLimit;
    gameState.gameStarted = false;
    gameState.isGameActive = false;
    gameState.errors = 0;
    gameState.levelStats = [];
    gameState.currentTarget = null;
    
    // Esconder todas as telas
    const victoryScreen = document.getElementById('victoryScreen');
    const gameOverScreen = document.getElementById('gameOverScreen');
    const levelTransition = document.getElementById('levelTransition');
    
    if (victoryScreen) victoryScreen.style.display = 'none';
    if (gameOverScreen) gameOverScreen.style.display = 'none';
    if (levelTransition) levelTransition.style.display = 'none';
    
    // Mostrar instruções novamente
    const instructionsPanel = document.getElementById('instructionsPanel');
    const gameArea = document.getElementById('gameArea');
    
    if (instructionsPanel) instructionsPanel.style.display = 'block';
    if (gameArea) gameArea.style.display = 'none';
    
    // Limpar área de fontes de energia
    const energyContainer = document.getElementById('energySources');
    if (energyContainer) {
        energyContainer.innerHTML = '';
    }
    
    // Limpar zonas de cores
    const zonesContainer = document.querySelector('.color-zones');
    if (zonesContainer) {
        zonesContainer.innerHTML = '';
    }
    
    // Remover classe de warning do timer
    const timerElement = document.querySelector('.timer-display');
    if (timerElement) {
        timerElement.classList.remove('warning');
    }
    
    // Limpar partículas
    const particlesContainer = document.getElementById('particlesContainer');
    if (particlesContainer) {
        particlesContainer.innerHTML = '';
    }
    
    updateUI();
    
    console.log('✅ Jogo reiniciado com sucesso!');
}

// Ir para o menu
function goToMenu() {
    console.log('📋 Voltando ao menu');
    window.location.href = 'games.html';
}

// Voltar
function goBack() {
    console.log('⬅️ Voltando');
    window.location.href = 'games.html';
}

// Criar partículas
function createParticles() {
    const container = document.getElementById('particlesContainer');
    
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.background = getRandomColor();
            
            container.appendChild(particle);
            
            setTimeout(() => {
                particle.remove();
            }, 2000);
        }, i * 100);
    }
}

// Criar partículas de celebração
function createCelebrationParticles(element) {
    const rect = element.getBoundingClientRect();
    const container = document.getElementById('particlesContainer');
    
    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = (rect.left + rect.width / 2) + 'px';
        particle.style.top = (rect.top + rect.height / 2) + 'px';
        particle.style.background = getRandomColor();
        
        // Movimento aleatório
        const angle = (Math.PI * 2 * i) / 15;
        const velocity = 50 + Math.random() * 50;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        particle.style.setProperty('--vx', vx + 'px');
        particle.style.setProperty('--vy', vy + 'px');
        
        container.appendChild(particle);
        
        setTimeout(() => {
            particle.remove();
        }, 1000);
    }
}



// Criar partículas de vitória
function createVictoryParticles() {
    const container = document.getElementById('particlesContainer');
    
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = '100%';
            particle.style.background = getRandomColor();
            particle.style.animation = 'particleFloat 3s ease-out forwards';
            
            container.appendChild(particle);
            
            setTimeout(() => {
                particle.remove();
            }, 3000);
        }, i * 50);
    }
}

// Obter cor aleatória
function getRandomColor() {
    const colors = ['#ffd700', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7'];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Adicionar animação de shake ao CSS dinamicamente
const shakeAnimation = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
}

@keyframes bounceOut {
    0% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.2); opacity: 0.8; }
    100% { transform: scale(0); opacity: 0; }
}
`;

// Adicionar estilos dinâmicos
const style = document.createElement('style');
style.textContent = shakeAnimation;
document.head.appendChild(style);

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', initGame);

// Prevenir comportamento padrão de drag em imagens
document.addEventListener('dragstart', (e) => {
    if (e.target.tagName === 'IMG') {
        e.preventDefault();
    }
});

// Log de inicialização
console.log('🌈 EcoCores - Jogo carregado!');
console.log('🎯 Objetivo: Arraste cada fonte de energia para sua cor correspondente');
console.log('🏆 Pontuação: 100 pontos por acerto');
console.log('🎮 Controles: Arraste e solte ou toque e arraste (mobile)');