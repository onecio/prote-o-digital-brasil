/**
 * Proteção Digital Brasil - JavaScript Principal
 * Sistema modular para funcionalidades do site
 */

// ===== CONFIGURAÇÕES GLOBAIS =====
const CONFIG = {
    API_BASE_URL: 'https://api.protecaodigitalbrasil.gov.br',
    STORAGE_PREFIX: 'pdb_',
    ANIMATION_DURATION: 250,
    DEBOUNCE_DELAY: 300,
    MAX_HISTORY_ITEMS: 50
};

// ===== UTILITÁRIOS GLOBAIS =====
const Utils = {
    // Debounce para otimizar performance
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

    // Throttle para eventos de scroll
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Formatação de números para estatísticas
    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toLocaleString('pt-BR');
    },

    // Validação de URL
    isValidURL(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    },

    // Validação de telefone brasileiro
    isValidPhone(phone) {
        const phoneRegex = /^(\+55\s?)?(\(?\d{2}\)?\s?)?\d{4,5}[-\s]?\d{4}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    },

    // Validação de email
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Sanitização de texto
    sanitizeText(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    // Cópia para clipboard
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // Fallback para navegadores mais antigos
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                return true;
            } catch (err) {
                return false;
            } finally {
                document.body.removeChild(textArea);
            }
        }
    },

    // Storage local com prefixo
    storage: {
        set(key, value) {
            try {
                localStorage.setItem(CONFIG.STORAGE_PREFIX + key, JSON.stringify(value));
                return true;
            } catch (e) {
                console.warn('Erro ao salvar no localStorage:', e);
                return false;
            }
        },

        get(key) {
            try {
                const item = localStorage.getItem(CONFIG.STORAGE_PREFIX + key);
                return item ? JSON.parse(item) : null;
            } catch (e) {
                console.warn('Erro ao ler do localStorage:', e);
                return null;
            }
        },

        remove(key) {
            try {
                localStorage.removeItem(CONFIG.STORAGE_PREFIX + key);
                return true;
            } catch (e) {
                console.warn('Erro ao remover do localStorage:', e);
                return false;
            }
        }
    }
};

// ===== SISTEMA DE NOTIFICAÇÕES =====
const NotificationSystem = {
    container: null,

    init() {
        this.createContainer();
    },

    createContainer() {
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.className = 'notification-container';
            this.container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 1080;
                max-width: 400px;
                pointer-events: none;
            `;
            document.body.appendChild(this.container);
        }
    },

    show(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.style.cssText = `
            background: var(--color-surface-elevated);
            border: 1px solid var(--color-border);
            border-radius: var(--border-radius-lg);
            padding: var(--spacing-4);
            margin-bottom: var(--spacing-2);
            box-shadow: var(--shadow-lg);
            pointer-events: auto;
            transform: translateX(100%);
            transition: transform 0.3s ease-in-out;
            display: flex;
            align-items: center;
            gap: var(--spacing-2);
        `;

        const icon = this.getIcon(type);
        const text = document.createElement('span');
        text.textContent = message;
        text.style.flex = '1';

        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '×';
        closeBtn.style.cssText = `
            background: none;
            border: none;
            font-size: 1.2rem;
            cursor: pointer;
            color: var(--color-text-secondary);
            padding: 0;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        notification.appendChild(icon);
        notification.appendChild(text);
        notification.appendChild(closeBtn);

        this.container.appendChild(notification);

        // Animação de entrada
        requestAnimationFrame(() => {
            notification.style.transform = 'translateX(0)';
        });

        // Auto-remoção
        const removeNotification = () => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        };

        closeBtn.addEventListener('click', removeNotification);

        if (duration > 0) {
            setTimeout(removeNotification, duration);
        }

        return notification;
    },

    getIcon(type) {
        const icon = document.createElement('div');
        icon.style.cssText = `
            width: 20px;
            height: 20px;
            flex-shrink: 0;
        `;

        const colors = {
            success: 'var(--color-success-600)',
            warning: 'var(--color-warning-600)',
            error: 'var(--color-danger-600)',
            info: 'var(--color-primary-600)'
        };

        const icons = {
            success: '✓',
            warning: '⚠',
            error: '✕',
            info: 'ℹ'
        };

        icon.style.color = colors[type] || colors.info;
        icon.textContent = icons[type] || icons.info;
        icon.style.fontWeight = 'bold';
        icon.style.textAlign = 'center';

        return icon;
    },

    success(message, duration) {
        return this.show(message, 'success', duration);
    },

    warning(message, duration) {
        return this.show(message, 'warning', duration);
    },

    error(message, duration) {
        return this.show(message, 'error', duration);
    },

    info(message, duration) {
        return this.show(message, 'info', duration);
    }
};

