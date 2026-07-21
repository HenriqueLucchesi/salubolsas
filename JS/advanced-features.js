// ==================== SALU BOLSAS - SISTEMA AVANÇADO OTIMIZADO ====================
// Versão: 5.0.0 - Limpo, Estável e Profissional
// Desenvolvido por Henrique Lucchesi Oliveira

'use strict';

// ==================== CONFIGURAÇÕES ====================
const ADVANCED_CONFIG = {
  analytics: {
    enabled: true,
    trackingId: 'UA-XXXXXXXXX-X'
  },
  features: {
    notifications: true,
    wishlist: true,
    accessibility: true,
    seo: true,
    performance: true
  }
};

// ==================== UTILITÁRIOS ====================
const AdvancedUtils = {
  debounce(func, wait) {
    let timeout;
    return function(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  },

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

  getStorage(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      return defaultValue;
    }
  },

  setStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }
};

// ==================== SISTEMA DE NOTIFICAÇÕES ====================
class NotificationSystem {
  constructor() {
    this.container = null;
    this.notifications = [];
    this.maxNotifications = 3;
    
    if (ADVANCED_CONFIG.features.notifications) {
      this.init();
    }
  }

  init() {
    this.container = document.createElement('div');
    this.container.id = 'advanced-notifications';
    this.container.style.cssText = `
      position: fixed;
      top: 100px;
      right: 20px;
      z-index: 10000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 350px;
      pointer-events: none;
    `;
    document.body.appendChild(this.container);
    
    // Adicionar estilos
    this.addStyles();
  }

  addStyles() {
    const styles = `
      .adv-notification {
        pointer-events: auto;
        animation: slideInRight 0.3s ease;
      }
      
      .adv-notification.removing {
        animation: slideOutRight 0.3s ease;
      }
      
      @keyframes slideInRight {
        from {
          opacity: 0;
          transform: translateX(100px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      
      @keyframes slideOutRight {
        from {
          opacity: 1;
          transform: translateX(0);
        }
        to {
          opacity: 0;
          transform: translateX(100px);
        }
      }
      
      @media (max-width: 768px) {
        #advanced-notifications {
          top: 80px;
          right: 10px;
          left: 10px;
          max-width: none;
        }
      }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
  }

  show(message, type = 'info', duration = 4000) {
    if (!this.container) return;

    const types = {
      success: { icon: '✓', color: '#27ae60' },
      error: { icon: '✕', color: '#e74c3c' },
      warning: { icon: '⚠', color: '#f39c12' },
      info: { icon: 'ℹ', color: '#3498db' }
    };

    const config = types[type] || types.info;

    const notification = document.createElement('div');
    notification.className = 'adv-notification';
    notification.innerHTML = `
      <div style="
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 1rem 1.25rem;
        background: white;
        border-left: 4px solid ${config.color};
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
      ">
        <div style="
          width: 24px;
          height: 24px;
          background: ${config.color};
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          flex-shrink: 0;
        ">${config.icon}</div>
        <div style="flex: 1; color: #333; font-size: 0.95rem;">${message}</div>
        <button style="
          background: none;
          border: none;
          font-size: 1.2rem;
          cursor: pointer;
          color: #999;
          padding: 0;
          width: 24px;
          height: 24px;
          flex-shrink: 0;
        ">✕</button>
      </div>
    `;

    const closeBtn = notification.querySelector('button');
    closeBtn.addEventListener('click', () => this.remove(notification));

    // Remover notificação mais antiga se exceder o máximo
    if (this.notifications.length >= this.maxNotifications) {
      this.remove(this.notifications[0]);
    }

    this.container.appendChild(notification);
    this.notifications.push(notification);

    // Auto-remover
    if (duration > 0) {
      setTimeout(() => this.remove(notification), duration);
    }
  }

  remove(notification) {
    if (!notification || !notification.parentElement) return;

    notification.classList.add('removing');
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
      this.notifications = this.notifications.filter(n => n !== notification);
    }, 300);
  }

  success(message, duration) {
    this.show(message, 'success', duration);
  }

  error(message, duration) {
    this.show(message, 'error', duration);
  }

  warning(message, duration) {
    this.show(message, 'warning', duration);
  }

  info(message, duration) {
    this.show(message, 'info', duration);
  }
}

// ==================== SISTEMA DE WISHLIST/FAVORITOS ====================
class WishlistSystem {
  constructor() {
    this.wishlist = [];
    
    if (ADVANCED_CONFIG.features.wishlist) {
      this.init();
    }
  }

  init() {
    this.wishlist = AdvancedUtils.getStorage('salu_wishlist', []);
    this.addWishlistButtons();
    this.addStyles();
    
    console.log('❤️ Wishlist inicializado');
  }

  addStyles() {
    const styles = `
      .wishlist-btn {
        position: absolute;
        top: 15px;
        left: 15px;
        z-index: 20;
        background: white;
        border: none;
        width: 45px;
        height: 45px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        transition: all 0.3s ease;
      }
      
      .wishlist-btn:hover {
        transform: scale(1.1);
        box-shadow: 0 6px 20px rgba(0,0,0,0.3);
      }
      
      .wishlist-btn.active {
        color: #e74c3c;
      }
      
      .wishlist-btn:not(.active) {
        color: #999;
      }
      
      .wishlist-btn i {
        transition: transform 0.3s ease;
      }
      
      .wishlist-btn:active i {
        transform: scale(1.3);
      }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
  }

