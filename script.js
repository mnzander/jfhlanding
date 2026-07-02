/* ============================================================
   JFH CAPITAL — interacciones
   ============================================================ */

/* La animación del logo está ligada al scroll: arrancamos siempre arriba.
   IMPORTANTE: NO hacemos scrollTo en el evento 'load' (espera a que carguen
   todas las imágenes); en móvil eso podía tirar al usuario de vuelta arriba de
   golpe si ya había empezado a hacer scroll. Lo fijamos de inmediato. */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
/* Instantáneo (no 'smooth'): si el navegador restaura una posición al cargar,
   un scrollTo animado se vería como un "scroll raro" al entrar. */
const jumpTop = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
jumpTop();
document.addEventListener('DOMContentLoaded', jumpTop);

/* ---------- 1. SILK HERO CANVAS (paleta JFH) ---------- */
(function silkHero() {
  const canvas = document.getElementById('silk-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let time = 0;
  const speed = 0.02;
  const scale = 2;
  const noiseIntensity = 0.8;
  let rafId;

  // Paleta del fondo: navy profundo -> azul acero apagado.
  // Deliberadamente más oscura y desaturada que el logo (cian #20D1FD)
  // para que el logo destaque y el silk quede como textura ambiental.
  const C0 = { r: 8, g: 16, b: 34 };    // #081022 navy casi negro
  const C1 = { r: 38, g: 92, b: 146 };   // #265c92 azul acero apagado

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const noise = (x, y) => {
    const G = 2.71828;
    const rx = G * Math.sin(G * x);
    const ry = G * Math.sin(G * y);
    return (rx * ry * (1 + x)) % 1;
  };

  const animate = () => {
    const { width, height } = canvas;

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#03060f');
    gradient.addColorStop(0.5, '#0a1530');
    gradient.addColorStop(1, '#03060f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;

    for (let x = 0; x < width; x += 2) {
      for (let y = 0; y < height; y += 2) {
        const u = (x / width) * scale;
        const v = (y / height) * scale;

        const tOffset = speed * time;
        const tex_x = u;
        const tex_y = v + 0.03 * Math.sin(8.0 * tex_x - tOffset);

        const pattern = 0.6 + 0.4 * Math.sin(
          5.0 * (tex_x + tex_y +
            Math.cos(3.0 * tex_x + 5.0 * tex_y) +
            0.02 * tOffset) +
          Math.sin(20.0 * (tex_x + tex_y - 0.1 * tOffset))
        );

        const rnd = noise(x, y);
        const intensity = Math.max(0, pattern - rnd / 15.0 * noiseIntensity);

        // Interpola entre azul profundo y cian según el patrón
        const t = Math.min(1, Math.max(0, pattern));
        const r = Math.floor((C0.r + (C1.r - C0.r) * t) * intensity);
        const g = Math.floor((C0.g + (C1.g - C0.g) * t) * intensity);
        const b = Math.floor((C0.b + (C1.b - C0.b) * t) * intensity);

        const index = (y * width + x) * 4;
        if (index < data.length) {
          data[index] = r;
          data[index + 1] = g;
          data[index + 2] = b;
          data[index + 3] = 255;
        }
      }
    }
    ctx.putImageData(imageData, 0, 0);

    // Viñeta: oscurece el centro (tras el logo) y los bordes, dejando
    // un anillo donde el silk se sigue notando.
    const overlay = ctx.createRadialGradient(
      width / 2, height / 2, 0,
      width / 2, height / 2, Math.max(width, height) / 2
    );
    overlay.addColorStop(0, 'rgba(2,5,12,0.62)');
    overlay.addColorStop(0.42, 'rgba(2,5,12,0.10)');
    overlay.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, width, height);

    time += 1;
    rafId = requestAnimationFrame(animate);
  };
  animate();

  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
})();

/* ---------- 1b. LOGO: click vuelve arriba ---------- */
(function logoHome() {
  const logo = document.getElementById('heroLogo');
  if (!logo) return;

  // Aseguramos que el logo esté por encima de cualquier otro elemento y tenga cursor de puntero
  logo.style.zIndex = '9999';
  logo.style.cursor = 'pointer';

  logo.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  });
})();

