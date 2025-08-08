/**
 * Proteção Digital Brasil - Módulo de Notícias
 * Sistema de notícias dinâmico com filtros e linha do tempo
 */

const NoticiasModule = {
    // Configurações
    config: {
        categorias: {
            'all': 'Todas',
            'urgente': 'Urgente',
            'golpes': 'Novos Golpes',
            'dicas': 'Dicas',
            'atualizacoes': 'Atualizações'
        },
        itemsPerPage: 6,
        autoRefreshInterval: 300000, // 5 minutos
        apiEndpoint: '/api/noticias'
    },

    // Estado do módulo
    state: {
        currentFilter: 'all',
        currentPage: 1,
        isLoading: false,
        autoRefresh: true,
        noticias: [],
        timeline: []
    },

    // Base de dados de notícias (simulada)
    noticiasDatabase: [
        {
            id: 1,
            title: 'Novo golpe do falso cupom de desconto no WhatsApp',
            excerpt: 'Criminosos estão enviando mensagens falsas oferecendo cupons de grandes varejistas. Não clique nos links e não compartilhe seus dados.',
            content: 'Detalhes completos sobre o golpe...',
            category: 'urgente',
            tags: ['whatsapp', 'cupom', 'desconto', 'golpe'],
            date: new Date('2025-01-07T14:30:00'),
            author: 'Equipe PDB',
            priority: 'high',
            views: 1250,
            shares: 89
        },
        {
            id: 2,
            title: 'Golpe do PIX: como se proteger das novas modalidades',
            excerpt: 'Especialistas identificaram 5 novas variações do golpe do PIX. Saiba como reconhecer e se proteger dessas ameaças.',
            content: 'Análise detalhada das novas modalidades...',
            category: 'golpes',
            tags: ['pix', 'banco', 'transferencia', 'seguranca'],
            date: new Date('2025-01-06T16:45:00'),
            author: 'Dr. Carlos Silva',
            priority: 'medium',
            views: 2340,
            shares: 156
        },
        {
            id: 3,
            title: '5 sinais para identificar e-mails de phishing',
            excerpt: 'Aprenda a reconhecer os principais indicadores de e-mails maliciosos e proteja suas informações pessoais.',
            content: 'Guia completo sobre phishing...',
            category: 'dicas',
            tags: ['email', 'phishing', 'seguranca', 'dicas'],
            date: new Date('2025-01-05T10:20:00'),
            author: 'Ana Santos',
            priority: 'medium',
            views: 1890,
            shares: 234
        },
        {
            id: 4,
            title: 'Nova funcionalidade: verificação em tempo real',
            excerpt: 'Lançamos uma nova ferramenta que verifica links suspeitos instantaneamente usando múltiplas fontes de dados.',
            content: 'Detalhes sobre a nova funcionalidade...',
            category: 'atualizacoes',
            tags: ['atualizacao', 'ferramenta', 'verificacao', 'tecnologia'],
            date: new Date('2025-01-04T09:15:00'),
            author: 'Equipe Técnica',
            priority: 'low',
            views: 987,
            shares: 67
        },
        {
            id: 5,
            title: 'Aumento de 300% em golpes durante as festas',
            excerpt: 'Dados mostram crescimento significativo de tentativas de fraude durante o período de fim de ano.',
            content: 'Estatísticas e análises...',
            category: 'golpes',
            tags: ['estatisticas', 'festas', 'aumento', 'dados'],
            date: new Date('2025-01-03T15:30:00'),
            author: 'Instituto de Segurança Digital',
            priority: 'medium',
            views: 3456,
            shares: 289
        },
        {
            id: 6,
            title: 'Como configurar autenticação em duas etapas',
            excerpt: 'Passo a passo para ativar 2FA em suas principais contas online e aumentar sua segurança.',
            content: 'Tutorial completo sobre 2FA...',
            category: 'dicas',
            tags: ['2fa', 'autenticacao', 'seguranca', 'tutorial'],
            date: new Date('2025-01-02T11:45:00'),
            author: 'Maria Oliveira',
            priority: 'medium',
            views: 2100,
            shares: 178
        }
    ],

    // Timeline de eventos
    timelineDatabase: [
        {
            id: 1,
            date: 'Janeiro 2025',
            title: 'Golpe do falso cupom WhatsApp',
            description: 'Identificado novo golpe usando cupons falsos de grandes varejistas',
            type: 'threat',
            severity: 'high'
        },
        {
            id: 2,
            date: 'Dezembro 2024',
            title: 'Aumento de golpes PIX',
            description: 'Crescimento de 300% em tentativas de fraude via PIX durante as festas',
            type: 'statistic',
            severity: 'medium'
        },
        {
            id: 3,
            date: 'Novembro 2024',
            title: 'Black Friday fraudulenta',
            description: 'Mais de 1000 sites falsos criados para aproveitar a Black Friday',
            type: 'threat',
            severity: 'high'
        },
        {
            id: 4,
            date: 'Outubro 2024',
            title: 'Lançamento do Proteção Digital Brasil',
            description: 'Plataforma oficial de combate a golpes digitais entra em operação',
            type: 'milestone',
            severity: 'low'
        },
        {
            id: 5,
            date: 'Setembro 2024',
            title: 'Nova lei de proteção de dados',
            description: 'Aprovação de legislação específica para crimes digitais',
            type: 'legal',
            severity: 'medium'
        }
    ],

    // Elementos DOM
    elements: {
        filterButtons: null,
        noticiasGrid: null,
        timeline: null,
        loadMoreButton: null,
        refreshButton: null
    },

    // Inicialização
    init() {
        this.bindElements();
        this.loadNoticias();
        this.loadTimeline();
        this.bindEvents();
        this.setupAutoRefresh();
        console.log('📰 Módulo de Notícias inicializado');
    },

    // Vincular elementos DOM
    bindElements() {
        this.elements.filterButtons = document.querySelectorAll('.filter-button');
        this.elements.noticiasGrid = document.getElementById('noticias-grid');
        this.elements.timeline = document.getElementById('timeline');
        this.elements.loadMoreButton = document.getElementById('load-more-noticias');
        this.elements.refreshButton = document.getElementById('refresh-noticias');
    },

    // Carregar notícias
    loadNoticias() {
        this.state.noticias = [...this.noticiasDatabase];
        this.renderNoticias();
    },

    // Carregar timeline
    loadTimeline() {
        this.state.timeline = [...this.timelineDatabase];
        this.renderTimeline();
    },

    // Vincular eventos
    bindEvents() {
        // Filtros de categoria
        this.elements.filterButtons?.forEach(button => {
            button.addEventListener('click', () => {
                this.setFilter(button.dataset.filter);
            });
        });

        // Botão de carregar mais
        if (this.elements.loadMoreButton) {
            this.elements.loadMoreButton.addEventListener('click', () => {
                this.loadMoreNoticias();
            });
        }

        // Botão de atualizar
        if (this.elements.refreshButton) {
            this.elements.refreshButton.addEventListener('click', () => {
                this.refreshNoticias();
            });
        }

        // Scroll infinito (opcional)
        this.setupInfiniteScroll();

        // Atalhos de teclado
        this.setupKeyboardShortcuts();
    },

    // Definir filtro
    setFilter(filter) {
        if (this.state.currentFilter === filter) return;

        this.state.currentFilter = filter;
        this.state.currentPage = 1;

        // Atualizar botões
        this.updateFilterButtons();

        // Renderizar notícias filtradas
        this.renderNoticias();

        // Feedback
        const categoryName = this.config.categorias[filter] || 'Todas';
        PDB.NotificationSystem.info(`Filtro aplicado: ${categoryName}`);
    },

    // Atualizar botões de filtro
    updateFilterButtons() {
        this.elements.filterButtons?.forEach(button => {
            const isActive = button.dataset.filter === this.state.currentFilter;
            button.classList.toggle('active', isActive);
            button.setAttribute('aria-pressed', isActive);
        });
    },

    // Renderizar notícias
    renderNoticias() {
        if (!this.elements.noticiasGrid) return;

        const filteredNoticias = this.getFilteredNoticias();
        const paginatedNoticias = this.getPaginatedNoticias(filteredNoticias);

        if (this.state.currentPage === 1) {
            this.elements.noticiasGrid.innerHTML = '';
        }

        paginatedNoticias.forEach(noticia => {
            const noticiaElement = this.createNoticiaElement(noticia);
            this.elements.noticiasGrid.appendChild(noticiaElement);
        });

        // Atualizar botão "Carregar mais"
        this.updateLoadMoreButton(filteredNoticias);

        // Animar entrada
        this.animateNoticiaEntrance();
    },

    // Obter notícias filtradas
    getFilteredNoticias() {
        if (this.state.currentFilter === 'all') {
            return this.state.noticias;
        }

        return this.state.noticias.filter(noticia => 
            noticia.category === this.state.currentFilter
        );
    },

    // Obter notícias paginadas
    getPaginatedNoticias(noticias) {
        const startIndex = (this.state.currentPage - 1) * this.config.itemsPerPage;
        const endIndex = startIndex + this.config.itemsPerPage;
        return noticias.slice(startIndex, endIndex);
    },

    // Criar elemento de notícia
    createNoticiaElement(noticia) {
        const article = document.createElement('article');
        article.className = `noticia-card ${noticia.category === 'urgente' ? 'urgente' : ''}`;
        article.dataset.category = noticia.category;
        article.dataset.id = noticia.id;

        const timeAgo = this.getTimeAgo(noticia.date);
        const priorityClass = this.getPriorityClass(noticia.priority);

        article.innerHTML = `
            ${noticia.category === 'urgente' ? '<div class="noticia-badge">Urgente</div>' : ''}
            <div class="noticia-content">
                <h3 class="noticia-title">${noticia.title}</h3>
                <p class="noticia-excerpt">${noticia.excerpt}</p>
                <div class="noticia-meta">
                    <span class="noticia-date" title="${noticia.date.toLocaleString('pt-BR')}">${timeAgo}</span>
                    <span class="noticia-category">${this.config.categorias[noticia.category]}</span>
                    <span class="noticia-author">por ${noticia.author}</span>
                </div>
                <div class="noticia-stats">
                    <span class="stat-item">
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                        </svg>
                        ${this.formatNumber(noticia.views)}
                    </span>
                    <span class="stat-item">
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"/>
                        </svg>
                        ${this.formatNumber(noticia.shares)}
                    </span>
                </div>
                <div class="noticia-tags">
                    ${noticia.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
                </div>
            </div>
            <div class="noticia-actions">
                <button class="noticia-action" onclick="NoticiasModule.readNoticia(${noticia.id})" title="Ler notícia completa">
                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                    </svg>
                </button>
                <button class="noticia-action" onclick="NoticiasModule.shareNoticia(${noticia.id})" title="Compartilhar notícia">
                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"/>
                    </svg>
                </button>
                <button class="noticia-action" onclick="NoticiasModule.bookmarkNoticia(${noticia.id})" title="Salvar notícia">
                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
                    </svg>
                </button>
            </div>
        `;

        // Bind eventos específicos
        this.bindNoticiaEvents(article, noticia);

        return article;
    },

    // Bind eventos da notícia
    bindNoticiaEvents(element, noticia) {
        // Clique na notícia para ler
        element.addEventListener('click', (e) => {
            if (!e.target.closest('.noticia-action')) {
                this.readNoticia(noticia.id);
            }
        });

        // Hover effects
        element.addEventListener('mouseenter', () => {
            element.style.transform = 'translateY(-2px)';
        });

        element.addEventListener('mouseleave', () => {
            element.style.transform = 'translateY(0)';
        });
    },

    // Obter tempo relativo
    getTimeAgo(date) {
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) return 'Agora mesmo';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min atrás`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h atrás`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} dias atrás`;
        
        return date.toLocaleDateString('pt-BR');
    },

    // Obter classe de prioridade
    getPriorityClass(priority) {
        const classes = {
            'high': 'priority-high',
            'medium': 'priority-medium',
            'low': 'priority-low'
        };
        return classes[priority] || 'priority-medium';
    },

    // Formatar números
    formatNumber(num) {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    },

    // Atualizar botão "Carregar mais"
    updateLoadMoreButton(filteredNoticias) {
        if (!this.elements.loadMoreButton) return;

        const totalPages = Math.ceil(filteredNoticias.length / this.config.itemsPerPage);
        const hasMore = this.state.currentPage < totalPages;

        this.elements.loadMoreButton.style.display = hasMore ? 'block' : 'none';
        this.elements.loadMoreButton.textContent = `Carregar mais (${filteredNoticias.length - (this.state.currentPage * this.config.itemsPerPage)} restantes)`;
    },

    // Animar entrada das notícias
    animateNoticiaEntrance() {
        const newCards = this.elements.noticiasGrid?.querySelectorAll('.noticia-card:not(.animated)');
        
        newCards?.forEach((card, index) => {
            card.classList.add('animated');
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    },

    // Carregar mais notícias
    loadMoreNoticias() {
        this.state.currentPage++;
        this.renderNoticias();
    },

    // Atualizar notícias
    refreshNoticias() {
        this.state.isLoading = true;
        
        // Simular carregamento
        setTimeout(() => {
            this.loadNoticias();
            this.state.isLoading = false;
            PDB.NotificationSystem.success('📰 Notícias atualizadas!');
        }, 1000);
    },

    // Renderizar timeline
    renderTimeline() {
        if (!this.elements.timeline) return;

        this.elements.timeline.innerHTML = this.state.timeline.map(item => `
            <div class="timeline-item timeline-item--${item.type}">
                <div class="timeline-marker timeline-marker--${item.severity}"></div>
                <div class="timeline-content">
                    <div class="timeline-date">${item.date}</div>
                    <h4 class="timeline-title">${item.title}</h4>
                    <p class="timeline-description">${item.description}</p>
                    <div class="timeline-type">${this.getTimelineTypeLabel(item.type)}</div>
                </div>
            </div>
        `).join('');

        // Animar timeline
        this.animateTimeline();
    },

    // Obter label do tipo de timeline
    getTimelineTypeLabel(type) {
        const labels = {
            'threat': '⚠️ Ameaça',
            'statistic': '📊 Estatística',
            'milestone': '🎯 Marco',
            'legal': '⚖️ Legal'
        };
        return labels[type] || '📌 Evento';
    },

    // Animar timeline
    animateTimeline() {
        const items = this.elements.timeline?.querySelectorAll('.timeline-item');
        
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('timeline-item--visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.2 });

            items?.forEach(item => {
                observer.observe(item);
            });
        } else {
            // Fallback para navegadores sem suporte
            items?.forEach(item => {
                item.classList.add('timeline-item--visible');
            });
        }
    },

    // Configurar scroll infinito
    setupInfiniteScroll() {
        if (!this.elements.noticiasGrid) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.state.isLoading) {
                    const filteredNoticias = this.getFilteredNoticias();
                    const totalPages = Math.ceil(filteredNoticias.length / this.config.itemsPerPage);
                    
                    if (this.state.currentPage < totalPages) {
                        this.loadMoreNoticias();
                    }
                }
            });
        }, { threshold: 1.0 });

        // Observar último elemento
        const lastCard = this.elements.noticiasGrid.lastElementChild;
        if (lastCard) {
            observer.observe(lastCard);
        }
    },

    // Configurar atalhos de teclado
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Apenas se não estiver em um input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            switch (e.key) {
                case '1':
                case '2':
                case '3':
                case '4':
                case '5':
                    const filters = ['all', 'urgente', 'golpes', 'dicas', 'atualizacoes'];
                    const filterIndex = parseInt(e.key) - 1;
                    if (filters[filterIndex]) {
                        this.setFilter(filters[filterIndex]);
                    }
                    break;
                    
                case 'r':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.refreshNoticias();
                    }
                    break;
            }
        });
    },

    // Configurar atualização automática
    setupAutoRefresh() {
        if (this.state.autoRefresh) {
            setInterval(() => {
                if (document.visibilityState === 'visible') {
                    this.checkForNewNoticias();
                }
            }, this.config.autoRefreshInterval);
        }
    },

    // Verificar novas notícias
    checkForNewNoticias() {
        // Simular verificação de novas notícias
        const hasNewNoticias = Math.random() > 0.8; // 20% de chance
        
        if (hasNewNoticias) {
            this.showNewNoticiasNotification();
        }
    },

    // Mostrar notificação de novas notícias
    showNewNoticiasNotification() {
        const notification = PDB.NotificationSystem.info(
            'Novas notícias disponíveis! Clique para atualizar.',
            0 // Não remover automaticamente
        );

        notification.style.cursor = 'pointer';
        notification.addEventListener('click', () => {
            this.refreshNoticias();
            notification.remove();
        });
    },

    // Ler notícia completa
    readNoticia(id) {
        const noticia = this.state.noticias.find(n => n.id === id);
        if (!noticia) return;

        // Incrementar visualizações
        noticia.views++;

        // Abrir modal ou navegar para página da notícia
        this.openNoticiaModal(noticia);
    },

    // Abrir modal da notícia
    openNoticiaModal(noticia) {
        const modal = document.createElement('div');
        modal.className = 'noticia-modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${noticia.title}</h2>
                    <button class="modal-close" aria-label="Fechar">×</button>
                </div>
                <div class="modal-body">
                    <div class="noticia-meta-full">
                        <span class="noticia-date">${noticia.date.toLocaleString('pt-BR')}</span>
                        <span class="noticia-author">por ${noticia.author}</span>
                        <span class="noticia-category">${this.config.categorias[noticia.category]}</span>
                    </div>
                    <div class="noticia-content-full">
                        ${noticia.content}
                    </div>
                    <div class="noticia-tags-full">
                        ${noticia.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-share" onclick="NoticiasModule.shareNoticia(${noticia.id})">Compartilhar</button>
                    <button class="btn-bookmark" onclick="NoticiasModule.bookmarkNoticia(${noticia.id})">Salvar</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';

        // Bind eventos do modal
        this.bindModalEvents(modal);
    },

    // Bind eventos do modal
    bindModalEvents(modal) {
        const closeBtn = modal.querySelector('.modal-close');
        const overlay = modal.querySelector('.modal-overlay');

        const closeModal = () => {
            modal.remove();
            document.body.style.overflow = '';
        };

        closeBtn.addEventListener('click', closeModal);
        overlay.addEventListener('click', closeModal);

        document.addEventListener('keydown', function escHandler(e) {
            if (e.key === 'Escape') {
                closeModal();
                document.removeEventListener('keydown', escHandler);
            }
        });
    },

    // Compartilhar notícia
    shareNoticia(id) {
        const noticia = this.state.noticias.find(n => n.id === id);
        if (!noticia) return;

        const shareData = {
            title: noticia.title,
            text: noticia.excerpt,
            url: `${window.location.origin}#noticia-${id}`
        };

        if (navigator.share) {
            navigator.share(shareData);
        } else {
            const shareText = `${shareData.title}\n\n${shareData.text}\n\n${shareData.url}`;
            PDB.Utils.copyToClipboard(shareText).then(success => {
                if (success) {
                    PDB.NotificationSystem.success('Link da notícia copiado!');
                    noticia.shares++;
                }
            });
        }
    },

    // Salvar notícia
    bookmarkNoticia(id) {
        const noticia = this.state.noticias.find(n => n.id === id);
        if (!noticia) return;

        let bookmarks = PDB.Utils.storage.get('bookmarked_noticias') || [];
        
        if (bookmarks.includes(id)) {
            bookmarks = bookmarks.filter(bookmarkId => bookmarkId !== id);
            PDB.NotificationSystem.info('Notícia removida dos salvos');
        } else {
            bookmarks.push(id);
            PDB.NotificationSystem.success('Notícia salva!');
        }

        PDB.Utils.storage.set('bookmarked_noticias', bookmarks);
    },

    // Obter notícias salvas
    getBookmarkedNoticias() {
        const bookmarkIds = PDB.Utils.storage.get('bookmarked_noticias') || [];
        return this.state.noticias.filter(noticia => bookmarkIds.includes(noticia.id));
    },

    // Buscar notícias
    searchNoticias(query) {
        if (!query.trim()) return this.state.noticias;

        const queryLower = query.toLowerCase();
        return this.state.noticias.filter(noticia => 
            noticia.title.toLowerCase().includes(queryLower) ||
            noticia.excerpt.toLowerCase().includes(queryLower) ||
            noticia.tags.some(tag => tag.toLowerCase().includes(queryLower))
        );
    }
};

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    NoticiasModule.init();
});

// Exportar para escopo global
window.NoticiasModule = NoticiasModule;