  addWishlistButtons() {
    const cards = document.querySelectorAll('.carousel-card');
    
    cards.forEach((card, index) => {
      const productName = card.querySelector('.carousel-header h3')?.textContent || `Produto ${index}`;
      const isFavorite = this.wishlist.includes(productName);

      const btn = document.createElement('button');
      btn.className = `wishlist-btn ${isFavorite ? 'active' : ''}`;
      btn.setAttribute('aria-label', isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos');
      btn.innerHTML = `<i class="bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'}"></i>`;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggle(productName, btn);
      });

      const wrapper = card.querySelector('.carousel-wrapper');
      if (wrapper) {
        wrapper.appendChild(btn);
      }
    });
  }

  toggle(productName, button) {
    const icon = button.querySelector('i');
    const index = this.wishlist.indexOf(productName);

    if (index > -1) {
      // Remover
      this.wishlist.splice(index, 1);
      button.classList.remove('active');
      icon.className = 'bi bi-heart';
      button.setAttribute('aria-label', 'Adicionar aos favoritos');
      
      if (window.advancedNotifications) {
        window.advancedNotifications.info(`Removido dos favoritos`, 2000);
      }
    } else {
      // Adicionar
      this.wishlist.push(productName);
      button.classList.add('active');
      icon.className = 'bi bi-heart-fill';
      button.setAttribute('aria-label', 'Remover dos favoritos');
      
      if (window.advancedNotifications) {
        window.advancedNotifications.success(`${productName} adicionada aos favoritos!`, 3000);
      }
    }

    AdvancedUtils.setStorage('salu_wishlist', this.wishlist);
  }

  getWishlist() {
    return this.wishlist;
  }
}

// ==================== SISTEMA DE ANALYTICS ====================
class AnalyticsSystem {
  constructor() {
    this.sessionId = this.generateSessionId();
    this.pageLoadTime = Date.now();
    this.events = [];
    this.scrollDepth = 0;
    this.maxScrollDepth = 0;
    
    if (ADVANCED_CONFIG.analytics.enabled) {
      this.init();
    }
  }

  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  init() {
    this.trackPageView();
    this.setupScrollTracking();
    this.setupClickTracking();
    this.setupTimeTracking();
    
    console.log('📊 Analytics inicializado');
  }

  trackPageView() {
    const data = {
      event: 'page_view',
      url: window.location.href,
      title: document.title,
      referrer: document.referrer,
      timestamp: new Date().toISOString(),
      sessionId: this.sessionId
    };

    this.sendEvent(data);
  }

  setupScrollTracking() {
    const trackScroll = AdvancedUtils.throttle(() => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.pageYOffset;
      
      this.scrollDepth = Math.round((scrollTop / (documentHeight - windowHeight)) * 100);
      
      if (this.scrollDepth > this.maxScrollDepth) {
        this.maxScrollDepth = this.scrollDepth;
        
        // Milestones
        [25, 50, 75, 90, 100].forEach(milestone => {
          if (this.maxScrollDepth >= milestone && this.maxScrollDepth < milestone + 5) {
            this.sendEvent({
              event: 'scroll_depth',
              depth: milestone,
              timestamp: new Date().toISOString()
            });
          }
        });
      }
    }, 500);

