// Sistema de Sons de Clique para Botões de Menu
// Este arquivo adiciona som de clique em todos os botões de menu do site

class MenuClickSounds {
    constructor() {
        this.audioManager = null;
        this.audioUnified = null;
        this.initialized = false;
        this.clickVolume = 0.3;
        
        // Seletores para todos os tipos de botões de menu
        this.buttonSelectors = [
            '.nav-link',
            '.play-button',
            '.menu-btn',
            '.game-btn',
            '.btn',
            '.control-btn',
            '.back-btn',
            '.back-button',
            '.start-button',
            '.continue-button',
            '.restart-button',
            '.menu-button',
            '.play-game-button',
            '.difficulty-btn',
            '.category-btn',
            '.audio-toggle',
            '.toggle-btn',
            '.close-btn',
            '.help-btn',
            '.sound-btn',
            '.music-btn',
            '.mute-btn',
            '.pause-btn',
            '.resume-btn',
            '.next-btn',
            '.skip-btn',
            '.quiz-btn',
            '.start-quiz-btn',
            '.victory-btn',
            '.game-over-btn',
            '.level-btn',
            '.option-btn',
            '.choice-btn',
            '.emoji-btn',
            '.touch-btn',
            '.hud-btn',
            '.filter-select',
            '.nav-btn',
            '.play-sound-btn',
            '.next-button',
            '.play-again-button',
            '.retry-button',
            '.tutorial-btn',
            '.achievement-close',
            '.quiz-close',
            '.help-close'
        ];
        
        this.init();
    }

    async init() {
        try {
            // Aguardar o carregamento do DOM
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.setupAudio());
            } else {
                this.setupAudio();
            }
        } catch (error) {
            console.warn('Erro ao inicializar sons de clique:', error);
        }
    }

    async setupAudio() {
        try {
            // Aguardar um pouco para garantir que os sistemas de áudio estejam carregados
            await this.waitForAudioSystems();
            
            // Configurar referências para os sistemas de áudio
            this.audioManager = window.audioManager;
            this.audioUnified = window.audioUnified;
            
            if (this.audioManager || this.audioUnified) {
                this.initialized = true;
                this.addClickListeners();
                console.log('Sistema de sons de clique inicializado com sucesso');
            } else {
                console.warn('Sistemas de áudio não encontrados. Sons de clique desabilitados.');
            }
        } catch (error) {
            console.warn('Erro ao configurar áudio para cliques:', error);
        }
    }

    async waitForAudioSystems() {
        let attempts = 0;
        const maxAttempts = 50; // 5 segundos máximo
        
        while (attempts < maxAttempts) {
            if (window.audioManager || window.audioUnified) {
                // Aguardar mais um pouco para garantir inicialização
                await new Promise(resolve => setTimeout(resolve, 100));
                return;
            }
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
    }

    playClickSound() {
        if (!this.initialized) return;
        
        try {
            // Tentar usar o audioUnified primeiro (sistema mais novo)
            if (this.audioUnified && typeof this.audioUnified.playSound === 'function') {
                this.audioUnified.playSound('click', this.clickVolume);
                return;
            }
            
            // Fallback para audioManager
            if (this.audioManager && typeof this.audioManager.playSound === 'function') {
                this.audioManager.playSound('click', this.clickVolume);
                return;
            }
            
            // Fallback para HTML audio se disponível
            if (this.audioManager && typeof this.audioManager.playHTMLAudio === 'function') {
                this.audioManager.playHTMLAudio('click', this.clickVolume);
                return;
            }
        } catch (error) {
            console.warn('Erro ao reproduzir som de clique:', error);
        }
    }

    addClickListeners() {
        // Adicionar listeners para botões existentes
        this.addListenersToExistingButtons();
        
        // Observar mudanças no DOM para botões adicionados dinamicamente
        this.observeDOMChanges();
        
        // Adicionar listener global para capturar cliques em botões não cobertos
        this.addGlobalClickListener();
    }

    addListenersToExistingButtons() {
        this.buttonSelectors.forEach(selector => {
            const buttons = document.querySelectorAll(selector);
            buttons.forEach(button => {
                this.addClickListenerToButton(button);
            });
        });
    }

    addClickListenerToButton(button) {
        // Verificar se já tem o listener para evitar duplicatas
        if (button.hasAttribute('data-click-sound-added')) return;
        
        // Marcar como processado
        button.setAttribute('data-click-sound-added', 'true');
        
        // Adicionar listener de clique
        button.addEventListener('click', (event) => {
            // Não reproduzir som se o botão estiver desabilitado
            if (button.disabled || button.classList.contains('disabled')) return;
            
            this.playClickSound();
        }, { passive: true });
        
        // Adicionar listener para Enter/Space em elementos focáveis
        button.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                if (!button.disabled && !button.classList.contains('disabled')) {
                    this.playClickSound();
                }
            }
        }, { passive: true });
    }

    observeDOMChanges() {
        // Observar mudanças no DOM para botões adicionados dinamicamente
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        // Verificar se o próprio nó é um botão
                        this.buttonSelectors.forEach(selector => {
                            if (node.matches && node.matches(selector)) {
                                this.addClickListenerToButton(node);
                            }
                        });
                        
                        // Verificar botões filhos
                        this.buttonSelectors.forEach(selector => {
                            const buttons = node.querySelectorAll && node.querySelectorAll(selector);
                            if (buttons) {
                                buttons.forEach(button => {
                                    this.addClickListenerToButton(button);
                                });
                            }
                        });
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    addGlobalClickListener() {
        // Listener global para capturar cliques em elementos que podem ter sido perdidos
        document.addEventListener('click', (event) => {
            const target = event.target;
            
            // Verificar se é um botão ou elemento clicável que não foi coberto
            if (target.tagName === 'BUTTON' || 
                target.classList.contains('clickable') ||
                target.hasAttribute('onclick') ||
                target.role === 'button') {
                
                // Verificar se já tem o som adicionado
                if (!target.hasAttribute('data-click-sound-added')) {
                    // Não reproduzir som se o elemento estiver desabilitado
                    if (!target.disabled && !target.classList.contains('disabled')) {
                        this.playClickSound();
                    }
                }
            }
        }, { passive: true });
    }

    // Método público para reproduzir som de clique manualmente
    static playClick() {
        if (window.menuClickSounds) {
            window.menuClickSounds.playClickSound();
        }
    }

    // Método para ajustar volume dos cliques
    setClickVolume(volume) {
        this.clickVolume = Math.max(0, Math.min(1, volume));
    }

    // Método para reativar o sistema se necessário
    reinitialize() {
        this.initialized = false;
        this.setupAudio();
    }
}

// Inicializar o sistema globalmente
window.menuClickSounds = new MenuClickSounds();

// Função global para reproduzir som de clique
window.playMenuClickSound = function() {
    MenuClickSounds.playClick();
};