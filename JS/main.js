// ==================== SALU BOLSAS - SISTEMA JAVASCRIPT COMPLETO ====================
// Desenvolvido por Henrique Lucchesi Oliveira
// Versão: 2.0.0

'use strict';

// ==================== CONFIGURAÇÕES GLOBAIS ====================
const CONFIG = {
  whatsappNumber: '5511975672406',
  siteUrl: 'https://salubolsas.com.br',
  siteName: 'Salu Bolsas',
  autoPlayInterval: 5000,
  animationDuration: 300,
  debounceDelay: 150
};

// ==================== UTILITÁRIOS ====================
const Utils = {
  // Debounce para otimizar eventos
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

  // Throttle para scroll events
  throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  // Smooth scroll para âncoras
  smoothScroll(target) {
    const element = document.querySelector(target);
    if (element) {
      const offsetTop = element.offsetTop - 100;
      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
      });
    }
  },

  // Verificar se elemento está visível
  isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  },

  // Gerar mensagem WhatsApp
  generateWhatsAppMessage(productName = '') {
    const message = productName 
      ? `Olá! Gostaria de saber mais sobre a ${productName}. Pode me ajudar?`
      : 'Olá! Gostaria de conhecer mais sobre as bolsas Salu Bolsas!';
    return encodeURIComponent(message);
  },

  // Copiar texto para clipboard
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Fallback para navegadores antigos
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        document.body.removeChild(textArea);
        return true;
      } catch (err) {
        document.body.removeChild(textArea);
        return false;
      }
    }
  }
};

// ==================== SISTEMA DE NAVBAR ====================
class NavbarController {
  constructor() {
    this.navbar = document.querySelector('.navbar-custom');
    this.navLinks = document.querySelectorAll('.nav-link');
    this.lastScroll = 0;
    this.init();
  }

  init() {
    this.setupScrollEffect();
    this.setupSmoothScroll();
    this.setupActiveLinks();
  }

  setupScrollEffect() {
    const handleScroll = Utils.throttle(() => {
      const currentScroll = window.pageYOffset;

      // Adicionar classe 'scrolled' quando rolar
      if (currentScroll > 50) {
        this.navbar?.classList.add('scrolled');
      } else {
        this.navbar?.classList.remove('scrolled');
      }

      this.lastScroll = currentScroll;
    }, 100);

    window.addEventListener('scroll', handleScroll);
  }

  setupSmoothScroll() {
    this.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
          e.preventDefault();
          Utils.smoothScroll(href);
        }
      });
    });
  }

  setupActiveLinks() {
    const handleScroll = Utils.throttle(() => {
      const sections = document.querySelectorAll('section[id]');
      const scrollPosition = window.pageYOffset + 150;

      sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          this.navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
              link.classList.add('active');
            }
          });
        }
      });
    }, 100);

    window.addEventListener('scroll', handleScroll);
  }
}

// ==================== SISTEMA DE CARROSSEL ====================
class CarouselManager {
  constructor(card) {
    this.card = card;
    this.slides = card.querySelector('.carousel-slides');
    this.slideElements = card.querySelectorAll('.carousel-slide');
    this.prevBtn = card.querySelector('.carousel-btn.prev');
    this.nextBtn = card.querySelector('.carousel-btn.next');
    this.dotsContainer = card.querySelector('.carousel-dots');
    this.pageCounter = card.querySelector('.page-counter');
    
    this.currentIndex = 0;
    this.totalSlides = this.slideElements.length;
    this.isAnimating = false;
    this.autoPlayTimer = null;
    
    // Touch/Swipe
    this.touchStartX = 0;
    this.touchEndX = 0;
    
    this.init();
  }

  init() {
    if (this.totalSlides <= 0) return;

    this.createDots();
    this.setupEventListeners();
    this.setupTouchEvents();
    this.updateCarousel();
    
    // Auto-play opcional
    // this.startAutoPlay();
  }

  createDots() {
    if (!this.dotsContainer) return;
    
    this.dotsContainer.innerHTML = '';
    
    for (let i = 0; i < this.totalSlides; i++) {
      const dot = document.createElement('span');
      dot.classList.add('dot');
      if (i === 0) dot.classList.add('active');
      
      dot.addEventListener('click', () => this.goToSlide(i));
      this.dotsContainer.appendChild(dot);
    }
  }

