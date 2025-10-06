// JavaScript do EcoQuiz

class EcoQuiz {
    constructor() {
        this.currentQuestion = 0;
        this.score = 0;
        this.correctAnswers = 0;
        this.timeLeft = 120; // 2 minutos por pergunta
        this.timer = null;
        this.selectedAnswer = null;
        this.gameStarted = false;
        this.consecutiveCorrect = 0;
        
        this.questionsByAge = {
            6: [
                {
                    question: "De onde vem a luz do sol?",
                    image: "☀️",
                    options: ["Do céu", "Da lua", "Das nuvens", "Das estrelas"],
                    correct: 0,
                    explanation: "O sol brilha no céu e nos dá luz e calor todos os dias!"
                },
                {
                    question: "O que fazemos com o lixo para ajudar a natureza?",
                    image: "🗑️",
                    options: ["Jogamos no chão", "Colocamos na lixeira", "Deixamos em casa", "Escondemos"],
                    correct: 1,
                    explanation: "Colocar o lixo na lixeira mantém nossa cidade limpa!"
                },
                {
                    question: "Qual animal faz mel?",
                    image: "🐝",
                    options: ["Borboleta", "Abelha", "Formiga", "Joaninha"],
                    correct: 1,
                    explanation: "As abelhas fazem mel e ajudam as flores a crescer!"
                },
                {
                    question: "O que as plantas precisam para crescer?",
                    image: "🌱",
                    options: ["Só terra", "Água e sol", "Só água", "Só sol"],
                    correct: 1,
                    explanation: "As plantas precisam de água e sol para crescer fortes e bonitas!"
                },
                {
                    question: "Como economizamos água?",
                    image: "💧",
                    options: ["Fechando a torneira", "Deixando aberta", "Tomando banho longo", "Brincando com água"],
                    correct: 0,
                    explanation: "Fechar a torneira economiza água para todos!"
                }
            ],
            7: [
                {
                    question: "Qual energia vem do sol?",
                    image: "☀️",
                    options: ["Energia solar", "Energia da lua", "Energia do vento", "Energia da chuva"],
                    correct: 0,
                    explanation: "A energia solar vem do sol e é muito boa para o meio ambiente!"
                },
                {
                    question: "O que significa reciclar?",
                    image: "♻️",
                    options: ["Jogar fora", "Fazer coisas novas com o lixo", "Queimar", "Enterrar"],
                    correct: 1,
                    explanation: "Reciclar é transformar coisas velhas em coisas novas!"
                },
                {
                    question: "Qual transporte não polui o ar?",
                    image: "🚲",
                    options: ["Carro", "Bicicleta", "Ônibus", "Moto"],
                    correct: 1,
                    explanation: "A bicicleta não polui o ar e ainda faz bem para a saúde!"
                },
                {
                    question: "O que as árvores fazem pelo ar?",
                    image: "🌳",
                    options: ["Sujam o ar", "Limpam o ar", "Não fazem nada", "Fazem barulho"],
                    correct: 1,
                    explanation: "As árvores limpam o ar e nos dão oxigênio para respirar!"
                },
                {
                    question: "Onde devemos jogar o papel usado?",
                    image: "📄",
                    options: ["No chão", "Na lixeira de papel", "Na água", "Em qualquer lugar"],
                    correct: 1,
                    explanation: "Papel vai na lixeira azul para ser reciclado!"
                }
            ],
            8: [
                {
                    question: "Qual fonte de energia é renovável?",
                    image: "⚡",
                    options: ["Petróleo", "Energia solar", "Carvão", "Gás"],
                    correct: 1,
                    explanation: "A energia solar é renovável porque o sol nunca acaba!"
                },
                {
                    question: "O que são os 3 Rs da sustentabilidade?",
                    image: "♻️",
                    options: ["Rir, Rodar, Rolar", "Reduzir, Reutilizar, Reciclar", "Rato, Rede, Roda", "Rápido, Reto, Redondo"],
                    correct: 1,
                    explanation: "Os 3 Rs são: Reduzir o consumo, Reutilizar objetos e Reciclar materiais!"
                },
                {
                    question: "Como as turbinas eólicas geram energia?",
                    image: "💨",
                    options: ["Com água", "Com vento", "Com fogo", "Com terra"],
                    correct: 1,
                    explanation: "As turbinas eólicas usam a força do vento para gerar eletricidade limpa!"
                },
                {
                    question: "Qual gás as plantas absorvem do ar?",
                    image: "🌿",
                    options: ["Oxigênio", "Gás carbônico", "Nitrogênio", "Hidrogênio"],
                    correct: 1,
                    explanation: "As plantas absorvem gás carbônico e liberam oxigênio!"
                },
                {
                    question: "Quanto tempo uma garrafa plástica demora para se decompor?",
                    image: "🥤",
                    options: ["1 ano", "10 anos", "Centenas de anos", "1 mês"],
                    correct: 2,
                    explanation: "Garrafas plásticas demoram centenas de anos para se decompor na natureza!"
                }
            ],
            9: [
                {
                    question: "O que é efeito estufa?",
                    image: "🌍",
                    options: ["Resfriamento da Terra", "Aquecimento da Terra", "Chuva constante", "Vento forte"],
                    correct: 1,
                    explanation: "O efeito estufa é o aquecimento da Terra causado pelos gases poluentes!"
                },
                {
                    question: "Qual a principal causa do aquecimento global?",
                    image: "🏭",
                    options: ["Plantas", "Animais", "Atividades humanas", "Vulcões"],
                    correct: 2,
                    explanation: "As atividades humanas, como queimar combustíveis, causam o aquecimento global!"
                },
                {
                    question: "O que é energia hidrelétrica?",
                    image: "💧",
                    options: ["Energia do vento", "Energia da água", "Energia do sol", "Energia do fogo"],
                    correct: 1,
                    explanation: "Energia hidrelétrica é gerada pela força da água em movimento!"
                },
                {
                    question: "Qual é o principal gás do efeito estufa?",
                    image: "☁️",
                    options: ["Oxigênio", "Nitrogênio", "Gás carbônico (CO2)", "Hidrogênio"],
                    correct: 2,
                    explanation: "O gás carbônico (CO2) é o principal responsável pelo efeito estufa!"
                },
                {
                    question: "O que é biodiversidade?",
                    image: "🦋",
                    options: ["Variedade de vida na Terra", "Tipo de energia", "Tipo de poluição", "Tipo de reciclagem"],
                    correct: 0,
                    explanation: "Biodiversidade é a variedade de plantas, animais e outros seres vivos!"
                }
            ],
            10: [
                {
                    question: "O que são combustíveis fósseis?",
                    image: "⛽",
                    options: ["Energias renováveis", "Petróleo, carvão e gás natural", "Energia solar e eólica", "Energia das plantas"],
                    correct: 1,
                    explanation: "Combustíveis fósseis são petróleo, carvão e gás natural, que poluem o ambiente!"
                },
                {
                    question: "O que é desenvolvimento sustentável?",
                    image: "🌱",
                    options: ["Usar todos os recursos", "Crescer sem pensar no futuro", "Crescer cuidando do meio ambiente", "Parar de crescer"],
                    correct: 2,
                    explanation: "Desenvolvimento sustentável é crescer economicamente cuidando do meio ambiente!"
                },
                {
                    question: "Qual é a importância da camada de ozônio?",
                    image: "🛡️",
                    options: ["Esquenta a Terra", "Protege dos raios solares", "Causa chuva", "Não tem importância"],
                    correct: 1,
                    explanation: "A camada de ozônio nos protege dos raios ultravioleta prejudiciais do sol!"
                },
                {
                    question: "O que é pegada de carbono?",
                    image: "👣",
                    options: ["Marca no chão", "Quantidade de CO2 que produzimos", "Tipo de animal", "Tipo de planta"],
                    correct: 1,
                    explanation: "Pegada de carbono é a quantidade de CO2 que nossas ações produzem!"
                },
                {
                    question: "Como a energia geotérmica é obtida?",
                    image: "🌋",
                    options: ["Do vento", "Do calor da Terra", "Do sol", "Da água"],
                    correct: 1,
                    explanation: "Energia geotérmica vem do calor natural do interior da Terra!"
                }
            ]
        };
        
        this.questions = [];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.shuffleQuestions();
    }
    