    window.addEventListener('scroll', trackScroll, { passive: true });
  }

  setupClickTracking() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('a, button, .carousel-btn, .social-btn, .cta-button');
      
      if (target) {
        this.sendEvent({
          event: 'click',
          element: target.tagName,
          text: target.textContent?.trim().substring(0, 50),
          href: target.href || null,
          timestamp: new Date().toISOString()
        });
      }
    });
  }

  setupTimeTracking() {
    // Rastrear a cada 30 segundos
    setInterval(() => {
      const timeOnPage = Math.floor((Date.now() - this.pageLoadTime) / 1000);
      
      if (timeOnPage % 30 === 0) {
        this.sendEvent({
          event: 'time_on_page',
          duration: timeOnPage,
          scrollDepth: this.maxScrollDepth,
          timestamp: new Date().toISOString()
        });
      }
    }, 1000);

    // Ao sair
    window.addEventListener('beforeunload', () => {
      this.sendEvent({
        event: 'session_end',
        duration: Math.floor((Date.now() - this.pageLoadTime) / 1000),
        maxScrollDepth: this.maxScrollDepth,
        timestamp: new Date().toISOString()
      });
    });
  }

  sendEvent(data) {
    this.events.push(data);
    
    // Integração com Google Analytics
    if (typeof gtag !== 'undefined') {
      gtag('event', data.event, data);
    }

    // Log para desenvolvimento
    console.log('📈 Analytics Event:', data.event, data);
  }
}

// ==================== SISTEMA DE SEO DINÂMICO ====================
class SEOSystem {
  constructor() {
    if (ADVANCED_CONFIG.features.seo) {
      this.init();
    }
  }

  init() {
    this.injectStructuredData();
    this.updateOpenGraph();
    this.setupDynamicTitles();
    
    console.log('🔍 SEO inicializado');
  }

  injectStructuredData() {
    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: 'Salu Bolsas',
      description: 'Bolsas artesanais exclusivas feitas com amor e dedicação',
      url: window.location.origin,
      telephone: '+55-11-97567-2406',
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'BR',
        addressLocality: 'São Paulo'
      },
      priceRange: '$$',
      image: `${window.location.origin}/img/logo da tia/logotia.png`
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(structuredData);
    document.head.appendChild(script);
  }

  updateOpenGraph() {
    const metaTags = {
      'og:title': 'Salu Bolsas - Bolsas Artesanais Exclusivas',
      'og:description': 'Cada peça é única, feita à mão com amor e dedicação para você.',
      'og:image': `${window.location.origin}/img/logo da tia/logotia.png`,
      'og:url': window.location.href,
      'og:type': 'website',
      'twitter:card': 'summary_large_image',
      'twitter:title': 'Salu Bolsas - Bolsas Artesanais Exclusivas',
      'twitter:description': 'Cada peça é única, feita à mão com amor e dedicação para você.'
    };

    Object.entries(metaTags).forEach(([property, content]) => {
      let meta = document.querySelector(`meta[property="${property}"]`) ||
                 document.querySelector(`meta[name="${property}"]`);
      
      if (!meta) {
        meta = document.createElement('meta');
        if (property.startsWith('og:')) {
          meta.setAttribute('property', property);
        } else {
          meta.setAttribute('name', property);
        }
        document.head.appendChild(meta);
      }
      
      meta.setAttribute('content', content);
    });
  }

  setupDynamicTitles() {
    const sections = {
      'inicio': 'Início',
      'galeria': 'Nossa Coleção',
      'sobre': 'Sobre Nossas Bolsas',
      'cuidados': 'Como Cuidar',
      'contato': 'Contato'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.id;
          if (sections[sectionId]) {
            document.title = `${sections[sectionId]} - Salu Bolsas`;
          }
        }
      });
    }, { threshold: 0.5 });

    Object.keys(sections).forEach(sectionId => {
      const section = document.getElementById(sectionId);
      if (section) {
        observer.observe(section);
      }
    });
  }
}

// ==================== SISTEMA DE PERFORMANCE ====================
class PerformanceSystem {
  constructor() {
    if (ADVANCED_CONFIG.features.performance) {
      this.init();
    }
  }

  init() {
    this.setupLazyLoading();
    this.setupResourceHints();
    this.logPerformance();
    
    console.log('⚡ Performance otimizado');
  }

