// ===== CONFIGURAÇÕES GLOBAIS =====
const CONFIG = {
    // Configurações de animação
    SCROLL_THRESHOLD: 100,
    DEBOUNCE_DELAY: 100,
    ANIMATION_DURATION: 300,
    
    // Seletores principais
    SELECTORS: {
        header: '.header',
        mobileMenuBtn: '.mobile-menu-btn',
        navMenu: '.nav-menu',
        navLinks: '.nav-link',
        backToTop: '.back-to-top',
        contactForm: '.contact-form',
        heroSection: '.hero-section',
        btnEntrar: '#btn-entrar',
        btnCadastrar: '#btn-cadastrar',
        loginModal: '#login-modal',
        registerModal: '#register-modal',
        modalClose: '.modal-close'
    }
};

// ===== UTILITÁRIOS =====
/**
 * Função debounce para otimizar performance em eventos frequentes
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Função para smooth scroll com fallback para navegadores antigos
 */
function smoothScrollTo(target, offset = 0) {
    const element = document.querySelector(target);
    if (!element) return;
    
    const targetPosition = element.offsetTop - offset;
    
    // Verifica se o navegador suporta smooth scroll
    if ('scrollBehavior' in document.documentElement.style) {
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    } else {
        // Fallback para navegadores antigos
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        const duration = 800;
        let start = null;
        
        function animation(currentTime) {
            if (start === null) start = currentTime;
            const timeElapsed = currentTime - start;
            const run = ease(timeElapsed, startPosition, distance, duration);
            window.scrollTo(0, run);
            if (timeElapsed < duration) requestAnimationFrame(animation);
        }
        
        function ease(t, b, c, d) {
            t /= d / 2;
            if (t < 1) return c / 2 * t * t + b;
            t--;
            return -c / 2 * (t * (t - 2) - 1) + b;
        }
        
        requestAnimationFrame(animation);
    }
}

/**
 * Função para validação de email
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Função para mostrar mensagens de erro/sucesso
 */
function showMessage(element, message, type = 'error') {
    element.textContent = message;
    element.className = `form-status ${type}`;
    element.style.display = 'block';
    
    // Remove a mensagem após 5 segundos
    setTimeout(() => {
        element.style.display = 'none';
    }, 5000);
}

// ===== CLASSE PRINCIPAL DA APLICAÇÃO =====
class NexoApp {
    constructor() {
        this.isMenuOpen = false;
        this.currentSection = 'home';
        this.scrollPosition = 0;
        this.activeModal = null;
        
        this.init();
    }
    
