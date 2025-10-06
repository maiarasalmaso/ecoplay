// EcoQuiz Passa ou Repassa - Lógica do Jogo

class EcoPassaRepassa {
    constructor() {
        this.teams = {
            team1: { name: '', score: 0 },
            team2: { name: '', score: 0 }
        };
        this.currentTeam = 'team1';
        this.currentQuestion = null;
        this.questionIndex = 0;
        this.difficulty = 'medio';
        this.gameStartTime = null;
        this.questionsAnswered = 0;
        this.correctAnswers = 0;
        this.gameState = 'welcome'; // welcome, playing, paused, gameOver
        this.timer = null;
        this.questionTimer = 60; // 60 segundos por pergunta
        this.currentQuestionTime = 0;
        
        this.initializeQuestions();
        this.bindEvents();
        this.showScreen('welcome');
    }

    initializeQuestions() {
        this.questions = {
            facil: [
                {
                    category: "Energia Solar",
                    question: "Qual é a fonte de energia que vem do Sol?",
                    answer: "energia solar",
                    alternatives: ["energia solar", "energia do sol", "solar"],
                    points: 10
                },
                {
                    category: "Energia Eólica",
                    question: "Como chamamos a energia gerada pelo vento?",
                    answer: "energia eólica",
                    alternatives: ["energia eólica", "eólica", "energia do vento"],
                    points: 10
                },
                {
                    category: "Energia Hidrelétrica",
                    question: "Qual tipo de energia é gerada pela força da água?",
                    answer: "energia hidrelétrica",
                    alternatives: ["energia hidrelétrica", "hidrelétrica", "energia da água"],
                    points: 10
                },
                {
                    category: "Sustentabilidade",
                    question: "Energias que não se esgotam são chamadas de energias...?",
                    answer: "renováveis",
                    alternatives: ["renováveis", "renovável", "sustentáveis"],
                    points: 10
                },
                {
                    category: "Meio Ambiente",
                    question: "Qual gás é reduzido quando usamos energias limpas?",
                    answer: "dióxido de carbono",
                    alternatives: ["dióxido de carbono", "co2", "gás carbônico"],
                    points: 10
                }
            ],
            medio: [
                {
                    category: "Energia Solar",
                    question: "Como se chamam as células que convertem luz solar em eletricidade?",
                    answer: "células fotovoltaicas",
                    alternatives: ["células fotovoltaicas", "fotovoltaicas", "painéis solares"],
                    points: 15
                },
                {
                    category: "Energia Eólica",
                    question: "Qual é o nome das grandes estruturas que captam energia do vento?",
                    answer: "aerogeradores",
                    alternatives: ["aerogeradores", "turbinas eólicas", "geradores eólicos"],
                    points: 15
                },
                {
                    category: "Biomassa",
                    question: "Energia obtida de materiais orgânicos é chamada de...?",
                    answer: "biomassa",
                    alternatives: ["biomassa", "energia de biomassa", "bioenergia"],
                    points: 15
                },
                {
                    category: "Energia Geotérmica",
                    question: "Qual energia utiliza o calor interno da Terra?",
                    answer: "energia geotérmica",
                    alternatives: ["energia geotérmica", "geotérmica", "energia da terra"],
                    points: 15
                },
                {
                    category: "Sustentabilidade",
                    question: "Qual acordo internacional visa reduzir emissões de gases do efeito estufa?",
                    answer: "acordo de paris",
                    alternatives: ["acordo de paris", "paris", "protocolo de paris"],
                    points: 15
                }
            ],
            dificil: [
                {
                    category: "Energia Solar",
                    question: "Qual é a eficiência média dos painéis solares comerciais atuais?",
                    answer: "15 a 20%",
                    alternatives: ["15 a 20%", "15-20%", "cerca de 20%"],
                    points: 20
                },
                {
                    category: "Energia Eólica",
                    question: "Qual país é líder mundial em capacidade instalada de energia eólica?",
                    answer: "china",
                    alternatives: ["china", "república popular da china"],
                    points: 20
                },
                {
                    category: "Energia Hidrelétrica",
                    question: "Qual é a maior usina hidrelétrica do mundo em capacidade?",
                    answer: "três gargantas",
                    alternatives: ["três gargantas", "three gorges", "usina de três gargantas"],
                    points: 20
                },
                {
                    category: "Tecnologia",
                    question: "Como se chama o processo de armazenar energia em baterias para uso posterior?",
                    answer: "armazenamento de energia",
                    alternatives: ["armazenamento de energia", "storage", "bateria"],
                    points: 20
                },
                {
                    category: "Economia Verde",
                    question: "Qual termo descreve a transição para uma economia de baixo carbono?",
                    answer: "economia verde",
                    alternatives: ["economia verde", "green economy", "transição energética"],
                    points: 20
                }
            ]
        };
    }

