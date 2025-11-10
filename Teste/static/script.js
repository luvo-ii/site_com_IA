// VisionQ - Sistema de Inspeção Industrial
// JavaScript Vanilla - Versão Completa e Detalhada

// Estado Global da Aplicação
const AppState = {
    currentScreen: 'login',
    userProfile: 'operador', // operador, supervisor, gestor
    employees: [
        {
            id: 1,
            nome: 'Carlos Silva',
            email: 'carlos.silva@visionq.com',
            codigo: 'SOL001',
            setor: 'soldagem',
            cargo: 'supervisor',
            telefone: '(11) 99999-8888',
            dataAdmissao: '2024-01-15',
            dataCadastro: '2024-01-15',
            status: 'ativo'
        },
        {
            id: 2,
            nome: 'Maria Santos',
            email: 'maria.santos@visionq.com',
            codigo: 'MON002',
            setor: 'montagem',
            cargo: 'supervisor',
            telefone: '(11) 98888-7777',
            dataAdmissao: '2024-02-01',
            dataCadastro: '2024-02-01',
            status: 'ativo'
        },
        {
            id: 3,
            nome: 'João Oliveira',
            email: 'joao.oliveira@visionq.com',
            codigo: 'QUA003',
            setor: 'qualidade',
            cargo: 'tecnico',
            telefone: '(11) 97777-6666',
            dataAdmissao: '2024-03-10',
            dataCadastro: '2024-03-10',
            status: 'ativo'
        },
        {
            id: 4,
            nome: 'Ana Costa',
            email: 'ana.costa@visionq.com',
            codigo: 'ACA004',
            setor: 'acabamento',
            cargo: 'operador',
            telefone: '(11) 96666-5555',
            dataAdmissao: '2024-04-05',
            dataCadastro: '2024-04-05',
            status: 'inativo'
        }
    ],
    productionData: {
        total: 1250,
        approved: 987,
        defective: 263,
        defectRate: 21.04
    },
    alertsData: [
        {
            id: 1,
            data: '11/08/2025',
            horario: '14:32',
            local: 'Setor de Soldagem',
            descricao: 'Equipamento sem capacete de proteção',
            prioridade: 'alta'
        },
        {
            id: 2,
            data: '11/08/2025',
            horario: '15:07',
            local: 'Montagem Final',
            descricao: 'Pessoa em área restrita',
            prioridade: 'crítica'
        },
        {
            id: 3,
            data: '11/08/2025',
            horario: '16:23',
            local: 'Linha de Produção A',
            descricao: 'Funcionário sem luvas de proteção',
            prioridade: 'média'
        },
        {
            id: 4,
            data: '11/08/2025',
            horario: '17:45',
            local: 'Setor de Soldagem',
            descricao: 'Peça com defeito estrutural crítico',
            prioridade: 'crítica'
        },
        {
            id: 5,
            data: '11/08/2025',
            horario: '18:12',
            local: 'Setor de Soldagem',
            descricao: 'Equipamento sem óculos de proteção',
            prioridade: 'alta'
        },
        {
            id: 6,
            data: '11/08/2025',
            horario: '19:30',
            local: 'Setor de Soldagem',
            descricao: 'Defeito de solda detectado - padrão crítico',
            prioridade: 'crítica'
        }
    ],
    config: {
        alertThreshold: 75,
        detectionSensitivity: 'high',
        autoStop: true,
        emailNotifications: true,
        cameraResolution: '4k',
        recordingDuration: 60
    },
    productionStopped: true
};

// Sistema de Utilitários
const Utils = {
    // Navegação entre telas
    navigateToScreen(screenName) {
        // Ocultar todas as telas
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Mostrar tela específica
        const targetScreen = document.getElementById(`${screenName}-screen`);
        if (targetScreen) {
            targetScreen.classList.add('active');
            AppState.currentScreen = screenName;
        }
        
        // Fechar menu mobile se estiver aberto
        MobileMenu.close();
        
        // Inicializar funcionalidades específicas da tela
        this.initializeScreen(screenName);
    },

    initializeScreen(screenName) {
        switch(screenName) {
            case 'alerts':
                AlertsScreen.initialize();
                break;
            case 'reports':
                ReportsScreen.initialize();
                break;
            case 'supervisor':
                SupervisorScreen.initialize();
                break;
            case 'manager':
                ManagerScreen.initialize();
                break;
        }
    },

    // Sistema de Toast/Notificações
    showToast(message, type = 'success', description = '') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let content = message;
        if (description) {
            content += `<br><small style="opacity: 0.8">${description}</small>`;
        }
        
        toast.innerHTML = content;
        container.appendChild(toast);
        
        // Auto remover após 4 segundos
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 4000);
    },

    // Formatação de números
    formatNumber(num) {
        return new Intl.NumberFormat('pt-BR').format(num);
    },

    // Validação de email
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Determinação de perfil baseado no código
    determineUserProfile(codigo) {
        const code = codigo.toLowerCase();
        
        // Códigos específicos para gestores
        if (code === 'admin' || code === 'gestor' || code === 'ges001') {
            return 'gestor';
        }
        
        // Códigos para supervisores
        if (code.includes('sup') || 
            code.includes('coord') || 
            code.startsWith('sol') || 
            code.startsWith('mon')) {
            return 'supervisor';
        }
        
        // Códigos específicos de teste
        if (code === 'sup001' || code === 'coord001') {
            return 'supervisor';
        }
        
        if (code === 'admin001' || code === 'ges001') {
            return 'gestor';
        }
        
        // Padrão é operador
        return 'operador';
    }
};

