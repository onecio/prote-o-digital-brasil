/**
 * Proteção Digital Brasil - Módulo de Tema
 * Sistema avançado de gerenciamento de temas com preferências do usuário
 */

const ThemeModule = {
    // Configurações
    config: {
        themes: {
            light: {
                name: 'Claro',
                icon: '☀️',
                metaColor: '#0F172A'
            },
            dark: {
                name: 'Escuro',
                icon: '🌙',
                metaColor: '#1F2937'
            },
            auto: {
                name: 'Automático',
                icon: '🌓',
                metaColor: '#0F172A'
            }
        },
        storageKey: 'theme_preference',
        transitionDuration: 250
    },

    // Estado do tema
    state: {
        currentTheme: 'light',
        userPreference: 'auto',
        systemPreference: 'light',
        isTransitioning: false
    },

    // Elementos DOM
    elements: {
        toggleButton: null,
        themeIcons: {
            light: null,
            dark: null
        },
        metaThemeColor: null
    },

    // Inicialização
    init() {
        this.bindElements();
        this.detectSystemPreference();
        this.loadUserPreference();
        this.applyTheme();
        this.bindEvents();
        this.setupMediaQueryListener();
        console.log('🎨 Módulo de Tema inicializado');
    },

    // Vincular elementos DOM
    bindElements() {
        this.elements.toggleButton = document.querySelector('.theme-toggle');
        this.elements.themeIcons.light = document.querySelector('.theme-icon--light');
        this.elements.themeIcons.dark = document.querySelector('.theme-icon--dark');
        this.elements.metaThemeColor = document.querySelector('meta[name="theme-color"]');
    },

    // Detectar preferência do sistema
    detectSystemPreference() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            this.state.systemPreference = 'dark';
        } else {
            this.state.systemPreference = 'light';
        }
    },

    // Carregar preferência do usuário
    loadUserPreference() {
        const savedPreference = PDB.Utils.storage.get(this.config.storageKey);
        
        if (savedPreference && this.config.themes[savedPreference]) {
            this.state.userPreference = savedPreference;
        } else {
            this.state.userPreference = 'auto';
        }

        this.calculateCurrentTheme();
    },

    // Calcular tema atual baseado na preferência
    calculateCurrentTheme() {
        if (this.state.userPreference === 'auto') {
            this.state.currentTheme = this.state.systemPreference;
        } else {
            this.state.currentTheme = this.state.userPreference;
        }
    },

    // Aplicar tema
    applyTheme(animate = false) {
        if (this.state.isTransitioning) return;

        this.state.isTransitioning = true;

        // Adicionar classe de transição se solicitado
        if (animate) {
            this.addTransitionClass();
        }

        // Aplicar tema no documento
        document.documentElement.setAttribute('data-theme', this.state.currentTheme);

        // Atualizar meta theme-color
        this.updateMetaThemeColor();

        // Atualizar ícones do botão
        this.updateToggleButton();

        // Salvar preferência
        this.saveUserPreference();

        // Notificar mudança
        this.notifyThemeChange();

        // Remover classe de transição
        if (animate) {
            setTimeout(() => {
                this.removeTransitionClass();
                this.state.isTransitioning = false;
            }, this.config.transitionDuration);
        } else {
            this.state.isTransitioning = false;
        }
    },

    // Adicionar classe de transição
    addTransitionClass() {
        const style = document.createElement('style');
        style.id = 'theme-transition';
        style.textContent = `
            *, *::before, *::after {
                transition: background-color ${this.config.transitionDuration}ms ease-in-out,
                           color ${this.config.transitionDuration}ms ease-in-out,
                           border-color ${this.config.transitionDuration}ms ease-in-out,
                           box-shadow ${this.config.transitionDuration}ms ease-in-out !important;
            }
        `;
        document.head.appendChild(style);
    },

    // Remover classe de transição
    removeTransitionClass() {
        const style = document.getElementById('theme-transition');
        if (style) {
            style.remove();
        }
    },

    // Atualizar meta theme-color
    updateMetaThemeColor() {
        if (this.elements.metaThemeColor) {
            const themeConfig = this.config.themes[this.state.currentTheme] || this.config.themes.light;
            this.elements.metaThemeColor.content = themeConfig.metaColor;
        }
    },

    // Atualizar botão de alternância
    updateToggleButton() {
        if (!this.elements.toggleButton) return;

        // Atualizar aria-label
        const themeName = this.config.themes[this.state.currentTheme]?.name || 'Desconhecido';
        this.elements.toggleButton.setAttribute('aria-label', `Tema atual: ${themeName}. Clique para alternar.`);

        // Atualizar ícones
        if (this.elements.themeIcons.light && this.elements.themeIcons.dark) {
            if (this.state.currentTheme === 'dark') {
                this.elements.themeIcons.light.style.opacity = '0';
                this.elements.themeIcons.dark.style.opacity = '1';
            } else {
                this.elements.themeIcons.light.style.opacity = '1';
                this.elements.themeIcons.dark.style.opacity = '0';
            }
        }

        // Adicionar classe de estado
        this.elements.toggleButton.classList.toggle('theme-toggle--dark', this.state.currentTheme === 'dark');
    },

    // Salvar preferência do usuário
    saveUserPreference() {
        PDB.Utils.storage.set(this.config.storageKey, this.state.userPreference);
    },

    // Notificar mudança de tema
    notifyThemeChange() {
        const themeName = this.config.themes[this.state.currentTheme]?.name || 'Desconhecido';
        const themeIcon = this.config.themes[this.state.currentTheme]?.icon || '🎨';
        
        // Dispatch evento customizado
        const event = new CustomEvent('themeChanged', {
            detail: {
                theme: this.state.currentTheme,
                preference: this.state.userPreference,
                systemPreference: this.state.systemPreference
            }
        });
        document.dispatchEvent(event);

        // Log para debug
        console.log(`🎨 Tema alterado para: ${themeName} (${this.state.currentTheme})`);
    },

    // Vincular eventos
    bindEvents() {
        // Botão de alternância
        if (this.elements.toggleButton) {
            this.elements.toggleButton.addEventListener('click', () => {
                this.toggleTheme();
            });

            // Atalho de teclado (Ctrl/Cmd + Shift + T)
            document.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'T') {
                    e.preventDefault();
                    this.toggleTheme();
                }
            });
        }

        // Evento customizado para mudança de tema
        document.addEventListener('themeChanged', (e) => {
            this.handleThemeChanged(e.detail);
        });
    },

    // Configurar listener para mudanças na preferência do sistema
    setupMediaQueryListener() {
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            
            mediaQuery.addEventListener('change', (e) => {
                this.state.systemPreference = e.matches ? 'dark' : 'light';
                
                // Se o usuário está usando tema automático, aplicar mudança
                if (this.state.userPreference === 'auto') {
                    this.calculateCurrentTheme();
                    this.applyTheme(true);
                }
            });
        }
    },

    // Alternar tema
    toggleTheme() {
        // Ciclo: auto -> light -> dark -> auto
        const themeOrder = ['auto', 'light', 'dark'];
        const currentIndex = themeOrder.indexOf(this.state.userPreference);
        const nextIndex = (currentIndex + 1) % themeOrder.length;
        
        this.setTheme(themeOrder[nextIndex]);
    },

    // Definir tema específico
    setTheme(theme) {
        if (!this.config.themes[theme]) {
            console.warn(`Tema "${theme}" não encontrado`);
            return;
        }

        const previousTheme = this.state.currentTheme;
        this.state.userPreference = theme;
        this.calculateCurrentTheme();

        // Só aplicar se realmente mudou
        if (this.state.currentTheme !== previousTheme) {
            this.applyTheme(true);
        } else {
            // Mesmo tema, mas salvar preferência
            this.saveUserPreference();
        }

        // Feedback para o usuário
        const themeName = this.config.themes[theme].name;
        const themeIcon = this.config.themes[theme].icon;
        PDB.NotificationSystem.info(`${themeIcon} Tema ${themeName} ativado`);
    },

    // Manipular mudança de tema
    handleThemeChanged(detail) {
        // Atualizar outros componentes que dependem do tema
        this.updateCharts();
        this.updateMaps();
        this.updateCodeHighlighting();
    },

    // Atualizar gráficos (se existirem)
    updateCharts() {
        // Implementar atualização de gráficos baseada no tema
        const charts = document.querySelectorAll('.chart, .graph');
        charts.forEach(chart => {
            // Lógica para atualizar cores dos gráficos
            chart.classList.toggle('chart--dark', this.state.currentTheme === 'dark');
        });
    },

    // Atualizar mapas (se existirem)
    updateMaps() {
        // Implementar atualização de mapas baseada no tema
        const maps = document.querySelectorAll('.map');
        maps.forEach(map => {
            // Lógica para atualizar estilo dos mapas
            map.classList.toggle('map--dark', this.state.currentTheme === 'dark');
        });
    },

    // Atualizar syntax highlighting (se existir)
    updateCodeHighlighting() {
        // Implementar atualização de highlighting de código
        const codeBlocks = document.querySelectorAll('pre code, .code-block');
        codeBlocks.forEach(block => {
            block.classList.toggle('code--dark', this.state.currentTheme === 'dark');
        });
    },

    // Obter tema atual
    getCurrentTheme() {
        return {
            current: this.state.currentTheme,
            preference: this.state.userPreference,
            system: this.state.systemPreference
        };
    },

    // Verificar se é tema escuro
    isDarkTheme() {
        return this.state.currentTheme === 'dark';
    },

    // Verificar se é tema claro
    isLightTheme() {
        return this.state.currentTheme === 'light';
    },

    // Verificar se está usando preferência automática
    isAutoTheme() {
        return this.state.userPreference === 'auto';
    },

    // Resetar para padrão
    resetToDefault() {
        this.setTheme('auto');
        PDB.NotificationSystem.info('🔄 Tema resetado para automático');
    },

    // Aplicar tema baseado na hora do dia
    applyTimeBasedTheme() {
        const hour = new Date().getHours();
        const isNightTime = hour < 6 || hour > 18;
        
        const timeBasedTheme = isNightTime ? 'dark' : 'light';
        this.setTheme(timeBasedTheme);
        
        PDB.NotificationSystem.info(`🕐 Tema aplicado baseado na hora: ${timeBasedTheme}`);
    },

    // Exportar configurações de tema
    exportThemeSettings() {
        const settings = {
            preference: this.state.userPreference,
            current: this.state.currentTheme,
            system: this.state.systemPreference,
            timestamp: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'protecao-digital-theme-settings.json';
        a.click();
        
        URL.revokeObjectURL(url);
        PDB.NotificationSystem.success('⬇️ Configurações de tema exportadas');
    },

    // Importar configurações de tema
    importThemeSettings(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const settings = JSON.parse(e.target.result);
                
                if (settings.preference && this.config.themes[settings.preference]) {
                    this.setTheme(settings.preference);
                    PDB.NotificationSystem.success('⬆️ Configurações de tema importadas');
                } else {
                    throw new Error('Formato inválido');
                }
            } catch (error) {
                PDB.NotificationSystem.error('❌ Erro ao importar configurações de tema');
            }
        };
        
        reader.readAsText(file);
    },

    // Criar seletor de tema avançado
    createAdvancedThemeSelector() {
        const selector = document.createElement('div');
        selector.className = 'advanced-theme-selector';
        selector.innerHTML = `
            <div class="theme-selector-header">
                <h3>Configurações de Tema</h3>
                <button class="theme-selector-close">×</button>
            </div>
            <div class="theme-options">
                ${Object.entries(this.config.themes).map(([key, theme]) => `
                    <label class="theme-option">
                        <input type="radio" name="theme" value="${key}" ${this.state.userPreference === key ? 'checked' : ''}>
                        <span class="theme-option-content">
                            <span class="theme-icon">${theme.icon}</span>
                            <span class="theme-name">${theme.name}</span>
                        </span>
                    </label>
                `).join('')}
            </div>
            <div class="theme-actions">
                <button class="theme-action" data-action="time-based">Baseado na Hora</button>
                <button class="theme-action" data-action="export">Exportar</button>
                <button class="theme-action" data-action="reset">Resetar</button>
            </div>
        `;

        // Estilos inline para o seletor
        selector.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: var(--color-surface-elevated);
            border: 1px solid var(--color-border);
            border-radius: var(--border-radius-xl);
            padding: var(--spacing-6);
            box-shadow: var(--shadow-2xl);
            z-index: var(--z-modal);
            min-width: 300px;
        `;

        // Bind eventos
        this.bindAdvancedSelectorEvents(selector);

        return selector;
    },

    // Bind eventos do seletor avançado
    bindAdvancedSelectorEvents(selector) {
        // Fechar seletor
        const closeBtn = selector.querySelector('.theme-selector-close');
        closeBtn.addEventListener('click', () => {
            selector.remove();
        });

        // Seleção de tema
        const themeInputs = selector.querySelectorAll('input[name="theme"]');
        themeInputs.forEach(input => {
            input.addEventListener('change', () => {
                this.setTheme(input.value);
            });
        });

        // Ações
        const actionButtons = selector.querySelectorAll('.theme-action');
        actionButtons.forEach(button => {
            button.addEventListener('click', () => {
                const action = button.dataset.action;
                
                switch (action) {
                    case 'time-based':
                        this.applyTimeBasedTheme();
                        break;
                    case 'export':
                        this.exportThemeSettings();
                        break;
                    case 'reset':
                        this.resetToDefault();
                        break;
                }
                
                selector.remove();
            });
        });
    },

    // Mostrar seletor avançado
    showAdvancedSelector() {
        // Remover seletor existente se houver
        const existing = document.querySelector('.advanced-theme-selector');
        if (existing) {
            existing.remove();
        }

        const selector = this.createAdvancedThemeSelector();
        document.body.appendChild(selector);

        // Overlay
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            z-index: ${parseInt(getComputedStyle(selector).zIndex) - 1};
        `;
        
        overlay.addEventListener('click', () => {
            selector.remove();
            overlay.remove();
        });

        document.body.appendChild(overlay);
    }
};

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    ThemeModule.init();
});

// Exportar para escopo global
window.ThemeModule = ThemeModule;