  setupEventListeners() {
    this.prevBtn?.addEventListener('click', () => this.prev());
    this.nextBtn?.addEventListener('click', () => this.next());

    // Keyboard navigation
    this.card.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') this.prev();
      if (e.key === 'ArrowRight') this.next();
    });

    // Pausar autoplay ao hover
    this.card.addEventListener('mouseenter', () => this.stopAutoPlay());
    this.card.addEventListener('mouseleave', () => {
      // Descomentar para reativar autoplay
      // this.startAutoPlay();
    });
  }

  setupTouchEvents() {
    this.card.addEventListener('touchstart', (e) => {
      this.touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    this.card.addEventListener('touchend', (e) => {
      this.touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe();
    }, { passive: true });
  }

  handleSwipe() {
    const swipeThreshold = 50;
    const diff = this.touchStartX - this.touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        this.next();
      } else {
        this.prev();
      }
    }
  }

  prev() {
    if (this.isAnimating || this.currentIndex === 0) return;
    this.currentIndex--;
    this.updateCarousel();
    this.resetAutoPlay();
  }

  next() {
    if (this.isAnimating || this.currentIndex === this.totalSlides - 1) return;
    this.currentIndex++;
    this.updateCarousel();
    this.resetAutoPlay();
  }

  goToSlide(index) {
    if (this.isAnimating || index === this.currentIndex) return;
    this.currentIndex = index;
    this.updateCarousel();
    this.resetAutoPlay();
  }

  updateCarousel() {
    if (this.isAnimating) return;
    
    this.isAnimating = true;

    // Mover slides
    const offset = -this.currentIndex * 100;
    this.slides.style.transform = `translateX(${offset}%)`;

    // Atualizar dots
    const dots = this.dotsContainer?.querySelectorAll('.dot');
    dots?.forEach((dot, index) => {
      dot.classList.toggle('active', index === this.currentIndex);
    });

    // Atualizar contador
    if (this.pageCounter) {
      this.pageCounter.textContent = `${this.currentIndex + 1}/${this.totalSlides}`;
    }

    // Atualizar estado dos botões
    this.updateButtonStates();

    setTimeout(() => {
      this.isAnimating = false;
    }, CONFIG.animationDuration);
  }

  updateButtonStates() {
    if (this.prevBtn) {
      this.prevBtn.style.opacity = this.currentIndex === 0 ? '0.5' : '1';
      this.prevBtn.style.cursor = this.currentIndex === 0 ? 'not-allowed' : 'pointer';
    }

    if (this.nextBtn) {
      const isLast = this.currentIndex === this.totalSlides - 1;
      this.nextBtn.style.opacity = isLast ? '0.5' : '1';
      this.nextBtn.style.cursor = isLast ? 'not-allowed' : 'pointer';
    }
  }

  startAutoPlay() {
    this.stopAutoPlay();
    this.autoPlayTimer = setInterval(() => {
      if (this.currentIndex < this.totalSlides - 1) {
        this.next();
      } else {
        this.currentIndex = 0;
        this.updateCarousel();
      }
    }, CONFIG.autoPlayInterval);
  }

  stopAutoPlay() {
    if (this.autoPlayTimer) {
      clearInterval(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
  }

  resetAutoPlay() {
    // Descomentar para ativar autoplay
    // this.startAutoPlay();
  }
}

// ==================== SISTEMA DE LIGHTBOX ====================
class LightboxController {
  constructor() {
    this.lightbox = document.getElementById('lightbox');
    this.lightboxImg = this.lightbox?.querySelector('img');
    this.closeBtn = this.lightbox?.querySelector('.lightbox-close');
    this.prevBtn = this.lightbox?.querySelector('.lightbox-prev');
    this.nextBtn = this.lightbox?.querySelector('.lightbox-next');
    
    this.images = [];
    this.currentIndex = 0;
    
    this.init();
  }

  init() {
    if (!this.lightbox) return;

    // Coletar todas as imagens dos carrosséis
    this.collectImages();
    
    // Event listeners
    this.closeBtn?.addEventListener('click', () => this.close());
    this.prevBtn?.addEventListener('click', () => this.showPrev());
    this.nextBtn?.addEventListener('click', () => this.showNext());
    
    // Fechar ao clicar fora da imagem
    this.lightbox.addEventListener('click', (e) => {
      if (e.target === this.lightbox) {
        this.close();
      }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!this.lightbox.classList.contains('active')) return;
      
      if (e.key === 'Escape') this.close();
      if (e.key === 'ArrowLeft') this.showPrev();
      if (e.key === 'ArrowRight') this.showNext();
    });

    // Adicionar listeners nas imagens
    this.setupImageListeners();
  }

  collectImages() {
    const slides = document.querySelectorAll('.carousel-slide img');
    this.images = Array.from(slides).map(img => ({
      src: img.src,
      alt: img.alt
    }));
  }

  setupImageListeners() {
    const slides = document.querySelectorAll('.carousel-slide');
    slides.forEach((slide, index) => {
      slide.addEventListener('click', () => {
        this.open(index);
      });
    });
  }

  open(index) {
    this.currentIndex = index;
    this.updateImage();
    this.lightbox?.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.lightbox?.classList.remove('active');
    document.body.style.overflow = '';
  }

  showPrev() {
    this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
    this.updateImage();
  }

  showNext() {
    this.currentIndex = (this.currentIndex + 1) % this.images.length;
    this.updateImage();
  }

  updateImage() {
    const imageData = this.images[this.currentIndex];
    if (this.lightboxImg && imageData) {
      this.lightboxImg.src = imageData.src;
      this.lightboxImg.alt = imageData.alt;
    }
  }
}