// Sistema de Autenticação
const Auth = {
    // Códigos válidos para teste
    validCodes: {
        // Gestores
        'admin': { profile: 'gestor', name: 'Administrador' },
        'gestor': { profile: 'gestor', name: 'Gestor Principal' },
        'ges001': { profile: 'gestor', name: 'Gestor Sistema' },
        
        // Supervisores
        'sol001': { profile: 'supervisor', name: 'Carlos Silva' },
        'mon002': { profile: 'supervisor', name: 'Maria Santos' },
        'sup001': { profile: 'supervisor', name: 'Supervisor' },
        'coord001': { profile: 'supervisor', name: 'Coordenador' },
        
        // Operadores e Técnicos
        'qua003': { profile: 'operador', name: 'João Oliveira' },
        'aca004': { profile: 'operador', name: 'Ana Costa' },
        'op001': { profile: 'operador', name: 'Operador' },
        'tec001': { profile: 'operador', name: 'Técnico' }
    },

    login(email, codigo) {
        // Validação básica
        if (!email || !codigo) {
            Utils.showToast('Por favor, preencha todos os campos', 'error');
            return false;
        }

        if (!Utils.isValidEmail(email)) {
            Utils.showToast('Por favor, insira um email válido', 'error');
            return false;
        }

        const codeData = this.validCodes[codigo.toLowerCase()];
        
        if (codeData) {
            AppState.userProfile = codeData.profile;
            Dashboard.updateUserInterface();
            Utils.navigateToScreen('dashboard');
            
            const profileName = {
                'operador': 'Operador',
                'supervisor': 'Supervisor',
                'gestor': 'Gestor'
            }[codeData.profile];
            
            Utils.showToast(`Bem-vindo ao sistema VisionQ!`, 'success', `Logado como ${profileName}`);
            return true;
        } else {
            Utils.showToast('Código de funcionário inválido', 'error', 'Verifique suas credenciais e tente novamente');
            return false;
        }
    },

    logout() {
        AppState.userProfile = 'operador';
        AppState.currentScreen = 'login';
        Utils.navigateToScreen('login');
        Utils.showToast('Logout realizado com sucesso', 'success');
        
        // Limpar formulários com segurança
        const emailInput = document.getElementById('email');
        const codigoInput = document.getElementById('codigo');
        
        if (emailInput) emailInput.value = '';
        if (codigoInput) codigoInput.value = '';
    },

    forgotPassword(email) {
        if (!email) {
            Utils.showToast('Por favor, digite seu email corporativo', 'error');
            return false;
        }

        if (!Utils.isValidEmail(email)) {
            Utils.showToast('Por favor, insira um email válido', 'error');
            return false;
        }

        // Simular processo de recuperação
        Utils.showToast('Solicitação de recuperação enviada', 'success', 'O supervisor responsável foi notificado');
        
        setTimeout(() => {
            Utils.navigateToScreen('login');
        }, 2000);
        
        return true;
    }
};

// Dashboard Principal
const Dashboard = {
    updateUserInterface() {
        const profile = AppState.userProfile;
        
        // Atualizar badges de usuário
        this.updateUserBadges(profile);
        
        // Controlar visibilidade dos elementos de navegação
        this.updateNavigationVisibility(profile);
        
        // Atualizar seção específica do perfil
        this.updateProfileSection(profile);
        
        // Atualizar dados de produção
        this.updateProductionData();
    },

    updateUserBadges(profile) {
        const badges = document.querySelectorAll('#user-badge, #mobile-user-badge');
        const profileNames = {
            'operador': { text: 'Operador', classes: 'bg-blue-500/20 text-blue-400' },
            'supervisor': { text: 'Supervisor', classes: 'bg-green-500/20 text-green-400' },
            'gestor': { text: 'Gestor', classes: 'bg-purple-500/20 text-purple-400' }
        };
        
        const profileData = profileNames[profile] || profileNames.operador;
        
        badges.forEach(badge => {
            badge.textContent = profileData.text;
            badge.className = `px-2 py-1 rounded-full text-xs font-medium ${profileData.classes}`;
        });
    },

    updateNavigationVisibility(profile) {
        // Elementos de navegação do supervisor
        const supervisorElements = [
            'nav-supervisor', 'mobile-nav-supervisor', 'action-supervisor'
        ];
        
        // Elementos de navegação do gestor
        const managerElements = [
            'nav-manager', 'mobile-nav-manager', 'action-manager', 
            'mobile-admin-section'
        ];

        // Mostrar/ocultar elementos do supervisor (supervisor e gestor)
        supervisorElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                if (profile === 'supervisor' || profile === 'gestor') {
                    element.classList.remove('hidden');
                } else {
                    element.classList.add('hidden');
                }
            }
        });

        // Mostrar/ocultar elementos do gestor (apenas gestor)
        managerElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                if (profile === 'gestor') {
                    element.classList.remove('hidden');
                } else {
                    element.classList.add('hidden');
                }
            }
        });

        // Lógica especial para action buttons
        const actionConfig = document.getElementById('action-config');
        const actionManager = document.getElementById('action-manager');
        const actionSupervisor = document.getElementById('action-supervisor');
        
        // Reset todos os action buttons
        if (actionConfig) actionConfig.classList.remove('hidden');
        if (actionManager) actionManager.classList.add('hidden');
        if (actionSupervisor) actionSupervisor.classList.add('hidden');
        
        // Lógica baseada no perfil
        if (profile === 'supervisor' || profile === 'gestor') {
            if (actionSupervisor) actionSupervisor.classList.remove('hidden');
        }
        
        if (profile === 'gestor') {
            if (actionManager) actionManager.classList.remove('hidden');
            // Para gestor, manter configurações também disponível
        }
    },

    updateProfileSection(profile) {
        const profileSection = document.getElementById('profile-section');
        
        // Verificar se o elemento existe antes de tentar usá-lo
        if (!profileSection) {
            console.warn('⚠️ Elemento profile-section não encontrado, pulando atualização');
            return;
        }
        
        if (profile === 'supervisor' || profile === 'gestor') {
            profileSection.classList.remove('hidden');
            
            const profileCard = profileSection.querySelector('.profile-card');
            const profileTitle = document.getElementById('profile-title');
            const profileDescription = document.getElementById('profile-description');
            const profileFeatures = document.getElementById('profile-features');
            const profileResponsibilities = document.getElementById('profile-responsibilities');
            
            if (profile === 'gestor') {
                profileCard.classList.add('gestor');
                profileTitle.textContent = 'Acesso de Gestor';
                profileDescription.textContent = 'Como gestor, você tem acesso completo ao sistema, incluindo funcionalidades administrativas, de supervisão e controle operacional avançado.';
                
                profileFeatures.innerHTML = `
                    <li>• Monitoramento em tempo real</li>
                    <li>• Análise de produtividade</li>
                    <li>• Relatórios detalhados</li>
                    <li>• Gestão de funcionários</li>
                    <li>• Configurações administrativas</li>
                `;
                
                profileResponsibilities.textContent = 'Supervisão geral, tomada de decisões estratégicas e gestão de recursos humanos.';
            } else {
                profileCard.classList.remove('gestor');
                profileTitle.textContent = 'Acesso de Supervisor';
                profileDescription.textContent = 'Como supervisor, você tem acesso ao painel de supervisão para monitoramento detalhado da produção e gestão de equipes.';
                
                profileFeatures.innerHTML = `
                    <li>• Monitoramento em tempo real</li>
                    <li>• Análise de produtividade</li>
                    <li>• Relatórios detalhados</li>
                `;
                
                profileResponsibilities.textContent = 'Supervisão operacional, monitoramento de qualidade e coordenação de equipes.';
            }
        } else {
            profileSection.classList.add('hidden');
        }
    },

    updateProductionData() {
        const data = AppState.productionData;
        
        // Atualizar valores na interface
        const totalElement = document.getElementById('total-production');
        const approvedElement = document.getElementById('approved-production');
        const defectiveElement = document.getElementById('defective-production');
        const defectRateElement = document.getElementById('defect-rate');
        
        if (totalElement) totalElement.textContent = Utils.formatNumber(data.total);
        if (approvedElement) approvedElement.textContent = Utils.formatNumber(data.approved);
        if (defectiveElement) defectiveElement.textContent = Utils.formatNumber(data.defective);
        if (defectRateElement) {
            defectRateElement.textContent = `${data.defectRate.toFixed(1)}%`;
            
            // Atualizar cor baseado na taxa
            defectRateElement.className = `text-xl sm:text-2xl lg:text-3xl font-bold mt-1 stat-value ${data.defectRate > 25 ? 'red' : 'yellow'}`;
        }
    },

    openConfigModal() {
        const modal = document.getElementById('config-modal');
        modal.classList.add('active');
        
        // Preencher dados atuais
        const config = AppState.config;
        document.getElementById('alert-threshold').value = config.alertThreshold;
        document.getElementById('detection-sensitivity').value = config.detectionSensitivity;
        document.getElementById('camera-resolution').value = config.cameraResolution;
        document.getElementById('recording-duration').value = config.recordingDuration;
        document.getElementById('auto-stop').checked = config.autoStop;
        document.getElementById('email-notifications').checked = config.emailNotifications;
    },

    closeConfigModal() {
        const modal = document.getElementById('config-modal');
        modal.classList.remove('active');
    },

    saveConfig() {
        const config = {
            alertThreshold: parseInt(document.getElementById('alert-threshold').value),
            detectionSensitivity: document.getElementById('detection-sensitivity').value,
            cameraResolution: document.getElementById('camera-resolution').value,
            recordingDuration: parseInt(document.getElementById('recording-duration').value),
            autoStop: document.getElementById('auto-stop').checked,
            emailNotifications: document.getElementById('email-notifications').checked
        };
        
        AppState.config = config;
        this.closeConfigModal();
        Utils.showToast('Configurações salvas com sucesso!', 'success', 'As alterações foram aplicadas ao sistema');
    }
};