// ===== SISTEMA DE TEMA =====
const ThemeSystem = {
    currentTheme: 'light',

    init() {
        this.loadTheme();
        this.bindEvents();
    },

    loadTheme() {
        const savedTheme = Utils.storage.get('theme') || 'light';
        this.setTheme(savedTheme);
    },

    setTheme(theme) {
        this.currentTheme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        Utils.storage.set('theme', theme);
        
        // Atualizar meta theme-color
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
            metaThemeColor.content = theme === 'dark' ? '#1F2937' : '#0F172A';
        }
    },

    toggle() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
        
        // Feedback visual
        NotificationSystem.info(`Tema ${newTheme === 'dark' ? 'escuro' : 'claro'} ativado`);
    },

    bindEvents() {
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggle());
        }

        // Detectar preferência do sistema
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addListener((e) => {
                if (!Utils.storage.get('theme')) {
                    this.setTheme(e.matches ? 'dark' : 'light');
                }
            });
        }
    }
};

// ===== SISTEMA DE NAVEGAÇÃO =====
const NavigationSystem = {
    mobileMenuOpen: false,

    init() {
        this.bindEvents();
        this.handleSmoothScroll();
        this.updateActiveNavigation();
    },

    bindEvents() {
        // Menu mobile
        const mobileToggle = document.querySelector('.mobile-menu-toggle');
        const navigation = document.querySelector('.main-navigation');

        if (mobileToggle && navigation) {
            mobileToggle.addEventListener('click', () => {
                this.toggleMobileMenu();
            });
        }

        // Scroll para atualizar navegação ativa
        window.addEventListener('scroll', Utils.throttle(() => {
            this.updateActiveNavigation();
        }, 100));

        // Links de navegação
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href !== '#') {
                    e.preventDefault();
                    this.scrollToSection(href);
                }
            });
        });
    },

    toggleMobileMenu() {
        this.mobileMenuOpen = !this.mobileMenuOpen;
        const navigation = document.querySelector('.main-navigation');
        const toggle = document.querySelector('.mobile-menu-toggle');

        if (navigation && toggle) {
            if (this.mobileMenuOpen) {
                navigation.style.display = 'block';
                toggle.setAttribute('aria-expanded', 'true');
                toggle.classList.add('active');
            } else {
                navigation.style.display = 'none';
                toggle.setAttribute('aria-expanded', 'false');
                toggle.classList.remove('active');
            }
        }
    },

    scrollToSection(selector) {
        const target = document.querySelector(selector);
        if (target) {
            const headerHeight = document.querySelector('.site-header')?.offsetHeight || 0;
            const targetPosition = target.offsetTop - headerHeight - 20;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });

            // Fechar menu mobile se estiver aberto
            if (this.mobileMenuOpen) {
                this.toggleMobileMenu();
            }
        }
    },

    handleSmoothScroll() {
        // Polyfill para smooth scroll em navegadores antigos
        if (!('scrollBehavior' in document.documentElement.style)) {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/gh/iamdustan/smoothscroll@1.4.10/src/smoothscroll.js';
            document.head.appendChild(script);
        }
    },

    updateActiveNavigation() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
        
        let currentSection = '';
        const scrollPosition = window.scrollY + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSection = '#' + section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.removeAttribute('aria-current');
            if (link.getAttribute('href') === currentSection) {
                link.setAttribute('aria-current', 'page');
            }
        });
    }
};

