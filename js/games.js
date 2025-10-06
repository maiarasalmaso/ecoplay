// Games Explorer JavaScript - Sistema completo de exploração de jogos

// Array de jogos
const allGames = [
    {
        id: 'ecomemory',
        title: '🧠 EcoMemory',
        description: 'Jogo da memória sobre energia renovável com cartas especiais, sons e quizzes educativos!',
        icon: '🧠',
        difficulty: 'Fácil',
        category: 'puzzle',
        url: 'memory-game.html',
        featured: true
    },
    {
        id: 'eco-swipe',
        title: '♻️ EcoSwipe',
        description: 'Classifique energias renováveis (esquerda) e não renováveis (direita) com swipe intuitivo e acessível!',
        icon: '♻️',
        difficulty: 'Fácil',
        category: 'educativo',
        url: 'eco-swipe.html',
        featured: true
    },
    {
        id: 'eco-garden',
        title: '🌱 EcoPlanta',
        description: 'Cuide do seu jardim virtual! Plante, regue e colha diferentes plantas enquanto aprende sobre a natureza!',
        icon: '🌱',
        difficulty: 'Fácil',
        category: 'simulacao',
        url: 'eco-garden.html',
        featured: true
    },
    {
        id: 'eco-match',
        title: '⚡ EcoMatch',
        description: 'Conecte as energias renováveis aos lugares certos! Arraste e solte para aprender sobre energia limpa!',
        icon: '⚡',
        difficulty: 'Fácil',
        category: 'educativo',
        url: 'eco-match.html',
        featured: true
    },
    {
        id: 'energia-renovavel',
        title: '🦸 Eco Hero',
        description: 'Aventura de plataforma onde você coleta diferentes tipos de energia renovável! Pule, explore e aprenda sobre sustentabilidade!',
        icon: '🦸',
        difficulty: 'Médio',
        category: 'aventura',
        url: 'energia-renovavel.html',
        featured: true
    },
    {
        id: 'space-adventure',
        title: '🌱 Eco Adventure',
        description: 'Aventura ecológica educativa! Colete itens de energia renovável, evite obstáculos e responda perguntas sobre sustentabilidade!',
        icon: '🧭',
        difficulty: 'Médio',
        category: 'aventura',
        url: 'space-adventure.html',
        featured: true
    },
    {
        id: 'eco-sudoku',
        title: '🧩 EcoSudoku',
        description: 'Sudoku educativo com emojis de energia renovável! Aprenda sobre sustentabilidade enquanto resolve quebra-cabeças lógicos!',
        icon: '🧩',
        difficulty: 'Médio',
        category: 'puzzle',
        url: 'eco-sudoku.html',
        featured: true
    },
    {
        id: 'eco-math',
        title: '🔢 Eco Math',
        description: 'Resolva problemas de matemática com energia renovável! Aprenda matemática enquanto salva o planeta!',
        icon: '🔢',
        difficulty: 'Médio',
        category: 'educativo',
        url: 'eco-math.html',
        featured: true
    },
    {
        id: 'eco-city',
        title: '🏙️ EcoCity',
        description: 'Construa uma cidade sustentável! Gerencie recursos, energia renovável e população em um jogo de estratégia desafiador!',
        icon: '🏙️',
        difficulty: 'Difícil',
        category: 'estrategia',
        url: 'eco-city.html',
        featured: true
    },
    {
        id: 'eco-forca',
        title: '🎯 EcoForca',
        description: 'Jogo da forca educativo sobre energia renovável! Descubra palavras relacionadas à sustentabilidade e aprenda sobre energia limpa!',
        icon: '🎯',
        difficulty: 'Médio',
        category: 'educativo',
        url: 'eco-forca.html',
        featured: true
    }
];

// Variáveis globais
let filteredGames = [...allGames];
let currentFilters = {
    difficulty: 'all',
    category: 'all',
    age: 'all',
    search: ''
};

// Elementos DOM
const gamesGrid = document.getElementById('games-grid');
const gamesCount = document.getElementById('games-count');
const noGamesMessage = document.getElementById('no-games-message');
const difficultyFilter = document.getElementById('difficulty-filter');
const categoryFilter = document.getElementById('category-filter');
const ageFilter = document.getElementById('age-filter');
const searchInput = document.getElementById('search-input');

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializeFilters();
    applyFilters();
    setupEventListeners();
    
    // Som de sucesso ao carregar a página
    setTimeout(() => {
        if (window.audioManager) {
            window.audioManager.playSound('success');
        }
    }, 500);
});