// Sistema de Menu Mobile
const MobileMenu = {
    open() {
        const menu = document.getElementById('mobile-menu');
        menu.classList.add('active');
        document.body.style.overflow = 'hidden';
    },

    close() {
        const menu = document.getElementById('mobile-menu');
        menu.classList.remove('active');
        document.body.style.overflow = '';
    },

    toggle() {
        const menu = document.getElementById('mobile-menu');
        if (menu.classList.contains('active')) {
            this.close();
        } else {
            this.open();
        }
    }
};

// Sistema de dados em tempo real
const RealTimeData = {
    interval: null,

    start() {
        this.interval = setInterval(() => {
            this.updateProductionData();
        }, 30000); // Atualizar a cada 30 segundos
    },

    stop() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    },

    updateProductionData() {
        // Simular pequenas variações nos dados
        const variation = () => Math.floor(Math.random() * 20) - 10;
        
        const oldTotal = AppState.productionData.total;
        AppState.productionData.total = Math.max(0, oldTotal + variation());
        AppState.productionData.approved = Math.max(0, AppState.productionData.approved + variation());
        AppState.productionData.defective = Math.max(0, AppState.productionData.defective + Math.floor(variation() / 2));
        
        // Recalcular taxa de defeito
        const total = AppState.productionData.total;
        const defective = AppState.productionData.defective;
        AppState.productionData.defectRate = total > 0 ? (defective / total) * 100 : 0;
        
        // Atualizar interface se estivermos no dashboard
        if (AppState.currentScreen === 'dashboard') {
            Dashboard.updateProductionData();
        }
    }
};

// Navegação de funcionalidades específicas
const Navigation = {
    // Navegar para painel supervisor
    toSupervisor() {
        if (AppState.userProfile === 'supervisor' || AppState.userProfile === 'gestor') {
            Utils.navigateToScreen('supervisor');
        } else {
            Utils.showToast('Acesso negado', 'error', 'Apenas supervisores e gestores podem acessar');
        }
    },

    // Navegar para área administrativa
    toManager() {
        if (AppState.userProfile === 'gestor') {
            Utils.navigateToScreen('manager');
        } else {
            Utils.showToast('Acesso negado', 'error', 'Apenas gestores podem acessar a área administrativa');
        }
    },

    // Navegar para relatórios
    toReports() {
        Utils.navigateToScreen('reports');
    },

    // Navegar para alertas
    toAlerts() {
        Utils.navigateToScreen('alerts');
    }
};

