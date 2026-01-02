document.addEventListener('DOMContentLoaded', function() {
    
    // --- 1. VARIÁVEIS E SELETORES GLOBAIS ---
    const header = document.querySelector('.header');
    const backToTopBtn = document.querySelector('.back-to-top-btn');
    const heroBackground = document.querySelector('.hero-background');
    const scrollIndicator = document.querySelector('.scroll-down-indicator');
    const hamburger = document.getElementById('hamburger-button');
    const navMenu = document.querySelector('.nav-menu');
    
    // Detectar Mobile (para economizar bateria desligando efeitos pesados)
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    
    // Variáveis de controle de Scroll
    let lastScrollTop = 0;
    let ticking = false;

    // --- 2. HEADER E SCROLL INTELIGENTE ---
    function updateHeader() {
        const scrollPosition = window.scrollY;
        
        // Header fica escuro ao rolar
        if (scrollPosition > 20) {
            header.classList.add('scrolled');
            // Esconde a seta "role para baixo" assim que o usuário começa a mexer
            if(scrollIndicator) scrollIndicator.style.opacity = '0';
        } else {
            header.classList.remove('scrolled');
            if(scrollIndicator) scrollIndicator.style.opacity = '1';
        }
        
        // Botão voltar ao topo aparece depois de 400px
        if (scrollPosition > 400) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
        
        // Efeito Parallax (Apenas no PC para performance máxima)
        if (!isMobile && heroBackground && scrollPosition < window.innerHeight) {
            // Move o fundo na metade da velocidade do scroll
            heroBackground.style.transform = `translate3d(0, ${scrollPosition * 0.5}px, 0)`;
        }
        
        lastScrollTop = scrollPosition;
        ticking = false;
    }

    // Scroll Loop Otimizado (requestAnimationFrame)
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateHeader();
            });
            ticking = true;
        }
    }, { passive: true });

    // --- 3. MENU HAMBURGER (SISTEMA BLINDADO) ---
    if (hamburger && navMenu) {
        
        function toggleMenu(forceClose = false) {
            const isActive = hamburger.classList.contains('is-active');
            
            if (isActive || forceClose) {
                // FECHAR
                hamburger.classList.remove('is-active');
                hamburger.setAttribute('aria-expanded', 'false');
                navMenu.classList.remove('is-active');
                document.body.style.overflow = ''; // Destrava a página
            } else {
                // ABRIR
                hamburger.classList.add('is-active');
                hamburger.setAttribute('aria-expanded', 'true');
                navMenu.classList.add('is-active');
                document.body.style.overflow = 'hidden'; // Trava a página (impede rolagem dupla)
            }
        }

        // Clique no ícone
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation(); // Evita cliques fantasmas
            toggleMenu();
        });
        
        // Fechar ao clicar em qualquer link do menu
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => toggleMenu(true));
        });
        
        // Fechar com tecla ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') toggleMenu(true);
        });
        
        // Segurança: Fechar se a tela aumentar (virar desktop)
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768 && navMenu.classList.contains('is-active')) {
                toggleMenu(true);
            }
        }, { passive: true });
    }

    // --- 4. EFEITO DE DIGITAÇÃO (TYPED.JS) ---
    const typedElement = document.getElementById('typed-text');
    if (typedElement && typeof Typed !== 'undefined') {
        new Typed('#typed-text', {
            strings: [
                'Resgate Técnico.',
                'Atendimento Pré-Hospitalar.',
                'Segurança do Trabalho.',
                'Prevenção de Riscos.'
            ],
            typeSpeed: 50,
            backSpeed: 30,
            backDelay: 2000,
            startDelay: 500,
            loop: true,
            showCursor: true,
            cursorChar: '|'
        });
    }

    // --- 5. ANIMAÇÕES DE ENTRADA (CASCATA PREMIUM) ---
    const animatedElements = document.querySelectorAll('.fade-in');
    
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            threshold: 0.15, // Elemento precisa estar 15% visível
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    
                    // Procura filhos (Cards/Fotos) para animar um por um
                    const children = entry.target.querySelectorAll('.card, .gallery-item');
                    
                    if (children.length > 0) {
                        children.forEach((child, index) => {
                            // Delay progressivo (0ms, 100ms, 200ms...)
                            setTimeout(() => {
                                child.style.opacity = '1';
                                child.style.transform = 'translateY(0)';
                            }, index * 100); 
                        });
                    }
                    
                    observer.unobserve(entry.target); // Para de observar depois que animou
                }
            });
        }, observerOptions);
        
        animatedElements.forEach(el => observer.observe(el));
    } else {
        // Fallback para navegadores muito antigos
        animatedElements.forEach(el => el.classList.add('visible'));
    }

    // --- 6. MENU ATIVO NO SCROLL (SPY) ---
    const sections = document.querySelectorAll('section[data-section]');
    const navLinks = document.querySelectorAll('.nav-menu a[data-link]');
    
    if (sections.length > 0 && 'IntersectionObserver' in window) {
        const spyObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    // Remove ativo de todos e adiciona no atual
                    navLinks.forEach(link => {
                        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                    });
                }
            });
        }, { threshold: 0.2 }); // Ativa quando 20% da seção está na tela
        
        sections.forEach(section => spyObserver.observe(section));
    }

    // --- 7. GALERIA LIGHTBOX (ZOOM + SWIPE) ---
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    
    if (galleryItems.length > 0 && lightbox) {
        const lightboxImg = document.getElementById('lightbox-image');
        const closeBtn = document.querySelector('.lightbox-close');
        const nextBtn = document.querySelector('.lightbox-next');
        const prevBtn = document.querySelector('.lightbox-prev');
        
        let currentIndex = 0;
        // Pega todos os links das imagens
        const imageUrls = Array.from(galleryItems).map(item => item.getAttribute('href'));
        
        // Abrir Lightbox
        function openLightbox(index) {
            currentIndex = index;
            updateImage();
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden'; // Trava rolagem
        }
        
        // Atualizar Imagem
        function updateImage() {
            // Efeito visual de carregamento (opacidade)
            lightboxImg.style.opacity = '0.5';
            
            const tempImg = new Image();
            tempImg.src = imageUrls[currentIndex];
            
            tempImg.onload = () => {
                lightboxImg.src = imageUrls[currentIndex];
                lightboxImg.style.opacity = '1';
            };
            
            // Preload (carrega as próximas em background)
            const next = (currentIndex + 1) % imageUrls.length;
            const prev = (currentIndex - 1 + imageUrls.length) % imageUrls.length;
            new Image().src = imageUrls[next];
            new Image().src = imageUrls[prev];
        }
        
        function nextImage() {
            currentIndex = (currentIndex + 1) % imageUrls.length;
            updateImage();
        }
        
        function prevImage() {
            currentIndex = (currentIndex - 1 + imageUrls.length) % imageUrls.length;
            updateImage();
        }
        
        function closeLightbox() {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        }

        // Clicks nas fotos da galeria
        galleryItems.forEach((item, index) => {
            item.addEventListener('click', (e) => {
                e.preventDefault(); // Não abre o link normal
                openLightbox(index);
            });
        });

        // Botões
        if(closeBtn) closeBtn.addEventListener('click', closeLightbox);
        if(nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); nextImage(); });
        if(prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prevImage(); });
        
        // Fechar clicando fora da foto
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target.classList.contains('lightbox-content-wrapper')) {
                closeLightbox();
            }
        });

        // Teclado (Setas e ESC)
        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') nextImage();
            if (e.key === 'ArrowLeft') prevImage();
        });

        // --- GESTOS DE SWIPE (TOUCH SCREEN) ---
        let touchStartX = 0;
        let touchEndX = 0;
        
        lightbox.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        
        lightbox.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });
        
        function handleSwipe() {
            // Se arrastou mais de 50px
            if (touchStartX - touchEndX > 50) nextImage(); // Arrastou p/ esquerda -> Próximo
            if (touchEndX - touchStartX > 50) prevImage(); // Arrastou p/ direita -> Anterior
        }
    }

    // --- 8. SMOOTH SCROLL (Navegação Suave) ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                
                const headerOffset = header ? header.offsetHeight : 0;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.scrollY - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });

    console.log('🔥 Sistema carregado: Versão Premium Mobile-First');
});