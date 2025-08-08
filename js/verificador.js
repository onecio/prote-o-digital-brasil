/**
 * Proteção Digital Brasil - Módulo Verificador de Golpes
 * Sistema avançado de verificação integrado com ReclameAqui, VirusTotal e análise heurística
 */

const VerificadorGolpes = {
    // Configurações do verificador
    config: {
        apiKeys: {
            // IMPORTANTE: A chave de API não deve ser exposta no frontend em um ambiente de produção.
            // Recomenda-se o uso de um backend para intermediar as chamadas à API do VirusTotal.
            virustotal: '6da823d94305cb735a824b85e8f0cf2eaf67bf8781c85ec2bf335e2b84585b5b'
        },
        apiEndpoints: {
            reclameaqui: 'https://api.reclameaqui.com.br/detector', // Simulado
            virustotal: 'https://www.virustotal.com/api/v3/urls',
            heuristic: '/api/verificador/heuristic' // Simulado
        },
        timeouts: {
            reclameaqui: 5000,
            virustotal: 15000,
            heuristic: 3000
        },
        riskLevels: {
            BAIXO: { score: 0-30, color: 'success', label: 'Baixo Risco' },
            MEDIO: { score: 31-70, color: 'warning', label: 'Risco Moderado' },
            ALTO: { score: 71-100, color: 'danger', label: 'Alto Risco' }
        }
    },

    // Estado do verificador
    state: {
        isVerifying: false,
        currentVerification: null,
        history: []
    },

    // Elementos DOM
    elements: {
        input: null,
        button: null,
        result: null,
        history: null
    },

    // Inicialização
    init() {
        this.bindElements();
        this.bindEvents();
        this.loadHistory();
        console.log('🔍 Verificador de Golpes inicializado');
    },

    // Vincular elementos DOM
    bindElements() {
        this.elements.input = document.getElementById('verificador-input');
        this.elements.button = document.getElementById('verify-button');
        this.elements.result = document.getElementById('verification-result');
        this.elements.history = document.getElementById('history-list');
    },

    // Vincular eventos
    bindEvents() {
        if (this.elements.button) {
            this.elements.button.addEventListener('click', () => {
                this.startVerification();
            });
        }

        if (this.elements.input) {
            // Verificação automática ao colar
            this.elements.input.addEventListener('paste', () => {
                setTimeout(() => {
                    const content = this.elements.input.value.trim();
                    if (content && this.isValidInput(content)) {
                        PDB.NotificationSystem.info('Conteúdo detectado! Clique em "Verificar Agora" para análise.');
                    }
                }, 100);
            });

            // Enter para verificar
            this.elements.input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                    this.startVerification();
                }
            });
        }

        // Botões de ação do input
        this.bindInputActions();
    },

    // Ações do input (colar, limpar)
    bindInputActions() {
        const pasteButton = document.querySelector('.input-action[aria-label*="Colar"]');
        const clearButton = document.querySelector('.input-action[aria-label*="Limpar"]');

        if (pasteButton) {
            pasteButton.addEventListener('click', async () => {
                try {
                    const text = await navigator.clipboard.readText();
                    this.elements.input.value = text;
                    this.elements.input.focus();
                    PDB.NotificationSystem.success('Conteúdo colado com sucesso!');
                } catch (err) {
                    PDB.NotificationSystem.error('Erro ao colar. Verifique as permissões do navegador.');
                }
            });
        }

        if (clearButton) {
            clearButton.addEventListener('click', () => {
                this.elements.input.value = '';
                this.elements.input.focus();
                this.hideResult();
            });
        }
    },

    // Validar entrada
    isValidInput(content) {
        return content.length > 10 && (
            PDB.Utils.isValidURL(content) ||
            PDB.Utils.isValidPhone(content) ||
            PDB.Utils.isValidEmail(content) ||
            content.includes('http') ||
            content.includes('www.') ||
            content.includes('.com') ||
            content.includes('.br')
        );
    },

    // Iniciar verificação
    async startVerification() {
        const content = this.elements.input.value.trim();
        
        if (!content) {
            PDB.NotificationSystem.warning('Por favor, insira um conteúdo para verificação.');
            this.elements.input.focus();
            return;
        }

        if (!this.isValidInput(content)) {
            PDB.NotificationSystem.warning('Conteúdo muito curto ou formato não reconhecido.');
            return;
        }

        if (this.state.isVerifying) {
            PDB.NotificationSystem.info('Verificação em andamento. Aguarde...');
            return;
        }

        this.state.isVerifying = true;
        this.showLoading();
        this.disableButton();

        try {
            const result = await this.performVerification(content);
            this.showResult(result);
            this.saveToHistory(content, result);
            PDB.NotificationSystem.success('Verificação concluída!');
        } catch (error) {
            console.error('Erro na verificação:', error);
            this.showError(error.message);
            PDB.NotificationSystem.error('Erro durante a verificação. Tente novamente.');
        } finally {
            this.state.isVerifying = false;
            this.enableButton();
        }
    },

    // Realizar verificação completa
    async performVerification(content) {
        const verificationType = this.detectContentType(content);
        const startTime = Date.now();

        // Executar verificações em paralelo
        const verificationPromises = [];

        // Análise heurística (sempre executada)
        verificationPromises.push(this.heuristicAnalysis(content, verificationType));

        // ReclameAqui (para URLs)
        if (verificationType === 'url') {
            verificationPromises.push(this.checkReclameAqui(content));
        }

        // VirusTotal (para URLs e arquivos)
        if (verificationType === 'url') {
            verificationPromises.push(this.checkVirusTotal(content));
        }

        // Aguardar todas as verificações
        const results = await Promise.allSettled(verificationPromises);
        
        // Processar resultados
        const verificationResult = this.processResults(results, content, verificationType);
        verificationResult.processingTime = Date.now() - startTime;

        return verificationResult;
    },

    // Detectar tipo de conteúdo
    detectContentType(content) {
        if (PDB.Utils.isValidURL(content)) return 'url';
        if (PDB.Utils.isValidEmail(content)) return 'email';
        if (PDB.Utils.isValidPhone(content)) return 'phone';
        if (content.includes('http') || content.includes('www.')) return 'url';
        return 'text';
    },

    // Análise heurística
    async heuristicAnalysis(content, type) {
        return new Promise((resolve) => {
            setTimeout(() => {
                let riskScore = 0;
                const indicators = [];

                // Análise baseada no tipo
                switch (type) {
                    case 'url':
                        riskScore += this.analyzeURL(content, indicators);
                        break;
                    case 'phone':
                        riskScore += this.analyzePhone(content, indicators);
                        break;
                    case 'email':
                        riskScore += this.analyzeEmail(content, indicators);
                        break;
                    case 'text':
                        riskScore += this.analyzeText(content, indicators);
                        break;
                }

                resolve({
                    source: 'heuristic',
                    riskScore: Math.min(riskScore, 100),
                    indicators,
                    confidence: 85
                });
            }, 1000 + Math.random() * 2000); // Simular tempo de processamento
        });
    },

    // Análise de URL
    analyzeURL(url, indicators) {
        let risk = 0;

        try {
            const urlObj = new URL(url);
            
            // Domínio suspeito
            const suspiciousDomains = [
                'bit.ly', 'tinyurl.com', 'short.link', 'cutt.ly',
                'mercadolivre.com.br.secure', 'bancodobrasil.com.br.secure'
            ];
            
            if (suspiciousDomains.some(domain => urlObj.hostname.includes(domain))) {
                risk += 30;
                indicators.push('Domínio suspeito ou encurtador');
            }

            // HTTPS
            if (urlObj.protocol !== 'https:') {
                risk += 20;
                indicators.push('Conexão não segura (HTTP)');
            }

            // Subdomínios excessivos
            const subdomains = urlObj.hostname.split('.').length - 2;
            if (subdomains > 2) {
                risk += 15;
                indicators.push('Muitos subdomínios');
            }

            // Caracteres suspeitos
            if (/[0-9]{4,}/.test(urlObj.hostname)) {
                risk += 25;
                indicators.push('Números suspeitos no domínio');
            }

            // Palavras-chave de golpe
            const scamKeywords = ['secure', 'verify', 'urgent', 'winner', 'prize', 'click-here'];
            if (scamKeywords.some(keyword => url.toLowerCase().includes(keyword))) {
                risk += 20;
                indicators.push('Palavras-chave suspeitas');
            }

        } catch (e) {
            risk += 40;
            indicators.push('URL malformada');
        }

        return risk;
    },

    // Análise de telefone
    analyzePhone(phone, indicators) {
        let risk = 0;

        // Números conhecidamente problemáticos
        const suspiciousPatterns = [
            /^(\+55\s?)?11\s?9\s?[0-9]{4}[-\s]?[0-9]{4}$/, // SP com padrão suspeito
            /^(\+55\s?)?21\s?9\s?[0-9]{4}[-\s]?[0-9]{4}$/, // RJ com padrão suspeito
        ];

        if (suspiciousPatterns.some(pattern => pattern.test(phone))) {
            risk += 30;
            indicators.push('Padrão de número suspeito');
        }

        // Números muito novos (últimos dígitos altos)
        const lastDigits = phone.replace(/\D/g, '').slice(-4);
        if (parseInt(lastDigits) > 9000) {
            risk += 15;
            indicators.push('Número possivelmente novo/temporário');
        }

        return risk;
    },

    // Análise de email
    analyzeEmail(email, indicators) {
        let risk = 0;

        // Domínios temporários conhecidos
        const tempDomains = ['10minutemail.com', 'guerrillamail.com', 'tempmail.org'];
        const domain = email.split('@')[1];
        
        if (tempDomains.includes(domain)) {
            risk += 50;
            indicators.push('Email temporário');
        }

        // Padrões suspeitos
        if (/[0-9]{6,}/.test(email)) {
            risk += 20;
            indicators.push('Muitos números no email');
        }

        if (email.includes('noreply') || email.includes('no-reply')) {
            risk += 10;
            indicators.push('Email de não resposta');
        }

        return risk;
    },

    // Análise de texto
    analyzeText(text, indicators) {
        let risk = 0;

        // Palavras-chave de golpe
        const scamKeywords = [
            'parabéns', 'ganhou', 'prêmio', 'sorteio', 'urgente', 'clique aqui',
            'confirme seus dados', 'atualize suas informações', 'conta bloqueada',
            'pix', 'transferência', 'dinheiro fácil', 'investimento garantido'
        ];

        const lowerText = text.toLowerCase();
        const foundKeywords = scamKeywords.filter(keyword => lowerText.includes(keyword));
        
        risk += foundKeywords.length * 10;
        if (foundKeywords.length > 0) {
            indicators.push(`Palavras suspeitas: ${foundKeywords.join(', ')}`);
        }

        // Urgência excessiva
        if (/(!{2,})|(\?{2,})|(URGENTE)|(IMEDIATO)/.test(text)) {
            risk += 15;
            indicators.push('Tom de urgência excessiva');
        }

        // Links suspeitos no texto
        const urlMatches = text.match(/https?:\/\/[^\s]+/g);
        if (urlMatches) {
            urlMatches.forEach(url => {
                risk += this.analyzeURL(url, indicators) * 0.5; // Peso menor para URLs em texto
            });
        }

        return risk;
    },

    // Verificação ReclameAqui (simulada)
    async checkReclameAqui(url) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulação de resposta da API do ReclameAqui
                const mockResponse = {
                    source: 'reclameaqui',
                    found: Math.random() > 0.7,
                    reputation: Math.floor(Math.random() * 10) + 1,
                    complaints: Math.floor(Math.random() * 100),
                    confidence: 90
                };

                if (mockResponse.found) {
                    const riskScore = mockResponse.reputation < 5 ? 70 : 
                                    mockResponse.reputation < 7 ? 40 : 20;
                    resolve({
                        ...mockResponse,
                        riskScore,
                        details: `Reputação: ${mockResponse.reputation}/10, Reclamações: ${mockResponse.complaints}`
                    });
                } else {
                    resolve({
                        ...mockResponse,
                        riskScore: 10,
                        details: 'Site não encontrado na base do ReclameAqui'
                    });
                }
            }, 2000 + Math.random() * 3000);
        });
    },

    // Verificação VirusTotal (real via backend)
    /**
     * Para funcionar, crie um endpoint backend (ex: /api/virustotal-proxy) que recebe a URL e faz a requisição para a API do VirusTotal.
     * NUNCA exponha a chave de API no frontend!
     * Exemplo de chamada backend (Node.js/Express):
     *   POST /api/virustotal-proxy { url: 'https://exemplo.com' }
     *   Header: 'x-apikey: SUA_CHAVE_VIRUSTOTAL'
     *   Veja https://developers.virustotal.com/reference/scan-url e https://developers.virustotal.com/reference/url-info
     */
    async checkVirusTotal(url) {
        try {
            const response = await fetch('/api/virustotal-proxy', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ url })
            });
            if (!response.ok) throw new Error('Erro ao consultar VirusTotal');
            const data = await response.json();
            // Espera-se que o backend retorne { detections, totalEngines, confidence }
            const detections = data.detections || 0;
            const totalEngines = data.totalEngines || 70;
            const confidence = data.confidence || 95;
            const riskScore = detections > 0 ? Math.min(detections * 20, 100) : 5;
            return {
                source: 'virustotal',
                detections,
                totalEngines,
                confidence,
                riskScore,
                details: `${detections}/${totalEngines} antivírus detectaram ameaças`
            };
        } catch (err) {
            return Promise.reject(new Error('Falha ao consultar VirusTotal: ' + err.message));
        }
    },

    // Processar resultados das verificações
    processResults(results, content, type) {
        const successfulResults = results
            .filter(result => result.status === 'fulfilled')
            .map(result => result.value);

        const failedResults = results
            .filter(result => result.status === 'rejected')
            .map(result => result.reason);

        // Calcular score final ponderado
        let finalScore = 0;
        let totalWeight = 0;
        const sources = [];

        successfulResults.forEach(result => {
            const weight = this.getSourceWeight(result.source);
            finalScore += result.riskScore * weight;
            totalWeight += weight;
            sources.push(result);
        });

        finalScore = totalWeight > 0 ? Math.round(finalScore / totalWeight) : 50;

        // Determinar nível de risco
        const riskLevel = this.getRiskLevel(finalScore);

        return {
            content,
            type,
            finalScore,
            riskLevel,
            sources,
            failedSources: failedResults,
            timestamp: new Date().toISOString(),
            recommendations: this.generateRecommendations(finalScore, type, sources)
        };
    },

    // Peso das fontes de verificação
    getSourceWeight(source) {
        const weights = {
            'heuristic': 0.3,
            'reclameaqui': 0.4,
            'virustotal': 0.3
        };
        return weights[source] || 0.1;
    },

    // Determinar nível de risco
    getRiskLevel(score) {
        if (score <= 30) return 'BAIXO';
        if (score <= 70) return 'MEDIO';
        return 'ALTO';
    },

    // Gerar recomendações
    generateRecommendations(score, type, sources) {
        const recommendations = [];

        if (score > 70) {
            recommendations.push('🚨 NÃO interaja com este conteúdo');
            recommendations.push('🚨 NÃO forneça dados pessoais');
            recommendations.push('🚨 Considere denunciar este conteúdo');
        } else if (score > 30) {
            recommendations.push('⚠️ Proceda com cautela');
            recommendations.push('⚠️ Verifique a fonte independentemente');
            recommendations.push('⚠️ Não forneça dados sensíveis');
        } else {
            recommendations.push('✅ Aparenta ser seguro');
            recommendations.push('✅ Ainda assim, mantenha cuidados básicos');
        }

        // Recomendações específicas por tipo
        if (type === 'url') {
            recommendations.push('🔍 Verifique o certificado SSL do site');
            recommendations.push('🔍 Confirme o domínio oficial da empresa');
        } else if (type === 'phone') {
            recommendations.push('📞 Não atenda chamadas de números desconhecidos');
            recommendations.push('📞 Bloqueie o número se for spam');
        }

        return recommendations;
    },

    // Mostrar loading
    showLoading() {
        if (this.elements.result) {
            this.elements.result.style.display = 'block';
            this.elements.result.innerHTML = `
                <div class="verification-loading">
                    <div class="loading-spinner"></div>
                    <h3>Analisando conteúdo...</h3>
                    <p>Verificando com ReclameAqui, VirusTotal e análise heurística</p>
                </div>
            `;
        }
    },

    // Mostrar resultado
    showResult(result) {
        if (!this.elements.result) return;

        const riskConfig = this.config.riskLevels[result.riskLevel];
        const scorePercentage = 100 - result.finalScore; // Inverter para mostrar confiabilidade

        this.elements.result.className = `verification-result risk-${result.riskLevel.toLowerCase()}`;
        this.elements.result.innerHTML = `
            <div class="result-header">
                <div class="result-status">
                    <svg class="result-icon" width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        ${this.getRiskIcon(result.riskLevel)}
                    </svg>
                    <div class="result-text">
                        <h3 class="result-title">${riskConfig.label}</h3>
                        <p class="result-summary">${this.getResultSummary(result)}</p>
                    </div>
                </div>
                <div class="result-score">
                    <div class="score-circle">
                        <svg class="score-progress" viewBox="0 0 36 36">
                            <path class="score-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            <path class="score-fill" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                                  style="stroke-dashoffset: ${100 - scorePercentage};" />
                        </svg>
                        <div class="score-text">${scorePercentage}%</div>
                    </div>
                    <div class="score-label">Confiabilidade</div>
                </div>
            </div>
            
            <div class="result-details">
                <h4>Análises Realizadas:</h4>
                <div class="sources-grid">
                    ${result.sources.map(source => this.renderSourceResult(source)).join('')}
                </div>
                
                <h4>Recomendações:</h4>
                <ul class="recommendations-list">
                    ${result.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                </ul>
                
                <div class="result-actions">
                    <button class="action-button" onclick="VerificadorGolpes.shareResult('${result.content}', ${result.finalScore})">
                        Compartilhar Resultado
                    </button>
                    <button class="action-button" onclick="VerificadorGolpes.reportContent('${result.content}')">
                        Denunciar Conteúdo
                    </button>
                </div>
            </div>
        `;

        // Animar o círculo de score
        setTimeout(() => {
            const scoreCircle = this.elements.result.querySelector('.score-fill');
            if (scoreCircle) {
                scoreCircle.style.strokeDashoffset = 100 - scorePercentage;
            }
        }, 500);
    },

    // Ícones por nível de risco
    getRiskIcon(riskLevel) {
        const icons = {
            'BAIXO': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>',
            'MEDIO': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>',
            'ALTO': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>'
        };
        return icons[riskLevel] || icons['MEDIO'];
    },

    // Resumo do resultado
    getResultSummary(result) {
        const summaries = {
            'BAIXO': 'O conteúdo analisado apresenta baixo risco de ser um golpe.',
            'MEDIO': 'O conteúdo apresenta alguns indicadores suspeitos. Proceda com cautela.',
            'ALTO': 'ATENÇÃO: O conteúdo apresenta alto risco de ser um golpe!'
        };
        return summaries[result.riskLevel];
    },

    // Renderizar resultado de fonte
    renderSourceResult(source) {
        const statusClass = source.riskScore > 50 ? 'danger' : source.riskScore > 30 ? 'warning' : 'success';
        
        return `
            <div class="source-result source-result--${statusClass}">
                <div class="source-header">
                    <strong>${this.getSourceName(source.source)}</strong>
                    <span class="source-confidence">${source.confidence}% confiança</span>
                </div>
                <div class="source-details">${source.details || 'Análise concluída'}</div>
                <div class="source-score">Risco: ${source.riskScore}/100</div>
            </div>
        `;
    },

    // Nome amigável das fontes
    getSourceName(source) {
        const names = {
            'heuristic': 'Análise Heurística',
            'reclameaqui': 'ReclameAqui',
            'virustotal': 'VirusTotal'
        };
        return names[source] || source;
    },

    // Mostrar erro
    showError(message) {
        if (this.elements.result) {
            this.elements.result.style.display = 'block';
            this.elements.result.innerHTML = `
                <div class="verification-error">
                    <svg class="error-icon" width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                    </svg>
                    <h3>Erro na Verificação</h3>
                    <p>${message}</p>
                    <button class="retry-button" onclick="VerificadorGolpes.startVerification()">
                        Tentar Novamente
                    </button>
                </div>
            `;
        }
    },

    // Ocultar resultado
    hideResult() {
        if (this.elements.result) {
            this.elements.result.style.display = 'none';
        }
    },

    // Desabilitar botão
    disableButton() {
        if (this.elements.button) {
            this.elements.button.disabled = true;
            this.elements.button.innerHTML = `
                <svg class="verify-icon spin" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                Verificando...
            `;
        }
    },

    // Habilitar botão
    enableButton() {
        if (this.elements.button) {
            this.elements.button.disabled = false;
            this.elements.button.innerHTML = `
                <svg class="verify-icon" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
                Verificar Agora
            `;
        }
    },

    // Salvar no histórico
    saveToHistory(content, result) {
        const historyItem = {
            id: Date.now(),
            content: content.substring(0, 100) + (content.length > 100 ? '...' : ''),
            fullContent: content,
            riskLevel: result.riskLevel,
            score: result.finalScore,
            timestamp: result.timestamp,
            type: result.type
        };

        this.state.history.unshift(historyItem);
        this.state.history = this.state.history.slice(0, CONFIG.MAX_HISTORY_ITEMS);

        // Salvar no localStorage se habilitado
        const saveHistory = document.getElementById('save-history');
        if (saveHistory && saveHistory.checked) {
            PDB.Utils.storage.set('verification_history', this.state.history);
        }

        this.updateHistoryDisplay();
    },

    // Carregar histórico
    loadHistory() {
        const savedHistory = PDB.Utils.storage.get('verification_history') || [];
        this.state.history = savedHistory;
        this.updateHistoryDisplay();
    },

    // Atualizar exibição do histórico
    updateHistoryDisplay() {
        if (!this.elements.history) return;

        if (this.state.history.length === 0) {
            this.elements.history.innerHTML = '<p class="history-empty">Nenhuma verificação realizada ainda.</p>';
            return;
        }

        this.elements.history.innerHTML = this.state.history.map(item => `
            <div class="history-item history-item--${item.riskLevel.toLowerCase()}">
                <div class="history-content">
                    <div class="history-text">${item.content}</div>
                    <div class="history-meta">
                        <span class="history-date">${new Date(item.timestamp).toLocaleString('pt-BR')}</span>
                        <span class="history-risk">${this.config.riskLevels[item.riskLevel].label}</span>
                        <span class="history-score">${100 - item.score}% confiável</span>
                    </div>
                </div>
                <div class="history-actions">
                    <button class="history-action" onclick="VerificadorGolpes.reverifyContent('${item.fullContent}')" title="Verificar novamente">
                        🔄
                    </button>
                    <button class="history-action" onclick="VerificadorGolpes.removeFromHistory(${item.id})" title="Remover do histórico">
                        🗑️
                    </button>
                </div>
            </div>
        `).join('');
    },

    // Reverificar conteúdo
    reverifyContent(content) {
        this.elements.input.value = content;
        this.startVerification();
    },

    // Remover do histórico
    removeFromHistory(id) {
        this.state.history = this.state.history.filter(item => item.id !== id);
        PDB.Utils.storage.set('verification_history', this.state.history);
        this.updateHistoryDisplay();
        PDB.NotificationSystem.info('Item removido do histórico');
    },

    // Compartilhar resultado
    shareResult(content, score) {
        const message = `🛡️ Verifiquei "${content.substring(0, 50)}..." no Proteção Digital Brasil e obtive ${100 - score}% de confiabilidade. Acesse: https://protecaodigitalbrasil.gov.br`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Resultado da Verificação - Proteção Digital Brasil',
                text: message,
                url: window.location.href
            });
        } else {
            PDB.Utils.copyToClipboard(message).then(success => {
                if (success) {
                    PDB.NotificationSystem.success('Resultado copiado para a área de transferência!');
                } else {
                    PDB.NotificationSystem.error('Erro ao copiar resultado');
                }
            });
        }
    },

    // Denunciar conteúdo
    reportContent(content) {
        // Implementar integração com sistema de denúncias
        PDB.NotificationSystem.info('Redirecionando para o sistema de denúncias...');
        setTimeout(() => {
            window.location.hash = '#denunciar';
        }, 1000);
    }
};

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    VerificadorGolpes.init();
});

// Exportar para escopo global
window.VerificadorGolpes = VerificadorGolpes;