    /**
     * Inicialização da aplicação
     */
    init() {
        // Aguarda o DOM estar completamente carregado
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupApp());
        } else {
            this.setupApp();
        }
    }
    
    /**
     * Configuração principal da aplicação
     */
    setupApp() {
        this.cacheElements();
        this.bindEvents();
        this.setupIntersectionObserver();
        this.updateCurrentYear();
        this.initializeAnimations();
        
        console.log('🚀 Nexo App inicializado com sucesso!');
    }
    
    /**
     * Cache dos elementos DOM para melhor performance
     */
    cacheElements() {
        this.elements = {
            header: document.querySelector(CONFIG.SELECTORS.header),
            mobileMenuBtn: document.querySelector(CONFIG.SELECTORS.mobileMenuBtn),
            navMenu: document.querySelector(CONFIG.SELECTORS.navMenu),
            navLinks: document.querySelectorAll(CONFIG.SELECTORS.navLinks),
            backToTop: document.querySelector(CONFIG.SELECTORS.backToTop),
            contactForm: document.querySelector(CONFIG.SELECTORS.contactForm),
            heroSection: document.querySelector(CONFIG.SELECTORS.heroSection),
            btnEntrar: document.querySelector(CONFIG.SELECTORS.btnEntrar),
            btnCadastrar: document.querySelector(CONFIG.SELECTORS.btnCadastrar),
            loginModal: document.querySelector(CONFIG.SELECTORS.loginModal),
            registerModal: document.querySelector(CONFIG.SELECTORS.registerModal),
            modalCloses: document.querySelectorAll(CONFIG.SELECTORS.modalClose)
        };
    }
    
    /**
     * Vinculação de eventos
     */
    bindEvents() {
        // Eventos de scroll
        window.addEventListener('scroll', debounce(() => this.handleScroll(), CONFIG.DEBOUNCE_DELAY));
        
        // Menu mobile
        if (this.elements.mobileMenuBtn) {
            this.elements.mobileMenuBtn.addEventListener('click', () => this.toggleMobileMenu());
        }
        
        // Links de navegação
        this.elements.navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleNavClick(e));
        });
        
        // Botão voltar ao topo
        if (this.elements.backToTop) {
            this.elements.backToTop.addEventListener('click', () => this.scrollToTop());
        }
        
        // Formulário de contato
        if (this.elements.contactForm) {
            this.elements.contactForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
            
            // Validação em tempo real
            const inputs = this.elements.contactForm.querySelectorAll('input, textarea');
            inputs.forEach(input => {
                input.addEventListener('blur', () => this.validateField(input));
                input.addEventListener('input', () => this.clearFieldError(input));
            });
        }
        
        // Botões de autenticação
        if (this.elements.btnEntrar) {
            this.elements.btnEntrar.addEventListener('click', () => this.openModal('login'));
        }
        
        if (this.elements.btnCadastrar) {
            this.elements.btnCadastrar.addEventListener('click', () => this.openModal('register'));
        }
        
        // Botões de fechar modal
        this.elements.modalCloses.forEach(btn => {
            btn.addEventListener('click', () => this.closeModal());
        });
        
        // Fechar modal clicando no fundo
        [this.elements.loginModal, this.elements.registerModal].forEach(modal => {
            if (modal) {
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        this.closeModal();
                    }
                });
            }
        });
        
        // Formulários de login e cadastro
        const loginForm = document.querySelector('.login-form');
        const registerForm = document.querySelector('.register-form');
        
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLoginSubmit(e));
        }
        
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegisterSubmit(e));
        }
        
        // Eventos de teclado para acessibilidade
        document.addEventListener('keydown', (e) => this.handleKeyboardNavigation(e));
        
        // Redimensionamento da janela
        window.addEventListener('resize', debounce(() => this.handleResize(), CONFIG.DEBOUNCE_DELAY));
        
        // Eventos de foco para acessibilidade
        document.addEventListener('focusin', (e) => this.handleFocusIn(e));
        document.addEventListener('focusout', (e) => this.handleFocusOut(e));
    }
    
    /**
     * Configuração do Intersection Observer para animações e navegação ativa
     */
    setupIntersectionObserver() {
        const options = {
            root: null,
            rootMargin: '-20% 0px -80% 0px',
            threshold: 0
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const sectionId = entry.target.id;
                    this.updateActiveNavLink(sectionId);
                    this.currentSection = sectionId;
                }
            });
        }, options);
        
        // Observa todas as seções
        const sections = document.querySelectorAll('section[id]');
        sections.forEach(section => observer.observe(section));
    }
    
    /**
     * Manipulação do scroll da página
     */
    handleScroll() {
        this.scrollPosition = window.pageYOffset;
        
        // Atualiza o header com base no scroll
        this.updateHeaderOnScroll();
        
        // Mostra/esconde o botão voltar ao topo
        this.toggleBackToTopButton();
        
        // Adiciona efeito parallax sutil ao hero
        this.updateHeroParallax();
    }
    
    /**
     * Atualiza o estilo do header baseado na posição do scroll
     */
    updateHeaderOnScroll() {
        if (!this.elements.header) return;
        
        if (this.scrollPosition > CONFIG.SCROLL_THRESHOLD) {
            this.elements.header.classList.add('scrolled');
        } else {
            this.elements.header.classList.remove('scrolled');
        }
    }
    
    /**
     * Controla a visibilidade do botão voltar ao topo
     */
    toggleBackToTopButton() {
        if (!this.elements.backToTop) return;
        
        if (this.scrollPosition > CONFIG.SCROLL_THRESHOLD * 2) {
            this.elements.backToTop.classList.add('visible');
        } else {
            this.elements.backToTop.classList.remove('visible');
        }
    }
    
    /**
     * Efeito parallax sutil no hero
     */
    updateHeroParallax() {
        if (!this.elements.heroSection) return;
        
        const heroGraphic = this.elements.heroSection.querySelector('.hero-graphic');
        if (heroGraphic && this.scrollPosition < window.innerHeight) {
            const parallaxSpeed = 0.5;
            const yPos = this.scrollPosition * parallaxSpeed;
            heroGraphic.style.transform = `translateY(${yPos}px)`;
        }
    }
    
    /**
     * Toggle do menu mobile
     */
    toggleMobileMenu() {
        this.isMenuOpen = !this.isMenuOpen;
        
        if (this.elements.navMenu) {
            this.elements.navMenu.classList.toggle('active', this.isMenuOpen);
        }
        
        if (this.elements.mobileMenuBtn) {
            this.elements.mobileMenuBtn.classList.toggle('active', this.isMenuOpen);
            this.elements.mobileMenuBtn.setAttribute('aria-expanded', this.isMenuOpen);
        }
        
        // Previne scroll do body quando menu está aberto
        document.body.style.overflow = this.isMenuOpen ? 'hidden' : '';
        
        // Foco no primeiro link quando menu abre
        if (this.isMenuOpen && this.elements.navLinks.length > 0) {
            setTimeout(() => {
                this.elements.navLinks[0].focus();
            }, CONFIG.ANIMATION_DURATION);
        }
    }
    
    /**
     * Manipulação de cliques nos links de navegação
     */
    handleNavClick(e) {
        const link = e.currentTarget;
        const href = link.getAttribute('href');
        
        // Verifica se é um link interno (âncora)
        if (href && href.startsWith('#')) {
            e.preventDefault();
            
            const targetId = href.substring(1);
            const headerHeight = this.elements.header ? this.elements.header.offsetHeight : 0;
            
            // Fecha o menu mobile se estiver aberto
            if (this.isMenuOpen) {
                this.toggleMobileMenu();
            }
            
            // Scroll suave para a seção
            smoothScrollTo(`#${targetId}`, headerHeight + 20);
            
            // Atualiza o link ativo
            this.updateActiveNavLink(targetId);
            
            // Foco na seção de destino para acessibilidade
            setTimeout(() => {
                const targetSection = document.getElementById(targetId);
                if (targetSection) {
                    targetSection.focus();
                }
            }, 800);
        }
    }
    
    /**
     * Atualiza o link de navegação ativo
     */
    updateActiveNavLink(sectionId) {
        this.elements.navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === `#${sectionId}`) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            } else {
                link.classList.remove('active');
                link.removeAttribute('aria-current');
            }
        });
    }
    
    /**
     * Scroll para o topo da página
     */
    scrollToTop() {
        smoothScrollTo('body', 0);
        
        // Foca no primeiro elemento focável para acessibilidade
        setTimeout(() => {
            const firstFocusable = document.querySelector('a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])');
            if (firstFocusable) {
                firstFocusable.focus();
            }
        }, 800);
    }
    
    /**
     * Abre modal especificado
     */
    openModal(type) {
        const modal = type === 'login' ? this.elements.loginModal : this.elements.registerModal;
        if (!modal) return;
        
        // Fecha qualquer modal aberto
        this.closeModal();
        
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        this.activeModal = modal;
        
        // Previne scroll do body
        document.body.style.overflow = 'hidden';
        
        // Foca no primeiro input do modal
        setTimeout(() => {
            const firstInput = modal.querySelector('input');
            if (firstInput) {
                firstInput.focus();
            }
        }, CONFIG.ANIMATION_DURATION);
    }
    
    /**
     * Fecha modal ativo
     */
    closeModal() {
        if (this.activeModal) {
            this.activeModal.classList.remove('active');
            this.activeModal.setAttribute('aria-hidden', 'true');
            this.activeModal = null;
        }
        
        // Restaura scroll do body
        document.body.style.overflow = '';
    }
    
    /**
     * Manipulação do envio do formulário de contato
     */
    async handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(this.elements.contactForm);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            message: formData.get('message')
        };
        
        // Validação completa do formulário
        if (!this.validateForm(data)) {
            return;
        }
        
        // Simula envio do formulário
        await this.submitForm(data);
    }
    
    /**
     * Manipulação do envio do formulário de login
     */
    async handleLoginSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const data = {
            email: formData.get('email'),
            password: formData.get('password')
        };
        
        // Validação básica
        if (!data.email || !data.password) {
            alert('Por favor, preencha todos os campos');
            return;
        }
        
        if (!isValidEmail(data.email)) {
            alert('Por favor, insira um email válido');
            return;
        }
        
        // Simula login
        await this.simulateLogin(data);
    }
    
    /**
     * Manipulação do envio do formulário de cadastro
     */
    async handleRegisterSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            password: formData.get('password'),
            userType: formData.get('userType')
        };
        
        // Validação básica
        if (!data.name || !data.email || !data.password || !data.userType) {
            alert('Por favor, preencha todos os campos');
            return;
        }
        
        if (!isValidEmail(data.email)) {
            alert('Por favor, insira um email válido');
            return;
        }
        
        if (data.password.length < 6) {
            alert('A senha deve ter pelo menos 6 caracteres');
            return;
        }
        
        // Simula cadastro
        await this.simulateRegister(data);
    }
    
    /**
     * Simula processo de login
     */
    async simulateLogin(data) {
        try {
            // Simula delay de rede
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            console.log('Login realizado:', data);
            alert('Login realizado com sucesso!');
            
            this.closeModal();
            
        } catch (error) {
            console.error('Erro no login:', error);
            alert('Erro ao fazer login. Tente novamente.');
        }
    }
    
    /**
     * Simula processo de cadastro
     */
    async simulateRegister(data) {
        try {
            // Simula delay de rede
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            console.log('Cadastro realizado:', data);
            alert(`Cadastro realizado com sucesso como ${data.userType === 'creator' ? 'Criador de Conteúdo' : 'Empresa'}!`);
            
            this.closeModal();
            
        } catch (error) {
            console.error('Erro no cadastro:', error);
            alert('Erro ao fazer cadastro. Tente novamente.');
        }
    }
    
    /**
     * Validação completa do formulário de contato
     */
    validateForm(data) {
        let isValid = true;
        
        // Validação do nome
        if (!data.name || data.name.trim().length < 2) {
            this.showFieldError('name', 'Nome deve ter pelo menos 2 caracteres');
            isValid = false;
        }
        
        // Validação do email
        if (!data.email || !isValidEmail(data.email)) {
            this.showFieldError('email', 'Por favor, insira um email válido');
            isValid = false;
        }
        
        // Validação da mensagem
        if (!data.message || data.message.trim().length < 10) {
            this.showFieldError('message', 'Mensagem deve ter pelo menos 10 caracteres');
            isValid = false;
        }
        
        return isValid;
    }
    
    /**
     * Validação de campo individual
     */
    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        
        this.clearFieldError(field);
        
        switch (fieldName) {
            case 'name':
                if (value.length > 0 && value.length < 2) {
                    this.showFieldError(fieldName, 'Nome deve ter pelo menos 2 caracteres');
                }
                break;
            case 'email':
                if (value.length > 0 && !isValidEmail(value)) {
                    this.showFieldError(fieldName, 'Por favor, insira um email válido');
                }
                break;
            case 'message':
                if (value.length > 0 && value.length < 10) {
                    this.showFieldError(fieldName, 'Mensagem deve ter pelo menos 10 caracteres');
                }
                break;
        }
    }
    
    /**
     * Mostra erro em campo específico
     */
    showFieldError(fieldName, message) {
        const field = document.getElementById(fieldName);
        const errorElement = document.getElementById(`${fieldName}-error`);
        
        if (field && errorElement) {
            field.classList.add('error');
            field.setAttribute('aria-invalid', 'true');
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }
    
    /**
     * Limpa erro de campo específico
     */
    clearFieldError(field) {
        const fieldName = field.name;
        const errorElement = document.getElementById(`${fieldName}-error`);
        
        field.classList.remove('error');
        field.setAttribute('aria-invalid', 'false');
        
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
    }
    
    /**
     * Simula o envio do formulário de contato
     */
    async submitForm(data) {
        const submitButton = this.elements.contactForm.querySelector('.form-submit');
        const statusElement = document.getElementById('form-status');
        
        // Desabilita o botão durante o envio
        submitButton.disabled = true;
        submitButton.textContent = 'Enviando...';
        
        try {
            // Simula delay de rede
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Simula sucesso
            console.log('Dados do formulário:', data);
            
            // Mostra mensagem de sucesso
            showMessage(statusElement, 'Mensagem enviada com sucesso! Entraremos em contato em breve.', 'success');
            
            // Limpa o formulário
            this.elements.contactForm.reset();
            
        } catch (error) {
            // Mostra mensagem de erro
            showMessage(statusElement, 'Erro ao enviar mensagem. Tente novamente mais tarde.', 'error');
            console.error('Erro no envio:', error);
            
        } finally {
            // Reabilita o botão
            submitButton.disabled = false;
            submitButton.textContent = 'Enviar Mensagem';
        }
    }
    
    /**
     * Navegação por teclado para acessibilidade
     */
    handleKeyboardNavigation(e) {
        // ESC fecha modal ou menu mobile
        if (e.key === 'Escape') {
            if (this.activeModal) {
                this.closeModal();
            } else if (this.isMenuOpen) {
                this.toggleMobileMenu();
            }
        }
        
        // Enter/Space no botão do menu mobile
        if ((e.key === 'Enter' || e.key === ' ') && e.target === this.elements.mobileMenuBtn) {
            e.preventDefault();
            this.toggleMobileMenu();
        }
        
        // Navegação por tabs no menu mobile
        if (this.isMenuOpen && e.key === 'Tab') {
            this.handleMenuTabNavigation(e);
        }
        
        // Navegação por tabs no modal
        if (this.activeModal && e.key === 'Tab') {
            this.handleModalTabNavigation(e);
        }
    }
    
    /**
     * Navegação por tab no menu mobile
     */
    handleMenuTabNavigation(e) {
        const focusableElements = this.elements.navMenu.querySelectorAll('a[href]');
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
        }
    }
    
    /**
     * Navegação por tab no modal
     */
    handleModalTabNavigation(e) {
        const focusableElements = this.activeModal.querySelectorAll(
            'button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
        }
    }
    
    /**
     * Manipulação de eventos de foco
     */
    handleFocusIn(e) {
        // Adiciona classe visual para foco via teclado
        if (e.target.matches('a, button, input, textarea, select')) {
            e.target.classList.add('keyboard-focus');
        }
    }
    
    /**
     * Manipulação de eventos de perda de foco
     */
    handleFocusOut(e) {
        // Remove classe visual de foco
        e.target.classList.remove('keyboard-focus');
    }
    
    /**
     * Manipulação de redimensionamento da janela
     */
    handleResize() {
        // Fecha menu mobile em telas grandes
        if (window.innerWidth > 768 && this.isMenuOpen) {
            this.toggleMobileMenu();
        }
        
        // Recalcula posições se necessário
        this.updateHeroParallax();
    }
    
    /**
     * Atualiza o ano atual no rodapé
     */
    updateCurrentYear() {
        const yearElement = document.getElementById('current-year');
        if (yearElement) {
            yearElement.textContent = new Date().getFullYear();
        }
    }
    
    /**
     * Inicializa animações de entrada
     */
    initializeAnimations() {
        // Adiciona classe para animações CSS
        document.body.classList.add('animations-ready');
        
        // Observa elementos para animação de entrada
        const animationObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        // Observa cards e elementos animáveis
        const animatableElements = document.querySelectorAll(
            '.creator-card, .service-item, .contact-item, .about-creators, .about-companies'
        );
        
        animatableElements.forEach(el => {
            animationObserver.observe(el);
        });
    }
}