// Sistema de Tela de Alertas
const AlertsScreen = {
    initialize() {
        this.populateAlertsTable();
        this.initializeCharts();
        this.setupEventListeners();
    },

    populateAlertsTable() {
        const tableBody = document.getElementById('alerts-table-body');
        if (!tableBody) return;

        tableBody.innerHTML = '';
        
        AppState.alertsData.forEach((alert, index) => {
            const row = document.createElement('tr');
            row.className = `${index % 2 === 0 ? 'bg-slate-800' : 'bg-slate-700'} border-b border-slate-600 hover:bg-slate-600 transition-colors`;
            
            if (alert.id === 1) { // Primeiro alerta é o atual
                row.classList.add('ring-2', 'ring-red-500/50');
            }

            const priorityClass = alert.prioridade === 'crítica' ? 'bg-red-500/20 text-red-400' :
                                alert.prioridade === 'alta' ? 'bg-orange-500\/20 text-orange-400' :
                                'bg-yellow-500/20 text-yellow-400';

            row.innerHTML = `
                <td class="border border-slate-600 text-gray-100 p-2 sm:p-3 text-xs sm:text-sm">
                    ${alert.id === 1 ? `
                        <div class="flex items-center space-x-2">
                            <svg class="w-3 h-3 sm:w-4 sm:h-4 text-red-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                            </svg>
                            <span>${alert.id}</span>
                        </div>
                    ` : alert.id}
                </td>
                <td class="border border-slate-600 text-gray-100 p-2 sm:p-3 text-xs sm:text-sm whitespace-nowrap">${alert.data}</td>
                <td class="border border-slate-600 text-gray-100 p-2 sm:p-3 text-xs sm:text-sm whitespace-nowrap">${alert.horario}</td>
                <td class="border border-slate-600 text-gray-100 p-2 sm:p-3 text-xs sm:text-sm">${alert.local}</td>
                <td class="border border-slate-600 text-gray-100 p-2 sm:p-3 text-xs sm:text-sm">${alert.descricao}</td>
                <td class="border border-slate-600 p-2 sm:p-3">
                    <span class="px-2 py-1 rounded-full text-xs font-medium ${priorityClass}">
                        ${alert.prioridade.toUpperCase()}
                    </span>
                </td>
            `;

            tableBody.appendChild(row);
        });
    },

    initializeCharts() {
        this.createAlertsLocationChart();
        this.createAlertsPriorityChart();
        this.createAlertsTimeChart();
    },

    createAlertsLocationChart() {
        const canvas = document.getElementById('alertsByLocationChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Processar dados por local
        const alertsByLocation = AppState.alertsData.reduce((acc, alert) => {
            acc[alert.local] = (acc[alert.local] || 0) + 1;
            return acc;
        }, {});

        const labels = Object.keys(alertsByLocation);
        const data = Object.values(alertsByLocation);

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Quantidade',
                    data: data,
                    backgroundColor: '#ef4444',
                    borderColor: '#dc2626',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    },
                    x: {
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    }
                }
            }
        });
    },

    createAlertsPriorityChart() {
        const canvas = document.getElementById('alertsByPriorityChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Processar dados por prioridade
        const alertsByPriority = AppState.alertsData.reduce((acc, alert) => {
            acc[alert.prioridade] = (acc[alert.prioridade] || 0) + 1;
            return acc;
        }, {});

        const labels = Object.keys(alertsByPriority).map(p => p.charAt(0).toUpperCase() + p.slice(1));
        const data = Object.values(alertsByPriority);
        const colors = ['#ef4444', '#f59e0b', '#10b981'];

        new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderColor: colors.map(c => c + '80'),
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#f1f5f9' }
                    }
                }
            }
        });
    },

    createAlertsTimeChart() {
        const canvas = document.getElementById('alertsByTimeChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Processar dados por hora
        const alertsByHour = AppState.alertsData.reduce((acc, alert) => {
            const hour = alert.horario.split(':')[0] + 'h';
            acc[hour] = (acc[hour] || 0) + 1;
            return acc;
        }, {});

        const labels = Object.keys(alertsByHour).sort((a, b) => parseInt(a) - parseInt(b));
        const data = labels.map(label => alertsByHour[label]);

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Alertas',
                    data: data,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    },
                    x: {
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    }
                }
            }
        });
    },

    setupEventListeners() {
        // Call Supervisor
        const callSupervisorBtn = document.getElementById('call-supervisor-btn');
        if (callSupervisorBtn) {
            callSupervisorBtn.addEventListener('click', () => {
                const modal = document.getElementById('supervisor-modal');
                modal.classList.add('active');
            });
        }

        // Close Supervisor Modal
        const closeSupervisorModal = document.getElementById('close-supervisor-modal');
        if (closeSupervisorModal) {
            closeSupervisorModal.addEventListener('click', () => {
                const modal = document.getElementById('supervisor-modal');
                modal.classList.remove('active');
            });
        }

        // Confirm Supervisor Call
        const confirmSupervisorCall = document.getElementById('confirm-supervisor-call');
        if (confirmSupervisorCall) {
            confirmSupervisorCall.addEventListener('click', () => {
                Utils.showToast('Supervisor Carlos Silva foi contactado com sucesso!', 'success');
                const modal = document.getElementById('supervisor-modal');
                modal.classList.remove('active');
            });
        }

        // Cancel Supervisor Call
        const cancelSupervisorCall = document.getElementById('cancel-supervisor-call');
        if (cancelSupervisorCall) {
            cancelSupervisorCall.addEventListener('click', () => {
                const modal = document.getElementById('supervisor-modal');
                modal.classList.remove('active');
            });
        }

        // Restart Production
        const restartProductionBtn = document.getElementById('restart-production-btn');
        if (restartProductionBtn) {
            restartProductionBtn.addEventListener('click', () => {
                AppState.productionStopped = false;
                Utils.showToast('Produção do Setor de Soldagem reiniciada!', 'success');
                const criticalAlert = document.getElementById('critical-alert');
                if (criticalAlert) {
                    criticalAlert.style.display = 'none';
                }
                setTimeout(() => {
                    AppState.productionStopped = true;
                    if (criticalAlert) {
                        criticalAlert.style.display = 'block';
                    }
                }, 5000);
            });
        }

        // Report to Supervisor
        const reportSupervisorBtn = document.getElementById('report-supervisor-btn');
        if (reportSupervisorBtn) {
            reportSupervisorBtn.addEventListener('click', () => {
                Utils.showToast('Relatório enviado para o supervisor responsável!', 'success');
            });
        }
    }
};

