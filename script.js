/* ==========================================================================
   ESTÉTICA LR — Interações e Animações Fluidas
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Ano atual no rodapé
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     1. Header dinâmico + Barra de progresso de leitura + Paralaxe sutil
     ------------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgress');
  const watermark = document.querySelector('.olive-watermark');

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

      if (progressBar) progressBar.style.width = `${progress}%`;
      if (header) header.classList.toggle('is-scrolled', scrollY > 24);

      if (watermark && !prefersReducedMotion && window.innerWidth > 900) {
        const section = watermark.closest('.section-olive');
        if (section) {
          const rect = section.getBoundingClientRect();
          const offset = rect.top * 0.08;
          watermark.style.transform = `translateY(calc(-50% + ${offset.toFixed(1)}px)) rotate(${(offset * 0.12).toFixed(1)}deg)`;
        }
      }

      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     2. Navegação ativa conforme a seção visível
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const trackedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (trackedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px' }
    );
    trackedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     3. Menu Mobile
     ------------------------------------------------------------------------ */
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const setDrawerState = (open) => {
    if (!mobileToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setDrawerState(!isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal suave (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if (prefersReducedMotion) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. Contadores animados na barra de métricas
     ------------------------------------------------------------------------ */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && !prefersReducedMotion) {
    const animateCounter = (el) => {
      const target = Number(el.dataset.count);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      if (target === 0) {
        el.textContent = `${prefix}0${suffix}`;
        return;
      }
      const duration = 900;
      const start = performance.now();
      const step = (now) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        el.textContent = `${prefix}${current}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  /* ------------------------------------------------------------------------
     6. Catálogo de Serviços: Filtro por categoria + Busca em tempo real
     ------------------------------------------------------------------------ */
  const filterTabs = document.querySelectorAll('.filter-tab');
  const searchInput = document.getElementById('serviceSearch');
  const serviceCards = Array.from(document.querySelectorAll('.service-card'));
  const servicesEmpty = document.getElementById('servicesEmpty');

  let activeFilter = 'todos';

  const applyServiceFilters = () => {
    const query = (searchInput?.value || '').trim().toLowerCase();
    let visibleCount = 0;

    serviceCards.forEach((card) => {
      const categories = (card.dataset.category || '').toLowerCase();
      const text = card.textContent.toLowerCase();
      const matchesCategory = activeFilter === 'todos' || categories.includes(activeFilter);
      const matchesQuery = !query || text.includes(query);
      const show = matchesCategory && matchesQuery;

      card.classList.toggle('is-hidden', !show);
      if (show) visibleCount += 1;
    });

    if (servicesEmpty) {
      servicesEmpty.classList.toggle('is-visible', visibleCount === 0);
    }
  };

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      activeFilter = tab.dataset.filter || 'todos';
      applyServiceFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyServiceFilters);
  }

  /* ------------------------------------------------------------------------
     7. Estúdio de Orçamento LR (Resumo ao vivo + integração com Catálogo)
     ------------------------------------------------------------------------ */
  const motoTypeBtns = document.querySelectorAll('#motoTypeGrid .moto-type-btn');
  const checkboxes = Array.from(document.querySelectorAll('#serviceChecklist input[type="checkbox"]'));
  const motoModelInput = document.getElementById('motoModel');
  const preferredDayInput = document.getElementById('preferredDay');
  const motoNotesInput = document.getElementById('motoNotes');
  const periodPills = document.querySelectorAll('.period-pill');

  const ticketCategory = document.getElementById('ticketCategory');
  const ticketModel = document.getElementById('ticketModel');
  const ticketSchedule = document.getElementById('ticketSchedule');
  const ticketTime = document.getElementById('ticketTime');
  const ticketServices = document.getElementById('ticketServices');
  const copyFeedback = document.getElementById('copyFeedback');

  let selectedCategory = 'Naked / Esportiva';
  let selectedPeriod = 'Manhã';

  const formatEstimatedHours = (totalHours) => {
    if (totalHours <= 0) return '0h estimadas';
    if (totalHours >= 8) {
      const days = Math.ceil(totalHours / 8);
      return days === 1 ? 'Aprox. 1 dia' : `Aprox. ${days} dias`;
    }
    const whole = Math.floor(totalHours);
    const hasHalf = totalHours % 1 !== 0;
    return hasHalf ? `Aprox. ${whole}h30` : `Aprox. ${whole}h`;
  };

  const renderLiveTicket = () => {
    const selected = checkboxes.filter((cb) => cb.checked);
    let totalHours = 0;

    checkboxes.forEach((cb) => {
      cb.closest('.service-pick-card')?.classList.toggle('is-checked', cb.checked);
      if (cb.checked) totalHours += Number(cb.dataset.hours || 0);
    });

    if (ticketCategory) ticketCategory.textContent = selectedCategory;
    if (ticketModel) ticketModel.textContent = (motoModelInput?.value || '').trim() || 'A informar';

    const dayVal = (preferredDayInput?.value || '').trim() || 'A combinar';
    if (ticketSchedule) ticketSchedule.textContent = `${dayVal} • ${selectedPeriod}`;
    if (ticketTime) ticketTime.textContent = formatEstimatedHours(totalHours);

    if (ticketServices) {
      if (selected.length === 0) {
        ticketServices.innerHTML =
          '<p class="ticket-empty">Selecione um ou mais serviços ao lado para montar seu orçamento.</p>';
      } else {
        ticketServices.innerHTML = '';
        selected.forEach((cb) => {
          const chip = document.createElement('div');
          chip.className = 'ticket-chip';

          const label = document.createElement('span');
          label.textContent = cb.value;

          const removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.setAttribute('aria-label', `Remover ${cb.value}`);
          removeBtn.textContent = '✕';
          removeBtn.addEventListener('click', () => {
            cb.checked = false;
            renderLiveTicket();
          });

          chip.append(label, removeBtn);
          ticketServices.appendChild(chip);
        });
      }
    }
  };

  motoTypeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      motoTypeBtns.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      selectedCategory = btn.dataset.category || 'Naked / Esportiva';
      renderLiveTicket();
    });
  });

  periodPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      periodPills.forEach((p) => p.classList.remove('is-selected'));
      pill.classList.add('is-selected');
      selectedPeriod = pill.dataset.period || 'A combinar';
      renderLiveTicket();
    });
  });

  checkboxes.forEach((cb) => cb.addEventListener('change', renderLiveTicket));
  motoModelInput?.addEventListener('input', renderLiveTicket);
  preferredDayInput?.addEventListener('input', renderLiveTicket);

  // Botão rápido de cada card do catálogo -> marca o serviço e rola até o estúdio de orçamento
  document.querySelectorAll('[data-pick-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.pickService;
      const match = checkboxes.find((cb) => cb.value === targetName);
      if (match) {
        match.checked = true;
        renderLiveTicket();
      }
      document.getElementById('agendar')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const buildSummaryText = () => {
    const services = checkboxes.filter((cb) => cb.checked).map((cb) => `• ${cb.value}`);
    const model = (motoModelInput?.value || '').trim() || 'A informar';
    const day = (preferredDayInput?.value || '').trim() || 'A combinar';
    const notes = (motoNotesInput?.value || '').trim();

    const lines = [
      'Olá, Estética LR! Quero solicitar um orçamento para minha moto:',
      '',
      `Categoria: ${selectedCategory}`,
      `Moto: ${model}`,
      `Preferência: ${day} (${selectedPeriod})`,
      '',
      services.length ? 'Serviços escolhidos:' : 'Serviços: A definir na avaliação',
      ...services,
    ];

    if (notes) {
      lines.push('', `Observações: ${notes}`);
    }

    return lines.join('\n');
  };

  const copySummaryToClipboard = async () => {
    const text = buildSummaryText();
    try {
      await navigator.clipboard.writeText(text);
      if (copyFeedback) copyFeedback.textContent = 'Pedido copiado! Agora é só colar no Direct do @l.rezende01.';
      return true;
    } catch {
      if (copyFeedback) copyFeedback.textContent = 'Pronto! Envie seu pedido diretamente no @l.rezende01.';
      return false;
    }
  };

  document.getElementById('copySummaryBtn')?.addEventListener('click', copySummaryToClipboard);
  document.getElementById('openIgDirectBtn')?.addEventListener('click', () => {
    copySummaryToClipboard();
  });

  renderLiveTicket();

  /* ------------------------------------------------------------------------
     8. Lightbox da Galeria
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-lightbox-src]').forEach((card) => {
    card.addEventListener('click', () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = card.dataset.lightboxSrc;
      lightboxImg.alt = card.querySelector('img')?.alt || 'Foto Estética LR';
      if (lightboxCaption) lightboxCaption.textContent = card.dataset.lightboxCaption || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      setDrawerState(false);
    }
  });
});