// ===== SISTEMA DE ESTATÍSTICAS ANIMADAS =====
const StatsAnimation = {
    animated: false,

    init() {
        this.bindScrollEvent();
    },

    bindScrollEvent() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.animated) {
                    this.animateStats();
                    this.animated = true;
                }
            });
        }, { threshold: 0.5 });

        const statsSection = document.querySelector('.hero-stats');
        if (statsSection) {
            observer.observe(statsSection);
        }
    },

    animateStats() {
        const statNumbers = document.querySelectorAll('.stat-number[data-count]');
        
        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-count'));
            const duration = 2000; // 2 segundos
            const increment = target / (duration / 16); // 60fps
            let current = 0;

            const updateStat = () => {
                current += increment;
                if (current < target) {
                    stat.textContent = Utils.formatNumber(Math.floor(current));
                    requestAnimationFrame(updateStat);
                } else {
                    stat.textContent = Utils.formatNumber(target);
                }
            };

            updateStat();
        });
    }
};

// ===== SISTEMA DE BUSCA =====
const SearchSystem = {
    searchInput: null,
    suggestionsContainer: null,
    searchData: [],

    init() {
        this.searchInput = document.getElementById('search-input');
        this.suggestionsContainer = document.getElementById('search-suggestions');
        
        if (this.searchInput && this.suggestionsContainer) {
            this.loadSearchData();
            this.bindEvents();
        }
    },

    loadSearchData() {
        // Dados de busca simulados - em produção viria de uma API
        this.searchData = [
            { title: 'Golpe do PIX', category: 'golpes', url: '#golpe-pix' },
            { title: 'Golpe do WhatsApp', category: 'golpes', url: '#golpe-whatsapp' },
            { title: 'Site falso', category: 'golpes', url: '#site-falso' },
            { title: 'Como verificar links', category: 'dicas', url: '#verificar-links' },
            { title: 'ReclameAqui', category: 'ferramentas', url: '#reclameaqui' },
            { title: 'VirusTotal', category: 'ferramentas', url: '#virustotal' },
            { title: 'Denunciar golpe', category: 'denuncia', url: '#denunciar' },
            { title: 'Polícia Federal', category: 'orgaos', url: '#policia-federal' }
        ];
    },

    bindEvents() {
        this.searchInput.addEventListener('input', Utils.debounce((e) => {
            this.handleSearch(e.target.value);
        }, CONFIG.DEBOUNCE_DELAY));

        this.searchInput.addEventListener('focus', () => {
            if (this.searchInput.value.trim()) {
                this.showSuggestions();
            }
        });

        this.searchInput.addEventListener('blur', () => {
            // Delay para permitir clique nas sugestões
            setTimeout(() => this.hideSuggestions(), 200);
        });

        // Navegação por teclado
        this.searchInput.addEventListener('keydown', (e) => {
            this.handleKeyNavigation(e);
        });

        // Submit do formulário
        const searchForm = this.searchInput.closest('form');
        if (searchForm) {
            searchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.performSearch(this.searchInput.value);
            });
        }
    },

    handleSearch(query) {
        if (query.length < 2) {
            this.hideSuggestions();
            return;
        }

        const results = this.searchData.filter(item => 
            item.title.toLowerCase().includes(query.toLowerCase()) ||
            item.category.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 5);

        this.displaySuggestions(results, query);
    },

    displaySuggestions(results, query) {
        if (results.length === 0) {
            this.hideSuggestions();
            return;
        }

        this.suggestionsContainer.innerHTML = '';
        
        results.forEach((result, index) => {
            const suggestion = document.createElement('div');
            suggestion.className = 'search-suggestion';
            suggestion.style.cssText = `
                padding: var(--spacing-3);
                cursor: pointer;
                border-bottom: 1px solid var(--color-border);
                transition: background-color var(--transition-fast);
            `;

            suggestion.innerHTML = `
                <div style="font-weight: var(--font-weight-medium); color: var(--color-text-primary);">
                    ${this.highlightMatch(result.title, query)}
                </div>
                <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary);">
                    ${result.category}
                </div>
            `;

            suggestion.addEventListener('click', () => {
                this.selectSuggestion(result);
            });

            suggestion.addEventListener('mouseenter', () => {
                this.clearActiveSelection();
                suggestion.classList.add('active');
            });

            this.suggestionsContainer.appendChild(suggestion);
        });

        this.showSuggestions();
    },

    highlightMatch(text, query) {
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<mark style="background-color: var(--color-primary-100); color: var(--color-primary-800);">$1</mark>');
    },

    showSuggestions() {
        this.suggestionsContainer.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: var(--color-surface-elevated);
            border: 1px solid var(--color-border);
            border-radius: var(--border-radius-lg);
            box-shadow: var(--shadow-lg);
            z-index: var(--z-dropdown);
            max-height: 300px;
            overflow-y: auto;
        `;
    },

    hideSuggestions() {
        this.suggestionsContainer.style.display = 'none';
    },

    selectSuggestion(result) {
        this.searchInput.value = result.title;
        this.hideSuggestions();
        this.performSearch(result.title);
    },

    performSearch(query) {
        // Implementar lógica de busca real
        console.log('Buscando por:', query);
        NotificationSystem.info(`Buscando por: ${query}`);
        
        // Salvar no histórico
        this.saveSearchHistory(query);
    },

    saveSearchHistory(query) {
        let history = Utils.storage.get('search_history') || [];
        history = history.filter(item => item !== query); // Remove duplicatas
        history.unshift(query); // Adiciona no início
        history = history.slice(0, 10); // Mantém apenas os 10 mais recentes
        Utils.storage.set('search_history', history);
    },

    handleKeyNavigation(e) {
        const suggestions = this.suggestionsContainer.querySelectorAll('.search-suggestion');
        const activeSuggestion = this.suggestionsContainer.querySelector('.search-suggestion.active');
        
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                if (!activeSuggestion) {
                    suggestions[0]?.classList.add('active');
                } else {
                    const nextSuggestion = activeSuggestion.nextElementSibling;
                    if (nextSuggestion) {
                        activeSuggestion.classList.remove('active');
                        nextSuggestion.classList.add('active');
                    }
                }
                break;
                
            case 'ArrowUp':
                e.preventDefault();
                if (activeSuggestion) {
                    const prevSuggestion = activeSuggestion.previousElementSibling;
                    if (prevSuggestion) {
                        activeSuggestion.classList.remove('active');
                        prevSuggestion.classList.add('active');
                    } else {
                        activeSuggestion.classList.remove('active');
                    }
                }
                break;
                
            case 'Enter':
                if (activeSuggestion) {
                    e.preventDefault();
                    activeSuggestion.click();
                }
                break;
                
            case 'Escape':
                this.hideSuggestions();
                this.searchInput.blur();
                break;
        }
    },

    clearActiveSelection() {
        this.suggestionsContainer.querySelectorAll('.search-suggestion.active')
            .forEach(el => el.classList.remove('active'));
    }
};

// ===== SISTEMA DE MODAL =====
const ModalSystem = {
    activeModal: null,

    init() {
        this.bindEvents();
    },

    bindEvents() {
        // Botões de emergência
        document.querySelectorAll('.emergency-button, .emergency-action-button').forEach(btn => {
            btn.addEventListener('click', () => {
                this.openEmergencyModal();
            });
        });

        // Fechar modal com ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeModal) {
                this.closeModal();
            }
        });
    },

    openEmergencyModal() {
        const modal = document.getElementById('emergency-modal');
        if (modal) {
            this.activeModal = modal;
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            
            // Foco no modal para acessibilidade
            const closeButton = modal.querySelector('.modal-close');
            if (closeButton) {
                closeButton.focus();
            }

            // Bind eventos de fechamento
            this.bindCloseEvents(modal);
        }
    },

    bindCloseEvents(modal) {
        // Botão de fechar
        const closeButton = modal.querySelector('.modal-close');
        if (closeButton) {
            closeButton.addEventListener('click', () => this.closeModal());
        }

        // Clique no overlay
        const overlay = modal.querySelector('.modal-overlay');
        if (overlay) {
            overlay.addEventListener('click', () => this.closeModal());
        }
    },

    closeModal() {
        if (this.activeModal) {
            this.activeModal.style.display = 'none';
            document.body.style.overflow = '';
            this.activeModal = null;
        }
    }
};

// ===== SISTEMA DE ALERTAS =====
const AlertSystem = {
    init() {
        this.loadAlerts();
        this.bindEvents();
    },

    loadAlerts() {
        // Simular carregamento de alertas da API
        const alertBanner = document.getElementById('alert-banner');
        if (alertBanner) {
            // Verificar se o alerta já foi fechado
            const alertId = 'alert_2025_01_07';
            const dismissed = Utils.storage.get('dismissed_alerts') || [];
            
            if (dismissed.includes(alertId)) {
                alertBanner.style.display = 'none';
            }
        }
    },

    bindEvents() {
        const closeButton = document.querySelector('.alert-close');
        if (closeButton) {
            closeButton.addEventListener('click', () => {
                this.dismissAlert();
            });
        }
    },

    dismissAlert() {
        const alertBanner = document.getElementById('alert-banner');
        if (alertBanner) {
            alertBanner.style.display = 'none';
            
            // Salvar que o alerta foi fechado
            const alertId = 'alert_2025_01_07';
            let dismissed = Utils.storage.get('dismissed_alerts') || [];
            if (!dismissed.includes(alertId)) {
                dismissed.push(alertId);
                Utils.storage.set('dismissed_alerts', dismissed);
            }
        }
    }
};

// ===== SISTEMA DE PERFORMANCE =====
const PerformanceSystem = {
    init() {
        this.optimizeImages();
        this.preloadCriticalResources();
        this.setupIntersectionObserver();
    },

    optimizeImages() {
        // Lazy loading para imagens
        const images = document.querySelectorAll('img[data-src]');
        
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                        imageObserver.unobserve(img);
                    }
                });
            });

            images.forEach(img => imageObserver.observe(img));
        } else {
            // Fallback para navegadores sem suporte
            images.forEach(img => {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
            });
        }
    },

    preloadCriticalResources() {
        // Preload de recursos críticos
        const criticalResources = [
            '/css/main.css',
            '/js/verificador.js'
        ];

        criticalResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource;
            link.as = resource.endsWith('.css') ? 'style' : 'script';
            document.head.appendChild(link);
        });
    },

    setupIntersectionObserver() {
        // Animações baseadas em scroll
        const animatedElements = document.querySelectorAll('.fade-in-up');
        
        if ('IntersectionObserver' in window) {
            const animationObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
                        animationObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });

            animatedElements.forEach(el => {
                el.style.opacity = '0';
                el.style.transform = 'translateY(2rem)';
                animationObserver.observe(el);
            });
        }
    }
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar todos os sistemas
    NotificationSystem.init();
    ThemeSystem.init();
    NavigationSystem.init();
    StatsAnimation.init();
    SearchSystem.init();
    ModalSystem.init();
    AlertSystem.init();
    PerformanceSystem.init();

    // Log de inicialização
    console.log('🛡️ Proteção Digital Brasil - Sistema inicializado');
    
    // Verificar se é a primeira visita
    if (!Utils.storage.get('first_visit')) {
        Utils.storage.set('first_visit', new Date().toISOString());
        NotificationSystem.info('Bem-vindo ao Proteção Digital Brasil! 🇧🇷', 8000);
    }
});

// ===== EXPORTAR PARA ESCOPO GLOBAL =====
window.PDB = {
    Utils,
    NotificationSystem,
    ThemeSystem,
    NavigationSystem,
    SearchSystem,
    ModalSystem,
    AlertSystem,
    CONFIG
};

