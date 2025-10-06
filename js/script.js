// JavaScript principal do EcoPlay
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Inicialização da aplicação
function initializeApp() {
    setupNavigation();
    setupSoundEffects();
    setupAnimations();
    setupScrollEffects();
}

// Configuração da navegação
function setupNavigation() {
    // Navegação suave entre seções
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Atualizar link ativo
                updateActiveNavLink(this);
            }
        });
    });
    
    // Detectar seção ativa durante scroll
    window.addEventListener('scroll', updateActiveNavOnScroll);
}

// Atualizar link ativo na navegação
function updateActiveNavLink(activeLink) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    activeLink.classList.add('active');
}

// Atualizar navegação baseada no scroll
function updateActiveNavOnScroll() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 150;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
            const correspondingLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
            if (correspondingLink) {
                updateActiveNavLink(correspondingLink);
            }
        }
    });
}

// Sistema de efeitos sonoros
const SoundManager = {
    sounds: {},
    enabled: true,
    
    // Inicializar sons (usando Web Audio API para compatibilidade)
    init() {
        // Criar contexto de áudio
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Sons básicos usando osciladores
        this.createSounds();
    },
    
    // Criar sons sintéticos
    createSounds() {
        this.sounds = {
            click: () => this.playTone(800, 0.1, 'sine'),
            hover: () => this.playTone(600, 0.05, 'sine'),
            success: () => this.playSuccessSound(),
            error: () => this.playErrorSound(),
            start: () => this.playStartSound()
        };
    },
    
    // Tocar tom básico
    playTone(frequency, duration, type = 'sine') {
        if (!this.enabled || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    },
    
    // Som de sucesso
    playSuccessSound() {
        if (!this.enabled) return;
        this.playTone(523, 0.2); // C5
        setTimeout(() => this.playTone(659, 0.2), 100); // E5
        setTimeout(() => this.playTone(784, 0.3), 200); // G5
    },
    
    // Som de erro
    playErrorSound() {
        if (!this.enabled) return;
        this.playTone(300, 0.2);
        setTimeout(() => this.playTone(250, 0.3), 150);
    },
    
    // Som de início
    playStartSound() {
        if (!this.enabled) return;
        this.playTone(440, 0.1);
        setTimeout(() => this.playTone(554, 0.1), 100);
        setTimeout(() => this.playTone(659, 0.2), 200);
    },
    
    // Tocar som
    play(soundName) {
        if (this.sounds[soundName]) {
            this.sounds[soundName]();
        }
    },
    
    // Alternar sons
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }
};

// Configurar efeitos sonoros
function setupSoundEffects() {
    // Inicializar sistema de som após interação do usuário
    document.addEventListener('click', function initAudio() {
        SoundManager.init();
        document.removeEventListener('click', initAudio);
    }, { once: true });
    
    // Adicionar sons aos botões
    document.addEventListener('click', function(e) {
        if (e.target.matches('button, .play-button, .nav-link')) {
            SoundManager.play('click');
        }
    });
    
    // Sons de hover
    document.addEventListener('mouseover', function(e) {
        if (e.target.matches('button, .play-button, .game-card, .nav-link')) {
            SoundManager.play('hover');
        }
    });
}

// Configurar animações
function setupAnimations() {
    // Animação de entrada para elementos
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observar elementos animáveis
    document.querySelectorAll('.game-card, .feature-item, .about-feature').forEach(el => {
        observer.observe(el);
    });
}

// Efeitos de scroll
function setupScrollEffects() {
    // Parallax suave para elementos flutuantes
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.floating-item');
        
        parallaxElements.forEach((element, index) => {
            const speed = 0.5 + (index * 0.1);
            const yPos = -(scrolled * speed);
            element.style.transform = `translateY(${yPos}px)`;
        });
    });
}

// Funções de navegação
function startEcoQuiz() {
    SoundManager.play('start');
    setTimeout(() => {
        window.location.href = 'ecoquiz.html';
    }, 300);
}

function goHome() {
    SoundManager.play('click');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 200);
}

function goToMinigames() {
    SoundManager.play('start');
    setTimeout(() => {
        window.location.href = 'games.html';
    }, 300);
}

function goToGamesExplorer() {
    SoundManager.play('start');
    setTimeout(() => {
        window.location.href = 'games.html';
    }, 300);
}

// Utilitários
const Utils = {
    // Debounce para otimizar eventos
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Animação de contagem
    animateCounter(element, start, end, duration = 1000) {
        const startTime = performance.now();
        const startValue = start;
        const endValue = end;
        
        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-out)
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.round(startValue + (endValue - startValue) * easeOut);
            
            element.textContent = currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        }
        
        requestAnimationFrame(updateCounter);
    },
    
    // Mostrar notificação
    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Estilos inline para a notificação
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            borderRadius: '10px',
            color: 'white',
            fontWeight: '600',
            zIndex: '9999',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease',
            backgroundColor: type === 'success' ? '#4CAF50' : 
                           type === 'error' ? '#f44336' : '#2196F3'
        });
        
        document.body.appendChild(notification);
        
        // Animar entrada
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remover após duração
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, duration);
    }
};

// Adicionar estilos CSS para animações
const animationStyles = `
    .animate-in {
        animation: slideInUp 0.6s ease-out forwards;
    }
    
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .notification {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
`;

// Adicionar estilos ao documento
const styleSheet = document.createElement('style');
styleSheet.textContent = animationStyles;
document.head.appendChild(styleSheet);

// Exportar para uso global
window.EcoPlay = {
    SoundManager,
    Utils,
    startEcoQuiz,
    goHome
};