// ==================== SISTEMA DE COMPARTILHAMENTO ====================
class ShareController {
  constructor() {
    this.shareBtn = document.getElementById('shareFloatBtn');
    this.shareMenu = document.getElementById('shareMenu');
    this.notification = document.getElementById('copyNotificationFloat');
    
    this.shareOptions = {
      whatsapp: document.getElementById('shareWhatsAppMenu'),
      instagram: document.getElementById('shareInstagramMenu'),
      facebook: document.getElementById('shareFacebookMenu'),
      twitter: document.getElementById('shareTwitterMenu'),
      copy: document.getElementById('copyLinkMenu')
    };
    
    this.init();
  }

  init() {
    if (!this.shareBtn) return;

    // Toggle menu
    this.shareBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMenu();
    });

    // Fechar menu ao clicar fora
    document.addEventListener('click', (e) => {
      if (!this.shareMenu?.contains(e.target) && e.target !== this.shareBtn) {
        this.closeMenu();
      }
    });

    // Setup share options
    this.setupShareOptions();
  }

  toggleMenu() {
    const isActive = this.shareMenu?.classList.toggle('active');
    this.shareBtn?.classList.toggle('active', isActive);
  }

  closeMenu() {
    this.shareMenu?.classList.remove('active');
    this.shareBtn?.classList.remove('active');
  }

  setupShareOptions() {
    // WhatsApp
    this.shareOptions.whatsapp?.addEventListener('click', () => {
      const message = Utils.generateWhatsAppMessage();
      const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${message}`;
      window.open(url, '_blank');
      this.closeMenu();
    });

    // Instagram (abre perfil)
    this.shareOptions.instagram?.addEventListener('click', () => {
      window.open('https://www.instagram.com/salu.bolsas/', '_blank');
      this.closeMenu();
    });

    // Facebook
    this.shareOptions.facebook?.addEventListener('click', () => {
      const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(CONFIG.siteUrl)}`;
      window.open(url, '_blank', 'width=600,height=400');
      this.closeMenu();
    });

    // Twitter
    this.shareOptions.twitter?.addEventListener('click', () => {
      const text = encodeURIComponent(`Confira as lindas bolsas artesanais da ${CONFIG.siteName}!`);
      const url = `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(CONFIG.siteUrl)}`;
      window.open(url, '_blank', 'width=600,height=400');
      this.closeMenu();
    });

    // Copiar link
    this.shareOptions.copy?.addEventListener('click', async () => {
      const success = await Utils.copyToClipboard(CONFIG.siteUrl);
      if (success) {
        this.showNotification('Link copiado!');
      } else {
        this.showNotification('Erro ao copiar link');
      }
      this.closeMenu();
    });
  }

  showNotification(message) {
    if (!this.notification) return;
    
    this.notification.textContent = message;
    this.notification.classList.add('show');
    
    setTimeout(() => {
      this.notification.classList.remove('show');
    }, 3000);
  }
}

