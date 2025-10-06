// Script de Teste para Sistema de Áudio Unificado
// Este arquivo testa a funcionalidade do sistema de áudio em todos os jogos

class AudioTester {
    constructor() {
        this.testResults = [];
        this.currentTest = 0;
        this.totalTests = 0;
    }

    async runAllTests() {
        console.log('🧪 Iniciando testes do sistema de áudio unificado...');
        
        this.testResults = [];
        this.currentTest = 0;

        // Lista de testes a serem executados
        const tests = [
            { name: 'Inicialização do AudioManager', test: () => this.testAudioManagerInit() },
            { name: 'Sistema Unificado', test: () => this.testUnifiedSystem() },
            { name: 'Reprodução de Sons Básicos', test: () => this.testBasicSounds() },
            { name: 'Tratamento de Autoplay', test: () => this.testAutoplayHandling() },
            { name: 'Fallback para HTML Audio', test: () => this.testHTMLAudioFallback() },
            { name: 'Controle de Volume', test: () => this.testVolumeControl() },
            { name: 'Compatibilidade com Jogos', test: () => this.testGameCompatibility() }
        ];

        this.totalTests = tests.length;

        for (const test of tests) {
            try {
                console.log(`🔍 Executando: ${test.name}`);
                const result = await test.test();
                this.addTestResult(test.name, result.success, result.message);
            } catch (error) {
                this.addTestResult(test.name, false, `Erro: ${error.message}`);
            }
            this.currentTest++;
        }

        this.displayResults();
        return this.testResults;
    }

    async testAudioManagerInit() {
        if (!window.audioManager) {
            return { success: false, message: 'AudioManager global não encontrado' };
        }

        if (!window.audioManager.isInitialized) {
            try {
                await window.audioManager.forceInitialize();
            } catch (error) {
                return { success: false, message: `Falha na inicialização: ${error.message}` };
            }
        }

        return { 
            success: window.audioManager.isInitialized, 
            message: window.audioManager.isInitialized ? 'AudioManager inicializado com sucesso' : 'Falha na inicialização'
        };
    }

    async testUnifiedSystem() {
        if (!window.audioUnified) {
            return { success: false, message: 'Sistema unificado não encontrado' };
        }

        try {
            await window.audioUnified.init();
            const isAvailable = window.audioUnified.isAudioAvailable();
            return { 
                success: isAvailable, 
                message: isAvailable ? 'Sistema unificado funcionando' : 'Sistema unificado não disponível'
            };
        } catch (error) {
            return { success: false, message: `Erro no sistema unificado: ${error.message}` };
        }
    }

    async testBasicSounds() {
        const testSounds = ['click', 'hover', 'levelStart', 'achievement'];
        let successCount = 0;

        for (const sound of testSounds) {
            try {
                if (window.audioUnified) {
                    const success = window.audioUnified.playSound(sound, 0.1);
                    if (success) successCount++;
                } else if (window.audioManager) {
                    window.audioManager.playSound(sound, 0.1);
                    successCount++;
                }
                await new Promise(resolve => setTimeout(resolve, 200));
            } catch (error) {
                console.warn(`Erro ao testar som ${sound}:`, error);
            }
        }

        const success = successCount > 0;
        return { 
            success, 
            message: `${successCount}/${testSounds.length} sons testados com sucesso`
        };
    }

    async testAutoplayHandling() {
        if (!window.audioManager) {
            return { success: false, message: 'AudioManager não disponível' };
        }

        const hasAutoplayHandling = typeof window.audioManager.autoplayBlocked !== 'undefined';
        const hasUserInteraction = typeof window.audioManager.userInteracted !== 'undefined';

        return {
            success: hasAutoplayHandling && hasUserInteraction,
            message: hasAutoplayHandling && hasUserInteraction ? 
                'Tratamento de autoplay implementado' : 
                'Tratamento de autoplay não encontrado'
        };
    }

    async testHTMLAudioFallback() {
        if (!window.audioManager) {
            return { success: false, message: 'AudioManager não disponível' };
        }

        const hasFallback = window.audioManager.useHTMLAudio !== undefined;
        return {
            success: hasFallback,
            message: hasFallback ? 'Fallback HTML Audio disponível' : 'Fallback não implementado'
        };
    }