// Sistema de Tela de Relatórios
const ReportsScreen = {
    initialize() {
        this.initializeCharts();
        this.populateSectorTable();
        this.setupEventListeners();
    },

    initializeCharts() {
        this.createWeeklyProductionChart();
        this.createMonthlyProductionChart();
        this.createDefectRateChart();
        this.createSectorDefectsChart();
    },

    createWeeklyProductionChart() {
        const canvas = document.getElementById('weeklyProductionChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        const data = [
            { dia: 'Seg', aprovados: 1200, defeituosos: 180 },
            { dia: 'Ter', aprovados: 1150, defeituosos: 220 },
            { dia: 'Qua', aprovados: 1300, defeituosos: 160 },
            { dia: 'Qui', aprovados: 1100, defeituosos: 280 },
            { dia: 'Sex', aprovados: 1250, defeituosos: 200 },
            { dia: 'Sáb', aprovados: 800, defeituosos: 120 },
            { dia: 'Dom', aprovados: 600, defeituosos: 80 }
        ];

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(d => d.dia),
                datasets: [
                    {
                        label: 'Aprovados',
                        data: data.map(d => d.aprovados),
                        backgroundColor: '#10b981',
                        borderColor: '#059669',
                        borderWidth: 1
                    },
                    {
                        label: 'Defeituosos',
                        data: data.map(d => d.defeituosos),
                        backgroundColor: '#ef4444',
                        borderColor: '#dc2626',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#f1f5f9' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        stacked: true,
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    },
                    x: {
                        stacked: true,
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    }
                }
            }
        });
    },

    createMonthlyProductionChart() {
        const canvas = document.getElementById('monthlyProductionChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        const data = [
            { mes: 'Jan', aprovados: 28000, defeituosos: 4200 },
            { mes: 'Fev', aprovados: 26500, defeituosos: 3800 },
            { mes: 'Mar', aprovados: 30200, defeituosos: 4800 },
            { mes: 'Abr', aprovados: 29800, defeituosos: 5200 },
            { mes: 'Mai', aprovados: 31500, defeituosos: 4600 },
            { mes: 'Jun', aprovados: 28900, defeituosos: 5800 },
            { mes: 'Jul', aprovados: 27200, defeituosos: 6300 },
            { mes: 'Ago', aprovados: 29100, defeituosos: 5100 }
        ];

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map(d => d.mes),
                datasets: [
                    {
                        label: 'Aprovados',
                        data: data.map(d => d.aprovados),
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Defeituosos',
                        data: data.map(d => d.defeituosos),
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#f1f5f9' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    },
                    x: {
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    }
                }
            }
        });
    },

    createDefectRateChart() {
        const canvas = document.getElementById('defectRateChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        const data = [
            { mes: 'Jan', taxa: 13.0 },
            { mes: 'Fev', taxa: 12.5 },
            { mes: 'Mar', taxa: 13.7 },
            { mes: 'Abr', taxa: 14.9 },
            { mes: 'Mai', taxa: 12.7 },
            { mes: 'Jun', taxa: 16.7 },
            { mes: 'Jul', taxa: 18.8 },
            { mes: 'Ago', taxa: 14.9 }
        ];

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map(d => d.mes),
                datasets: [{
                    label: 'Taxa de Defeito (%)',
                    data: data.map(d => d.taxa),
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#f1f5f9' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { 
                            color: '#9ca3af',
                            callback: function(value) {
                                return value + '%';
                            }
                        },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    },
                    x: {
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    }
                }
            }
        });
    },

    createSectorDefectsChart() {
        const canvas = document.getElementById('sectorDefectsChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        const data = [
            { setor: 'Soldagem', defeituosos: 1800 },
            { setor: 'Montagem', defeituosos: 1200 },
            { setor: 'Acabamento', defeituosos: 900 },
            { setor: 'Embalagem', defeituosos: 400 }
        ];

        const colors = ['#ef4444', '#f97316', '#eab308', '#84cc16'];

        new Chart(ctx, {
            type: 'pie',
            data: {
                labels: data.map(d => d.setor),
                datasets: [{
                    data: data.map(d => d.defeituosos),
                    backgroundColor: colors,
                    borderColor: colors.map(c => c + '80'),
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#f1f5f9' }
                    }
                }
            }
        });
    },

    populateSectorTable() {
        const tableBody = document.getElementById('sector-performance-table');
        if (!tableBody) return;

        const data = [
            { setor: 'Soldagem', aprovados: 8200, defeituosos: 1800, taxa: 18.0 },
            { setor: 'Montagem', aprovados: 9500, defeituosos: 1200, taxa: 11.2 },
            { setor: 'Acabamento', aprovados: 7800, defeituosos: 900, taxa: 10.3 },
            { setor: 'Embalagem', aprovados: 4600, defeituosos: 400, taxa: 8.0 }
        ];

        tableBody.innerHTML = '';
        
        data.forEach((setor, index) => {
            const row = document.createElement('tr');
            row.className = 'border-b border-slate-700/50';

            const taxaColor = setor.taxa > 15 ? 'text-red-400' : 
                             setor.taxa > 10 ? 'text-yellow-400' : 'text-green-400';

            row.innerHTML = `
                <td class="py-3 text-gray-100 text-xs sm:text-sm">${setor.setor}</td>
                <td class="py-3 text-right text-green-400 text-xs sm:text-sm">${setor.aprovados.toLocaleString()}</td>
                <td class="py-3 text-right text-red-400 text-xs sm:text-sm">${setor.defeituosos.toLocaleString()}</td>
                <td class="py-3 text-right font-medium text-xs sm:text-sm ${taxaColor}">${setor.taxa.toFixed(1)}%</td>
            `;

            tableBody.appendChild(row);
        });
    },

    setupEventListeners() {
        // Export handlers
        const exportPdf = document.getElementById('export-pdf');
        const exportExcel = document.getElementById('export-excel');
        const exportCsv = document.getElementById('export-csv');
        const exportPdfBtn = document.getElementById('export-pdf-btn');

        if (exportPdf) {
            exportPdf.addEventListener('click', () => {
                Utils.showToast('Relatório PDF gerado com sucesso!', 'success', 'O arquivo foi salvo na pasta Downloads');
            });
        }

        if (exportExcel) {
            exportExcel.addEventListener('click', () => {
                Utils.showToast('Dados exportados para Excel!', 'success', 'Arquivo VisionQ_Relatorio.xlsx salvo com sucesso');
            });
        }

        if (exportCsv) {
            exportCsv.addEventListener('click', () => {
                Utils.showToast('Dados CSV exportados!', 'success', 'Arquivo dados_producao.csv disponível para download');
            });
        }

        if (exportPdfBtn) {
            exportPdfBtn.addEventListener('click', () => {
                Utils.showToast('Relatório PDF gerado com sucesso!', 'success', 'O arquivo foi salvo na pasta Downloads');
            });
        }
    }
};

