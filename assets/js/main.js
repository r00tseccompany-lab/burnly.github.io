// Burnly website – small progressive enhancements. The page works without it.
(() => {
  const cfg = window.BURNLY_CONFIG || {};
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Google Play links (one setting in config.js) ----------
  for (const link of document.querySelectorAll('[data-play]')) {
    const label = link.querySelector('[data-play-label]');
    if (cfg.playPublished && cfg.playStoreUrl) {
      link.href = cfg.playStoreUrl;
      link.rel = 'noopener';
      link.removeAttribute('aria-disabled');
      if (label) label.textContent = label.dataset.published;
    } else {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
      if (label) label.textContent = label.dataset.unpublished;
    }
  }

  // ---------- Pump readout: digits roll once on load ----------
  const pump = document.querySelector('[data-pump]');
  if (pump && !reduceMotion) {
    const strip = Array.from({ length: 30 }, (_, i) => `<span>${i % 10}</span>`).join('');
    pump.querySelectorAll('[data-roll]').forEach((el, row) => {
      const text = el.textContent.trim();
      const digits = [...text].filter((c) => /\d/.test(c)).length;
      let seen = 0;
      el.innerHTML = [...text]
        .map((c) => {
          if (!/\d/.test(c)) return `<span>${c}</span>`;
          const fromRight = digits - 1 - seen++;
          // Like a totaliser: the right-hand digits spin more.
          const spins = Math.min(2, fromRight);
          const to = Number(c) + 10 * spins;
          const delay = (row * 0.12 + seen * 0.03).toFixed(2);
          return `<span class="drum" style="--to:${to};--delay:${delay}s"><span>${strip}</span></span>`;
        })
        .join('');
    });
    pump.classList.add('is-armed');
    const start = () => {
      void pump.offsetWidth; // commit the start position before rolling
      pump.classList.add('is-rolling');
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      });
      io.observe(pump);
    } else {
      start();
    }
  }

  // ---------- Tabs (WAI-ARIA tabs pattern, automatic activation) ----------
  const tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    const panelOf = (tab) => document.getElementById(tab.getAttribute('aria-controls'));
    let current = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
    tabs.forEach((t) => (panelOf(t).hidden = t !== current));

    const select = (tab, focus) => {
      if (tab === current) return;
      const oldPanel = panelOf(current);
      const newPanel = panelOf(tab);
      current.setAttribute('aria-selected', 'false');
      current.tabIndex = -1;
      tab.setAttribute('aria-selected', 'true');
      tab.tabIndex = 0;
      if (focus) tab.focus();
      current = tab;
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });

      if (reduceMotion) {
        oldPanel.hidden = true;
        newPanel.hidden = false;
        return;
      }
      oldPanel.hidden = true;
      newPanel.setAttribute('data-entering', '');
      newPanel.hidden = false;
      void newPanel.offsetWidth;
      newPanel.removeAttribute('data-entering');
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          select(next, true);
        }
      });
    });
  }

  // ---------- Reviews (data/reviews.json) ----------
  const list = document.getElementById('reviews-list');
  if (list && cfg.reviewsUrl) {
    fetch(cfg.reviewsUrl, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const reviews = (data && Array.isArray(data.reviews) ? data.reviews : []).filter(
          (r) => r && typeof r.text === 'string' && r.text.trim()
        );
        if (!reviews.length) return;

        const fmt = new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long', day: 'numeric' });
        for (const r of reviews) {
          const li = document.createElement('li');
          li.className = 'rounded-[var(--radius-card)] bg-panel p-7 flex flex-col gap-4';

          const rating = Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0)));
          if (rating) {
            const stars = document.createElement('p');
            stars.className = 'text-amber text-lg tracking-widest';
            stars.setAttribute('aria-label', `${rating} out of 5 stars`);
            stars.textContent = '★'.repeat(rating) + '☆'.repeat(5 - rating);
            li.append(stars);
          }

          const quote = document.createElement('blockquote');
          quote.className = 'text-lg leading-relaxed';
          quote.textContent = r.text.trim();
          li.append(quote);

          const meta = document.createElement('p');
          meta.className = 'mt-auto text-muted text-sm font-bold';
          const parts = [r.author || 'Google Play user'];
          const d = r.date ? new Date(r.date) : null;
          if (d && !isNaN(d)) parts.push(fmt.format(d));
          if (r.source) parts.push(r.source);
          meta.textContent = parts.join(', ');
          li.append(meta);

          list.append(li);
        }
        list.hidden = false;
        document.getElementById('reviews-empty').hidden = true;

        const s = data.summary;
        const summary = document.getElementById('reviews-summary');
        if (s && Number(s.rating) > 0 && Number(s.count) > 0 && summary) {
          summary.textContent = `${Number(s.rating).toFixed(1)} out of 5 from ${Number(s.count).toLocaleString('en')} ratings on Google Play`;
          summary.hidden = false;
        }
      })
      .catch(() => {
        /* keep the empty state */
      });
  }
})();
