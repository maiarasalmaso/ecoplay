class LocalMultiplayerGame {
    constructor() {
        this.currentPlayer = null;
        this.currentRoom = null;
        this.isHost = false;
        this.gameState = null;
        this.updateInterval = null;
        
        this.initializeEventListeners();
        this.checkExistingSession();
    }

    initializeEventListeners() {
        // Botão de conectar
        document.getElementById('connect-server').addEventListener('click', () => {
            this.simulateConnection();
        });

        // Botões de navegação
        document.getElementById('create-room-btn').addEventListener('click', () => {
            this.showScreen('create-room-screen');
        });

        document.getElementById('join-room-btn').addEventListener('click', () => {
            this.showScreen('join-room-screen');
        });

        document.getElementById('back-to-connection').addEventListener('click', () => {
            this.showScreen('connection-screen');
        });

        document.getElementById('back-to-connection-join').addEventListener('click', () => {
            this.showScreen('connection-screen');
        });

        // Criar sala
        document.getElementById('confirm-create-room').addEventListener('click', () => {
            this.createRoom();
        });

        // Entrar em sala
        document.getElementById('confirm-join-room').addEventListener('click', () => {
            this.joinRoom();
        });

        // Controles do lobby
        document.getElementById('copy-room-code').addEventListener('click', () => {
            this.copyRoomCode();
        });

        document.getElementById('leave-room').addEventListener('click', () => {
            this.leaveRoom();
        });

        document.getElementById('start-multiplayer-game').addEventListener('click', () => {
            this.startGame();
        });

        // Seleção de equipe
        document.querySelectorAll('.team-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectTeam(e.currentTarget.dataset.team);
            });
        });
    }

    simulateConnection() {
        const statusText = document.getElementById('status-text');
        const indicator = document.querySelector('.connection-indicator');
        const connectBtn = document.getElementById('connect-server');
        const options = document.getElementById('connection-options');

        statusText.textContent = 'Conectando...';
        indicator.className = 'connection-indicator connecting';
        connectBtn.disabled = true;

        setTimeout(() => {
            statusText.textContent = 'Conectado ao servidor local';
            indicator.className = 'connection-indicator connected';
            connectBtn.style.display = 'none';
            options.style.display = 'block';
        }, 2000);
    }

    generateRoomCode() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    createRoom() {
        const hostName = document.getElementById('host-name').value.trim();
        const roomName = document.getElementById('room-name').value.trim();
        const maxPlayers = parseInt(document.getElementById('max-players').value);
        const difficulty = document.getElementById('difficulty-select').value;

        if (!hostName) {
            alert('Por favor, digite seu nome!');
            return;
        }

        if (!roomName) {
            alert('Por favor, digite o nome da sala!');
            return;
        }

        const roomCode = this.generateRoomCode();
        const room = {
            code: roomCode,
            name: roomName,
            host: hostName,
            maxPlayers: maxPlayers,
            difficulty: difficulty,
            players: [{
                name: hostName,
                team: 'team1',
                isHost: true
            }],
            gameState: 'lobby',
            createdAt: Date.now()
        };

        // Salvar sala no localStorage
        localStorage.setItem(`room_${roomCode}`, JSON.stringify(room));
        
        this.currentPlayer = { name: hostName, team: 'team1', isHost: true };
        this.currentRoom = room;
        this.isHost = true;

        this.showLobby();
        this.startRoomUpdates();
    }

    joinRoom() {
        const playerName = document.getElementById('player-name').value.trim();
        const roomCode = document.getElementById('join-room-code').value.trim().toUpperCase();
        const selectedTeam = document.querySelector('.team-btn.selected')?.dataset.team || 'team1';

        if (!playerName) {
            alert('Por favor, digite seu nome!');
            return;
        }

        if (!roomCode) {
            alert('Por favor, digite o código da sala!');
            return;
        }

        const roomData = localStorage.getItem(`room_${roomCode}`);
        if (!roomData) {
            alert('Sala não encontrada!');
            return;
        }

        const room = JSON.parse(roomData);

        // Verificar se o nome já existe na sala
        if (room.players.some(p => p.name === playerName)) {
            alert('Este nome já está sendo usado nesta sala!');
            return;
        }

        // Verificar se a sala está cheia
        if (room.players.length >= room.maxPlayers) {
            alert('Esta sala está cheia!');
            return;
        }

        // Adicionar jogador à sala
        const newPlayer = {
            name: playerName,
            team: selectedTeam,
            isHost: false
        };

        room.players.push(newPlayer);
        localStorage.setItem(`room_${roomCode}`, JSON.stringify(room));

        this.currentPlayer = newPlayer;
        this.currentRoom = room;
        this.isHost = false;

        this.showLobby();
        this.startRoomUpdates();
    }

    selectTeam(team) {
        document.querySelectorAll('.team-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        document.querySelector(`[data-team="${team}"]`).classList.add('selected');
    }

    showLobby() {
        this.showScreen('lobby-screen');
        this.updateLobbyDisplay();
    }

    updateLobbyDisplay() {
        if (!this.currentRoom) return;

        document.getElementById('room-code-display').textContent = this.currentRoom.code;
        document.getElementById('lobby-difficulty').textContent = 
            this.currentRoom.difficulty === 'easy' ? 'Fácil' :
            this.currentRoom.difficulty === 'medium' ? 'Médio' : 'Difícil';

        // Atualizar listas de jogadores
        const team1List = document.getElementById('team1-players');
        const team2List = document.getElementById('team2-players');

        team1List.innerHTML = '';
        team2List.innerHTML = '';

        this.currentRoom.players.forEach(player => {
            const playerElement = document.createElement('div');
            playerElement.className = 'player-item';
            playerElement.innerHTML = `
                <span class="player-name">${player.name}</span>
                ${player.isHost ? '<span class="host-badge">HOST</span>' : ''}
            `;

            if (player.team === 'team1') {
                team1List.appendChild(playerElement);
            } else {
                team2List.appendChild(playerElement);
            }
        });

        // Mostrar controles do host
        const hostControls = document.getElementById('host-controls');
        const waitingMessage = document.getElementById('waiting-message');

        if (this.isHost) {
            hostControls.style.display = 'block';
            waitingMessage.style.display = 'none';
        } else {
            hostControls.style.display = 'none';
            waitingMessage.style.display = 'block';
        }
    }

    startRoomUpdates() {
        // Simular atualizações em tempo real verificando o localStorage
        this.updateInterval = setInterval(() => {
            if (this.currentRoom) {
                const roomData = localStorage.getItem(`room_${this.currentRoom.code}`);
                if (roomData) {
                    const updatedRoom = JSON.parse(roomData);
                    this.currentRoom = updatedRoom;
                    this.updateLobbyDisplay();

                    // Verificar se o jogo foi iniciado
                    if (updatedRoom.gameState === 'playing' && !this.gameStarted) {
                        this.gameStarted = true;
                        this.startMultiplayerGame();
                    }
                }
            }
        }, 1000);
    }

    startGame() {
        if (!this.isHost) return;

        // Verificar se há jogadores suficientes
        if (this.currentRoom.players.length < 2) {
            alert('É necessário pelo menos 2 jogadores para iniciar o jogo!');
            return;
        }

        // Atualizar estado da sala
        this.currentRoom.gameState = 'playing';
        localStorage.setItem(`room_${this.currentRoom.code}`, JSON.stringify(this.currentRoom));

        this.startMultiplayerGame();
    }

    startMultiplayerGame() {
        this.showScreen('multiplayer-game-screen');
        
        // Inicializar o jogo
        this.gameState = {
            currentQuestion: 0,
            totalQuestions: 20,
            timeLeft: 60,
            team1Score: 0,
            team2Score: 0,
            currentTeam: 'team1'
        };

        this.updateGameDisplay();
        this.loadQuestion();
    }

    updateGameDisplay() {
        if (!this.gameState) return;

        document.getElementById('mp-question-number').textContent = this.gameState.currentQuestion + 1;
        document.getElementById('mp-total-questions').textContent = this.gameState.totalQuestions;
        document.getElementById('mp-timer').textContent = `${this.gameState.timeLeft}s`;
        document.getElementById('mp-room-code').textContent = this.currentRoom.code;
        document.getElementById('mp-team1-score').textContent = this.gameState.team1Score;
        document.getElementById('mp-team2-score').textContent = this.gameState.team2Score;

        // Atualizar listas de jogadores no jogo
        const team1Players = document.getElementById('mp-team1-players');
        const team2Players = document.getElementById('mp-team2-players');

        team1Players.innerHTML = '';
        team2Players.innerHTML = '';

        this.currentRoom.players.forEach(player => {
            const playerElement = document.createElement('div');
            playerElement.className = 'player-name';
            playerElement.textContent = player.name;

            if (player.team === 'team1') {
                team1Players.appendChild(playerElement);
            } else {
                team2Players.appendChild(playerElement);
            }
        });
    }

    loadQuestion() {
        // Carregar pergunta do arquivo de perguntas
        if (window.ecoQuestions && this.gameState.currentQuestion < window.ecoQuestions.length) {
            const question = window.ecoQuestions[this.gameState.currentQuestion];
            this.displayQuestion(question);
        }
    }

    displayQuestion(question) {
        const questionContainer = document.querySelector('.question-container');
        if (!questionContainer) {
            // Criar container da pergunta se não existir
            const gameContainer = document.querySelector('#multiplayer-game-screen .game-container');
            const questionHTML = `
                <div class="question-container">
                    <div class="question-header">
                        <h2 id="question-text">${question.question}</h2>
                    </div>
                    <div class="alternatives-grid" id="alternatives-grid">
                        ${question.alternatives.map((alt, index) => `
                            <button class="alternative-btn" data-index="${index}">
                                <span class="alternative-letter">${String.fromCharCode(65 + index)}</span>
                                <span class="alternative-text">${alt}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
            gameContainer.insertAdjacentHTML('beforeend', questionHTML);

            // Adicionar event listeners para as alternativas
            document.querySelectorAll('.alternative-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    this.selectAnswer(parseInt(e.currentTarget.dataset.index), question);
                });
            });
        }
    }

    selectAnswer(selectedIndex, question) {
        const isCorrect = selectedIndex === question.correct;
        
        // Destacar resposta selecionada
        document.querySelectorAll('.alternative-btn').forEach((btn, index) => {
            btn.classList.remove('selected', 'correct', 'incorrect');
            if (index === selectedIndex) {
                btn.classList.add('selected');
                btn.classList.add(isCorrect ? 'correct' : 'incorrect');
            }
            if (index === question.correct) {
                btn.classList.add('correct');
            }
        });

        // Atualizar pontuação
        if (isCorrect) {
            const points = question.difficulty === 'easy' ? 1 : question.difficulty === 'medium' ? 2 : 3;
            if (this.gameState.currentTeam === 'team1') {
                this.gameState.team1Score += points;
            } else {
                this.gameState.team2Score += points;
            }
        }

        // Próxima pergunta após delay
        setTimeout(() => {
            this.nextQuestion();
        }, 3000);
    }

    nextQuestion() {
        this.gameState.currentQuestion++;
        this.gameState.currentTeam = this.gameState.currentTeam === 'team1' ? 'team2' : 'team1';

        if (this.gameState.currentQuestion >= this.gameState.totalQuestions) {
            this.endGame();
        } else {
            this.updateGameDisplay();
            this.loadQuestion();
        }
    }

    endGame() {
        const winner = this.gameState.team1Score > this.gameState.team2Score ? 'Equipe 1' : 
                     this.gameState.team2Score > this.gameState.team1Score ? 'Equipe 2' : 'Empate';
        
        alert(`Jogo finalizado! Vencedor: ${winner}`);
        this.leaveRoom();
    }

    copyRoomCode() {
        navigator.clipboard.writeText(this.currentRoom.code).then(() => {
            alert('Código da sala copiado!');
        });
    }

    leaveRoom() {
        if (this.currentRoom) {
            // Remover jogador da sala
            const roomData = localStorage.getItem(`room_${this.currentRoom.code}`);
            if (roomData) {
                const room = JSON.parse(roomData);
                room.players = room.players.filter(p => p.name !== this.currentPlayer.name);
                
                if (room.players.length === 0) {
                    // Remover sala se vazia
                    localStorage.removeItem(`room_${this.currentRoom.code}`);
                } else {
                    // Se o host saiu, promover outro jogador
                    if (this.isHost && room.players.length > 0) {
                        room.players[0].isHost = true;
                        room.host = room.players[0].name;
                    }
                    localStorage.setItem(`room_${this.currentRoom.code}`, JSON.stringify(room));
                }
            }
        }

        // Limpar estado local
        this.currentPlayer = null;
        this.currentRoom = null;
        this.isHost = false;
        this.gameState = null;
        this.gameStarted = false;

        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }

        this.showScreen('connection-screen');
        this.resetConnectionScreen();
    }

    resetConnectionScreen() {
        const statusText = document.getElementById('status-text');
        const indicator = document.querySelector('.connection-indicator');
        const connectBtn = document.getElementById('connect-server');
        const options = document.getElementById('connection-options');

        statusText.textContent = 'Clique para conectar ao servidor';
        indicator.className = 'connection-indicator disconnected';
        connectBtn.style.display = 'block';
        connectBtn.disabled = false;
        options.style.display = 'none';
    }

    checkExistingSession() {
        // Verificar se há uma sessão ativa
        const keys = Object.keys(localStorage);
        const roomKeys = keys.filter(key => key.startsWith('room_'));
        
        // Limpar salas antigas (mais de 1 hora)
        roomKeys.forEach(key => {
            const roomData = localStorage.getItem(key);
            if (roomData) {
                const room = JSON.parse(roomData);
                if (Date.now() - room.createdAt > 3600000) { // 1 hora
                    localStorage.removeItem(key);
                }
            }
        });
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }
}

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    window.multiplayerGame = new LocalMultiplayerGame();
});