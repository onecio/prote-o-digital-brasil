/**
 * Proteção Digital Brasil - Módulo de Busca Avançada
 * Sistema de busca inteligente com sugestões e filtros
 */

const SearchModule = {
    // Configurações
    config: {
        minQueryLength: 2,
        maxSuggestions: 8,
        debounceDelay: 300,
        searchEndpoint: '/api/search',
        categorias: {
            'golpes': 'Golpes e Fraudes',
            'dicas': 'Dicas de Segurança',
            'ferramentas': 'Ferramentas',
            'orgaos': 'Órgãos Oficiais',
            'noticias': 'Notícias',
            'educacao': 'Educação'
        }
    },

    // Estado da busca
    state: {
        currentQuery: '',
        selectedIndex: -1,
        isSearching: false,
        searchHistory: [],
        popularSearches: []
    },

    // Base de dados de busca (simulada)
    searchDatabase: [
        // Golpes
        { id: 1, title: 'Golpe do PIX', category: 'golpes', description: 'Como identificar e se proteger do golpe do PIX', url: '#golpe-pix', keywords: ['pix', 'transferencia', 'banco', 'dinheiro'] },
        { id: 2, title: 'Golpe do WhatsApp', category: 'golpes', description: 'Clonagem e golpes via WhatsApp', url: '#golpe-whatsapp', keywords: ['whatsapp', 'clonagem', 'codigo', 'verificacao'] },
        { id: 3, title: 'Golpe do falso site', category: 'golpes', description: 'Sites falsos que imitam lojas conhecidas', url: '#site-falso', keywords: ['site', 'falso', 'loja', 'compras'] },
        { id: 4, title: 'Golpe do cartão clonado', category: 'golpes', description: 'Como proteger seu cartão de crédito', url: '#cartao-clonado', keywords: ['cartao', 'credito', 'clonagem', 'maquininha'] },
        { id: 5, title: 'Golpe do falso investimento', category: 'golpes', description: 'Pirâmides financeiras e investimentos falsos', url: '#investimento-falso', keywords: ['investimento', 'piramide', 'dinheiro', 'lucro'] },
        
        // Dicas
        { id: 6, title: 'Como criar senhas seguras', category: 'dicas', description: 'Guia completo para senhas fortes', url: '#senhas-seguras', keywords: ['senha', 'seguranca', 'protecao', 'autenticacao'] },
        { id: 7, title: 'Verificar links suspeitos', category: 'dicas', description: 'Como identificar links maliciosos', url: '#verificar-links', keywords: ['link', 'url', 'suspeito', 'malicioso'] },
        { id: 8, title: 'Configurar autenticação em duas etapas', category: 'dicas', description: '2FA para maior segurança', url: '#2fa', keywords: ['2fa', 'autenticacao', 'duas', 'etapas'] },
        { id: 9, title: 'Proteger dados pessoais', category: 'dicas', description: 'Como manter seus dados seguros', url: '#dados-pessoais', keywords: ['dados', 'pessoais', 'privacidade', 'lgpd'] },
        
        // Ferramentas
        { id: 10, title: 'ReclameAqui', category: 'ferramentas', description: 'Verificar reputação de empresas', url: '#reclameaqui', keywords: ['reclameaqui', 'reputacao', 'empresa', 'reclamacao'] },
        { id: 11, title: 'VirusTotal', category: 'ferramentas', description: 'Verificar arquivos e URLs', url: '#virustotal', keywords: ['virustotal', 'virus', 'malware', 'antivirus'] },
        { id: 12, title: 'Google Safe Browsing', category: 'ferramentas', description: 'Verificação de sites perigosos', url: '#safe-browsing', keywords: ['google', 'safe', 'browsing', 'seguro'] },
        { id: 13, title: 'Verificador de CPF', category: 'ferramentas', description: 'Consultar situação do CPF', url: '#cpf', keywords: ['cpf', 'receita', 'federal', 'consulta'] },
        
        // Órgãos
        { id: 14, title: 'Polícia Federal', category: 'orgaos', description: 'Denunciar crimes cibernéticos', url: '#policia-federal', keywords: ['policia', 'federal', 'denuncia', 'crime'] },
        { id: 15, title: 'ANATEL', category: 'orgaos', description: 'Denunciar chamadas indesejadas', url: '#anatel', keywords: ['anatel', 'telefone', 'spam', 'chamada'] },
        { id: 16, title: 'Banco Central', category: 'orgaos', description: 'Denunciar fraudes financeiras', url: '#banco-central', keywords: ['banco', 'central', 'financeiro', 'pix'] },
        { id: 17, title: 'Procon', category: 'orgaos', description: 'Defesa do consumidor', url: '#procon', keywords: ['procon', 'consumidor', 'direitos', 'reclamacao'] },
        
        // Notícias
        { id: 18, title: 'Novo golpe do cupom falso', category: 'noticias', description: 'Golpistas usam cupons falsos no WhatsApp', url: '#cupom-falso', keywords: ['cupom', 'desconto', 'whatsapp', 'falso'] },
        { id: 19, title: 'Aumento de fraudes no PIX', category: 'noticias', description: 'Crescimento de 300% em golpes via PIX', url: '#fraudes-pix', keywords: ['fraude', 'pix', 'aumento', 'estatistica'] },
        { id: 20, title: 'Black Friday e sites falsos', category: 'noticias', description: 'Cuidados durante a Black Friday', url: '#black-friday', keywords: ['black', 'friday', 'compras', 'cuidados'] }
    ],

    // Elementos DOM
    elements: {
        searchInput: null,
        searchForm: null,
        suggestionsContainer: null,
        searchResults: null,
        searchFilters: null
    },

    // Inicialização
    init() {
        this.bindElements();
        this.bindEvents();
        this.loadSearchHistory();
        this.loadPopularSearches();
        console.log('🔍 Módulo de Busca inicializado');
    },

    // Vincular elementos DOM
    bindElements() {
        this.elements.searchInput = document.getElementById('search-input');
        this.elements.searchForm = document.querySelector('.search-form');
        this.elements.suggestionsContainer = document.getElementById('search-suggestions');
        this.elements.searchResults = document.getElementById('search-results');
        this.elements.searchFilters = document.getElementById('search-filters');
    },

    // Vincular eventos
    bindEvents() {
        if (!this.elements.searchInput) return;

        // Input de busca
        this.elements.searchInput.addEventListener('input', PDB.Utils.debounce((e) => {
            this.handleSearchInput(e.target.value);
        }, this.config.debounceDelay));

        // Foco no input
        this.elements.searchInput.addEventListener('focus', () => {
            this.handleSearchFocus();
        });

        // Blur no input
        this.elements.searchInput.addEventListener('blur', () => {
            setTimeout(() => this.hideSuggestions(), 200);
        });

        // Navegação por teclado
        this.elements.searchInput.addEventListener('keydown', (e) => {
            this.handleKeyNavigation(e);
        });

        // Submit do formulário
        if (this.elements.searchForm) {
            this.elements.searchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.performSearch(this.elements.searchInput.value);
            });
        }

        // Clique fora para fechar sugestões
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                this.hideSuggestions();
            }
        });
    },

    // Manipular entrada de busca
    handleSearchInput(query) {
        this.state.currentQuery = query.trim();

        if (this.state.currentQuery.length < this.config.minQueryLength) {
            this.hideSuggestions();
            return;
        }

        this.showSuggestions();
    },

    // Manipular foco na busca
    handleSearchFocus() {
        if (this.state.currentQuery.length >= this.config.minQueryLength) {
            this.showSuggestions();
        } else {
            this.showDefaultSuggestions();
        }
    },

    // Mostrar sugestões
    showSuggestions() {
        const suggestions = this.generateSuggestions(this.state.currentQuery);
        this.renderSuggestions(suggestions);
        this.showSuggestionsContainer();
    },

    // Mostrar sugestões padrão
    showDefaultSuggestions() {
        const defaultSuggestions = [
            ...this.state.searchHistory.slice(0, 3).map(item => ({
                type: 'history',
                title: item,
                description: 'Busca recente'
            })),
            ...this.state.popularSearches.slice(0, 5).map(item => ({
                type: 'popular',
                title: item.query,
                description: `${item.count} buscas`
            }))
        ];

        this.renderSuggestions(defaultSuggestions);
        this.showSuggestionsContainer();
    },

    // Gerar sugestões baseadas na query
    generateSuggestions(query) {
        if (!query) return [];

        const queryLower = query.toLowerCase();
        const suggestions = [];

        // Buscar na base de dados
        this.searchDatabase.forEach(item => {
            let score = 0;

            // Título exato
            if (item.title.toLowerCase().includes(queryLower)) {
                score += 10;
            }

            // Palavras-chave
            item.keywords.forEach(keyword => {
                if (keyword.includes(queryLower)) {
                    score += 5;
                }
            });

            // Descrição
            if (item.description.toLowerCase().includes(queryLower)) {
                score += 3;
            }

            if (score > 0) {
                suggestions.push({
                    ...item,
                    score,
                    type: 'result'
                });
            }
        });

        // Ordenar por relevância
        suggestions.sort((a, b) => b.score - a.score);

        // Limitar resultados
        return suggestions.slice(0, this.config.maxSuggestions);
    },

    // Renderizar sugestões
    renderSuggestions(suggestions) {
        if (!this.elements.suggestionsContainer) return;

        if (suggestions.length === 0) {
            this.elements.suggestionsContainer.innerHTML = `
                <div class="search-suggestion search-suggestion--empty">
                    <div class="suggestion-content">
                        <div class="suggestion-title">Nenhum resultado encontrado</div>
                        <div class="suggestion-description">Tente usar termos diferentes</div>
                    </div>
                </div>
            `;
            return;
        }

        this.elements.suggestionsContainer.innerHTML = suggestions.map((suggestion, index) => {
            return this.renderSuggestion(suggestion, index);
        }).join('');

        // Bind eventos das sugestões
        this.bindSuggestionEvents();
    },

    // Renderizar uma sugestão
    renderSuggestion(suggestion, index) {
        const iconMap = {
            'result': this.getCategoryIcon(suggestion.category),
            'history': '🕒',
            'popular': '🔥'
        };

        const icon = iconMap[suggestion.type] || '🔍';
        const highlightedTitle = this.highlightMatch(suggestion.title, this.state.currentQuery);

        return `
            <div class="search-suggestion" data-index="${index}" data-type="${suggestion.type}">
                <div class="suggestion-icon">${icon}</div>
                <div class="suggestion-content">
                    <div class="suggestion-title">${highlightedTitle}</div>
                    <div class="suggestion-description">${suggestion.description}</div>
                    ${suggestion.category ? `<div class="suggestion-category">${this.config.categorias[suggestion.category]}</div>` : ''}
                </div>
                ${suggestion.type === 'result' ? `<div class="suggestion-arrow">→</div>` : ''}
            </div>
        `;
    },

    // Ícones por categoria
    getCategoryIcon(category) {
        const icons = {
            'golpes': '⚠️',
            'dicas': '💡',
            'ferramentas': '🔧',
            'orgaos': '🏛️',
            'noticias': '📰',
            'educacao': '📚'
        };
        return icons[category] || '🔍';
    },

    // Destacar correspondências
    highlightMatch(text, query) {
        if (!query) return text;
        
        const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(regex, '<mark class="search-highlight">$1</mark>');
    },

    // Bind eventos das sugestões
    bindSuggestionEvents() {
        const suggestions = this.elements.suggestionsContainer.querySelectorAll('.search-suggestion');
        
        suggestions.forEach((suggestion, index) => {
            suggestion.addEventListener('click', () => {
                this.selectSuggestion(index);
            });

            suggestion.addEventListener('mouseenter', () => {
                this.setActiveSuggestion(index);
            });
        });
    },

    // Mostrar container de sugestões
    showSuggestionsContainer() {
        if (!this.elements.suggestionsContainer) return;

        this.elements.suggestionsContainer.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: var(--color-surface-elevated);
            border: 1px solid var(--color-border);
            border-radius: var(--border-radius-lg);
            box-shadow: var(--shadow-lg);
            z-index: var(--z-dropdown);
            max-height: 400px;
            overflow-y: auto;
            display: block;
        `;
    },

    // Ocultar sugestões
    hideSuggestions() {
        if (this.elements.suggestionsContainer) {
            this.elements.suggestionsContainer.style.display = 'none';
        }
        this.state.selectedIndex = -1;
    },

    // Navegação por teclado
    handleKeyNavigation(e) {
        const suggestions = this.elements.suggestionsContainer?.querySelectorAll('.search-suggestion');
        if (!suggestions || suggestions.length === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                this.state.selectedIndex = Math.min(this.state.selectedIndex + 1, suggestions.length - 1);
                this.updateActiveSuggestion();
                break;

            case 'ArrowUp':
                e.preventDefault();
                this.state.selectedIndex = Math.max(this.state.selectedIndex - 1, -1);
                this.updateActiveSuggestion();
                break;

            case 'Enter':
                e.preventDefault();
                if (this.state.selectedIndex >= 0) {
                    this.selectSuggestion(this.state.selectedIndex);
                } else {
                    this.performSearch(this.state.currentQuery);
                }
                break;

            case 'Escape':
                this.hideSuggestions();
                this.elements.searchInput.blur();
                break;

            case 'Tab':
                if (this.state.selectedIndex >= 0) {
                    e.preventDefault();
                    this.selectSuggestion(this.state.selectedIndex);
                }
                break;
        }
    },

    // Definir sugestão ativa
    setActiveSuggestion(index) {
        this.state.selectedIndex = index;
        this.updateActiveSuggestion();
    },

    // Atualizar sugestão ativa
    updateActiveSuggestion() {
        const suggestions = this.elements.suggestionsContainer?.querySelectorAll('.search-suggestion');
        if (!suggestions) return;

        suggestions.forEach((suggestion, index) => {
            suggestion.classList.toggle('search-suggestion--active', index === this.state.selectedIndex);
        });

        // Scroll para manter visível
        if (this.state.selectedIndex >= 0 && suggestions[this.state.selectedIndex]) {
            suggestions[this.state.selectedIndex].scrollIntoView({
                block: 'nearest',
                behavior: 'smooth'
            });
        }
    },

    // Selecionar sugestão
    selectSuggestion(index) {
        const suggestions = this.elements.suggestionsContainer?.querySelectorAll('.search-suggestion');
        if (!suggestions || !suggestions[index]) return;

        const suggestionElement = suggestions[index];
        const type = suggestionElement.dataset.type;

        if (type === 'result') {
            const suggestionData = this.getCurrentSuggestions()[index];
            this.navigateToResult(suggestionData);
        } else {
            const title = suggestionElement.querySelector('.suggestion-title').textContent;
            this.elements.searchInput.value = title;
            this.performSearch(title);
        }

        this.hideSuggestions();
    },

    // Obter sugestões atuais
    getCurrentSuggestions() {
        return this.generateSuggestions(this.state.currentQuery);
    },

    // Navegar para resultado
    navigateToResult(result) {
        this.addToSearchHistory(result.title);
        
        if (result.url.startsWith('#')) {
            // Link interno
            window.location.hash = result.url;
            PDB.NavigationSystem.scrollToSection(result.url);
        } else {
            // Link externo
            window.open(result.url, '_blank', 'noopener,noreferrer');
        }

        PDB.NotificationSystem.info(`Navegando para: ${result.title}`);
    },

    // Realizar busca
    performSearch(query) {
        if (!query.trim()) return;

        this.state.isSearching = true;
        this.addToSearchHistory(query);
        this.hideSuggestions();

        // Simular busca (em produção seria uma chamada à API)
        this.simulateSearch(query);
    },

    // Simular busca
    simulateSearch(query) {
        const results = this.generateSuggestions(query);
        
        // Mostrar resultados
        this.displaySearchResults(query, results);
        
        // Scroll para resultados se existir container
        if (this.elements.searchResults) {
            this.elements.searchResults.scrollIntoView({ behavior: 'smooth' });
        }

        this.state.isSearching = false;
        PDB.NotificationSystem.success(`Encontrados ${results.length} resultados para "${query}"`);
    },

    // Exibir resultados da busca
    displaySearchResults(query, results) {
        if (!this.elements.searchResults) {
            // Criar container de resultados se não existir
            this.createSearchResultsContainer();
        }

        const resultsHTML = `
            <div class="search-results-header">
                <h3>Resultados para "${query}"</h3>
                <p>${results.length} resultado(s) encontrado(s)</p>
            </div>
            <div class="search-results-grid">
                ${results.map(result => this.renderSearchResult(result)).join('')}
            </div>
        `;

        this.elements.searchResults.innerHTML = resultsHTML;
        this.elements.searchResults.style.display = 'block';

        // Bind eventos dos resultados
        this.bindSearchResultEvents();
    },

    // Criar container de resultados
    createSearchResultsContainer() {
        this.elements.searchResults = document.createElement('div');
        this.elements.searchResults.id = 'search-results';
        this.elements.searchResults.className = 'search-results';
        this.elements.searchResults.style.cssText = `
            margin-top: var(--spacing-8);
            padding: var(--spacing-6);
            background: var(--color-surface-elevated);
            border-radius: var(--border-radius-xl);
            border: 1px solid var(--color-border);
            display: none;
        `;

        // Inserir após o container de busca
        const searchContainer = document.querySelector('.search-container');
        if (searchContainer && searchContainer.parentNode) {
            searchContainer.parentNode.insertBefore(this.elements.searchResults, searchContainer.nextSibling);
        }
    },

    // Renderizar resultado da busca
    renderSearchResult(result) {
        return `
            <div class="search-result-card" data-url="${result.url}">
                <div class="result-icon">${this.getCategoryIcon(result.category)}</div>
                <div class="result-content">
                    <h4 class="result-title">${this.highlightMatch(result.title, this.state.currentQuery)}</h4>
                    <p class="result-description">${this.highlightMatch(result.description, this.state.currentQuery)}</p>
                    <div class="result-meta">
                        <span class="result-category">${this.config.categorias[result.category]}</span>
                        <span class="result-relevance">Relevância: ${result.score}/10</span>
                    </div>
                </div>
                <div class="result-action">
                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                    </svg>
                </div>
            </div>
        `;
    },

    // Bind eventos dos resultados
    bindSearchResultEvents() {
        const resultCards = this.elements.searchResults?.querySelectorAll('.search-result-card');
        
        resultCards?.forEach(card => {
            card.addEventListener('click', () => {
                const url = card.dataset.url;
                const title = card.querySelector('.result-title').textContent;
                
                if (url.startsWith('#')) {
                    window.location.hash = url;
                    PDB.NavigationSystem.scrollToSection(url);
                } else {
                    window.open(url, '_blank', 'noopener,noreferrer');
                }

                PDB.NotificationSystem.info(`Acessando: ${title}`);
            });

            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-2px)';
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0)';
            });
        });
    },

    // Adicionar ao histórico de busca
    addToSearchHistory(query) {
        if (!query.trim()) return;

        // Remover duplicatas
        this.state.searchHistory = this.state.searchHistory.filter(item => item !== query);
        
        // Adicionar no início
        this.state.searchHistory.unshift(query);
        
        // Limitar tamanho
        this.state.searchHistory = this.state.searchHistory.slice(0, 10);
        
        // Salvar no localStorage
        PDB.Utils.storage.set('search_history', this.state.searchHistory);
    },

    // Carregar histórico de busca
    loadSearchHistory() {
        this.state.searchHistory = PDB.Utils.storage.get('search_history') || [];
    },

    // Carregar buscas populares
    loadPopularSearches() {
        // Simular buscas populares (em produção viria da API)
        this.state.popularSearches = [
            { query: 'golpe do pix', count: 1250 },
            { query: 'site falso', count: 980 },
            { query: 'whatsapp clonado', count: 756 },
            { query: 'como denunciar', count: 623 },
            { query: 'reclameaqui', count: 445 }
        ];
    },

    // Limpar histórico
    clearSearchHistory() {
        this.state.searchHistory = [];
        PDB.Utils.storage.remove('search_history');
        PDB.NotificationSystem.info('Histórico de busca limpo');
    },

    // Busca por voz (se suportado)
    startVoiceSearch() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            PDB.NotificationSystem.warning('Busca por voz não suportada neste navegador');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.lang = 'pt-BR';
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            PDB.NotificationSystem.info('Fale agora... 🎤');
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            this.elements.searchInput.value = transcript;
            this.performSearch(transcript);
        };

        recognition.onerror = (event) => {
            PDB.NotificationSystem.error('Erro na busca por voz: ' + event.error);
        };

        recognition.start();
    }
};

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    SearchModule.init();
});

// Exportar para escopo global
window.SearchModule = SearchModule;