// Sistema de Tela Supervisor
const SupervisorScreen = {
    initialize() {
        this.updateSupervisorBadge();
        this.initializeCharts();
        this.populateActiveAlerts();
        this.populateSectorStatus();
        this.populateDefectsLegend();
        this.setupEventListeners();
    },

    updateSupervisorBadge() {
        const badge = document.getElementById('supervisor-badge');
        const gestorInfo = document.getElementById('supervisor-gestor-info');
        
        if (AppState.userProfile === 'gestor') {
            if (badge) {
                badge.textContent = 'Gestor';
                badge.className = 'px-2 py-1 text-xs bg-purple-500/20 text-purple-400 rounded-full';
            }
            if (gestorInfo) gestorInfo.classList.remove('hidden');
        } else {
            if (badge) {
                badge.textContent = 'Supervisor';
                badge.className = 'px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded-full';
            }
            if (gestorInfo) gestorInfo.classList.add('hidden');
        }
    },

    initializeCharts() {
        this.createProductionChart();
        this.createSectorChart();
        this.createDefectsChart();
    },

    createProductionChart() {
        const canvas = document.getElementById('supervisorProductionChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        const data = [
            { hora: '06:00', producao: 45, defeitos: 3 },
            { hora: '07:00', producao: 52, defeitos: 2 },
            { hora: '08:00', producao: 48, defeitos: 4 },
            { hora: '09:00', producao: 61, defeitos: 1 },
            { hora: '10:00', producao: 55, defeitos: 5 },
            { hora: '11:00', producao: 67, defeitos: 2 },
            { hora: '12:00', producao: 43, defeitos: 1 },
            { hora: '13:00', producao: 58, defeitos: 3 },
            { hora: '14:00', producao: 62, defeitos: 4 },
            { hora: '15:00', producao: 69, defeitos: 2 }
        ];

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map(d => d.hora),
                datasets: [
                    {
                        label: 'Peças Produzidas',
                        data: data.map(d => d.producao),
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Defeitos Detectados',
                        data: data.map(d => d.defeitos),
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#f1f5f9' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    },
                    x: {
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    }
                }
            }
        });
    },

    createSectorChart() {
        const canvas = document.getElementById('supervisorSectorChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        const data = [
            { name: 'Soldagem', producao: 287, defeitos: 12 },
            { name: 'Montagem', producao: 234, defeitos: 8 },
            { name: 'Acabamento', producao: 198, defeitos: 15 },
            { name: 'Embalagem', producao: 312, defeitos: 5 }
        ];

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(d => d.name),
                datasets: [
                    {
                        label: 'Produção',
                        data: data.map(d => d.producao),
                        backgroundColor: '#3b82f6',
                        borderColor: '#2563eb',
                        borderWidth: 1
                    },
                    {
                        label: 'Defeitos',
                        data: data.map(d => d.defeitos),
                        backgroundColor: '#ef4444',
                        borderColor: '#dc2626',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#f1f5f9' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    },
                    x: {
                        ticks: { color: '#9ca3af' },
                        grid: { color: 'rgba(148, 163, 184, 0.1)' }
                    }
                }
            }
        });
    },

    createDefectsChart() {
        const canvas = document.getElementById('supervisorDefectsChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        const data = [
            { tipo: 'Solda Fraca', quantidade: 8, cor: '#ef4444' },
            { tipo: 'Dimensão', quantidade: 12, cor: '#f97316' },
            { tipo: 'Acabamento', quantidade: 15, cor: '#eab308' },
            { tipo: 'Montagem', quantidade: 7, cor: '#84cc16' }
        ];

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.map(d => d.tipo),
                datasets: [{
                    data: data.map(d => d.quantidade),
                    backgroundColor: data.map(d => d.cor),
                    borderColor: data.map(d => d.cor + '80'),
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                }
            }
        });
    },

    populateDefectsLegend() {
        const legend = document.getElementById('defects-legend');
        if (!legend) return;

        const data = [
            { tipo: 'Solda Fraca', quantidade: 8, cor: '#ef4444' },
            { tipo: 'Dimensão', quantidade: 12, cor: '#f97316' },
            { tipo: 'Acabamento', quantidade: 15, cor: '#eab308' },
            { tipo: 'Montagem', quantidade: 7, cor: '#84cc16' }
        ];

        legend.innerHTML = '';
        
        data.forEach(item => {
            const div = document.createElement('div');
            div.className = 'flex items-center justify-between text-sm';
            div.innerHTML = `
                <div class="flex items-center space-x-2">
                    <div class="w-3 h-3 rounded-full" style="background-color: ${item.cor}"></div>
                    <span class="text-gray-200">${item.tipo}</span>
                </div>
                <span class="text-gray-400">${item.quantidade}</span>
            `;
            legend.appendChild(div);
        });
    },

    populateActiveAlerts() {
        const alertsContainer = document.getElementById('active-alerts');
        if (!alertsContainer) return;

        const alerts = [
            { id: 1, setor: 'Soldagem', tipo: 'Taxa de Defeito Alta', severidade: 'alta', tempo: '5 min atrás' },
            { id: 2, setor: 'Acabamento', tipo: 'Produção Abaixo da Meta', severidade: 'media', tempo: '12 min atrás' },
            { id: 3, setor: 'Montagem', tipo: 'Equipamento com Manutenção Pendente', severidade: 'baixa', tempo: '25 min atrás' }
        ];

        alertsContainer.innerHTML = '';
        
        alerts.forEach(alert => {
            const div = document.createElement('div');
            div.className = 'bg-slate-700/50 rounded-lg p-3';

            const severityClass = alert.severidade === 'alta' ? 'bg-red-500/20 text-red-400' :
                                alert.severidade === 'media' ? 'bg-yellow-500/20 text-yellow-400' :
                                'bg-blue-500/20 text-blue-400';

            div.innerHTML = `
                <div class="flex items-start justify-between">
                    <div class="flex-1">
                        <div class="flex items-center space-x-2 mb-1">
                            <span class="px-2 py-1 text-xs font-medium rounded-full ${severityClass}">
                                ${alert.severidade.toUpperCase()}
                            </span>
                            <span class="text-gray-300 text-sm">${alert.setor}</span>
                        </div>
                        <p class="text-gray-200 text-sm">${alert.tipo}</p>
                        <p class="text-gray-500 text-xs mt-1">${alert.tempo}</p>
                    </div>
                </div>
            `;

            alertsContainer.appendChild(div);
        });
    },

    populateSectorStatus() {
        const statusContainer = document.getElementById('sector-status');
        if (!statusContainer) return;

        const sectors = [
            { name: 'Soldagem', eficiencia: 95.8, producao: 287, defeitos: 12 },
            { name: 'Montagem', eficiencia: 96.6, producao: 234, defeitos: 8 },
            { name: 'Acabamento', eficiencia: 92.4, producao: 198, defeitos: 15 },
            { name: 'Embalagem', eficiencia: 98.4, producao: 312, defeitos: 5 }
        ];

        statusContainer.innerHTML = '';
        
        sectors.forEach(sector => {
            const div = document.createElement('div');
            div.className = 'bg-slate-700/50 rounded-lg p-3';

            const efficiencyClass = sector.eficiencia >= 95 ? 'bg-green-500/20 text-green-400' :
                                   sector.eficiencia >= 90 ? 'bg-yellow-500/20 text-yellow-400' :
                                   'bg-red-500/20 text-red-400';

            const barClass = sector.eficiencia >= 95 ? 'bg-green-400' :
                            sector.eficiencia >= 90 ? 'bg-yellow-400' : 'bg-red-400';

            div.innerHTML = `
                <div class="flex items-center justify-between mb-2">
                    <h4 class="font-medium text-gray-200">${sector.name}</h4>
                    <span class="px-2 py-1 text-xs font-medium rounded-full ${efficiencyClass}">
                        ${sector.eficiencia}%
                    </span>
                </div>
                <div class="flex justify-between text-sm text-gray-400">
                    <span>Produção: ${sector.producao}</span>
                    <span>Defeitos: ${sector.defeitos}</span>
                </div>
                <div class="w-full bg-slate-600 rounded-full h-2 mt-2">
                    <div class="h-2 rounded-full ${barClass}" style="width: ${sector.eficiencia}%"></div>
                </div>
            `;

            statusContainer.appendChild(div);
        });
    },

    setupEventListeners() {
        // Filters
        const periodFilter = document.getElementById('supervisor-period-filter');
        const sectorFilter = document.getElementById('supervisor-sector-filter');

        if (periodFilter) {
            periodFilter.addEventListener('change', (e) => {
                Utils.showToast(`Filtro de período alterado para: ${e.target.value}`, 'success');
            });
        }

        if (sectorFilter) {
            sectorFilter.addEventListener('change', (e) => {
                Utils.showToast(`Filtro de setor alterado para: ${e.target.value}`, 'success');
            });
        }
    }
};