    setupEventListeners() {
        // Não há listeners específicos aqui, pois as funções são chamadas diretamente do HTML
    }
    
    loadQuestionsForAge(age) {
        if (this.questionsByAge[age]) {
            this.questions = [...this.questionsByAge[age]];
            this.selectedAge = age;
            this.shuffleQuestions();
        }
    }
    
    shuffleQuestions() {
        // Embaralhar perguntas para variedade
        for (let i = this.questions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.questions[i], this.questions[j]] = [this.questions[j], this.questions[i]];
        }
    }
    
    startQuiz() {
        // Usar idade padrão de 8 anos para perguntas adequadas
        this.loadQuestionsForAge(8);
        this.gameStarted = true;
        this.showScreen('quiz-game');
        this.loadQuestion();
        this.startTimer();
        
        // Som de início e música de fundo
        if (window.audioManager) {
            window.audioManager.playSound('levelStart', 0.6);
            window.audioManager.playMusic('quiz', true);
        }
    }
    
    showScreen(screenId) {
        document.querySelectorAll('.quiz-screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }
    
    loadQuestion() {
        const question = this.questions[this.currentQuestion];
        
        // Atualizar progresso
        const progress = ((this.currentQuestion + 1) / this.questions.length) * 100;
        document.getElementById('progressBar').style.width = progress + '%';
        document.getElementById('progressText').textContent = `Pergunta ${this.currentQuestion + 1} de ${this.questions.length}`;
        
        // Atualizar pontuação
        document.getElementById('scoreValue').textContent = this.score;
        
        // Carregar pergunta
        document.getElementById('questionText').textContent = question.question;
        document.getElementById('questionImage').textContent = question.image;
        
        // Carregar opções
        const answersContainer = document.getElementById('answersContainer');
        answersContainer.innerHTML = '';
        
        question.options.forEach((option, index) => {
            const answerDiv = document.createElement('div');
            answerDiv.className = 'answer-option';
            answerDiv.textContent = option;
            answerDiv.onclick = () => this.selectAnswer(index, answerDiv);
            answersContainer.appendChild(answerDiv);
        });
        
        // Resetar estado
        this.selectedAnswer = null;
        document.getElementById('nextBtn').disabled = true;
        
        // Resetar timer
        this.timeLeft = 120;
        this.updateTimer();
    }
    
    selectAnswer(answerIndex, answerElement) {
        // Remover seleção anterior
        document.querySelectorAll('.answer-option').forEach(option => {
            option.classList.remove('selected');
        });
        
        // Selecionar nova resposta
        answerElement.classList.add('selected');
        this.selectedAnswer = answerIndex;
        
        // Habilitar botão próxima
        document.getElementById('nextBtn').disabled = false;
        
        // Som de seleção
        if (window.audioManager) {
            window.audioManager.playSound('click', 0.4);
        }
    }
    
    nextQuestion() {
        if (this.selectedAnswer === null) return;
        
        this.checkAnswer();
        
        setTimeout(() => {
            this.currentQuestion++;
            
            if (this.currentQuestion >= this.questions.length) {
                this.endQuiz();
            } else {
                this.loadQuestion();
            }
        }, 2000);
    }
    
    checkAnswer() {
        const question = this.questions[this.currentQuestion];
        const isCorrect = this.selectedAnswer === question.correct;
        
        // Marcar respostas
        const answerOptions = document.querySelectorAll('.answer-option');
        answerOptions.forEach((option, index) => {
            if (index === question.correct) {
                option.classList.add('correct');
            } else if (index === this.selectedAnswer && !isCorrect) {
                option.classList.add('incorrect');
            }
        });
        
        // Atualizar pontuação
        if (isCorrect) {
            this.correctAnswers++;
            const timeBonus = Math.max(0, Math.floor(this.timeLeft / 10));
            this.score += 100 + timeBonus;
            this.consecutiveCorrect++;
            
            // Sons baseados na performance
            if (this.consecutiveCorrect >= 5) {
                if (window.audioManager) {
                    window.audioManager.playSound('perfect', 0.8);
                }
            } else if (this.consecutiveCorrect >= 3) {
                if (window.audioManager) {
                    window.audioManager.playSound('streak', 0.7);
                }
            } else {
                if (window.audioManager) {
                    window.audioManager.playSound('quizCorrect', 0.6);
                }
            }
        } else {
            this.consecutiveCorrect = 0;
            if (window.audioManager) {
                window.audioManager.playSound('quizWrong', 0.5);
            }
        }
        
        // Mostrar feedback
        this.showFeedback(isCorrect, question.explanation);
        
        // Desabilitar opções
        answerOptions.forEach(option => {
            option.style.pointerEvents = 'none';
        });
        
        // Parar timer
        this.stopTimer();
    }
    
    showFeedback(isCorrect, explanation) {
        const feedback = document.getElementById('answerFeedback');
        const icon = document.getElementById('feedbackIcon');
        const text = document.getElementById('feedbackText');
        const explanationEl = document.getElementById('feedbackExplanation');
        
        icon.textContent = isCorrect ? '✅' : '❌';
        text.textContent = isCorrect ? 'Correto!' : 'Ops! Tente novamente!';
        explanationEl.textContent = explanation;
        
        feedback.classList.add('show');
        
        setTimeout(() => {
            feedback.classList.remove('show');
        }, 1800);
    }
    
    skipQuestion() {
        // Som de clique
        if (window.audioManager) {
            window.audioManager.playSound('click', 0.4);
        }
        
        this.currentQuestion++;
        
        if (this.currentQuestion >= this.questions.length) {
            this.endQuiz();
        } else {
            this.loadQuestion();
        }
    }
    
    startTimer() {
        this.timer = setInterval(() => {
            this.timeLeft--;
            this.updateTimer();
            
            if (this.timeLeft <= 0) {
                this.timeUp();
            }
        }, 1000);
    }
    
    updateTimer() {
        const timerElement = document.getElementById('timerValue');
        timerElement.textContent = this.timeLeft;
        
        // Mudar cor baseado no tempo
        timerElement.className = 'timer-value';
        if (this.timeLeft <= 30) {
            timerElement.classList.add('danger');
            // Som de alerta quando tempo está acabando
            if (this.timeLeft === 30 && window.audioManager) {
                window.audioManager.playSound('timeWarning', 0.5);
            }
        } else if (this.timeLeft <= 60) {
            timerElement.classList.add('warning');
        }
    }
    
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
    
    timeUp() {
        this.stopTimer();
        
        // Parar música de fundo
        if (window.audioManager) {
            window.audioManager.stopMusic();
        }
        
        // Som de tempo esgotado
        if (window.audioManager) {
            window.audioManager.playSound('timeUp', 0.6);
        }
        
        // Resetar sequência de acertos
        this.consecutiveCorrect = 0;
        
        // Mostrar resposta correta
        const question = this.questions[this.currentQuestion];
        const answerOptions = document.querySelectorAll('.answer-option');
        answerOptions[question.correct].classList.add('correct');
        
        // Mostrar feedback
        this.showFeedback(false, question.explanation);
        
        // Desabilitar opções
        answerOptions.forEach(option => {
            option.style.pointerEvents = 'none';
        });
        
        setTimeout(() => {
            this.currentQuestion++;
            
            if (this.currentQuestion >= this.questions.length) {
                this.endQuiz();
            } else {
                this.loadQuestion();
            }
        }, 2000);
    }
    
    endQuiz() {
        this.stopTimer();
        
        // Parar música de fundo
        if (window.audioManager) {
            window.audioManager.stopMusic();
        }
        
        this.showResults();
    }
    
    showResults() {
        this.showScreen('quiz-results');
        
        const accuracy = Math.round((this.correctAnswers / this.questions.length) * 100);
        
        // Determinar medalha e mensagem
        let medal, title, message;
        if (accuracy >= 80) {
            medal = '🏆';
            title = 'Excelente!';
            message = 'Você é um verdadeiro defensor do meio ambiente!';
        } else if (accuracy >= 60) {
            medal = '🥈';
            title = 'Muito Bem!';
            message = 'Você tem bons conhecimentos sobre sustentabilidade!';
        } else if (accuracy >= 40) {
            medal = '🥉';
            title = 'Bom Trabalho!';
            message = 'Continue aprendendo sobre o meio ambiente!';
        } else {
            medal = '🌱';
            title = 'Continue Tentando!';
            message = 'Cada tentativa é um passo para aprender mais!';
        }
        
        // Atualizar elementos
        document.getElementById('resultsMedal').textContent = medal;
        document.getElementById('resultsTitle').textContent = title;
        document.getElementById('resultsSubtitle').textContent = 'Você completou o EcoQuiz!';
        document.getElementById('resultsMessage').innerHTML = `<p>${message}</p>`;
        
        // Animar estatísticas
        setTimeout(() => {
            if (window.EcoPlay && window.EcoPlay.Utils) {
                window.EcoPlay.Utils.animateCounter(document.getElementById('finalScore'), 0, this.score);
                window.EcoPlay.Utils.animateCounter(document.getElementById('correctAnswers'), 0, this.correctAnswers);
                
                setTimeout(() => {
                    document.getElementById('accuracy').textContent = accuracy + '%';
                }, 500);
            } else {
                document.getElementById('finalScore').textContent = this.score;
                document.getElementById('correctAnswers').textContent = this.correctAnswers;
                document.getElementById('accuracy').textContent = accuracy + '%';
            }
        }, 500);
        
        // Som de conclusão baseado na performance
        if (window.audioManager) {
            if (accuracy >= 80) {
                window.audioManager.playSound('quizComplete', 0.8);
            } else if (accuracy >= 60) {
                window.audioManager.playSound('success', 0.7);
            } else {
                window.audioManager.playSound('quizEnd', 0.5);
            }
        }
    }
    
    restartQuiz() {
        // Resetar variáveis
        this.currentQuestion = 0;
        this.score = 0;
        this.correctAnswers = 0;
        this.timeLeft = 120;
        this.selectedAnswer = null;
        this.gameStarted = false;
        this.consecutiveCorrect = 0;
        
        // Embaralhar perguntas novamente
        this.shuffleQuestions();
        
        // Voltar para tela inicial
        this.showScreen('quiz-start');
        
        // Som de clique
        if (window.audioManager) {
            window.audioManager.playSound('click', 0.4);
        }
    }
}

// Instanciar o quiz quando a página carregar
let ecoQuiz;

document.addEventListener('DOMContentLoaded', function() {
    ecoQuiz = new EcoQuiz();
});

// Funções globais para os botões
function startQuiz() {
    if (ecoQuiz) {
        ecoQuiz.startQuiz();
    }
}

function nextQuestion() {
    if (ecoQuiz) {
        ecoQuiz.nextQuestion();
    }
}

function skipQuestion() {
    if (ecoQuiz) {
        ecoQuiz.skipQuestion();
    }
}

function restartQuiz() {
    if (ecoQuiz) {
        ecoQuiz.restartQuiz();
    }
}

function goHome() {
    if (window.audioManager) {
        window.audioManager.playSound('click', 0.4);
    }
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 200);
}

function goToMinigames() {
    if (window.audioManager) {
        window.audioManager.playSound('click', 0.4);
    }
    setTimeout(() => {
        window.location.href = 'games.html';
    }, 200);
}