    bindEvents() {
        // Botões da tela de boas-vindas
        document.getElementById('start-game').addEventListener('click', () => this.startGame());
        
        // Botões de dificuldade
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectDifficulty(e.target.dataset.difficulty));
        });

        // Botões do jogo
        document.getElementById('pause-btn').addEventListener('click', () => this.pauseGame());
        document.getElementById('pass-btn').addEventListener('click', () => this.passQuestion());
        document.getElementById('answer-btn').addEventListener('click', () => this.showAnswerArea());
        document.getElementById('submit-answer').addEventListener('click', () => this.submitAnswer());
        
        // Botões de feedback
        document.getElementById('correct-btn').addEventListener('click', () => this.markAnswer(true));
        document.getElementById('incorrect-btn').addEventListener('click', () => this.markAnswer(false));
        document.getElementById('next-question').addEventListener('click', () => this.nextQuestion());

        // Botões de pausa
        document.getElementById('resume-btn').addEventListener('click', () => this.resumeGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('quit-btn').addEventListener('click', () => this.quitGame());

        // Botões de fim de jogo
        document.getElementById('play-again').addEventListener('click', () => this.restartGame());
        document.getElementById('back-menu').addEventListener('click', () => this.backToMenu());

        // Enter para submeter resposta
        document.getElementById('answer-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.submitAnswer();
            }
        });
    }

    selectDifficulty(difficulty) {
        this.difficulty = difficulty;
        document.querySelectorAll('.difficulty-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-difficulty="${difficulty}"]`).classList.add('active');
    }

    startGame() {
        const team1Name = document.getElementById('team1-name').value.trim() || 'Equipe 1';
        const team2Name = document.getElementById('team2-name').value.trim() || 'Equipe 2';
        
        this.teams.team1.name = team1Name;
        this.teams.team2.name = team2Name;
        this.teams.team1.score = 0;
        this.teams.team2.score = 0;
        
        this.gameStartTime = Date.now();
        this.questionsAnswered = 0;
        this.correctAnswers = 0;
        this.questionIndex = 0;
        this.currentTeam = 'team1';
        
        this.updateTeamNames();
        this.updateScoreboard();
        this.showScreen('game');
        this.loadNextQuestion();
        this.gameState = 'playing';
    }

    updateTeamNames() {
        document.querySelectorAll('.team1-name').forEach(el => {
            el.textContent = this.teams.team1.name;
        });
        document.querySelectorAll('.team2-name').forEach(el => {
            el.textContent = this.teams.team2.name;
        });
    }

    updateScoreboard() {
        document.getElementById('team1-score').textContent = this.teams.team1.score;
        document.getElementById('team2-score').textContent = this.teams.team2.score;
        
        // Atualizar indicador de equipe atual
        document.querySelectorAll('.team').forEach(team => team.classList.remove('active'));
        document.getElementById(`${this.currentTeam}`).classList.add('active');
        
        // Atualizar indicador de turno
        const currentTeamName = this.teams[this.currentTeam].name;
        document.getElementById('current-team').textContent = `Vez de: ${currentTeamName}`;
    }

    loadNextQuestion() {
        const questions = this.questions[this.difficulty];
        
        if (this.questionIndex >= questions.length) {
            this.endGame();
            return;
        }

        this.currentQuestion = questions[this.questionIndex];
        this.displayQuestion();
        this.hideAnswerArea();
        this.startQuestionTimer();
    }

    displayQuestion() {
        document.getElementById('question-category').textContent = this.currentQuestion.category;
        document.getElementById('question-text').textContent = this.currentQuestion.question;
        document.getElementById('question-number').textContent = this.questionIndex + 1;
        document.getElementById('total-questions').textContent = this.questions[this.difficulty].length;
    }

    startQuestionTimer() {
        this.currentQuestionTime = this.questionTimer;
        this.updateTimerDisplay();
        
        this.timer = setInterval(() => {
            this.currentQuestionTime--;
            this.updateTimerDisplay();
            
            if (this.currentQuestionTime <= 0) {
                clearInterval(this.timer);
                this.timeUp();
            }
        }, 1000);
    }

    updateTimerDisplay() {
        document.getElementById('timer').textContent = this.currentQuestionTime;
    }

    timeUp() {
        this.showFeedback('Tempo esgotado!', 'incorrect');
        setTimeout(() => {
            this.switchTeam();
            this.nextQuestion();
        }, 2000);
    }

    passQuestion() {
        clearInterval(this.timer);
        this.switchTeam();
        this.loadNextQuestion();
    }

    showAnswerArea() {
        clearInterval(this.timer);
        document.getElementById('answer-area').style.display = 'block';
        document.getElementById('answer-input').focus();
    }

    hideAnswerArea() {
        document.getElementById('answer-area').style.display = 'none';
        document.getElementById('answer-input').value = '';
        document.getElementById('answer-feedback').style.display = 'none';
        document.getElementById('correct-answer').style.display = 'none';
        document.getElementById('answer-actions').style.display = 'none';
    }

    submitAnswer() {
        const userAnswer = document.getElementById('answer-input').value.trim().toLowerCase();
        const isCorrect = this.checkAnswer(userAnswer);
        
        if (isCorrect) {
            this.showFeedback('Resposta correta!', 'correct');
            this.teams[this.currentTeam].score += this.currentQuestion.points;
            this.correctAnswers++;
        } else {
            this.showFeedback('Resposta incorreta!', 'incorrect');
            document.getElementById('correct-answer').style.display = 'block';
            document.getElementById('correct-answer').innerHTML = 
                `<strong>Resposta correta:</strong> ${this.currentQuestion.answer}`;
        }
        
        this.questionsAnswered++;
        this.updateScoreboard();
        document.getElementById('answer-actions').style.display = 'flex';
    }

    checkAnswer(userAnswer) {
        const correctAnswers = this.currentQuestion.alternatives || [this.currentQuestion.answer];
        return correctAnswers.some(answer => 
            answer.toLowerCase().includes(userAnswer) || 
            userAnswer.includes(answer.toLowerCase())
        );
    }

    showFeedback(message, type) {
        const feedback = document.getElementById('answer-feedback');
        feedback.textContent = message;
        feedback.className = `answer-feedback ${type}`;
        feedback.style.display = 'block';
    }

    markAnswer(isCorrect) {
        if (isCorrect && this.teams[this.currentTeam].score < this.currentQuestion.points) {
            this.teams[this.currentTeam].score += this.currentQuestion.points;
            this.correctAnswers++;
        }
        this.updateScoreboard();
        this.nextQuestion();
    }

    nextQuestion() {
        this.questionIndex++;
        this.switchTeam();
        this.loadNextQuestion();
    }

    switchTeam() {
        this.currentTeam = this.currentTeam === 'team1' ? 'team2' : 'team1';
        this.updateScoreboard();
    }

    pauseGame() {
        this.gameState = 'paused';
        clearInterval(this.timer);
        this.showScreen('pause');
    }

    resumeGame() {
        this.gameState = 'playing';
        this.showScreen('game');
        if (this.currentQuestionTime > 0) {
            this.startQuestionTimer();
        }
    }

    restartGame() {
        this.gameState = 'welcome';
        clearInterval(this.timer);
        this.questionIndex = 0;
        this.teams.team1.score = 0;
        this.teams.team2.score = 0;
        this.currentTeam = 'team1';
        this.questionsAnswered = 0;
        this.correctAnswers = 0;
        this.showScreen('welcome');
    }

    quitGame() {
        this.backToMenu();
    }

    backToMenu() {
        clearInterval(this.timer);
        window.location.href = 'games.html';
    }

    endGame() {
        clearInterval(this.timer);
        this.gameState = 'gameOver';
        this.displayGameResults();
        this.showScreen('gameOver');
    }

    displayGameResults() {
        const winner = this.teams.team1.score > this.teams.team2.score ? 
            this.teams.team1 : 
            (this.teams.team2.score > this.teams.team1.score ? this.teams.team2 : null);
        
        if (winner) {
            document.getElementById('winner-text').textContent = `${winner.name} venceu!`;
            document.getElementById('winner-team').textContent = winner.name;
        } else {
            document.getElementById('winner-text').textContent = 'Empate!';
            document.getElementById('winner-team').textContent = 'Empate';
        }
        
        // Pontuações finais
        document.getElementById('final-team1-score').textContent = 
            `${this.teams.team1.name}: ${this.teams.team1.score} pontos`;
        document.getElementById('final-team2-score').textContent = 
            `${this.teams.team2.name}: ${this.teams.team2.score} pontos`;
        
        // Estatísticas do jogo
        const gameTime = Math.floor((Date.now() - this.gameStartTime) / 1000 / 60);
        const accuracy = this.questionsAnswered > 0 ? 
            Math.round((this.correctAnswers / this.questionsAnswered) * 100) : 0;
        
        document.getElementById('game-duration').textContent = `${gameTime} minutos`;
        document.getElementById('questions-answered').textContent = this.questionsAnswered;
        document.getElementById('accuracy').textContent = `${accuracy}%`;
        document.getElementById('difficulty-played').textContent = 
            this.difficulty.charAt(0).toUpperCase() + this.difficulty.slice(1);
    }

    showScreen(screenName) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(`${screenName}-screen`).classList.add('active');
    }
}

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new EcoPassaRepassa();
});

// Função para voltar aos jogos (compatibilidade)
function backToGames() {
    window.location.href = 'games.html';
}