// ===== INICIALIZAÇÃO =====
// Cria uma instância da aplicação quando o script carrega
const nexoApp = new NexoApp();

// ===== FUNÇÕES UTILITÁRIAS GLOBAIS =====
/**
 * Função para detectar se o usuário prefere movimento reduzido
 */
function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Função para detectar modo escuro
 */
function prefersDarkMode() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Função para detectar se é um dispositivo touch
 */
function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

// ===== MELHORIAS DE PERFORMANCE =====
/**
 * Lazy loading para imagens (se houver)
 */
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

/**
 * Service Worker para cache (opcional)
 */
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Registra service worker se disponível
        // navigator.serviceWorker.register('/sw.js');
    });
}

// ===== ANALYTICS E MONITORAMENTO =====
/**
 * Função para rastrear eventos (integração com Google Analytics, etc.)
 */
function trackEvent(category, action, label = null) {
    // Implementar integração com analytics
    console.log('Event tracked:', { category, action, label });
}

// ===== FUNCIONALIDADES ESPECÍFICAS DA PLATAFORMA =====
/**
 * Simulação de busca de criadores
 */
function searchCreators(query) {
    console.log('Buscando criadores:', query);
    // Implementar busca real
}

/**
 * Simulação de filtros de criadores
 */
function filterCreators(filters) {
    console.log('Aplicando filtros:', filters);
    // Implementar filtros reais
}