// Sistema de Tela Manager
const ManagerScreen = {
    initialize() {
        this.updateStatistics();
        this.populateEmployeesTable();
        this.setupEventListeners();
    },

    updateStatistics() {
        const employees = AppState.employees;
        
        const totalEmployees = employees.length;
        const activeEmployees = employees.filter(emp => emp.status === 'ativo').length;
        const activeSectors = new Set(employees.map(emp => emp.setor)).size;
        const recentRegistrations = employees.filter(emp => {
            const cadastroDate = new Date(emp.dataCadastro);
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            return cadastroDate >= thirtyDaysAgo;
        }).length;

        const totalEl = document.getElementById('total-employees');
        const activeEl = document.getElementById('active-employees');
        const sectorsEl = document.getElementById('active-sectors');
        const recentEl = document.getElementById('recent-registrations');

        if (totalEl) totalEl.textContent = totalEmployees;
        if (activeEl) activeEl.textContent = activeEmployees;
        if (sectorsEl) sectorsEl.textContent = activeSectors;
        if (recentEl) recentEl.textContent = recentRegistrations;
    },

    populateEmployeesTable() {
        const tableBody = document.getElementById('employees-table');
        const noEmployees = document.getElementById('no-employees');
        
        if (!tableBody) return;

        if (AppState.employees.length === 0) {
            tableBody.style.display = 'none';
            if (noEmployees) noEmployees.classList.remove('hidden');
            return;
        }

        if (noEmployees) noEmployees.classList.add('hidden');
        tableBody.style.display = '';
        tableBody.innerHTML = '';

        AppState.employees.slice(0, 5).forEach((employee, index) => {
            const row = document.createElement('tr');
            row.className = `border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors ${
                index % 2 === 0 ? 'bg-slate-800/50' : 'bg-slate-700/20'
            }`;

            const statusClass = employee.status === 'ativo' ? 
                'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400';
            const statusText = employee.status === 'ativo' ? 'Ativo' : 'Inativo';

            row.innerHTML = `
                <td class="p-3">
                    <div>
                        <p class="font-medium text-gray-100 text-sm">${employee.nome}</p>
                        <p class="text-gray-400 text-xs">${employee.email}</p>
                    </div>
                </td>
                <td class="p-3">
                    <code class="px-2 py-1 rounded text-xs font-mono bg-slate-600 text-gray-100">
                        ${employee.codigo}
                    </code>
                </td>
                <td class="p-3">
                    <span class="text-gray-200 text-sm capitalize">${employee.setor}</span>
                </td>
                <td class="p-3">
                    <span class="text-gray-200 text-sm capitalize">${employee.cargo}</span>
                </td>
                <td class="p-3">
                    <span class="px-2 py-1 text-xs font-medium rounded-full ${statusClass}">
                        ${statusText}
                    </span>
                </td>
            `;

            tableBody.appendChild(row);
        });
    },

    setupEventListeners() {
        // Navigation buttons
        const navigateToRegistration = document.getElementById('navigate-to-registration');
        const navigateToManagement = document.getElementById('navigate-to-management');
        const viewAllEmployees = document.getElementById('view-all-employees');
        const firstEmployeeBtn = document.getElementById('first-employee-btn');

        if (navigateToRegistration) {
            navigateToRegistration.addEventListener('click', () => {
                Utils.showToast('Funcionalidade de cadastro seria implementada aqui', 'success');
            });
        }

        if (navigateToManagement) {
            navigateToManagement.addEventListener('click', () => {
                Utils.showToast('Funcionalidade de gerenciamento seria implementada aqui', 'success');
            });
        }

        if (viewAllEmployees) {
            viewAllEmployees.addEventListener('click', () => {
                Utils.showToast('Visualização completa de funcionários seria implementada aqui', 'success');
            });
        }

        if (firstEmployeeBtn) {
            firstEmployeeBtn.addEventListener('click', () => {
                Utils.showToast('Cadastro do primeiro funcionário seria implementado aqui', 'success');
            });
        }
    }
};

// Funções de Segurança para Desenvolvimento
function safeGetElement(id) {
    const element = document.getElementById(id);
    if (!element) {
        console.warn(`⚠️ Elemento #${id} não encontrado no DOM`);
        return null;
    }
    return element;
}

function safeAddEventListener(elementId, event, callback) {
    const element = safeGetElement(elementId);
    if (element) {
        element.addEventListener(event, callback);
        console.log(`✅ Event listener adicionado para #${elementId}`);
        return true;
    }
    return false;
}

