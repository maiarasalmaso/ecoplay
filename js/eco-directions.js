// EcoDireções - lógica de jogo
(function(){
  const state = {
    level: 1,
    score: 0,
    lives: 3,
    timeLeft: 60,
    memoryMode: false,
    running: false,
    currentItem: null,
    timerId: null,
    levelProgress: 0,
    levelTarget: 0,
  };

  const COLORS = {
    up: { name: 'Amarelo', value: '#ffd54f', class: 'yellow' },
    right: { name: 'Azul', value: '#64b5f6', class: 'blue' },
    down: { name: 'Azul Claro', value: '#81d4fa', class: 'lightblue' },
    left: { name: 'Verde', value: '#81c784', class: 'green' },
  };

  const ITEMS = [
    { emoji: '🔋', label: 'Bateria', direction: 'right' },
    { emoji: '💡', label: 'Lâmpada', direction: 'up' },
    { emoji: '🌞', label: 'Solar', direction: 'up' },
    { emoji: '💧', label: 'Hidro', direction: 'right' },
    { emoji: '🌬️', label: 'Eólica', direction: 'down' },
    { emoji: '🌱', label: 'Biomassa', direction: 'left' },
    { emoji: '⚡', label: 'Energia', direction: 'up' },
    { emoji: '🧪', label: 'Resíduo Químico', direction: 'left' },
  ];

  // DOM refs
  const el = {
    levelValue: document.getElementById('levelValue'),
    scoreValue: document.getElementById('scoreValue'),
    livesValue: document.getElementById('livesValue'),
    timeValue: document.getElementById('timeValue'),
    startButton: document.getElementById('startButton'),
    memoryToggle: document.getElementById('memoryModeToggle'),
    gameArea: document.querySelector('.game-area'),
    itemEmoji: document.getElementById('itemEmoji'),
    itemLabel: document.getElementById('itemLabel'),
    feedbackMessage: document.getElementById('feedbackMessage'),
    bins: {
      up: document.getElementById('bin-up'),
      right: document.getElementById('bin-right'),
      down: document.getElementById('bin-down'),
      left: document.getElementById('bin-left'),
    }
  };

  function init(){
    attachEvents();
    updateUI();
    applyMemoryMode();
  }

  function attachEvents(){
    el.startButton.addEventListener('click', startGame);
    el.memoryToggle.addEventListener('change', () => {
      state.memoryMode = el.memoryToggle.checked;
      applyMemoryMode();
    });

    // Teclado
    window.addEventListener('keydown', (e) => {
      if (!state.running) return;
      const key = e.key.toLowerCase();
      if (['arrowup','w'].includes(key)) handleSend('up');
      else if (['arrowright','d'].includes(key)) handleSend('right');
      else if (['arrowdown','s'].includes(key)) handleSend('down');
      else if (['arrowleft','a'].includes(key)) handleSend('left');
    });

    // Click nos bins como alternativa
    Object.entries(el.bins).forEach(([dir, node]) => {
      node.addEventListener('click', () => {
        if (!state.running) return;
        handleSend(dir);
      });
    });
  }

  const LEVELS = {
    1: { timeLimit: 60, targetMatches: 5 },
    2: { timeLimit: 55, targetMatches: 8 },
    3: { timeLimit: 50, targetMatches: 10 },
    4: { timeLimit: 45, targetMatches: 12 },
    5: { timeLimit: 40, targetMatches: 15 },
  };

  function startGame(){
    state.level = 1;
    state.score = 0;
    state.lives = 3;
    const cfg = LEVELS[1];
    state.timeLeft = cfg.timeLimit;
    state.levelTarget = cfg.targetMatches;
    state.levelProgress = 0;
    state.running = true;
    state.memoryMode = el.memoryToggle.checked;
    applyMemoryMode();
    updateUI();
    nextItem();
    startTimer();
  }

  function startTimer(){
    clearInterval(state.timerId);
    state.timerId = setInterval(() => {
      if (!state.running) return;
      state.timeLeft--;
      if (state.timeLeft <= 0){
        state.timeLeft = 0;
        gameOver('Tempo esgotado!');
      }
      updateUI();
    }, 1000);
  }

  function updateUI(){
    el.levelValue.textContent = String(state.level);
    el.scoreValue.textContent = String(state.score);
    el.livesValue.textContent = String(state.lives);
    el.timeValue.textContent = `${state.timeLeft}s`;
  }

  function nextItem(){
    const item = ITEMS[Math.floor(Math.random()*ITEMS.length)];
    state.currentItem = item;
    const color = COLORS[item.direction];
    el.itemEmoji.textContent = item.emoji;
    el.itemLabel.textContent = item.label;
    el.itemLabel.style.borderBottom = `3px solid ${color.value}`;
    el.feedbackMessage.textContent = '';
  }

  function handleSend(direction){
    const isCorrect = state.currentItem && state.currentItem.direction === direction;
    if (isCorrect){
      const color = COLORS[direction];
      state.score += 10;
      state.levelProgress += 1;
      el.feedbackMessage.textContent = `✔️ Correto! ${color.name}`;
      pulse(el.bins[direction]);
      if (state.levelProgress >= state.levelTarget) {
        levelUp();
      }
      nextItem();
    } else {
      state.lives -= 1;
      el.feedbackMessage.textContent = '❌ Erro!';
      shake(el.bins[direction]);
      if (state.lives <= 0){
        gameOver('Sem vidas!');
      }
    }
    updateUI();
  }

  function levelUp(){
    state.level += 1;
    const maxLevel = Math.max(...Object.keys(LEVELS).map(Number));
    const cfg = LEVELS[state.level] || LEVELS[maxLevel];
    state.timeLeft = cfg.timeLimit;
    state.levelTarget = cfg.targetMatches;
    state.levelProgress = 0;
    el.feedbackMessage.textContent = `⬆️ Nível ${state.level}!`;
  }

  function gameOver(reason){
    state.running = false;
    clearInterval(state.timerId);
    el.feedbackMessage.textContent = `🏁 Fim de jogo — ${reason}`;
  }

  function pulse(node){
    node.animate([
      { transform: node.style.transform || 'none', filter: 'brightness(1)' },
      { transform: 'scale(1.06)', filter: 'brightness(1.2)' },
      { transform: node.style.transform || 'none', filter: 'brightness(1)' },
    ], { duration: 300, easing: 'ease-out' });
  }

  function shake(node){
    node.animate([
      { transform: 'translateX(0)' },
      { transform: 'translateX(-6px)' },
      { transform: 'translateX(6px)' },
      { transform: 'translateX(0)' },
    ], { duration: 220, easing: 'ease-out' });
  }

  function applyMemoryMode(){
    const method = state.memoryMode ? 'add' : 'remove';
    document.body.classList[method]('memory-mode');
  }

  // init
  document.addEventListener('DOMContentLoaded', init);
})();