/**
 * Simulação de conexão entre criador e empresa
 */
function connectCreatorCompany(creatorId, companyId) {
    console.log('Conectando:', { creatorId, companyId });
    // Implementar conexão real
}

console.log('✨ Nexo JavaScript carregado com sucesso!');

// ====== Integração com o Backend do Spring Boot ======

// Cadastro de usuário
document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.querySelector('.register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const nome = document.getElementById('register-name').value;
            const email = document.getElementById('register-email').value;
            const senha = document.getElementById('register-password').value;
            const nicho = document.getElementById('user-type').value;

            try {
                const response = await fetch('http://localhost:8080/usuarios/cadastro', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ nome, email, senha, nicho })
                });

                if (response.ok) {
                    alert('Usuário cadastrado com sucesso!');
                } else {
                    const errorText = await response.text();
                    alert('Erro ao cadastrar: ' + errorText);
                }
            } catch (error) {
                console.error('Erro na requisição:', error);
                alert('Erro ao conectar com o servidor.');
            }
        });
    }

    // Login de usuário
    const loginForm = document.querySelector('.login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('login-email').value;
            const senha = document.getElementById('login-password').value;

            try {
                const response = await fetch('http://localhost:8080/usuarios/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, senha })
                });

                const result = await response.text();
                alert(result);
            } catch (error) {
                console.error('Erro na requisição:', error);
                alert('Erro ao conectar com o servidor.');
            }
        });
    }
});

// ====== ABRIR CHATBOT AO CLICAR EM "GET STARTED" ======
document.addEventListener("DOMContentLoaded", () => {
    const getStartedBtn = document.querySelector(".cta-button.primary");
    if (getStartedBtn) {
        getStartedBtn.addEventListener("click", () => {
            window.open("https://landbot.online/v3/H-3193523-O7QYU6U9WCKVQN5M/index.html", "_self");
        });
    }
});

