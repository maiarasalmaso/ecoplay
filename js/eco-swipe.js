// EcoSwipe - classificar energias com swipe
(function(){
  const state = {
    score: 0,
    lives: 3,
    timeLeft: 60,
    combo: 1,
    running: false,
    deck: [],
    index: 0,
    timerId: null,
    dragging: false,
    dragStartX: 0,
    // níveis
    level: 1,
    progress: 0,
    levelTarget: 0,
    adaptiveIncrements: 0,
    // teclado
    keyboardDX: 0,
    currentCard: null,
  };

  // Configuração de níveis (tempo por nível, tamanho do baralho e metas de acertos)
  const LEVELS = {
    1: { timeLimit: 50, deckSize: 18, targetMatches: 10 },
    2: { timeLimit: 45, deckSize: 20, targetMatches: 13 },
    3: { timeLimit: 40, deckSize: 22, targetMatches: 16 },
    4: { timeLimit: 35, deckSize: 24, targetMatches: 18 },
    5: { timeLimit: 25, deckSize: 26, targetMatches: 20 },
  };
  const MAX_LEVEL = 5;
  const ADAPTIVE = { enabled: true, thresholds: [5, 8], maxIncrements: 2 };

  const ITEMS = [
    { emoji:'🌞', label:'Solar', renewable:true },
    { emoji:'🌬️', label:'Eólica', renewable:true },
    { emoji:'💧', label:'Hidráulica', renewable:true },
    { emoji:'🌱', label:'Biomassa', renewable:true },
    { emoji:'🟤', label:'Carvão', renewable:false },
    { emoji:'🛢️', label:'Petróleo', renewable:false },
    { emoji:'🔥', label:'Gás Natural', renewable:false },
    { emoji:'☢️', label:'Nuclear', renewable:false },
  ];

  const el = {
    scoreValue: document.getElementById('scoreValue'),
    livesValue: document.getElementById('livesValue'),
    timeValue: document.getElementById('timeValue'),
    comboValue: document.getElementById('comboValue'),
    startButton: document.getElementById('startButton'),
    stack: document.getElementById('cardStack'),
    feedback: document.getElementById('feedbackMessage'),
    levelValue: document.getElementById('levelValue'),
    progressValue: document.getElementById('progressValue'),
    // meters
    progressFill: document.getElementById('progressFill'),
    timeFill: document.getElementById('timeFill'),
    progressMeter: document.getElementById('progressMeter'),
    timeMeter: document.getElementById('timeMeter'),
  };

  function levelConfig(){ return LEVELS[state.level] || LEVELS[1]; }

  function init(){
    attachEvents();
    bindInstructionsModal();
    updateUI();
    renderGhostStack();
  }

  function attachEvents(){
    el.startButton.addEventListener('click', startGame);
    window.addEventListener('keydown', (e) => {
      if (!state.running) return;
      const key = e.key;
      if (key === 'ArrowLeft' || key.toLowerCase() === 'a'){
        keyboardNudge(-40);
        e.preventDefault();
      } else if (key === 'ArrowRight' || key.toLowerCase() === 'd'){
        keyboardNudge(40);
        e.preventDefault();
      } else if (key === 'Enter' || key === ' '){
        keyboardCommit();
        e.preventDefault();
      } else if (key === 'Escape'){
        keyboardReset();
        e.preventDefault();
      }
    });
  }

  function bindInstructionsModal(){
    const btn = document.getElementById('instructionsBtn');
    const modal = document.getElementById('instructionsModal');
    const backdrop = document.getElementById('instructionsBackdrop');
    const closeBtn = document.getElementById('closeInstructions');
    if (!btn || !modal) return;
    const open = () => { modal.hidden = false; closeBtn?.focus(); };
    const close = () => { modal.hidden = true; btn?.focus(); };
    btn.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);
    backdrop?.addEventListener('click', close);
    window.addEventListener('keydown', (e)=>{ if (!modal.hidden && e.key==='Escape') close(); });
  }

  function startGame(){
    state.score = 0; state.lives = 3; state.combo = 1; state.running = true;
    state.level = 1; state.progress = 0; state.levelTarget = LEVELS[1].targetMatches;
    state.timeLeft = LEVELS[1].timeLimit;
    state.adaptiveIncrements = 0;
    state.keyboardDX = 0; state.currentCard = null;
    state.deck = buildDeck(LEVELS[1].deckSize);
    state.index = 0;
    updateUI();
    renderCurrent();
    startTimer();
    if (window.audioUnified) audioUnified.playSound('levelStart');
  }

  function buildDeck(n){
    const arr = [];
    for(let i=0;i<n;i++){
      arr.push( ITEMS[Math.floor(Math.random()*ITEMS.length)] );
    }
    return shuffle(arr);
  }

  function shuffle(arr){
    for(let i=arr.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function startTimer(){
    clearInterval(state.timerId);
    state.timerId = setInterval(() => {
      if (!state.running) return;
      state.timeLeft--; if (state.timeLeft<=0){ state.timeLeft=0; gameOver('Tempo esgotado'); }
      if (state.timeLeft === 10 || state.timeLeft === 5){ if (window.audioUnified) audioUnified.playSound('timeWarning'); }
      updateUI();
    }, 1000);
  }

  function updateUI(){
    el.scoreValue.textContent = String(state.score);
    el.livesValue.textContent = String(state.lives);
    el.timeValue.textContent = `${state.timeLeft}s`;
    el.comboValue.textContent = `x${state.combo}`;
    if (el.levelValue) el.levelValue.textContent = String(state.level);
    if (el.progressValue) el.progressValue.textContent = `${state.progress}/${state.levelTarget}`;

    // meters: progress
    if (el.progressFill && state.levelTarget > 0){
      const pct = Math.max(0, Math.min(100, Math.round((state.progress / state.levelTarget) * 100)));
      el.progressFill.style.width = pct + '%';
      if (el.progressMeter){
        el.progressMeter.setAttribute('aria-valuenow', String(pct));
        el.progressMeter.setAttribute('aria-valuemax', '100');
        el.progressMeter.setAttribute('aria-valuemin', '0');
      }
    }
    // meters: time
    const cfg = levelConfig();
    if (el.timeFill && cfg.timeLimit > 0){
      const pctT = Math.max(0, Math.min(100, Math.round((state.timeLeft / cfg.timeLimit) * 100)));
      el.timeFill.style.width = pctT + '%';
      el.timeFill.classList.remove('warn','urgent');
      if (pctT <= 40) el.timeFill.classList.add('warn');
      if (pctT <= 20) el.timeFill.classList.add('urgent');
      if (el.timeMeter){
        el.timeMeter.setAttribute('aria-valuenow', String(pctT));
        el.timeMeter.setAttribute('aria-valuemax', '100');
        el.timeMeter.setAttribute('aria-valuemin', '0');
      }
    }
  }

  function renderGhostStack(){
    el.stack.innerHTML = '';
    for(let i=0;i<5;i++){
      const ghost = document.createElement('div');
      ghost.className = 'card ghost';
      el.stack.appendChild(ghost);
    }
  }

  function renderCurrent(){
    renderGhostStack();
    const item = state.deck[state.index];
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<div class="emoji">${item.emoji}</div>
      <div class="label">${item.label}</div>`;
    el.stack.appendChild(card);
    state.currentCard = card; state.keyboardDX = 0;

    // Gestos
    card.addEventListener('pointerdown', (ev) => {
      if (!state.running) return;
      state.dragging = true; state.dragStartX = ev.clientX;
      card.setPointerCapture(ev.pointerId);
      // highlight targets enquanto arrasta
      document.getElementById('targetLeft')?.classList.add('highlight');
      document.getElementById('targetRight')?.classList.add('highlight');
    });
    card.addEventListener('pointermove', (ev) => {
      if (!state.dragging || !state.running) return;
      const dx = ev.clientX - state.dragStartX;
      card.style.transform = `translate(calc(-50% + ${dx}px), -50%) rotate(${dx/22}deg)`;
    });
    const clearHighlights = () => {
      document.getElementById('targetLeft')?.classList.remove('highlight');
      document.getElementById('targetRight')?.classList.remove('highlight');
    };
    const onUp = (ev) => {
      if (!state.dragging) return;
      state.dragging = false;
      const dx = ev.clientX - state.dragStartX;
      clearHighlights();
      card.style.transform = '';
      state.keyboardDX = 0;
      if (dx < -80){ card.classList.add('swipe-left'); setTimeout(()=>send('left'), 230); }
      else if (dx > 80){ card.classList.add('swipe-right'); setTimeout(()=>send('right'), 230); }
    };
    card.addEventListener('pointerup', onUp);
    card.addEventListener('pointercancel', onUp);
  }

  function send(direction){
    if (!state.running) return;
    const item = state.deck[state.index];
    const correct = (direction==='left' && item.renewable) || (direction==='right' && !item.renewable);
    const currentCard = el.stack.querySelector('.card:not(.ghost)');
    if (correct){
      state.score += 10 * state.combo;
      state.combo = Math.min(state.combo+1, 9);
      state.progress += 1;
      if (currentCard) currentCard.classList.add('feedback-correct');
      // ajuste adaptativo
      if (ADAPTIVE.enabled){
        if (state.combo >= ADAPTIVE.thresholds[0] && state.adaptiveIncrements < 1){
          state.levelTarget += 1; state.adaptiveIncrements += 1;
          el.feedback.textContent = `⚙️ Meta ajustada (+1) — combo x${state.combo}`;
        }
        if (state.combo >= ADAPTIVE.thresholds[1] && state.adaptiveIncrements < 2){
          state.levelTarget += 1; state.adaptiveIncrements += 1;
          el.feedback.textContent = `⚙️ Meta ajustada (+1) — combo x${state.combo}`;
        }
        updateUI();
      }
      el.feedback.textContent = `✔️ Correto (${item.label})`;
      if (window.audioUnified) audioUnified.playSound('quizCorrect');
    } else {
      state.lives -= 1;
      state.combo = 1;
      if (currentCard) currentCard.classList.add('feedback-error');
      el.feedback.textContent = `❌ Erro (${item.label})`;
      if (window.audioUnified) audioUnified.playSound('quizWrong');
      if (state.lives<=0){ gameOver('Sem vidas'); return; }
    }
    state.index += 1;
    updateUI();

    if (state.progress >= state.levelTarget){
      levelUp();
      return;
    }

    if (state.index >= state.deck.length){
      state.score += 100;
      const cfg = levelConfig();
      state.deck = buildDeck(cfg.deckSize);
      state.index = 0;
    }
    renderCurrent();
  }

  function levelUp(){
    if (state.level < MAX_LEVEL){
      state.level += 1;
      const cfg = levelConfig();
      state.levelTarget = cfg.targetMatches;
      state.progress = 0;
      state.timeLeft = cfg.timeLimit;
      state.adaptiveIncrements = 0;
      state.deck = buildDeck(cfg.deckSize);
      state.index = 0;
      el.feedback.textContent = `⭐ Nível ${state.level}!`;
      if (window.audioUnified) audioUnified.playSound('levelUp');
      updateUI();
      renderCurrent();
    } else {
      // Se já está no nível máximo, continue com metas repetidas
      state.progress = 0;
      const cfg = levelConfig();
      state.levelTarget = cfg.targetMatches;
      el.feedback.textContent = `🔥 Nível Máximo! Continue marcando pontos!`;
      updateUI();
    }
  }

  function gameOver(reason){
    state.running = false; clearInterval(state.timerId);
    el.feedback.textContent = `🏁 Fim de jogo — ${reason}`;
    if (window.audioUnified) audioUnified.playSound('gameOver');
  }

  function keyboardNudge(delta){
    if (!state.running || state.dragging) return;
    const card = state.currentCard; if (!card) return;
    state.keyboardDX = Math.max(-160, Math.min(160, state.keyboardDX + delta));
    card.style.transform = `translate(calc(-50% + ${state.keyboardDX}px), -50%) rotate(${state.keyboardDX/22}deg)`;
    document.getElementById('targetLeft')?.classList.add('highlight');
    document.getElementById('targetRight')?.classList.add('highlight');
    if (Math.abs(state.keyboardDX) >= 80){
      const dir = state.keyboardDX < 0 ? 'left' : 'right';
      card.classList.add(dir==='left' ? 'swipe-left' : 'swipe-right');
      document.getElementById('targetLeft')?.classList.remove('highlight');
      document.getElementById('targetRight')?.classList.remove('highlight');
      state.keyboardDX = 0;
      setTimeout(()=>send(dir), 230);
    }
  }

  function keyboardCommit(){
    if (!state.running || state.dragging) return;
    const card = state.currentCard; if (!card) return;
    if (Math.abs(state.keyboardDX) >= 80){
      const dir = state.keyboardDX < 0 ? 'left' : 'right';
      card.classList.add(dir==='left' ? 'swipe-left' : 'swipe-right');
      document.getElementById('targetLeft')?.classList.remove('highlight');
      document.getElementById('targetRight')?.classList.remove('highlight');
      state.keyboardDX = 0;
      setTimeout(()=>send(dir), 230);
    } else {
      keyboardReset();
    }
  }

  function keyboardReset(){
    const card = state.currentCard; if (!card) return;
    state.keyboardDX = 0;
    card.style.transform = '';
    document.getElementById('targetLeft')?.classList.remove('highlight');
    document.getElementById('targetRight')?.classList.remove('highlight');
  }

  document.addEventListener('DOMContentLoaded', init);
})();