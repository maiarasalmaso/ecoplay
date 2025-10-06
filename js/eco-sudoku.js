class EcoSudoku {
    constructor() {
        this.energyTypes = [
            { emoji: '☀️', name: 'Solar', key: 'solar' },
            { emoji: '🌬️', name: 'Eólica', key: 'wind' },
            { emoji: '💧', name: 'Hidrelétrica', key: 'hydro' },
            { emoji: '🌊', name: 'Ondas', key: 'wave' },
            { emoji: '🌱', name: 'Biomassa', key: 'bio' },
            { emoji: '⚡', name: 'Geotérmica', key: 'geo' }
        ];

        this.energyInfo = {
            solar: {
                title: 'Energia Solar',
                description: 'A energia solar é obtida através da luz do sol! Painéis solares especiais capturam essa luz e a transformam em eletricidade limpa para nossas casas.',
                facts: [
                    'O sol produz energia suficiente em 1 hora para abastecer o mundo inteiro por 1 ano!',
                    'Os painéis solares podem durar mais de 25 anos produzindo energia limpa',
                    'A energia solar não produz poluição nem barulho',
                    'Muitas calculadoras e brinquedos já usam energia solar!'
                ]
            },
            wind: {
                title: 'Energia Eólica',
                description: 'A energia eólica vem do vento! Grandes turbinas com hélices giram quando o vento sopra, gerando eletricidade de forma limpa e renovável.',
                facts: [
                    'Uma única turbina eólica pode gerar energia para 300 casas!',
                    'O vento é causado pelo aquecimento desigual da Terra pelo sol',
                    'As turbinas eólicas podem ter mais de 100 metros de altura',
                    'A energia eólica é uma das formas mais baratas de gerar eletricidade'
                ]
            },
            hydro: {
                title: 'Energia Hidrelétrica',
                description: 'A energia hidrelétrica usa a força da água em movimento! Quando a água corre ou cai, ela gira turbinas que produzem eletricidade limpa.',
                facts: [
                    'A água é um recurso renovável que nunca acaba!',
                    'As usinas hidrelétricas podem funcionar por mais de 100 anos',
                    'A força da água é muito poderosa - pode mover pedras enormes!',
                    'Muitos países obtêm a maior parte de sua energia da água'
                ]
            },
            wave: {
                title: 'Energia das Ondas',
                description: 'A energia das ondas aproveita o movimento constante do mar! Equipamentos especiais capturam a energia das ondas e a transformam em eletricidade.',
                facts: [
                    'As ondas são criadas pelo vento soprando sobre o oceano',
                    'O oceano tem energia suficiente para abastecer o mundo inteiro!',
                    'As ondas nunca param de se mover, gerando energia 24 horas por dia',
                    'Esta tecnologia ainda está sendo desenvolvida pelos cientistas'
                ]
            },
            bio: {
                title: 'Biomassa',
                description: 'A biomassa usa materiais orgânicos como plantas, madeira e restos de comida para gerar energia! É como reciclar a natureza para fazer eletricidade.',
                facts: [
                    'Podemos usar cascas de arroz, bagaço de cana e até cocô de animais!',
                    'As plantas absorvem CO2 enquanto crescem, ajudando o meio ambiente',
                    'A biomassa pode ser transformada em combustível para carros',
                    'É uma forma de aproveitar restos que iriam para o lixo'
                ]
            },
            geo: {
                title: 'Energia Geotérmica',
                description: 'A energia geotérmica vem do calor que existe dentro da Terra! Este calor natural pode ser usado para gerar eletricidade e aquecer casas.',
                facts: [
                    'O centro da Terra é mais quente que a superfície do Sol!',
                    'Alguns países como a Islândia usam muito esta energia',
                    'Gêiseres e fontes termais são exemplos de energia geotérmica',
                    'Esta energia está disponível 24 horas por dia, todos os dias'
                ]
            }
        };

        this.board = Array(6).fill().map(() => Array(6).fill(''));
        this.solution = Array(6).fill().map(() => Array(6).fill(''));
        this.prefilledCells = new Set();
        this.selectedCell = null;
        this.selectedEmoji = '';
        this.startTime = null;
        this.timerInterval = null;
        this.gameActive = false;

        this.initializeElements();
        this.setupEventListeners();
        this.showMenu();
    }

    initializeElements() {
        this.screens = {
            menu: document.getElementById('menu-screen'),
            instructions: document.getElementById('instructions-screen'),
            energyGuide: document.getElementById('energy-guide-screen'),
            game: document.getElementById('game-screen')
        };

        this.gameElements = {
            board: document.getElementById('sudoku-board'),
            timerDisplay: document.getElementById('timer-display'),
            difficultyDisplay: document.getElementById('difficulty-display'),
            energyModal: document.getElementById('energy-info-modal'),
            victoryModal: document.getElementById('victory-modal')
        };

        this.createBoard();
        this.createEmojiSelector();
    }

    setupEventListeners() {
        // Event listeners para botões de emoji
        document.querySelectorAll('.emoji-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const emoji = btn.dataset.emoji;
                const energy = btn.dataset.energy;
                
                if (energy === 'erase') {
                    this.selectEmoji('');
                } else {
                    this.selectEmoji(emoji);
                    // Mostrar informações sobre a energia quando clicada
                    this.showEnergyInfo(energy);
                }
            });
        });

        // Event listeners para cards de energia no guia
        document.querySelectorAll('.energy-card').forEach(card => {
            card.addEventListener('click', () => {
                const energy = card.dataset.energy;
                this.showEnergyInfo(energy);
            });
        });

        // Teclas de atalho
        document.addEventListener('keydown', (e) => {
            if (!this.gameActive) return;

            const key = e.key;
            if (key >= '1' && key <= '6') {
                const index = parseInt(key) - 1;
                if (index < this.energyTypes.length) {
                    this.selectEmoji(this.energyTypes[index].emoji);
                }
            } else if (key === 'Delete' || key === 'Backspace') {
                this.selectEmoji('');
            } else if (key === 'Escape') {
                this.selectedCell = null;
                this.updateCellSelection();
            }
        });
    }

    createBoard() {
        this.gameElements.board.innerHTML = '';
        
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 6; col++) {
                const cell = document.createElement('button');
                cell.className = 'sudoku-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                cell.addEventListener('click', () => {
                    if (!this.gameActive) return;
                    
                    const cellKey = `${row}-${col}`;
                    if (this.prefilledCells.has(cellKey)) return;
                    
                    this.selectedCell = { row, col };
                    this.updateCellSelection();
                    
                    if (this.selectedEmoji) {
                        this.placePiece(row, col, this.selectedEmoji);
                    }
                });
                
                this.gameElements.board.appendChild(cell);
            }
        }
    }

    createEmojiSelector() {
        // Os botões já estão no HTML, apenas configuramos os event listeners
        this.updateEmojiSelection();
    }

    generatePuzzle() {
        // Gerar uma solução válida
        this.generateSolution();
        
        // Copiar solução para o tabuleiro
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 6; col++) {
                this.board[row][col] = this.solution[row][col];
            }
        }
        
        // Remover algumas peças para criar o puzzle
        this.removePieces();
        
        // Marcar células preenchidas
        this.markPrefilledCells();
    }

    generateSolution() {
        // Limpar tabuleiro
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 6; col++) {
                this.solution[row][col] = '';
            }
        }
        
        // Preencher com backtracking
        this.solveSudoku(this.solution);
    }

    solveSudoku(board) {
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 6; col++) {
                if (board[row][col] === '') {
                    const emojis = [...this.energyTypes.map(e => e.emoji)];
                    this.shuffleArray(emojis);
                    
                    for (const emoji of emojis) {
                        if (this.isValidMove(board, row, col, emoji)) {
                            board[row][col] = emoji;
                            
                            if (this.solveSudoku(board)) {
                                return true;
                            }
                            
                            board[row][col] = '';
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    isValidMove(board, row, col, emoji) {
        // Verificar linha
        for (let c = 0; c < 6; c++) {
            if (c !== col && board[row][c] === emoji) {
                return false;
            }
        }
        
        // Verificar coluna
        for (let r = 0; r < 6; r++) {
            if (r !== row && board[r][col] === emoji) {
                return false;
            }
        }
        
        // Verificar quadrante 2x3
        const quadrantRow = Math.floor(row / 2) * 2;
        const quadrantCol = Math.floor(col / 3) * 3;
        
        for (let r = quadrantRow; r < quadrantRow + 2; r++) {
            for (let c = quadrantCol; c < quadrantCol + 3; c++) {
                if ((r !== row || c !== col) && board[r][c] === emoji) {
                    return false;
                }
            }
        }
        
        return true;
    }

    removePieces() {
        const cellsToRemove = 20; // Remover 20 células (deixar 16 preenchidas)
        const positions = [];
        
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 6; col++) {
                positions.push({ row, col });
            }
        }
        
        this.shuffleArray(positions);
        
        for (let i = 0; i < cellsToRemove && i < positions.length; i++) {
            const { row, col } = positions[i];
            this.board[row][col] = '';
        }
    }

    markPrefilledCells() {
        this.prefilledCells.clear();
        
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 6; col++) {
                if (this.board[row][col] !== '') {
                    this.prefilledCells.add(`${row}-${col}`);
                }
            }
        }
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    updateBoard() {
        const cells = this.gameElements.board.querySelectorAll('.sudoku-cell');
        
        cells.forEach((cell, index) => {
            const row = Math.floor(index / 6);
            const col = index % 6;
            const cellKey = `${row}-${col}`;
            
            cell.textContent = this.board[row][col];
            
            // Remover classes anteriores
            cell.classList.remove('filled', 'prefilled', 'error', 'selected');
            
            // Adicionar classes apropriadas
            if (this.prefilledCells.has(cellKey)) {
                cell.classList.add('prefilled');
            } else if (this.board[row][col] !== '') {
                cell.classList.add('filled');
            }
            
            // Verificar se há erro
            if (this.board[row][col] !== '' && !this.isValidMove(this.board, row, col, this.board[row][col])) {
                cell.classList.add('error');
            }
        });
        
        this.updateCellSelection();
    }

    updateCellSelection() {
        const cells = this.gameElements.board.querySelectorAll('.sudoku-cell');
        
        cells.forEach(cell => {
            cell.classList.remove('selected');
        });
        
        if (this.selectedCell) {
            const index = this.selectedCell.row * 6 + this.selectedCell.col;
            if (cells[index]) {
                cells[index].classList.add('selected');
            }
        }
    }

    updateEmojiSelection() {
        document.querySelectorAll('.emoji-btn').forEach(btn => {
            btn.classList.remove('selected');
            if (btn.dataset.emoji === this.selectedEmoji) {
                btn.classList.add('selected');
            }
        });
    }

    selectEmoji(emoji) {
        this.selectedEmoji = emoji;
        this.updateEmojiSelection();
        
        if (this.selectedCell && this.gameActive) {
            const { row, col } = this.selectedCell;
            const cellKey = `${row}-${col}`;
            
            if (!this.prefilledCells.has(cellKey)) {
                this.placePiece(row, col, emoji);
            }
        }
    }

    placePiece(row, col, emoji) {
        if (!this.gameActive) return;
        
        const cellKey = `${row}-${col}`;
        if (this.prefilledCells.has(cellKey)) return;
        
        this.board[row][col] = emoji;
        this.updateBoard();
        
        // Verificar se o jogo foi completado
        if (this.checkWin()) {
            this.endGame(true);
        }
    }

    checkWin() {
        // Verificar se todas as células estão preenchidas
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 6; col++) {
                if (this.board[row][col] === '') {
                    return false;
                }
            }
        }
        
        // Verificar se não há erros
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 6; col++) {
                if (!this.isValidMove(this.board, row, col, this.board[row][col])) {
                    return false;
                }
            }
        }
        
        return true;
    }

    startTimer() {
        this.startTime = Date.now();
        this.timerInterval = setInterval(() => {
            const elapsed = Date.now() - this.startTime;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            this.gameElements.timerDisplay.textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    showScreen(screenName) {
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });
        
        if (this.screens[screenName]) {
            this.screens[screenName].classList.add('active');
        }
    }

    showMenu() {
        this.stopTimer();
        this.gameActive = false;
        this.showScreen('menu');
    }

    showInstructions() {
        this.showScreen('instructions');
    }

    showEnergyGuide() {
        this.showScreen('energyGuide');
    }

    showEnergyInfo(energyKey) {
        const info = this.energyInfo[energyKey];
        if (!info) return;
        
        const modal = this.gameElements.energyModal;
        const emoji = this.energyTypes.find(e => e.key === energyKey)?.emoji || '⚡';
        
        document.getElementById('modal-emoji').textContent = emoji;
        document.getElementById('modal-title').textContent = info.title;
        document.getElementById('modal-description').textContent = info.description;
        
        const factsList = document.getElementById('modal-facts-list');
        factsList.innerHTML = '';
        info.facts.forEach(fact => {
            const li = document.createElement('li');
            li.textContent = fact;
            factsList.appendChild(li);
        });
        
        modal.classList.add('active');
    }

    closeEnergyModal() {
        this.gameElements.energyModal.classList.remove('active');
    }

    startGame() {
        this.showScreen('game');
        this.generatePuzzle();
        this.updateBoard();
        this.selectedCell = null;
        this.selectedEmoji = '';
        this.updateEmojiSelection();
        this.gameActive = true;
        this.startTimer();
    }

    resetGame() {
        if (!confirm('Tem certeza que deseja reiniciar o jogo? Todo o progresso será perdido.')) {
            return;
        }
        
        this.startGame();
    }

    endGame(victory) {
        this.gameActive = false;
        this.stopTimer();
        
        if (victory) {
            const elapsed = Date.now() - this.startTime;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            
            document.getElementById('final-time').textContent = timeString;
            this.gameElements.victoryModal.classList.add('active');
            
            // Tocar som de vitória se disponível
            this.playVictorySound();
        }
    }

    playVictorySound() {
        // Integração com sistema de áudio se disponível
        if (window.audioManager) {
            try {
                window.audioManager.playSound('victory');
            } catch (e) {
                console.log('Sistema de áudio não disponível');
            }
        }
    }

    closeVictoryModal() {
        this.gameElements.victoryModal.classList.remove('active');
    }

    goBackToGames() {
        // Confirmar se o usuário realmente quer sair do jogo
        if (this.gameActive) {
            if (confirm('Tem certeza que deseja sair do jogo? O progresso será perdido.')) {
                window.location.href = 'games.html';
            }
        } else {
            window.location.href = 'games.html';
        }
    }
}

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    window.game = new EcoSudoku();
});

// Event listeners para modais
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

// Prevenir fechamento acidental do modal ao clicar no conteúdo
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-content')) {
        e.stopPropagation();
    }
});

// Fechar modal com ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});