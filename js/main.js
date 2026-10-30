/* =========================================================
   KJCTECH — UI and scroll choreography
   ========================================================= */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = hasGsap && typeof window.ScrollTrigger !== 'undefined';

  /* -------------------------------------------------------
     Smooth scrolling
     ------------------------------------------------------- */
  let lenis = null;
  if (window.Lenis && !reducedMotion) {
    lenis = new window.Lenis({
      duration: 1.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
    });
    window.__lenis = lenis;

    if (hasScrollTrigger) {
      const { gsap, ScrollTrigger } = window;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  /* -------------------------------------------------------
     Header state + mobile menu
     ------------------------------------------------------- */
  const header = $('#site-header');
  const updateHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 16);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const menuBtn = $('#menu-btn');
  const mobileMenu = $('#mobile-menu');

  function setMenu(open) {
    if (!mobileMenu || !menuBtn) return;
    mobileMenu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  menuBtn?.addEventListener('click', () => {
    setMenu(!mobileMenu.classList.contains('open'));
  });

  /* -------------------------------------------------------
     Anchor links
     ------------------------------------------------------- */
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');
      if (!href) return;

      if (href === '#') {
        event.preventDefault();
        return;
      }

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      setMenu(false);

      if (lenis) {
        lenis.scrollTo(target, { offset: -80, duration: 1.2 });
      } else {
        target.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    setMenu(false);
  });

  /* -------------------------------------------------------
     Toasts
     ------------------------------------------------------- */
  const toastRoot = $('#toast-root');

  function toast(message) {
    if (!toastRoot) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    toastRoot.appendChild(el);

    requestAnimationFrame(() => el.classList.add('is-visible'));

    window.setTimeout(() => {
      el.classList.remove('is-visible');
      window.setTimeout(() => el.remove(), 450);
    }, 2800);
  }

  /* -------------------------------------------------------
     Contact form (demo — no backend)
     ------------------------------------------------------- */
  const contactForm = $('#contact-form');
  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = contactForm.querySelector('#contact-name');
    const email = contactForm.querySelector('#contact-email');
    const message = contactForm.querySelector('#contact-message');

    if (email && !email.checkValidity()) {
      email.reportValidity();
      return;
    }

    if (
      !name?.value.trim() ||
      !email?.value.trim() ||
      !message?.value.trim()
    ) {
      toast('กรอกชื่อ อีเมล และรายละเอียดโปรเจกต์ให้ครบก่อนนะครับ');
      return;
    }

    contactForm.reset();
    toast('ขอบคุณครับ — นี่คือฟอร์มเดโม ยังไม่มีการส่งอีเมลจริง');
  });

  /* -------------------------------------------------------
     Footer year
     ------------------------------------------------------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* -------------------------------------------------------
     Scroll choreography
     ------------------------------------------------------- */
  if (hasScrollTrigger && !reducedMotion) {
    const { gsap } = window;
    const ScrollTrigger = window.ScrollTrigger;

    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('js-anim');

    /* hero intro */
    gsap
      .timeline({ defaults: { ease: 'power4.out' }, delay: 0.1 })
      .from('[data-hero-line]', {
        yPercent: 120,
        duration: 1.4,
        stagger: 0.1,
      })
      .from(
        '[data-hero-fade]',
        { opacity: 0, y: 26, duration: 1, stagger: 0.08 },
        '-=0.95'
      )
      .from(
        '.hero-stats > *',
        { opacity: 0, y: 18, duration: 0.8, stagger: 0.08 },
        '-=0.8'
      );

    /* hero parallax out */
    gsap.to('.hero-copy', {
      yPercent: -14,
      opacity: 0.3,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    /* generic reveal */
    $$('[data-reveal]').forEach((el) => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        delay: parseFloat(el.dataset.delay || '0'),
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    });

    /* pinned horizontal work gallery (desktop only) */
    const track = $('#h-track');
    const viewport = $('#h-viewport');
    const progressBar = $('#h-progress');

    if (track && viewport) {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        document.documentElement.classList.add('pin-active');

        const distance = () =>
          Math.max(0, track.scrollWidth - document.documentElement.clientWidth);

        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: viewport,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressBar) {
                progressBar.style.width = `${(self.progress * 100).toFixed(2)}%`;
              }
            },
          },
        });

        return () => {
          document.documentElement.classList.remove('pin-active');
          tween.scrollTrigger?.kill();
          tween.kill();
          if (progressBar) progressBar.style.width = '0%';
        };
      });
    }

    /* refresh after fonts/layout settle */
    window.addEventListener('load', () => ScrollTrigger.refresh());
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }
})();