/* ---------- 1c. FLIP CARDS: tap para voltear en táctiles ---------- */
(function flipCardsTouch() {
  // En dispositivos con puntero el volteo lo gestiona :hover/:focus (CSS).
  // En táctiles (sin hover) alternamos .is-flipped al tocar la tarjeta.
  if (window.matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll('.flip-card').forEach((card) => {
    card.addEventListener('click', () => card.classList.toggle('is-flipped'));
  });
})();

/* ---------- 2. NAV: estado al hacer scroll ---------- */
(function navScroll() {
  const nav = document.getElementById('nav');
  const sideNav = document.getElementById('sideNav');
  const heroLogo = document.getElementById('heroLogo');
  if (!nav) return;
  const onScroll = () => {
    const isScrolled = window.scrollY > 40;
    nav.classList.toggle('is-scrolled', isScrolled);
    if (sideNav) sideNav.classList.toggle('is-visible', isScrolled);
    if (heroLogo) heroLogo.classList.toggle('is-in-nav', isScrolled);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ---------- 2c. SIDE NAV SCROLL SPY ---------- */
(function scrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const sideNavLinks = document.querySelectorAll('.side-nav__link');
  if (!sections.length || !sideNavLinks.length) return;

  const observerOptions = {
    root: null,
    rootMargin: '-50% 0px -50% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        sideNavLinks.forEach(link => {
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.classList.add('is-active');
          } else {
            link.classList.remove('is-active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(sec => observer.observe(sec));
})();

/* ---------- 2b. NAV: barra de progreso de lectura ---------- */
(function navProgress() {
  const fill = document.getElementById('navProgressFill');
  if (!fill) return;
  const track = fill.parentElement;
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    fill.style.transform = `scaleX(${ratio})`;
    track.classList.toggle('is-visible', window.scrollY > 40);
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
})();

/* ---------- 4. GSAP animaciones ---------- */
window.addEventListener('load', () => {
  if (!window.gsap) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    document.querySelectorAll('.reveal, .reveal-line, [data-hero]')
      .forEach(el => gsap.set(el, { opacity: 1, clearProps: 'all' }));
    // Estado final del timeline (sin animación)
    const fill = document.getElementById('enfoqueFill');
    if (fill) fill.style.transform = 'scaleX(1)';
    document.querySelectorAll('.enfoque__step').forEach(s => s.classList.add('is-active'));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const heroLogo = document.getElementById('heroLogo');

  /* IMPORTANTE: GSAP lee el transform del CSS como una matriz de píxeles estáticos.
     Si no forzamos xPercent/yPercent, al redimensionar (o al ocultarse la barra de
     navegación en móviles) el logo se descuadra o no vuelve bien a su tamaño.
     Forzamos los porcentajes y limpiamos los píxeles absolutos (x, y). */
  gsap.set(heroLogo, { xPercent: -50, yPercent: -50, x: 0, y: 0 });

  /* Hero: entrada secuenciada (el logo solo aparece; su transform lo controla el scrub) */
  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  heroTl
    .from('[data-hero="1"]', { y: 20, opacity: 0, duration: 0.8 }, 0.2)
    .from(heroLogo, { opacity: 0, duration: 1.1 }, 0.3)
    .from('[data-hero="3"]', { y: 20, opacity: 0, duration: 0.9 }, 0.7)
    .from('[data-hero="4"]', { opacity: 0, duration: 1 }, 1);

  /* El logo se encoge y sube hasta quedar centrado en el nav al hacer scroll.

     En lugar de un tween fromTo + scrub (que se corrompe si ScrollTrigger.refresh()
     ocurre estando abajo —resize, carga de fuentes, cambios de layout— dejando el
     logo "atascado" en pequeño al subir), conducimos la escala/posición a mano:
     onUpdate mapea el progress (0→1) a valores ABSOLUTOS y quickTo aporta el
     suavizado. Al no haber valores "grabados" en el tween, no hay nada que se
     pueda desincronizar; cada actualización recalcula desde cero. */
  /* El logo se encoge y sube hasta el nav al hacer scroll.

     Lo conducimos directamente desde window.scrollY (no con ScrollTrigger): el
     progress es simplemente scrollY/rango, acotado a [0,1]. Así, en scrollY=0 el
     progress es SIEMPRE 0 → logo a tamaño completo, sin depender de start/end
     cacheados que ScrollTrigger.refresh() (resize, carga de fuentes, cambios de
     layout) podía dejar desincronizados, atascando el logo en pequeño al subir. */
  /* Texto del hero que debe difuminarse al iniciar el scroll, en sincronía con
     el logo, para que este nunca se vea pasar por encima de las palabras. */
  const heroFadeEls = ['.hero__eyebrow', '.hero__subtitle', '.hero__corner--scroll']
    .map((s) => document.querySelector(s))
    .filter(Boolean);
  let heroFadeArmed = false;

  let logoTick = false;
  const updateLogo = () => {
    logoTick = false;
    const range = window.innerHeight * 0.85;
    const p = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    const endScale = 84 / heroLogo.offsetWidth;
    gsap.set(heroLogo, {
      scale: 1 + (endScale - 1) * p,
      y: -(window.innerHeight / 2 - 36) * p
    });

    /* El texto se va a opacidad 0 en el primer ~18% del recorrido, ligado al
       scroll igual que el logo. No tocamos nada hasta el primer scroll real
       (heroFadeArmed) para no pisar la animación de entrada al cargar. */
    if (window.scrollY > 0 && !heroFadeArmed) {
      heroFadeArmed = true;
      if (window.gsap) gsap.killTweensOf(heroFadeEls); // soltar la entrada
    }
    if (heroFadeArmed) {
      const fadeRange = window.innerHeight * 0.18;
      const fp = fadeRange > 0 ? Math.min(1, window.scrollY / fadeRange) : 0;
      heroFadeEls.forEach((el) => gsap.set(el, { opacity: 1 - fp, y: -16 * fp }));
    }
  };
  const onLogoScroll = () => {
    if (logoTick) return;
    logoTick = true;
    requestAnimationFrame(updateLogo);
  };
  updateLogo();
  window.addEventListener('scroll', onLogoScroll, { passive: true });
  window.addEventListener('resize', onLogoScroll);

  /* (El difuminado de eyebrow/subtítulo/indicador se gestiona junto al logo en
     updateLogo, para que vaya perfectamente sincronizado con su movimiento.) */

  /* Statement de "La Firma": revelado palabra a palabra ligado al scroll.
     Cada palabra pasa de gris tenue a blanco según se va bajando (scrub). */
  (function firmaWordReveal() {
    const statement = document.querySelector('.firma__statement');
    if (!statement) return;

    /* Envolvemos cada palabra en <span class="word"> conservando los espacios
       y el <em> con degradado (se trata como una sola unidad). */
    statement.querySelectorAll('.reveal-line').forEach((line) => {
      const out = [];
      line.childNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          node.textContent.split(/(\s+)/).forEach((part) => {
            if (part === '') return;
            if (/^\s+$/.test(part)) {
              out.push(document.createTextNode(part));
            } else {
              const w = document.createElement('span');
              w.className = 'word';
              w.textContent = part;
              out.push(w);
            }
          });
        } else {
          const w = document.createElement('span');
          w.className = 'word';
          w.appendChild(node.cloneNode(true));
          out.push(w);
        }
      });
      line.replaceChildren(...out);
    });

    const words = statement.querySelectorAll('.word');
    gsap.fromTo(words,
      { opacity: 0.18 },
      {
        opacity: 1,
        ease: 'none',
        duration: 1,
        stagger: 0.4,
        scrollTrigger: {
          trigger: statement,
          start: 'top 82%',
          end: 'bottom 58%',
          scrub: 0.5
        }
      }
    );

    /* El texto secundario solo aparece cuando el statement ya está todo en
       blanco: lo ocultamos y lo revelamos en el punto donde acaba el word-reveal
       (un poco después de su 'end', para que el scrub lo haya completado). */
    const lead = document.querySelector('.firma__lead');
    if (lead) {
      gsap.set(lead, { opacity: 0, y: 26 });
      gsap.to(lead, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: statement,
          start: 'bottom 52%',
          toggleActions: 'play none none reverse'
        }
      });
    }
  })();

  /* Reveal genérico (el lead de la firma se anima aparte, tras el word-reveal) */
  gsap.utils.toArray('.reveal:not(.firma__lead)').forEach((el) => {
    gsap.from(el, {
      y: 40,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  /* "Por qué JFH": las cards entran escalonadas al aparecer el grid.
     clearProps deja el transform libre para que el hover (CSS) funcione. */
  gsap.from('.flip-card', {
    y: 64,
    opacity: 0,
    duration: 0.85,
    ease: 'power3.out',
    stagger: 0.12,
    clearProps: 'all',
    scrollTrigger: { trigger: '.why-grid', start: 'top 82%' }
  });

  /* Enfoque — timeline horizontal: el raíl se rellena de izquierda a derecha
     ligado al scroll y cada paso se activa cuando el relleno lo alcanza. */
  const enfoqueFill = document.getElementById('enfoqueFill');
  const enfoqueSteps = gsap.utils.toArray('.enfoque__step');
  if (enfoqueFill && enfoqueSteps.length) {
    // Umbral de activación de cada nodo según su posición a lo largo del raíl
    const last = enfoqueSteps.length - 1;
    const setActive = (p) => {
      enfoqueSteps.forEach((step, i) => {
        const threshold = last > 0 ? (i / last) * 0.92 : 0;
        step.classList.toggle('is-active', p >= threshold);
      });
    };
    gsap.fromTo(enfoqueFill,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#enfoqueSteps',
          start: 'top 88%',
          end: 'bottom 35%',
          scrub: 1.15,
          onUpdate: (self) => setActive(self.progress)
        }
      }
    );
  }

  /* ---------- 1d. PREMIUM MAGNETIC LOGO HOVER ---------- */
  (function premiumLogoHover() {
    const wrapper = document.getElementById('heroLogo');
    const logo = wrapper ? wrapper.querySelector('.hero__logo') : null;
    const glare = wrapper ? wrapper.querySelector('.hero__logo-glare') : null;
    if (!wrapper || !logo || !glare || !window.gsap) return;

    // Use GSAP quickTo for buttery smooth performance tracking mouse
    const xTo = gsap.quickTo(logo, "rotationY", { ease: "power3.out", duration: 0.6 });
    const yTo = gsap.quickTo(logo, "rotationX", { ease: "power3.out", duration: 0.6 });
    const scaleTo = gsap.quickTo(logo, "scale", { ease: "power3.out", duration: 0.6 });
    const zTo = gsap.quickTo(logo, "z", { ease: "power3.out", duration: 0.6 });

    // Glare tracking (moves opposite to light source)
    const glareXTo = gsap.quickTo(glare, "xPercent", { ease: "power3.out", duration: 0.6 });
    const glareYTo = gsap.quickTo(glare, "yPercent", { ease: "power3.out", duration: 0.6 });

    wrapper.addEventListener('mousemove', (e) => {
      if (wrapper.classList.contains('is-in-nav')) return;

      const rect = wrapper.getBoundingClientRect();
      // Normalize mouse coordinates from -1 to 1 based on center of logo
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      // Magnetic 3D tilt (max 10 degrees)
      xTo(x * 10);
      yTo(-y * 10);
      scaleTo(1.03);
      zTo(20);

      // Glare moves smoothly with mouse
      glareXTo(x * 40);
      glareYTo(y * 40);
    });

    wrapper.addEventListener('mouseenter', () => {
      if (wrapper.classList.contains('is-in-nav')) return;
      gsap.to(logo, { duration: 0.6, ease: "power3.out", overwrite: "auto" });
    });

    wrapper.addEventListener('mouseleave', () => {
      if (wrapper.classList.contains('is-in-nav')) return;
      // Reset quickTo values
      xTo(0);
      yTo(0);
      scaleTo(1);
      zTo(0);
      glareXTo(0);
      glareYTo(0);

      // Buttery smooth elastic return
      gsap.to(logo, {
        rotationX: 0, rotationY: 0, scale: 1, z: 0,
        duration: 1.2, ease: "elastic.out(1, 0.4)"
      });
      gsap.to(glare, {
        xPercent: 0, yPercent: 0,
        duration: 1.2, ease: "elastic.out(1, 0.4)"
      });
    });
  })();

  /* Recalcular posiciones cuando carguen logos/fuentes (evita reveals
     atascados por cambios de altura tras el cálculo inicial). */
  const refresh = () => ScrollTrigger.refresh();
  document.querySelectorAll('img').forEach((img) => {
    if (!img.complete) img.addEventListener('load', refresh, { once: true });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  setTimeout(refresh, 400);
});

/* ============================================================
   COOKIE CONSENT & PREFERENCES SYSTEM
   ============================================================ */
(function cookieConsentSystem() {
  const COOKIE_KEY = 'jfh_cookie_consent';

  const banner = document.getElementById('cookie-banner');
  const configModal = document.getElementById('cookie-config-modal');
  const policyModal = document.getElementById('policy-modal');

  // Banner buttons
  const btnAcceptAll = document.getElementById('cookie-accept-all');
  const btnRejectAll = document.getElementById('cookie-reject-all');
  const btnConfigureBanner = document.getElementById('cookie-configure');
  const btnBannerTextConfigure = document.getElementById('cookie-banner-link-config');

  // Config modal buttons & switches
  const btnSaveSettings = document.getElementById('cookie-save-settings');
  const btnAcceptAllConfig = document.getElementById('cookie-accept-all-config');
  const modalCloseButtons = document.querySelectorAll('.cookie-modal__close');
  const optAnalytical = document.getElementById('cookie-opt-analytical');
  const optMarketing = document.getElementById('cookie-opt-marketing');

  // Footer & policy open buttons
  const btnOpenPrivacy = document.getElementById('open-privacy');
  const btnOpenCookies = document.getElementById('open-cookies-policy');
  const btnOpenSettings = document.getElementById('open-cookie-settings');
  const btnClosePolicy = document.querySelector('.policy-modal-close-btn');

  // Policy Tabs
  const tabButtons = document.querySelectorAll('.policy-tab');
  const tabContents = document.querySelectorAll('.policy-tab-content');

  // Check consent on load
  function init() {
    const consent = getConsent();
    if (!consent) {
      // Smooth display after a brief delay
      setTimeout(() => {
        if (banner) {
          banner.classList.add('is-visible');
          banner.setAttribute('aria-hidden', 'false');
        }
      }, 1000);
    } else {
      applyConsent(consent);
    }
    setupEventListeners();
  }

  // Get consent state from localStorage
  function getConsent() {
    try {
      const stored = localStorage.getItem(COOKIE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      console.error('Error reading localStorage for cookies:', e);
      return null;
    }
  }

  // Save consent state to localStorage
  function saveConsent(consent) {
    try {
      localStorage.setItem(COOKIE_KEY, JSON.stringify(consent));
      applyConsent(consent);
    } catch (e) {
      console.error('Error saving localStorage for cookies:', e);
    }
  }

  // Apply consent settings (dispatch events, enable/disable tracking, etc.)
  function applyConsent(consent) {
    console.log('JFH Capital: Aplicando preferencias de cookies:', consent);
    
    // Dispatch custom event for potential extensions or analytic plugins
    window.dispatchEvent(new CustomEvent('jfhCookieConsentApplied', { detail: consent }));
  }

  // Helper to open a modal
  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('is-visible');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }

  // Helper to close a modal
  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-visible');
    modal.setAttribute('aria-hidden', 'true');
    
    // Restore body scroll only if no other modal is visible
    const anyModalOpen = Array.from(document.querySelectorAll('.cookie-modal'))
      .some(m => m.classList.contains('is-visible'));
    if (!anyModalOpen) {
      document.body.style.overflow = '';
    }
  }

  // Setup policy tabs switching
  function switchTab(tabId) {
    tabButtons.forEach(btn => {
      const active = btn.getAttribute('data-tab') === tabId;
      btn.classList.toggle('is-active', active);
    });
    tabContents.forEach(content => {
      const active = content.id === tabId;
      content.classList.toggle('is-visible', active);
    });
  }

  function setupEventListeners() {
    // 1. Banner actions
    if (btnAcceptAll) {
      btnAcceptAll.addEventListener('click', () => {
        saveConsent({ necessary: true, analytical: true, marketing: true });
        if (banner) {
          banner.classList.remove('is-visible');
          banner.setAttribute('aria-hidden', 'true');
        }
      });
    }

    if (btnRejectAll) {
      btnRejectAll.addEventListener('click', () => {
        saveConsent({ necessary: true, analytical: false, marketing: false });
        if (banner) {
          banner.classList.remove('is-visible');
          banner.setAttribute('aria-hidden', 'true');
        }
      });
    }

    const openConfigHandler = () => {
      // Sync checkbox states with current stored consent
      const consent = getConsent() || { necessary: true, analytical: false, marketing: false };
      if (optAnalytical) optAnalytical.checked = !!consent.analytical;
      if (optMarketing) optMarketing.checked = !!consent.marketing;
      openModal(configModal);
    };

    if (btnConfigureBanner) {
      btnConfigureBanner.addEventListener('click', openConfigHandler);
    }
    if (btnBannerTextConfigure) {
      btnBannerTextConfigure.addEventListener('click', openConfigHandler);
    }

    // 2. Preferences modal actions
    if (btnSaveSettings) {
      btnSaveSettings.addEventListener('click', () => {
        const consent = {
          necessary: true,
          analytical: optAnalytical ? optAnalytical.checked : false,
          marketing: optMarketing ? optMarketing.checked : false
        };
        saveConsent(consent);
        closeModal(configModal);
        if (banner) {
          banner.classList.remove('is-visible');
          banner.setAttribute('aria-hidden', 'true');
        }
      });
    }

    if (btnAcceptAllConfig) {
      btnAcceptAllConfig.addEventListener('click', () => {
        saveConsent({ necessary: true, analytical: true, marketing: true });
        closeModal(configModal);
        if (banner) {
          banner.classList.remove('is-visible');
          banner.setAttribute('aria-hidden', 'true');
        }
      });
    }

    // 3. Footer policy triggers
    if (btnOpenPrivacy) {
      btnOpenPrivacy.addEventListener('click', (e) => {
        e.preventDefault();
        switchTab('privacy-content');
        openModal(policyModal);
      });
    }

    if (btnOpenCookies) {
      btnOpenCookies.addEventListener('click', (e) => {
        e.preventDefault();
        switchTab('cookies-content');
        openModal(policyModal);
      });
    }

    if (btnOpenSettings) {
      btnOpenSettings.addEventListener('click', (e) => {
        e.preventDefault();
        const consent = getConsent() || { necessary: true, analytical: false, marketing: false };
        if (optAnalytical) optAnalytical.checked = !!consent.analytical;
        if (optMarketing) optMarketing.checked = !!consent.marketing;
        openModal(configModal);
      });
    }

    // 4. Modal closing mechanics
    modalCloseButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        closeModal(configModal);
        closeModal(policyModal);
      });
    });

    if (btnClosePolicy) {
      btnClosePolicy.addEventListener('click', () => {
        closeModal(policyModal);
      });
    }

    // Close on overlay click
    document.querySelectorAll('.cookie-modal__overlay').forEach(overlay => {
      overlay.addEventListener('click', () => {
        closeModal(configModal);
        closeModal(policyModal);
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal(configModal);
        closeModal(policyModal);
      }
    });

    // Wire policy modal tabs switching
    tabButtons.forEach(button => {
      button.addEventListener('click', () => {
        const targetTab = button.getAttribute('data-tab');
        switchTab(targetTab);
      });
    });
  }

  // Start initialization
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