  setupLazyLoading() {
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            img.classList.add('loaded');
            imageObserver.unobserve(img);
          }
        }
      });
    }, {
      rootMargin: '50px 0px',
      threshold: 0.01
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  }

  setupResourceHints() {
    const domains = [
      'https://cdnjs.cloudflare.com',
      'https://wa.me',
      'https://www.instagram.com',
      'https://www.facebook.com'
    ];

    domains.forEach(domain => {
      const link = document.createElement('link');
      link.rel = 'dns-prefetch';
      link.href = domain;
      document.head.appendChild(link);
    });
  }

  logPerformance() {
    window.addEventListener('load', () => {
      setTimeout(() => {
        if (performance.timing) {
          const perfData = performance.timing;
          const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
          
          console.log('%c⚡ Performance Metrics', 'color: #f39c12; font-weight: bold;');
          console.log(`Page Load Time: ${pageLoadTime}ms`);
        }
      }, 0);
    });
  }
}

// ==================== SISTEMA DE ACESSIBILIDADE ====================
class AccessibilitySystem {
  constructor() {
    if (ADVANCED_CONFIG.features.accessibility) {
      this.init();
    }
  }

  init() {
    this.setupKeyboardNavigation();
    this.setupARIALabels();
    this.setupFocusManagement();
    
    console.log('♿ Acessibilidade ativada');
  }

  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      // ESC para fechar lightbox
      if (e.key === 'Escape') {
        const lightbox = document.getElementById('lightbox');
        if (lightbox?.classList.contains('active')) {
          lightbox.querySelector('.lightbox-close')?.click();
        }
      }
    });
  }

  setupARIALabels() {
    // Botões de carrossel
    document.querySelectorAll('.carousel-btn.prev').forEach(btn => {
      btn.setAttribute('aria-label', 'Slide anterior');
    });

    document.querySelectorAll('.carousel-btn.next').forEach(btn => {
      btn.setAttribute('aria-label', 'Próximo slide');
    });

    // Navigation
    const nav = document.querySelector('.nav-menu');
    if (nav) {
      nav.setAttribute('role', 'navigation');
      nav.setAttribute('aria-label', 'Menu principal');
    }

    // Lightbox
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
      lightbox.setAttribute('role', 'dialog');
      lightbox.setAttribute('aria-modal', 'true');
      lightbox.setAttribute('aria-label', 'Visualização de imagem');
    }
  }

  setupFocusManagement() {
    // Indicador visual de foco
    const style = document.createElement('style');
    style.textContent = `
      *:focus-visible {
        outline: 3px solid #a4c4a4 !important;
        outline-offset: 2px !important;
      }
    `;
    document.head.appendChild(style);
  }
}

// ==================== INICIALIZAÇÃO ====================
class AdvancedFeaturesApp {
  constructor() {
    this.components = {};
    this.init();
  }

  init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.initComponents());
    } else {
      this.initComponents();
    }
  }

  initComponents() {
    console.log('%c🚀 Advanced Features Carregando...', 'color: #3498db; font-size: 16px; font-weight: bold;');

    try {
      // Ordem de inicialização
      this.components.notifications = new NotificationSystem();
      this.components.analytics = new AnalyticsSystem();
      this.components.seo = new SEOSystem();
      this.components.performance = new PerformanceSystem();
      this.components.accessibility = new AccessibilitySystem();
      this.components.wishlist = new WishlistSystem();

      // Expor globalmente
      window.advancedNotifications = this.components.notifications;
      window.advancedWishlist = this.components.wishlist;
      window.advancedAnalytics = this.components.analytics;

      console.log('%c✅ Advanced Features Carregado!', 'color: #27ae60; font-size: 16px; font-weight: bold;');
    } catch (error) {
      console.error('❌ Erro ao carregar Advanced Features:', error);
    }
  }
}

// ==================== INICIAR ====================
const advancedFeaturesApp = new AdvancedFeaturesApp();

// Exportar
window.SaluAdvanced = {
  app: advancedFeaturesApp,
  config: ADVANCED_CONFIG,
  notifications: advancedFeaturesApp.components?.notifications,
  wishlist: advancedFeaturesApp.components?.wishlist,
  analytics: advancedFeaturesApp.components?.analytics
};