// ==================== BOTÕES "QUERO ESTA!" ====================
class OrderButtonController {
  constructor() {
    this.init();
  }

  init() {
    // Adicionar botões em cada card
    this.createOrderButtons();
  }

  createOrderButtons() {
    const carouselCards = document.querySelectorAll('.carousel-card');
    
    carouselCards.forEach(card => {
      const header = card.querySelector('.carousel-header');
      const productName = header?.querySelector('h3')?.textContent || 'Bolsa';
      
      // Criar botão
      const button = document.createElement('button');
      button.className = 'order-button';
      button.innerHTML = `
        <i class="bi bi-whatsapp"></i>
        <span>Quero Esta!</span>
      `;
      
      // Adicionar evento
      button.addEventListener('click', () => {
        this.openWhatsApp(productName);
      });
      
      // Inserir botão
      const wrapper = card.querySelector('.carousel-wrapper');
      if (wrapper) {
        wrapper.insertAdjacentElement('afterend', button);
      }
    });
  }

  openWhatsApp(productName) {
    const message = Utils.generateWhatsAppMessage(productName);
    const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${message}`;
    window.open(url, '_blank');
  }
}

// ==================== BARRA DE AÇÕES FIXA ====================
class ActionBarController {
  constructor() {
    this.actionBar = this.createActionBar();
    this.init();
  }

  createActionBar() {
    const bar = document.createElement('div');
    bar.className = 'action-bar';
    bar.innerHTML = `
      <div class="action-bar-content">
        <a href="#galeria" class="action-btn">
          <i class="bi bi-images"></i>
          <span>Ver Coleção</span>
        </a>
        <a href="https://wa.me/${CONFIG.whatsappNumber}?text=${Utils.generateWhatsAppMessage()}" 
           class="action-btn" target="_blank">
          <i class="bi bi-whatsapp"></i>
          <span>WhatsApp</span>
        </a>
        <a href="https://www.instagram.com/salu.bolsas/" class="action-btn" target="_blank">
          <i class="bi bi-instagram"></i>
          <span>Instagram</span>
        </a>
        <a href="#contato" class="action-btn">
          <i class="bi bi-envelope"></i>
          <span>Contato</span>
        </a>
      </div>
    `;
    
    document.body.appendChild(bar);
    return bar;
  }

  init() {
    const handleScroll = Utils.throttle(() => {
      const scrollPosition = window.pageYOffset;
      
      if (scrollPosition > 500) {
        this.actionBar.classList.add('visible');
        document.body.classList.add('action-bar-visible');
      } else {
        this.actionBar.classList.remove('visible');
        document.body.classList.remove('action-bar-visible');
      }
    }, 100);

    window.addEventListener('scroll', handleScroll);

    // Setup smooth scroll para links internos
    const internalLinks = this.actionBar.querySelectorAll('a[href^="#"]');
    internalLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('href');
        Utils.smoothScroll(target);
      });
    });
  }
}

// ==================== ANIMAÇÕES DE SCROLL ====================
class ScrollAnimations {
  constructor() {
    this.elements = document.querySelectorAll('[data-aos]');
    this.init();
  }

  init() {
    this.observe();
    
    // Trigger inicial para elementos já visíveis
    this.checkVisibility();
  }

  observe() {
    const observerOptions = {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-aos-delay') || 0;
          setTimeout(() => {
            entry.target.classList.add('aos-animate');
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    this.elements.forEach(element => {
      observer.observe(element);
    });
  }

  checkVisibility() {
    this.elements.forEach(element => {
      if (Utils.isInViewport(element)) {
        element.classList.add('aos-animate');
      }
    });
  }
}

// ==================== CONTADOR ANIMADO ====================
class CounterAnimator {
  constructor() {
    this.counters = document.querySelectorAll('.stat-number[data-count]');
    this.animated = new Set();
    this.init();
  }

  init() {
    if (this.counters.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !this.animated.has(entry.target)) {
          this.animateCounter(entry.target);
          this.animated.add(entry.target);
        }
      });
    }, { threshold: 0.5 });

    this.counters.forEach(counter => observer.observe(counter));
  }

  animateCounter(element) {
    const target = parseInt(element.getAttribute('data-count'));
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = target.toLocaleString('pt-BR');
        clearInterval(timer);
      } else {
        element.textContent = Math.floor(current).toLocaleString('pt-BR');
      }
    }, duration / steps);
  }
}

// ==================== ZOOM NAS IMAGENS ====================
class ImageZoomController {
  constructor() {
    this.init();
  }

  init() {
    this.addZoomIcons();
  }

  addZoomIcons() {
    const slides = document.querySelectorAll('.carousel-slide');
    
    slides.forEach(slide => {
      // Criar ícone de zoom
      const zoomIcon = document.createElement('div');
      zoomIcon.className = 'zoom-icon';
      zoomIcon.innerHTML = '<i class="bi bi-zoom-in"></i>';
      
      // Criar hint
      const zoomHint = document.createElement('div');
      zoomHint.className = 'zoom-hint';
      zoomHint.textContent = 'Clique para ampliar';
      
      slide.appendChild(zoomIcon);
      slide.appendChild(zoomHint);
    });
  }
}

// ==================== PERFORMANCE MONITOR ====================
class PerformanceMonitor {
  constructor() {
    this.logPerformance();
  }

  logPerformance() {
    if ('performance' in window) {
      window.addEventListener('load', () => {
        setTimeout(() => {
          const perfData = performance.timing;
          const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
          const connectTime = perfData.responseEnd - perfData.requestStart;
          const renderTime = perfData.domComplete - perfData.domLoading;

          console.log('%c🚀 Salu Bolsas - Performance Metrics', 'color: #a4c4a4; font-size: 14px; font-weight: bold;');
          console.log(`📊 Page Load Time: ${pageLoadTime}ms`);
          console.log(`🔌 Connection Time: ${connectTime}ms`);
          console.log(`🎨 Render Time: ${renderTime}ms`);
        }, 0);
      });
    }
  }
}

// ==================== INICIALIZAÇÃO PRINCIPAL ====================
class SaluBolsasApp {
  constructor() {
    this.components = {};
    this.init();
  }

  init() {
    // Aguardar DOM estar pronto
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.initComponents());
    } else {
      this.initComponents();
    }
  }

  initComponents() {
    console.log('%c✨ Salu Bolsas - Sistema Inicializado', 'color: #a4c4a4; font-size: 16px; font-weight: bold;');

    try {
      // Inicializar componentes
      this.components.navbar = new NavbarController();
      this.components.lightbox = new LightboxController();
      this.components.share = new ShareController();
      this.components.orderButtons = new OrderButtonController();
      this.components.actionBar = new ActionBarController();
      this.components.scrollAnimations = new ScrollAnimations();
      this.components.counterAnimator = new CounterAnimator();
      this.components.imageZoom = new ImageZoomController();
      this.components.performanceMonitor = new PerformanceMonitor();

      // Inicializar carrosséis
      this.initCarousels();

      // Setup de eventos globais
      this.setupGlobalEvents();

      console.log('✅ Todos os componentes carregados com sucesso!');
    } catch (error) {
      console.error('❌ Erro ao inicializar componentes:', error);
    }
  }

  initCarousels() {
    const carouselCards = document.querySelectorAll('.carousel-card');
    this.components.carousels = Array.from(carouselCards).map(card => 
      new CarouselManager(card)
    );
    console.log(`🎠 ${carouselCards.length} carrosséis inicializados`);
  }

  setupGlobalEvents() {
    // Prevenir comportamento padrão de alguns links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
          e.preventDefault();
          Utils.smoothScroll(href);
        }
      });
    });

    // Lazy loading de imagens (se necessário)
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
              imageObserver.unobserve(img);
            }
          }
        });
      });

      document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
      });
    }

    // Log de erros JavaScript
    window.addEventListener('error', (e) => {
      console.error('JavaScript Error:', e.error);
    });

    // Adicionar classe ao body quando página carregada
    window.addEventListener('load', () => {
      document.body.classList.add('loaded');
    });
  }
}

// ==================== INICIAR APLICAÇÃO ====================
const app = new SaluBolsasApp();

// Exportar para uso global se necessário
window.SaluBolsas = {
  app,
  utils: Utils,
  config: CONFIG
};