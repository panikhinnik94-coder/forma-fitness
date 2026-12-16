/* ФОРМА — общий скрипт сайта: меню, анимации, слайдер, модальные окна,
   фильтры расписания и галереи, проверка форм. Без сторонних библиотек. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.remove('no-js');

  /* ---------- Мобильное меню и выпадающий пункт ---------- */
  const burger = $('.burger');
  burger?.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('.has-sub > button').forEach(btn => {
    btn.addEventListener('click', () => {
      const li = btn.parentElement;
      const open = li.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
  });
  document.addEventListener('click', e => {
    $$('.has-sub.open').forEach(li => { if (!li.contains(e.target)) { li.classList.remove('open'); li.firstElementChild.setAttribute('aria-expanded', false); } });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { document.body.classList.remove('menu-open'); $$('.has-sub.open').forEach(li => li.classList.remove('open')); }
  });

  /* ---------- Индикатор прокрутки и кнопка «наверх» ---------- */
  const bar = $('.progress'), up = $('.to-top');
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    up?.classList.toggle('show', scrollY > 600);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  up?.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Появление элементов при прокрутке ---------- */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el, i) => {
    if (el.dataset.stagger !== undefined) el.style.setProperty('--d', (i % 4) * 0.1 + 's');
    revealObs.observe(el);
  });

  /* ---------- Счётчики цифр ---------- */
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = end.toLocaleString('ru-RU') + suf; countObs.unobserve(el); return; }
      const t0 = performance.now(), dur = 1400;
      const tick = t => {
        const k = Math.min((t - t0) / dur, 1), v = Math.round(end * (1 - (1 - k) ** 3));
        el.textContent = v.toLocaleString('ru-RU') + suf;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObs.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countObs.observe(el));

  /* ---------- Слайдер ---------- */
  $$('.slider').forEach(sl => {
    const track = $('.slider__track', sl), slides = $$('.slide', sl), dots = $('.dots', sl);
    let idx = 0, timer;
    dots.innerHTML = slides.map((_, i) => `<button type="button" aria-label="Слайд ${i + 1}"></button>`).join('');
    const go = i => {
      idx = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[idx].offsetLeft - track.offsetLeft, behavior: 'smooth' });
    };
    const mark = () => $$('button', dots).forEach((b, i) => b.setAttribute('aria-current', i === idx));
    track.addEventListener('scroll', () => {
      const x = track.scrollLeft;
      let best = 0;
      slides.forEach((s, i) => { if (Math.abs(s.offsetLeft - track.offsetLeft - x) < Math.abs(slides[best].offsetLeft - track.offsetLeft - x)) best = i; });
      idx = best; mark();
    }, { passive: true });
    $$('button', dots).forEach((b, i) => b.addEventListener('click', () => go(i)));
    $('[data-prev]', sl).addEventListener('click', () => go(idx - 1));
    $('[data-next]', sl).addEventListener('click', () => go(idx + 1));
    sl.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(idx - 1); if (e.key === 'ArrowRight') go(idx + 1); });
    const auto = () => { clearInterval(timer); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => go(idx + 1), 5000); };
    sl.addEventListener('pointerenter', () => clearInterval(timer));
    sl.addEventListener('pointerleave', auto);
    mark(); auto();
  });

  /* ---------- Модальное окно записи ---------- */
  const dlg = $('#booking');
  $$('[data-book]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    if (!dlg) return;
    const cls = b.dataset.book;
    const sel = $('select[name=direction]', dlg);
    if (cls && sel) [...sel.options].forEach(o => { if (o.textContent === cls || o.value === cls) sel.value = o.value; });
    const note = $('.dlg-slot', dlg);
    if (note) note.textContent = b.dataset.slot ? 'Выбрано занятие: ' + b.dataset.slot : '';
    dlg.showModal();
  }));
  $$('dialog').forEach(d => {
    $('.dlg__close', d)?.addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); }); // клик по подложке
  });

  /* ---------- Проверка форм ---------- */
  const rules = {
    name: v => v.trim().length >= 2 || 'Введите имя (не короче 2 букв)',
    phone: v => /^\+?[\d\s()-]{10,18}$/.test(v.trim()) || 'Телефон в формате +7 700 000 00 00',
    email: v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Проверьте адрес почты',
    date: v => { if (!v) return 'Выберите дату'; const [y, m, d] = v.split('-').map(Number); const t = new Date(); t.setHours(0, 0, 0, 0); return new Date(y, m - 1, d) >= t || 'Дата не может быть в прошлом'; },
    direction: v => !!v || 'Выберите направление',
    agree: (v, el) => el.checked || 'Нужно согласие на обработку данных',
  };
  $$('form[data-validate]').forEach(form => {
    const date = $('input[type=date]', form);
    if (date) { const t = new Date(); date.min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; }
    const check = el => {
      const rule = rules[el.name]; if (!rule) return true;
      const res = rule(el.value, el), err = form.querySelector(`[data-err="${el.name}"]`);
      if (err) err.textContent = res === true ? '' : res;
      el.setAttribute('aria-invalid', res !== true);
      return res === true;
    };
    $$('input, select, textarea', form).forEach(el => el.addEventListener('blur', () => check(el)));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const fields = $$('input, select, textarea', form);
      const okAll = fields.map(check).every(Boolean);
      if (!okAll) { fields.find(el => el.getAttribute('aria-invalid') === 'true')?.focus(); return; }
      const data = Object.fromEntries(new FormData(form));
      const ok = $('.ok', form.parentElement);
      if (ok) {
        ok.innerHTML = '';
        const b = document.createElement('b'); b.textContent = `Спасибо, ${data.name.trim()}!`;
        const p = document.createElement('p');
        p.style.margin = '6px 0 0';
        p.textContent = 'Заявка принята (учебная форма — данные никуда не отправляются). Администратор перезвонит на номер ' + data.phone.trim() + '.';
        ok.append(b, p); ok.classList.add('show');
      }
      form.reset();
      $$('.err', form).forEach(x => x.textContent = '');
    });
  });

  /* ---------- Фильтр расписания ---------- */
  const sched = $('.sched');
  if (sched) {
    const btns = $$('[data-filter]');
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.setAttribute('aria-pressed', x === b));
      const f = b.dataset.filter;
      $$('.cls', sched).forEach(c => c.classList.toggle('dim', f !== 'all' && c.dataset.type !== f));
    }));
  }

  /* ---------- Галерея: фильтр и просмотр ---------- */
  const gal = $('.gallery');
  if (gal) {
    const figs = $$('figure', gal), btns = $$('[data-gfilter]');
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.setAttribute('aria-pressed', x === b));
      figs.forEach(f => f.classList.toggle('hide', b.dataset.gfilter !== 'all' && f.dataset.cat !== b.dataset.gfilter));
    }));
    const lb = $('#lightbox'), img = $('img', lb), cap = $('.lb-cap', lb);
    let cur = 0;
    const visible = () => figs.filter(f => !f.classList.contains('hide'));
    const show = i => {
      const list = visible(); cur = (i + list.length) % list.length;
      const f = list[cur], src = $('img', f);
      img.src = src.currentSrc || src.src; img.alt = src.alt;
      cap.textContent = `${$('figcaption', f).textContent} · ${cur + 1} из ${list.length}`;
    };
    figs.forEach(f => {
      f.tabIndex = 0;
      const open = () => { show(visible().indexOf(f)); lb.showModal(); };
      f.addEventListener('click', open);
      f.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
    });
    $('[data-lb-prev]', lb).addEventListener('click', () => show(cur - 1));
    $('[data-lb-next]', lb).addEventListener('click', () => show(cur + 1));
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  }

  /* ---------- Калькулятор абонемента (страница «Услуги») ---------- */
  const calc = $('#calc');
  if (calc) {
    const out = $('#calc-out'), base = { 1: 18000, 3: 48000, 6: 87000, 12: 150000 };
    const run = () => {
      const m = +calc.months.value, extra = $$('input[name=extra]:checked', calc).reduce((s, x) => s + +x.value * m, 0);
      out.textContent = (base[m] + extra).toLocaleString('ru-RU') + ' ₸';
    };
    calc.addEventListener('input', run); run();
  }

  /* ---------- Год в подвале ---------- */
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
}