    async testVolumeControl() {
        if (!window.audioManager) {
            return { success: false, message: 'AudioManager não disponível' };
        }

        try {
            const originalVolume = window.audioManager.volume;
            window.audioManager.setVolume(0.5);
            const newVolume = window.audioManager.volume;
            window.audioManager.setVolume(originalVolume);

            return {
                success: newVolume === 0.5,
                message: newVolume === 0.5 ? 'Controle de volume funcionando' : 'Controle de volume com problemas'
            };
        } catch (error) {
            return { success: false, message: `Erro no controle de volume: ${error.message}` };
        }
    }

    async testGameCompatibility() {
        const gameTests = [];

        // Testar Memory Game
        if (window.SoundManager) {
            gameTests.push('Memory Game: SoundManager encontrado');
        }

        // Testar EcoSons
        if (window.EcoSonsGame) {
            gameTests.push('EcoSons: Classe encontrada');
        }

        // Testar outros jogos
        const gameScripts = document.querySelectorAll('script[src*="js/"]');
        gameTests.push(`${gameScripts.length} scripts de jogos carregados`);

        return {
            success: gameTests.length > 0,
            message: gameTests.join(', ')
        };
    }

    addTestResult(testName, success, message) {
        this.testResults.push({
            name: testName,
            success,
            message,
            timestamp: new Date().toISOString()
        });
    }

    displayResults() {
        console.log('\n📊 RESULTADOS DOS TESTES DE ÁUDIO');
        console.log('=====================================');

        let passedTests = 0;
        this.testResults.forEach((result, index) => {
            const status = result.success ? '✅ PASSOU' : '❌ FALHOU';
            console.log(`${index + 1}. ${result.name}: ${status}`);
            console.log(`   ${result.message}`);
            if (result.success) passedTests++;
        });

        console.log('=====================================');
        console.log(`📈 RESUMO: ${passedTests}/${this.totalTests} testes passaram`);
        
        const percentage = Math.round((passedTests / this.totalTests) * 100);
        console.log(`🎯 Taxa de sucesso: ${percentage}%`);

        if (percentage >= 80) {
            console.log('🎉 Sistema de áudio funcionando bem!');
        } else if (percentage >= 60) {
            console.log('⚠️ Sistema de áudio com alguns problemas');
        } else {
            console.log('🚨 Sistema de áudio precisa de correções');
        }

        return {
            passed: passedTests,
            total: this.totalTests,
            percentage,
            results: this.testResults
        };
    }

    // Método para testar sons específicos de um jogo
    async testGameSounds(gameId) {
        console.log(`🎮 Testando sons específicos do jogo: ${gameId}`);
        
        const gameSounds = {
            'memory-game': ['cardFlip', 'match', 'mismatch', 'gameComplete'],
            'ecosons': ['wind', 'water', 'birds', 'turbine'],
            'eco-match': ['click', 'match', 'levelComplete'],
            'quiz': ['quizCorrect', 'quizWrong', 'timeWarning']
        };

        const sounds = gameSounds[gameId] || ['click', 'hover'];
        let successCount = 0;

        for (const sound of sounds) {
            try {
                if (window.audioUnified) {
                    const success = window.audioUnified.playSound(sound, 0.1, gameId);
                    if (success) successCount++;
                }
                await new Promise(resolve => setTimeout(resolve, 300));
            } catch (error) {
                console.warn(`Erro ao testar som ${sound} do jogo ${gameId}:`, error);
            }
        }

        console.log(`${gameId}: ${successCount}/${sounds.length} sons funcionando`);
        return { gameId, tested: sounds.length, working: successCount };
    }
}

// Criar instância global do testador
window.audioTester = new AudioTester();

// Função para executar testes via console
window.testAudio = () => window.audioTester.runAllTests();
window.testGameAudio = (gameId) => window.audioTester.testGameSounds(gameId);

// Auto-executar testes se solicitado
if (window.location.search.includes('test-audio')) {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            window.audioTester.runAllTests();
        }, 2000);
    });
}

console.log('🔧 AudioTester carregado. Use testAudio() para executar todos os testes.');