// Configurar event listeners
function setupEventListeners() {
    // Adicionar sons aos filtros
    difficultyFilter.addEventListener('change', (e) => {
        if (window.audioManager) {
            window.audioManager.playSound('click');
        }
        handleFilterChange(e);
    });
    
    categoryFilter.addEventListener('change', (e) => {
        if (window.audioManager) {
            window.audioManager.playSound('click');
        }
        handleFilterChange(e);
    });

    ageFilter.addEventListener('change', (e) => {
        if (window.audioManager) {
            window.audioManager.playSound('click');
        }
        handleFilterChange(e);
    });
    
    searchInput.addEventListener('input', handleSearchChange);
    
    // Adicionar sons de hover aos filtros
    [difficultyFilter, categoryFilter, ageFilter].forEach(filter => {
        filter.addEventListener('mouseenter', () => {
            if (window.audioManager) {
                window.audioManager.playSound('hover');
            }
        });
    });
    
    // Event listeners para categorias em destaque
    document.querySelectorAll('.category-card').forEach(card => {
        // Adicionar sons às categorias em destaque
        card.addEventListener('mouseenter', () => {
            if (window.audioManager) {
                window.audioManager.playSound('hover');
            }
        });
        
        card.addEventListener('click', function() {
            if (window.audioManager) {
                window.audioManager.playSound('success');
            }
            
            const category = this.dataset.category;
            categoryFilter.value = category;
            currentFilters.category = category;
            applyFilters();
            
            // Scroll para a seção de jogos
            document.querySelector('.games-section').scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
    
    // Adicionar sons aos links de navegação
    setupNavigationSounds();
}

// Configurar sons de navegação
function setupNavigationSounds() {
    // Links do header
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('mouseenter', () => {
            if (window.audioManager) {
                window.audioManager.playSound('hover');
            }
        });
        
        link.addEventListener('click', () => {
            if (window.audioManager) {
                window.audioManager.playSound('click');
            }
        });
    });
    
    // Logo clicável
    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('mouseenter', () => {
            if (window.audioManager) {
                window.audioManager.playSound('hover');
            }
        });
        
        logo.addEventListener('click', () => {
            if (window.audioManager) {
                window.audioManager.playSound('click');
            }
        });
    }
}

// Inicializar filtros
function initializeFilters() {
    // Idade não é mais usada como filtro
    currentFilters.age = 'all';
    updateGamesCount();
}

// Manipular mudanças nos filtros
function handleFilterChange(event) {
    const filterType = event.target.id.replace('-filter', '');
    currentFilters[filterType] = event.target.value;
    applyFilters();
}

// Manipular mudanças na busca
function handleSearchChange(event) {
    currentFilters.search = event.target.value.toLowerCase();
    applyFilters();
}

// Aplicar filtros
function applyFilters() {
    filteredGames = allGames.filter(game => {
        // Filtro por dificuldade
        if (currentFilters.difficulty !== 'all' && game.difficulty !== currentFilters.difficulty) {
            return false;
        }
        
        // Filtro por categoria
        if (currentFilters.category !== 'all' && game.category !== currentFilters.category) {
            return false;
        }

        // Filtro por idade
        if (currentFilters.age !== 'all') {
            const ages = getAgesForTitle(game.title);
            if (!ages.includes(Number(currentFilters.age))) {
                return false;
            }
        }
        
        // Filtro por busca
        if (currentFilters.search && 
            !game.title.toLowerCase().includes(currentFilters.search) &&
            !game.description.toLowerCase().includes(currentFilters.search)) {
            return false;
        }
        
        return true;
    });
    
    renderGames();
}

// Renderizar jogos
function renderGames() {
    updateGamesCount();
    
    if (filteredGames.length === 0) {
        gamesGrid.style.display = 'none';
        noGamesMessage.style.display = 'block';
        return;
    }
    
    gamesGrid.style.display = 'grid';
    noGamesMessage.style.display = 'none';
    
    gamesGrid.innerHTML = '';
    
    filteredGames.forEach((game, index) => {
        const gameCard = createGameCard(game, index);
        gamesGrid.appendChild(gameCard);
    });
}

// Criar card de jogo
const AGE_MAP = {
    '🧠 EcoMemory': [10, 11, 12],
    '♻️ EcoSwipe': [10, 11],
    '🌱 EcoPlanta': [10, 11, 12],
    '⚡ EcoMatch': [10, 11, 12],
    '🦸 Eco Hero': [11, 12, 13],
    '🌱 Eco Adventure': [11, 12, 13],
    '🧩 EcoSudoku': [12, 13, 14],
    '🔢 Eco Math': [11, 12, 13, 14],
    '🏙️ EcoCity': [13, 14],
    '🎯 EcoForca': [10, 11, 12, 13]
};

function getAgesForTitle(title) {
    return AGE_MAP[title] || [10, 11, 12, 13, 14];
}

function createGameCard(game, index) {
    const card = document.createElement('div');
    card.className = game.comingSoon ? 'game-card coming-soon' : 'game-card';
    card.style.animationDelay = `${index * 0.1}s`;
    
    // Adicionar efeitos sonoros ao card
    card.addEventListener('mouseenter', () => {
        if (window.audioManager) {
            window.audioManager.playSound('hover');
        }
    });
    
    card.addEventListener('click', () => {
        if (window.audioManager) {
            window.audioManager.playSound('click');
        }
    });
    
    // Determinar classe da dificuldade
    const difficultyClass = `difficulty-${game.difficulty.toLowerCase().replace('í', 'i')}`;
    
    // Determinar se o jogo está disponível
    const isAvailable = game.url && game.url !== '#' && !game.comingSoon;
    const buttonText = game.comingSoon ? '🔒 Em Breve' : (isAvailable ? '🎮 Jogar Agora!' : '🔒 Em Breve');
    const buttonClass = isAvailable ? 'play-game-button' : 'play-game-button disabled';
    
    // Garantir que o ícone seja exibido corretamente
    const iconDisplay = game.icon || '🎮';
    card.innerHTML = `
        <div class="game-icon">${iconDisplay}</div>
        <h3 class="game-title">${game.title}</h3>
        <p class="game-description">${game.description}</p>
        
        <div class="game-meta">
            <span class="game-difficulty ${difficultyClass}">${game.difficulty}</span>
            <span class="game-category">${getCategoryName(game.category)}</span>
        </div>
        
        <button class="${buttonClass}" onclick="playGame('${game.url}', '${game.title}', event)" ${!isAvailable ? 'disabled' : ''}>
            ${buttonText}
        </button>
    `;
    
    return card;
}

// Obter nome da categoria
function getCategoryName(category) {
    const categoryNames = {
        'educativo': 'Educativo',
        'puzzle': 'Puzzle',
        'aventura': 'Aventura',
        'simulacao': 'Simulação',
        'estrategia': 'Estratégia'
    };
    return categoryNames[category] || category;
}

// Atualizar contador de jogos
function updateGamesCount() {
    const count = filteredGames.length;
    const total = allGames.length;
    
    if (count === total) {
        gamesCount.textContent = `Mostrando todos os ${total} jogos disponíveis`;
    } else {
        gamesCount.textContent = `Mostrando ${count} de ${total} jogos`;
    }
}

// Jogar jogo
function playGame(url, title, event) {
    if (!url || url === '#') {
        // Som de erro para jogos não disponíveis
        if (window.audioManager) {
            window.audioManager.playSound('error');
        }
        alert(`O jogo "${title}" estará disponível em breve! 🎮`);
        return;
    }
    
    // Som de sucesso ao iniciar jogo
    if (window.audioManager) {
        window.audioManager.playSound('levelStart');
    }
    
    // Adicionar efeito de loading se o botão foi clicado
    if (event && event.target) {
        const button = event.target;
        const originalText = button.innerHTML;
        button.innerHTML = '⏳ Carregando...';
        button.disabled = true;
    }
    
    // Simular carregamento e redirecionar
    setTimeout(() => {
        window.location.href = url;
    }, 500);
}

// Função para limpar todos os filtros
function clearAllFilters() {
    difficultyFilter.value = 'all';
    categoryFilter.value = 'all';
    searchInput.value = '';
    
    currentFilters = {
        difficulty: 'all',
        category: 'all',
        age: '10',
        search: ''
    };
    ageFilter.value = '10';
    
    applyFilters();
}

// Função para filtrar jogos em destaque
function showFeaturedGames() {
    filteredGames = allGames.filter(game => game.featured);
    renderGames();
}

// Função para mostrar jogos por categoria específica
function filterByCategory(category) {
    categoryFilter.value = category;
    currentFilters.category = category;
    applyFilters();
}

// Adicionar animações aos cards quando aparecem na tela
function observeGameCards() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });
    
    document.querySelectorAll('.game-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

// Executar observação após renderizar
function renderGamesWithAnimation() {
    renderGames();
    setTimeout(observeGameCards, 100);
}

// Exportar funções para uso global
window.playGame = playGame;
window.clearAllFilters = clearAllFilters;
window.showFeaturedGames = showFeaturedGames;
window.filterByCategory = filterByCategory;