// Event Listeners e Inicialização
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando Sistema VisionQ HTML Vanilla...');
    
    // Verificar elementos essenciais
    const essentialElements = ['app', 'login-screen', 'toast-container'];
    const missing = essentialElements.filter(id => !safeGetElement(id));
    
    if (missing.length > 0) {
        console.error('❌ Elementos essenciais não encontrados:', missing);
        return;
    }
    
    console.log('✅ Elementos essenciais encontrados!');

    // === LOGIN FORM ===
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const codigo = document.getElementById('codigo').value;
            Auth.login(email, codigo);
        });
    }

    // === FORGOT PASSWORD ===
    const forgotPasswordBtn = document.getElementById('forgot-password-btn');
    if (forgotPasswordBtn) {
        forgotPasswordBtn.addEventListener('click', function() {
            Utils.navigateToScreen('forgot-password');
        });
    }

    const backToLoginBtn = document.getElementById('back-to-login');
    if (backToLoginBtn) {
        backToLoginBtn.addEventListener('click', function() {
            Utils.navigateToScreen('login');
        });
    }

    const forgotPasswordForm = document.getElementById('forgot-password-form');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('recovery-email').value;
            Auth.forgotPassword(email);
        });
    }

    // === NAVIGATION BUTTONS ===
    
    // Logout
    const logoutBtns = ['logout-btn', 'mobile-logout'];
    logoutBtns.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', Auth.logout);
        }
    });

    // Alerts
    const alertBtns = ['nav-alerts', 'mobile-nav-alerts', 'action-alerts'];
    alertBtns.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', function() {
                Navigation.toAlerts();
                MobileMenu.close();
            });
        }
    });

    // Reports
    const reportBtns = ['nav-reports', 'mobile-nav-reports', 'action-reports'];
    reportBtns.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', function() {
                Navigation.toReports();
                MobileMenu.close();
            });
        }
    });

    // Supervisor
    const supervisorBtns = ['nav-supervisor', 'mobile-nav-supervisor', 'action-supervisor'];
    supervisorBtns.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', function() {
                Navigation.toSupervisor();
                MobileMenu.close();
            });
        }
    });

    // Manager
    const managerBtns = ['nav-manager', 'mobile-nav-manager', 'action-manager'];
    managerBtns.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', function() {
                Navigation.toManager();
                MobileMenu.close();
            });
        }
    });

    // Configuration
    const configBtns = ['nav-config', 'mobile-nav-config', 'action-config'];
    configBtns.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', function() {
                Dashboard.openConfigModal();
                MobileMenu.close();
            });
        }
    });

    // === MOBILE MENU ===
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', MobileMenu.toggle);
    }

    const closeMobileMenuBtn = document.getElementById('close-mobile-menu');
    if (closeMobileMenuBtn) {
        closeMobileMenuBtn.addEventListener('click', MobileMenu.close);
    }

    // === CONFIG MODAL ===
    const closeConfigModalBtn = document.getElementById('close-config-modal');
    const cancelConfigBtn = document.getElementById('cancel-config');
    const saveConfigBtn = document.getElementById('save-config');

    if (closeConfigModalBtn) closeConfigModalBtn.addEventListener('click', Dashboard.closeConfigModal);
    if (cancelConfigBtn) cancelConfigBtn.addEventListener('click', Dashboard.closeConfigModal);
    if (saveConfigBtn) saveConfigBtn.addEventListener('click', Dashboard.saveConfig);

    // === MODAL BACKDROP CLICKS ===
    const configModal = document.getElementById('config-modal');
    if (configModal) {
        configModal.addEventListener('click', function(e) {
            if (e.target === configModal) {
                Dashboard.closeConfigModal();
            }
        });
    }

    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu) {
        mobileMenu.addEventListener('click', function(e) {
            if (e.target === mobileMenu) {
                MobileMenu.close();
            }
        });
    }

    // === SCREEN NAVIGATION BUTTONS ===
    
    // Botões de voltar nas telas
    document.querySelectorAll('.btn-back').forEach(btn => {
        btn.addEventListener('click', function() {
            Utils.navigateToScreen('dashboard');
        });
    });

    // === KEYBOARD NAVIGATION ===
    document.addEventListener('keydown', function(e) {
        // ESC para fechar modais e menus
        if (e.key === 'Escape') {
            MobileMenu.close();
            Dashboard.closeConfigModal();
        }
        
        // Enter para submit em formulários ativos
        if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
            const form = e.target.closest('form');
            if (form) {
                e.preventDefault();
                form.dispatchEvent(new Event('submit'));
            }
        }
    });

    // === INICIALIZAÇÃO ===
    
    // Atualizar interface inicial
    Dashboard.updateUserInterface();
    
    // Iniciar atualizações em tempo real
    RealTimeData.start();

    // Simular mudanças visuais periódicas
    setInterval(() => {
        if (AppState.currentScreen === 'dashboard') {
            // Atualizar indicadores de pulse
            document.querySelectorAll('.status-dot.pulse').forEach(dot => {
                const currentOpacity = window.getComputedStyle(dot).opacity;
                dot.style.opacity = currentOpacity === '0.5' ? '1' : '0.5';
            });
        }
    }, 2000);

    // Logs de debug
    console.log('✅ Sistema VisionQ inicializado com sucesso!');
    console.log('📊 Estado inicial:', AppState);
    console.log('👤 Perfil atual:', AppState.userProfile);
    
    // Mostrar códigos de teste no console
    console.log('🔑 Códigos de teste disponíveis:');
    console.log('   Gestores: admin, gestor, ges001');
    console.log('   Supervisores: sol001, mon002, sup001, coord001');
    console.log('   Operadores: qua003, aca004, op001, tec001');
});

// === TRATAMENTO DE ERROS ===
window.addEventListener('error', function(e) {
    console.error('❌ Erro no sistema VisionQ:', e.error);
    Utils.showToast('Ocorreu um erro inesperado', 'error', 'Verifique o console para mais detalhes');
});

// === VISIBILIDADE DA PÁGINA ===
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        // Pausar atualizações quando a página não está visível
        RealTimeData.stop();
    } else {
        // Retomar atualizações quando a página fica visível novamente
        RealTimeData.start();
    }
});

// === FUNÇÕES GLOBAIS ===

// Função global para navegação (compatibilidade com HTML onclick)
window.navigateToScreen = Utils.navigateToScreen;

// Objeto global para acesso via console (debugging)
window.VisionQ = {
    AppState,
    Utils,
    Auth,
    Dashboard,
    MobileMenu,
    RealTimeData,
    Navigation,
    AlertsScreen,
    ReportsScreen,
    SupervisorScreen,
    ManagerScreen
};

// === SERVICE WORKER DESABILITADO PARA DESENVOLVIMENTO ===
// ServiceWorker removido para evitar erros quando usando file:// ou live-server
console.log('🚀 VisionQ HTML Vanilla - Versão para desenvolvimento local');

// === EXPORTAÇÃO PARA MÓDULOS (se necessário) ===
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        AppState,
        Utils,
        Auth,
        Dashboard,
        MobileMenu,
        RealTimeData,
        Navigation,
        AlertsScreen,
        ReportsScreen,
        SupervisorScreen,
        ManagerScreen
    };
}