/* ВЭД АВТО — интерактив главной страницы */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₽';

  /* ---------- Каталог (демо-данные, позже — из админки WordPress) ---------- */
  const cars = [
    { name: 'Haval Jolion', sub: '1.5T · 150 л.с. · робот · передний', year: 2024, km: '12 000 км', price: 2150000, type: 'cross', body: 'suv', color: '#c9c9ce', s: 'in', photos: 18 },
    { name: 'Geely Monjaro', sub: '2.0T · 238 л.с. · АКПП · полный', year: 2024, km: 'новый', price: 3990000, type: 'cross', body: 'suv', color: '#2b2b31', s: 'way', photos: 14 },
    { name: 'Kia K5', sub: '2.0 · 150 л.с. · АКПП · передний', year: 2022, km: '38 000 км', price: 2590000, type: 'sedan', body: 'sedan', color: '#f1f1f3', s: 'in', photos: 22 },
    { name: 'Zeekr 001', sub: 'Электро · 544 л.с. · полный', year: 2024, km: '5 000 км', price: 4750000, type: 'ev', body: 'sedan', color: '#8f1631', s: 'in', photos: 16 },
    { name: 'Hyundai Palisade', sub: '2.2D · 200 л.с. · АКПП · полный', year: 2022, km: '46 000 км', price: 4300000, type: 'cross', body: 'suv', color: '#6a6a72', s: 'hold', photos: 20 },
    { name: 'Toyota Camry', sub: '2.5 · 200 л.с. · АКПП · передний', year: 2021, km: '61 000 км', price: 2790000, type: 'sedan', body: 'sedan', color: '#18181b', s: 'sold', photos: 24 }
  ];
  const st = { in: 'В наличии', way: 'В пути', hold: 'Забронирован', sold: 'Продано' };
  const cardsEl = $('#cards');
  cardsEl.innerHTML = cars.map((c, i) => `
    <article class="card${c.s === 'sold' ? ' card--sold' : ''}" data-type="${c.type}" data-s="${c.s}" data-reveal style="--d:${(i % 3) * 0.08}s">
      <div class="card__media">
        <span class="card__status" data-s="${c.s}">${st[c.s]}</span>
        <span class="card__photos">${c.photos} фото</span>
        <span class="card__shadow"></span>
        <svg class="card__car" style="color:${c.color}" aria-hidden="true"><use href="#${c.body}"/></svg>
      </div>
      <div class="card__body">
        <h3 class="card__name">${c.name}</h3>
        <p class="card__sub">${c.sub}</p>
        <div class="card__specs"><span>${c.year} г.</span><span>${c.km}</span></div>
        <p class="card__price">${fmt(c.price)}</p>
        <div class="card__actions">
          ${c.s === 'sold'
            ? `<a class="btn btn--more" href="#stock"><span>Похожие автомобили</span></a>`
            : `<button class="btn" data-modal="${c.name} ${c.year}" data-kicker="Запись на просмотр"><span>Записаться на просмотр</span></button>
               <a class="icon-btn" href="tel:+70000000000" aria-label="Позвонить"><svg><use href="#i-phone"/></svg></a>
               <a class="btn btn--more" href="#stock"><span>Подробнее</span><svg><use href="#i-arrow"/></svg></a>`}
        </div>
      </div>
    </article>`).join('');

  $$('.chip').forEach(ch => ch.addEventListener('click', () => {
    $$('.chip').forEach(c => c.classList.toggle('is-on', c === ch));
    const f = ch.dataset.f;
    $$('.card').forEach(card => {
      const ok = f === 'all' || card.dataset.type === f || (f === 'way' && card.dataset.s === 'way');
      card.classList.toggle('is-hidden', !ok);
    });
  }));

  /* ---------- Появление при скролле ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  $$('[data-reveal]').forEach(el => io.observe(el));
  // ступенчатые задержки внутри списков
  $$('.steps, .sell__list, .svc, .why__grid').forEach(list => {
    $$('[data-reveal]', list).forEach((el, i) => el.style.setProperty('--d', (i % 4) * 0.08 + 's'));
  });

  /* ---------- Старт ---------- */
  const ready = () => requestAnimationFrame(() => document.body.classList.add('is-ready'));
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(ready);
  setTimeout(ready, 1200);

  /* ---------- Шапка и мобильное меню ---------- */
  const hdr = $('#hdr'), burger = $('#burger'), mnav = $('#mnav'), mbar = $('#mbar');
  $$('.mnav__lanes > *, .mnav__links a, .mnav__foot').forEach((el, i) => { el.dataset.m = ''; el.style.setProperty('--i', i); });
  const setMenu = open => {
    const r = burger.getBoundingClientRect();
    mnav.style.setProperty('--mx', r.left + r.width / 2 + 'px');
    mnav.style.setProperty('--my', r.top + r.height / 2 + 'px');
    mnav.classList.toggle('is-open', open);
    mnav.setAttribute('aria-hidden', !open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('is-locked', open);
  };
  burger.addEventListener('click', () => setMenu(!mnav.classList.contains('is-open')));
  $$('a', mnav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('resize', () => { if (innerWidth > 1020 && mnav.classList.contains('is-open')) setMenu(false); });

  /* ---------- Модалка ---------- */
  const modal = $('#modal');
  const openModal = (title, kicker = 'Заявка') => {
    $('#modalTitle').textContent = title;
    $('#modalKicker').textContent = kicker;
    const f = $('form', modal); f.reset(); $('.form__ok', f).hidden = true;
    $$('.field, .check, button[type=submit]', f).forEach(el => el.hidden = false);
    modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    setTimeout(() => $('#m-name').focus(), 300);
  };
  const closeModal = () => {
    modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true');
    if (!mnav.classList.contains('is-open')) document.body.classList.remove('is-locked');
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-modal]');
    if (b) { e.preventDefault(); openModal(b.dataset.modal, b.dataset.kicker || 'Заявка'); }
    if (e.target.closest('[data-close]')) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (modal.classList.contains('is-open')) closeModal();
    else if (mnav.classList.contains('is-open')) setMenu(false);
  });
  // кнопка «Оставить заявку на подбор» — выбираем нужную вкладку в форме
  $$('a[data-type]').forEach(a => a.addEventListener('click', () => {
    const r = $('.tabs input[value="Под заказ"]'); if (r) r.checked = true;
  }));

  /* ---------- Формы: маска телефона и отправка (демо) ---------- */
  $$('.js-phone').forEach(inp => inp.addEventListener('input', () => {
    let d = inp.value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)];
    inp.value = '+7' + (p[0] ? ` (${p[0]}` : '') + (p[0].length === 3 ? ')' : '') + (p[1] ? ` ${p[1]}` : '') + (p[2] ? `-${p[2]}` : '') + (p[3] ? `-${p[3]}` : '');
  }));
  $$('.js-form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const phone = $('.js-phone', f);
    const okPhone = phone && phone.value.replace(/\D/g, '').length === 11;
    phone && phone.classList.toggle('is-err', !okPhone);
    const name = $('input[name=name]', f);
    if (name) name.classList.toggle('is-err', !name.value.trim());
    if (!okPhone || (name && !name.value.trim())) { (!okPhone ? phone : name).focus(); return; }
    // здесь будет отправка в Telegram и на почту
    $$('.field, .field-row, .check, .tabs, button[type=submit]', f).forEach(el => el.hidden = true);
    $('.form__ok', f).hidden = false;
  }));

  /* ---------- Калькулятор комиссии ---------- */
  const range = $('#price');
  const calc = () => {
    const v = +range.value, fee = Math.max(v * 0.04, 30000);
    $('#priceOut').textContent = fmt(v);
    $('#feeOut').textContent = fmt(fee);
    $('#netOut').textContent = fmt(v - fee);
    range.style.setProperty('--p', ((v - range.min) / (range.max - range.min)) * 100 + '%');
  };
  range.addEventListener('input', calc); calc();

  /* ---------- Отзывы: кнопки ---------- */
  const revs = $('#revs');
  const step = () => (revs.firstElementChild?.offsetWidth || 300) + 20;
  $('#revPrev').addEventListener('click', () => revs.scrollBy({ left: -step(), behavior: 'smooth' }));
  $('#revNext').addEventListener('click', () => revs.scrollBy({ left: step(), behavior: 'smooth' }));

  /* ---------- Активный шаг «Под заказ» ---------- */
  const stepIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-active', e.isIntersecting)), { rootMargin: '-42% 0px -42% 0px' });
  $$('.step').forEach(s => stepIO.observe(s));

  /* ---------- Активный пункт меню ---------- */
  const navLinks = $$('.nav a');
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => navIO.observe(s));

  /* ---------- Параллакс сцен главного экрана от мыши ---------- */
  if (!reduce && matchMedia('(hover: hover)').matches) {
    $$('.lane').forEach(lane => {
      const layers = $$('.dp', lane);
      lane.addEventListener('pointermove', e => {
        const r = lane.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach(l => { const d = +l.dataset.depth; l.style.transform = `translate(${-x * d}px, ${-y * d * 0.5}px)`; });
      });
      lane.addEventListener('pointerleave', () => layers.forEach(l => l.style.transform = ''));
    });
  }

  /* ---------- Всё, что зависит от скролла: один цикл rAF ---------- */
  const bar = $('.progress span');
  const ticker = $('.ticker__track');
  const yard = $('#yard'), yardTrack = $('#yardTrack'), yardBar = $('#yardBar');
  const road = $('#road'), roadSteps = $$('.road__steps li');
  const speedEls = $$('[data-speed]');
  let lastY = scrollY, tickX = 0, vel = 0, yardDist = 0;

  const sizeYard = () => {
    if (innerWidth <= 1020) { yard.style.height = ''; yardDist = 0; return; }
    yardDist = Math.max(0, yardTrack.scrollWidth - innerWidth);
    yard.style.height = innerHeight + yardDist + 'px';
  };
  sizeYard();
  addEventListener('resize', sizeYard);
  addEventListener('load', sizeYard);

  const loop = () => {
    const y = scrollY, vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    hdr.classList.toggle('is-scrolled', y > 10);
    mbar && mbar.classList.toggle('is-shown', y > vh * 0.8);

    // бегущая строка: ускоряется от скорости скролла
    vel += ((y - lastY) - vel) * 0.1;
    lastY = y;
    if (!reduce) {
      tickX -= 0.6 + Math.abs(vel) * 0.25;
      const half = ticker.scrollWidth / 2;
      if (-tickX >= half) tickX += half;
      ticker.style.transform = `translate3d(${tickX}px,0,0)`;
    }

    // параллакс элементов с data-speed
    if (!reduce) speedEls.forEach(el => {
      const host = el.closest('section, footer') || el;
      const r = host.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const c = r.top + r.height / 2 - vh / 2;
      el.style.transform = `translate3d(0, ${c * +el.dataset.speed}px, 0)`;
    });

    // площадка: горизонтальная прокрутка
    if (yardDist > 0) {
      const r = yard.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / yardDist));
      yardTrack.style.transform = `translate3d(${-p * yardDist}px,0,0)`;
      yardBar.style.transform = `scaleX(${p})`;
    }

    // дорога этапов
    const rr = road.getBoundingClientRect();
    const rp = Math.min(1, Math.max(0, (vh * 0.85 - rr.top) / (vh * 0.6)));
    road.style.setProperty('--p', rp.toFixed(3));
    roadSteps.forEach((li, i) => li.classList.toggle('is-on', rp >= i / (roadSteps.length - 1) - 0.02));

    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
