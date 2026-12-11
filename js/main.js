/* =========================================================
   ИДЕЯ ПЛЮС: interactions
   меню · шапка · появление при прокрутке · галерея · просмотр фото
   Без обработчиков scroll: всё на IntersectionObserver.
   ========================================================= */
(() => {
  'use strict';

  /* ---- Работы. Один объект = один проект (одна или несколько фотографий).

     Как добавить работу:
       1. Создайте папку assets/work-examples/<название-латиницей>/ и положите туда фото.
          Первое фото в списке станет обложкой.
       2. Уменьшите фото до ~1440-1800 px по длинной стороне (JPEG ~82%, без EXIF/GPS)
          и положите превью ~900 px в формате WebP в подпапку thumbs/ с тем же именем.
          Без превью сайт тоже работает, просто грузит полные фото.
       3. Добавьте объект в массив ниже. Новые работы ставьте наверх:
          первые 6 видны сразу, остальные открываются кнопкой «Показать ещё».

     hero: true = работа попадает в слайдшоу на первом экране; hero: 'mobile' = только на телефоне
     (для вертикальных фото, которые в горизонтальной рамке компьютера обрезаются до куска стены),
     hero: 'desktop' = только на компьютере. Лучше 4-6 слайдов на каждом экране;
     без пометок берутся первые 5 работ.
     large: большая версия первого фото (~2800 px по ширине) для слайдшоу на больших и Retina-экранах,
     называйте её <имя>-large.jpg; основное фото при этом должно быть ~1800 px.
     heroPhoto: какое фото работы показать в слайдшоу на компьютере (по умолчанию первое),
     лучше горизонтальное; heroMobile: отдельное фото для телефона, лучше вертикальное.
     Мебель должна быть в верхней половине кадра: нижнюю занимают заголовок и кнопки.
     cover: какую часть первого фото показывать на обложке карточки в галерее (CSS object-position),
     нужно для вертикальных фото: карточка на телефоне 4:3, и без этого видна только середина кадра.
     focus / focusMobile: какую часть фото держать в кадре, когда он обрезается,
     в формате CSS object-position, например '20% 50%' = ближе к левому краю.
     Поля: title и category обязательны; alt = описание фото для незрячих и поиска;
     note = необязательная подпись под названием.
     Категории фильтров собираются из поля category сами, пишите их одинаково. ---- */
  const WORKS = [
    {
      id: 'bedroom-vanity',
      focusMobile: '50% 80%',
      cover: '50% 80%',
      hero: 'mobile',
      title: 'Туалетный столик с подсветкой',
      category: 'Спальни',
      photos: ['bedroom-vanity/01.jpg'],
      alt: 'Спальня: белый подвесной туалетный столик с ящиками между зеркальными панелями со светодиодной подсветкой',
      note: 'Подвесной столик с ящиками между зеркальными панелями с подсветкой.',
    },
    {
      id: 'hallway-mirrors',
      focusMobile: '50% 58%',
      cover: '50% 56%',
      hero: 'mobile',
      title: 'Прихожая с зеркальными панелями',
      category: 'Прихожие',
      photos: ['hallway-mirrors/01.jpg'],
      alt: 'Прихожая: зеркальные панели от пола до потолка между колоннами под орех со светодиодной подсветкой и подвесная консоль',
      note: 'Зеркала между колоннами под орех, светодиодная подсветка и подвесная консоль.',
    },
    {
      id: 'bath-walnut',
      focusMobile: '50% 66%',
      cover: '50% 70%',
      hero: 'mobile',
      title: 'Санузел со шкафом под орех',
      category: 'Мебель для ванной',
      photos: ['bath-walnut/01.jpg'],
      alt: 'Санузел: шкаф под орех от пола до потолка над инсталляцией и столешница под дерево с накладной раковиной',
      note: 'Шкаф до потолка над инсталляцией и столешница под раковину в одном цвете.',
    },
    {
      id: 'kitchen-greige',
      hero: true,
      focus: '62% 50%',
      title: 'Кухня-гостиная в светлых тонах',
      category: 'Кухни',
      photos: ['kitchen-greige/01.jpg', 'kitchen-greige/02.jpg', 'kitchen-greige/03.jpg', 'kitchen-greige/04.jpg', 'kitchen-greige/05.jpg'],
      alt: 'Светлая кухня без ручек: фасады цвета грейж, фартук под мрамор, встроенная техника и чёрный холодильник, рядом обеденная зона',
      note: 'Фасады без ручек, фартук под мрамор и колонна со встроенной техникой.',
    },
    {
      id: 'bedroom-dressing',
      title: 'Спальня с гардеробом и туалетным столиком',
      category: 'Спальни',
      photos: ['bedroom-dressing/01.jpg', 'bedroom-dressing/02.jpg', 'bedroom-dressing/03.jpg'],
      alt: 'Спальня: белый шкаф до потолка, открытые полки из дерева и туалетный столик с зеркалом',
      note: 'Шкаф до потолка, открытые полки и туалетный столик в одной стене.',
    },
    {
      id: 'living-tv-desk',
      hero: true,
      title: 'Гостиная с ТВ-зоной и рабочим местом',
      category: 'Гостиные',
      photos: ['living-tv-desk/01.jpg', 'living-tv-desk/02.jpg', 'living-tv-desk/03.jpg'],
      alt: 'Гостиная: подвесная тумба под телевизор, панель из дерева, консоль-стол и стеллаж с подсветкой',
      note: 'Подвесная тумба, консоль-стол вдоль стены и стеллаж с подсветкой.',
    },
    {
      id: 'kids-attic-house',
      hero: 'desktop',
      focusMobile: '30% 50%',
      title: 'Мансардная детская с нишей-домиком',
      category: 'Детские',
      photos: ['kids-attic-house/01.jpg', 'kids-attic-house/02.jpg', 'kids-attic-house/03.jpg', 'kids-attic-house/04.jpg'],
      alt: 'Детская в мансарде: шкафы под скатом крыши, бирюзовая ниша в форме домика и открытые полки',
      note: 'Шкафы повторяют скат крыши, в центре ниша-домик с ящиками внизу.',
    },
    {
      id: 'hallway-teal',
      title: 'Прихожая цвета морской волны',
      category: 'Прихожие',
      photos: ['hallway-teal/01.jpg', 'hallway-teal/02.jpg', 'hallway-teal/03.jpg', 'hallway-teal/04.jpg'],
      alt: 'Прихожая: шкаф с филёнчатыми фасадами цвета морской волны, открытая ниша с крючками и скамья',
      note: 'Шкаф до потолка, открытая вешалка с полками и скамья из дерева.',
    },
    {
      id: 'living-media-wall',
      hero: true,
      heroMobile: 'living-media-wall/03.jpg',
      title: 'Медиастена со шпоном',
      category: 'Гостиные',
      photos: ['living-media-wall/01.jpg', 'living-media-wall/02.jpg', 'living-media-wall/03.jpg'],
      alt: 'Медиастена: тёмная реечная панель с подсветкой, шкафы под шпон с золотыми вставками и низкая тумба',
      note: 'Реечная панель с подсветкой и фасады из шпона с латунными вставками.',
    },
    {
      id: 'kids-pink-waves',
      title: 'Детская с фасадами-волнами',
      category: 'Детские',
      photos: ['kids-pink-waves/01.jpg', 'kids-pink-waves/02.jpg'],
      alt: 'Детская: белый шкаф с золотыми ручками и письменный стол с розовыми фасадами в форме волн',
      note: 'Шкаф до потолка и стол с розовыми фасадами-волнами.',
    },
    {
      id: 'room-two-desks',
      hero: 'desktop',
      heroMobile: 'room-two-desks/04.jpg',
      title: 'Шкафы, стеллажи и два рабочих места',
      category: 'Шкафы',
      photos: ['room-two-desks/01.jpg', 'room-two-desks/02.jpg', 'room-two-desks/03.jpg', 'room-two-desks/04.jpg'],
      alt: 'Комната с двумя одинаковыми рабочими зонами: столы, серо-голубые навесные шкафы, стеллажи и шкафы по краям',
      note: 'Два рабочих места, шкафы и стеллажи симметрично по обе стороны.',
    },
    {
      id: 'living-tv-wall',
      title: 'ТВ-стена с подсветкой',
      category: 'Гостиные',
      photos: ['living-tv-wall/01.jpg', 'living-tv-wall/02.jpg', 'living-tv-wall/03.jpg'],
      alt: 'Гостиная: белые шкафы во всю стену, ниша под телевизор, чёрные стеллажи и панели с подсветкой',
      note: 'Шкафы во всю стену, ниша под телевизор и световые панели.',
    },
    {
      id: 'kitchen-loft',
      title: 'Кухня в стиле лофт',
      category: 'Кухни',
      photos: ['kitchen-loft/01.jpg'],
      alt: 'Угловая кухня: фасады под дерево, тёмная стена под камень, открытые полки и винный шкаф',
      note: 'Фасады под дерево, открытые полки и винная секция.',
    },
    {
      id: 'kids-loft-bed',
      title: 'Детская с кроватью-чердаком',
      category: 'Детские',
      photos: ['kids-loft-bed/01.jpg', 'kids-loft-bed/02.jpg', 'kids-loft-bed/03.jpg'],
      alt: 'Детская: кровать-чердак с мягкими розовыми панелями, лестница с ящиками и рабочее место внизу',
      note: 'Кровать на втором ярусе, лестница-комод и место для занятий под ней.',
    },
    {
      id: 'kitchen-blue',
      title: 'Синяя кухня с филёнчатыми фасадами',
      category: 'Кухни',
      photos: ['kitchen-blue/01.jpg', 'kitchen-blue/02.jpg'],
      alt: 'Угловая кухня с синими филёнчатыми фасадами, витринами со стеклом и светлой столешницей',
    },
    {
      id: 'living-display-grey',
      title: 'Графитовая витрина с дровником',
      category: 'Гостиные',
      photos: ['living-display-grey/01.jpg', 'living-display-grey/02.jpg'],
      alt: 'Графитовый шкаф-витрина со стеклянными дверцами и нишей для дров',
    },
    {
      id: 'wardrobe-desk-grey',
      title: 'Шкаф во всю стену и рабочее место',
      category: 'Шкафы',
      photos: ['wardrobe-desk-grey/01.jpg', 'wardrobe-desk-grey/02.jpg', 'wardrobe-desk-grey/03.jpg'],
      alt: 'Светло-серый шкаф во всю стену с длинными ручками и рабочий стол с полками рядом',
      note: 'Шкаф во всю стену, внутри полки и ящики, рядом стол с полками.',
    },
    {
      id: 'living-fireplace',
      title: 'Стена с камином и витринами',
      category: 'Гостиные',
      photos: ['living-fireplace/01.jpg', 'living-fireplace/02.jpg'],
      alt: 'Белая стена в гостиной: электрокамин в нижнем ряду, стеклянные витрины с подсветкой по бокам',
      note: 'Электрокамин, витрины с подсветкой и закрытые тумбы.',
    },
    {
      id: 'hallway-wood-bench',
      title: 'Прихожая со скамьёй',
      category: 'Прихожие',
      photos: ['hallway-wood-bench/01.jpg'],
      alt: 'Прихожая: панель под дерево с крючками, мягкая скамья и белый шкаф до потолка',
    },
    {
      id: 'wardrobe-wood',
      title: 'Встроенный шкаф под орех',
      category: 'Шкафы',
      photos: ['wardrobe-wood/01.jpg'],
      alt: 'Встроенный шкаф от пола до потолка с фасадами под орех',
    },
  ];

  const PHOTO_DIR = 'assets/work-examples/';
  const FIRST_BATCH = 6;     // сколько работ видно сразу
  const BATCH = 6;           // сколько добавляет «Показать ещё»
  const FILTERS_FROM = 6;    // фильтры появляются, когда работ столько или больше

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const hasIO = 'IntersectionObserver' in window;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // текущий раздел страницы: обновляется наблюдателем ниже, читается меню
  let currentSection = 'hero';

  /* ---------- мобильное меню ---------- */
  (() => {
    const burger = $('#burger');
    const menu = $('#menu');
    if (!burger || !menu) return;
    const links = $$('a', menu);
    const focusables = $$('a, button', menu);   // ссылки и переключатель темы
    let lastFocus = null;
    const isOpen = () => document.body.classList.contains('menu-open');

    function open() {
      lastFocus = document.activeElement;
      links.forEach((a) => a.classList.toggle('is-current', a.dataset.section === currentSection));
      document.body.classList.add('menu-open');
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Закрыть меню');
      menu.setAttribute('aria-hidden', 'false');
      menu.removeAttribute('inert');
      document.addEventListener('keydown', onKey);
    }
    function close(restore = true) {
      document.body.classList.remove('menu-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Открыть меню');
      menu.setAttribute('aria-hidden', 'true');
      menu.setAttribute('inert', '');
      document.removeEventListener('keydown', onKey);
      if (restore && lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab') return;
      const f = [burger, ...focusables];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    burger.addEventListener('click', () => (isOpen() ? close() : open()));
    links.forEach((a) => a.addEventListener('click', () => close(false)));
    // меню только для мобильной ширины: при развороте на десктоп закрываем
    window.matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches && isOpen()) close(false); });
  })();

  /* ---------- ссылки на контакты ведут к карточке, а не к фото ----------
     На телефоне фото стоит над карточкой, и переход к началу раздела показывал только его.
     Считаем позицию по offsetTop: он не зависит от сдвига анимации появления. */
  (() => {
    const card = $('.contacts__glass');
    if (!card) return;
    const phone = window.matchMedia('(max-width: 860px)');
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href="#contacts"]');
      if (!a || !phone.matches || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      let y = 0;
      for (let el = card; el; el = el.offsetParent) y += el.offsetTop;
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      window.scrollTo({ top: Math.max(0, y - pad), behavior: reduceMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#contacts');
    });
  })();

  /* ---------- тема: системная (по умолчанию), светлая или тёмная ----------
     Выбор хранится в localStorage; до загрузки скрипта его применяет код в <head>.
     «Системная» = атрибута data-theme нет, CSS берёт тему из prefers-color-scheme. */
  (() => {
    const root = document.documentElement;
    const ORDER = ['system', 'light', 'dark'];
    const NAMES = { system: 'как в системе', light: 'светлая', dark: 'тёмная' };
    const ICONS = { system: '#i-monitor', light: '#i-sun', dark: '#i-moon' };
    const cycleBtn = $('#theme-cycle');
    const segBtns = $$('[data-theme-set]');
    const seg = $('.theme-switch');
    // цвет панели браузера: в системном режиме у каждой meta своё media, при выборе обе получают цвет темы
    const metas = $$('meta[name="theme-color"]');
    metas.forEach((m) => { m.dataset.auto = m.content; });
    const BAR = { light: '#EDEFEF', dark: '#0F1112' };

    function apply(theme, save) {
      if (theme === 'system') delete root.dataset.theme;
      else root.dataset.theme = theme;
      if (save) {
        try {
          if (theme === 'system') localStorage.removeItem('theme');
          else localStorage.setItem('theme', theme);
        } catch (_) { /* приватный режим: тема просто не запомнится */ }
      }
      metas.forEach((m) => { m.content = theme === 'system' ? m.dataset.auto : BAR[theme]; });
      segBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === theme)));
      if (seg) seg.style.setProperty('--idx', ORDER.indexOf(theme));
      if (cycleBtn) {
        const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
        $('use', cycleBtn).setAttribute('href', ICONS[theme]);
        cycleBtn.setAttribute('aria-label', `Тема: ${NAMES[theme]}. Переключить: ${NAMES[next]}`);
        cycleBtn.title = `Тема: ${NAMES[theme]}`;
      }
    }

    const current = () => root.dataset.theme || 'system';
    const darkMQ = window.matchMedia('(prefers-color-scheme: dark)');
    const looks = (theme) => (theme === 'system' ? (darkMQ.matches ? 'dark' : 'light') : theme);

    // новая тема раскрывается кругом из центра нажатой кнопки (View Transitions);
    // если внешне ничего не меняется (например, «системная» и так светлая), просто переключаем
    function switchTo(theme, from) {
      if (theme === current()) return;
      const visible = looks(theme) !== looks(current());
      if (!visible || !document.startViewTransition || reduceMotion) { apply(theme, true); return; }
      const r = from.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.classList.add('theme-anim');
      const vt = document.startViewTransition(() => apply(theme, true));
      vt.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
        );
      }).catch(() => {});
      vt.finished.finally(() => root.classList.remove('theme-anim'));
    }

    if (cycleBtn) {
      cycleBtn.addEventListener('click', () => {
        switchTo(ORDER[(ORDER.indexOf(current()) + 1) % ORDER.length], cycleBtn);
        if (!reduceMotion) { cycleBtn.classList.remove('is-turning'); void cycleBtn.offsetWidth; cycleBtn.classList.add('is-turning'); }
      });
    }
    segBtns.forEach((b) => b.addEventListener('click', () => switchTo(b.dataset.themeSet, b)));
    apply(current(), false);
    if (seg) requestAnimationFrame(() => seg.classList.add('is-ready'));
  })();

  /* ---------- шапка получает фон, как только страница сдвинулась ---------- */
  const nav = $('#nav');
  const sentinel = $('#top-sentinel');
  if (nav && sentinel && hasIO) {
    new IntersectionObserver(([e]) => nav.classList.toggle('is-scrolled', !e.isIntersecting)).observe(sentinel);
  }

  /* ---------- масштаб: щипок разрешён только в просмотре фото ----------
     Android и Chrome слушаются touch-action из CSS. Safari на iPhone игнорирует запрет масштаба
     в meta viewport, поэтому жест щипка гасим здесь, если он начался не в открытом просмотре фото. */
  const inLightbox = (t) => !!(t && t.closest && t.closest('.lightbox.is-open'));
  ['gesturestart', 'gesturechange'].forEach((type) => {
    document.addEventListener(type, (e) => { if (!inLightbox(e.target)) e.preventDefault(); }, { passive: false });
  });
  // после закрытия просмотра возвращаем страницу к обычному масштабу: иначе она осталась бы
  // увеличенной, а уменьшить её щипком уже нельзя. Временный maximum-scale сбрасывает зум
  const viewportMeta = $('meta[name="viewport"]');
  function resetZoom() {
    if (!viewportMeta || !window.visualViewport || window.visualViewport.scale <= 1.01) return;
    const base = viewportMeta.getAttribute('content');
    viewportMeta.setAttribute('content', base + ', maximum-scale=1');
    setTimeout(() => viewportMeta.setAttribute('content', base), 400);
  }

  /* ---------- FAQ: плавное раскрытие и скрытие ответа во всех браузерах ---------- */
  $$('.qa').forEach((qa) => {
    const summary = $('summary', qa);
    const body = $('p', qa);
    if (!summary || !body) return;
    let anim = null;
    summary.addEventListener('click', (e) => {
      if (reduceMotion) return;
      e.preventDefault();
      const closing = qa.open && !qa.classList.contains('is-closing');
      // текущая высота: если ответ ещё в движении, продолжаем с того места, где он сейчас
      const current = qa.open ? body.getBoundingClientRect().height : 0;
      if (anim) { anim.cancel(); anim = null; }
      qa.open = true;
      const pad = getComputedStyle(body).paddingBottom;
      const full = body.scrollHeight;
      qa.classList.toggle('is-closing', closing);
      body.style.overflow = 'hidden';
      anim = body.animate(
        closing
          ? [{ height: current + 'px', paddingBottom: pad, opacity: 1 }, { height: '0px', paddingBottom: '0px', opacity: 0 }]
          : [{ height: current + 'px', paddingBottom: current ? pad : '0px', opacity: current ? 1 : 0 }, { height: full + 'px', paddingBottom: pad, opacity: 1 }],
        { duration: closing ? 300 : 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      );
      anim.onfinish = () => {
        anim = null;
        body.style.overflow = '';
        if (closing) { qa.open = false; qa.classList.remove('is-closing'); }
      };
    });
  });

  /* ---------- кнопка звонка: скрыта в hero и у подвала; по нажатию раскрывает выбор, кому позвонить ---------- */
  (() => {
    const fab = $('#fab');
    if (!fab) return;
    const btn = $('.fab', fab);
    const scrim = $('#fab-scrim');
    const setOpen = (open) => {
      fab.classList.toggle('is-open', open);
      if (scrim) scrim.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Закрыть выбор' : 'Позвонить: выбрать, кому');
    };
    btn.addEventListener('click', () => setOpen(!fab.classList.contains('is-open')));
    if (scrim) scrim.addEventListener('click', () => setOpen(false));
    $$('a.fab__item', fab).forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && fab.classList.contains('is-open')) { setOpen(false); btn.focus(); }
    });
    if (!hasIO) { fab.classList.add('is-visible'); return; }
    const state = { hero: true, footer: false, contacts: false };
    const HIDDEN = { opacity: 0, transform: 'translateY(12px) scale(0.92)' };
    const SHOWN = { opacity: 1, transform: 'none' };
    let shown = false;
    let fabAnim = null;
    const update = () => {
      const show = !state.hero && !state.footer && !state.contacts;
      if (!show) setOpen(false);
      if (show === shown) return;
      shown = show;
      // анимация от текущего положения: быстрый вход-выход из зоны не даёт рывка
      const from = fabAnim ? getComputedStyle(fab) : null;
      const start = from ? { opacity: from.opacity, transform: from.transform === 'none' ? 'none' : from.transform } : (show ? HIDDEN : SHOWN);
      if (fabAnim) fabAnim.cancel();
      fab.classList.toggle('is-visible', show);
      if (reduceMotion) { fabAnim = null; return; }
      fabAnim = fab.animate([start, show ? SHOWN : HIDDEN], {
        duration: show ? 340 : 220,
        easing: show ? 'cubic-bezier(0.16, 1, 0.3, 1)' : 'cubic-bezier(0.4, 0, 1, 1)',
      });
      fabAnim.onfinish = () => { fabAnim = null; };
    };
    const watch = (el, key) => el && new IntersectionObserver(([e]) => { state[key] = e.isIntersecting; update(); }).observe(el);
    watch($('#hero'), 'hero');
    watch($('.footer'), 'footer');
    // в блоке контактов телефоны уже на экране: кнопка звонка там лишняя и перекрывает карточку
    watch($('.contacts__glass'), 'contacts');
  })();

  /* ---------- появление при прокрутке ---------- */
  const revealIO = hasIO
    ? new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        revealIO.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' })
    : null;
  const observeReveal = (el) => (revealIO ? revealIO.observe(el) : el.classList.add('is-in'));
  $$('.reveal').forEach(observeReveal);

  // шаги процесса: заливка едет по линии, значки загораются по очереди
  const steps = $('#steps');
  if (steps) {
    $$('.step', steps).forEach((st, i) => st.style.setProperty('--i', i));
    if (hasIO) {
      const stepsIO = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { steps.classList.add('is-in'); stepsIO.disconnect(); }
      }, { threshold: 0.35 });
      stepsIO.observe(steps);
    } else steps.classList.add('is-in');
  }

  /* ---------- услуги: панель показывает фото пункта под курсором (или нажатого) ---------- */
  (() => {
    const items = $$('.svc-grid .svc');
    if (!items.length) return;
    const activate = (it) => items.forEach((x) => x.classList.toggle('is-active', x === it));
    items.forEach((it) => {
      it.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') activate(it); });
      it.addEventListener('click', () => activate(it));
    });
    activate(items[0]);
  })();

  /* ---------- факты в «О нас»: цифры считаются вверх за 1.8 с ---------- */
  const counters = $$('[data-count]');
  if (counters.length && hasIO && !reduceMotion) {
    counters.forEach((el) => { el.textContent = '0'; });
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        countIO.unobserve(e.target);
        const el = e.target, to = +el.dataset.count, t0 = performance.now() + 200;
        const tick = (now) => {
          const p = Math.min(1, Math.max(0, (now - t0) / 1800));
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => countIO.observe(el));
  }

  /* ---------- текущий раздел: подсветка пункта в шапке ---------- */
  if (hasIO) {
    const navLinks = $$('.nav__links a');
    const byId = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const secIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        currentSection = e.target.id;
        navLinks.forEach((a) => a.classList.toggle('is-current', a === byId.get(e.target.id)));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((sec) => secIO.observe(sec));
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }


  /* ========================================================
     ГАЛЕРЕЯ: группы «большая + две поменьше», стороны чередуются;
     первые FIRST_BATCH работ сразу, остальные по кнопке
     ======================================================== */
  const photoUrl = (p) => PHOTO_DIR + p;
  // превью: <папка>/thumbs/<имя>.webp (делает tools/prepare-photos.py); если его нет, берём оригинал
  const thumbUrl = (p) => PHOTO_DIR + p.replace(/([^/]+)\.\w+$/, 'thumbs/$1.webp');

  const grid = $('#works-grid');
  const filtersEl = $('#works-filters');
  const moreWrap = $('#works-more');
  const moreBtn = $('#works-more-btn');
  const moreNote = $('#works-more-note');
  let activeCategory = 'Все';
  let shownCount = FIRST_BATCH;
  const cardsById = new Map();

  // фото проявляется, когда карточка в экране и снимок загружен
  const showIO = hasIO && !reduceMotion
    ? new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const card = e.target;
        showIO.unobserve(card);
        const img = $('img', card);
        const show = () => card.classList.add('is-shown');
        if (img.complete && img.naturalWidth) show();
        else {
          img.addEventListener('load', show, { once: true });
          img.addEventListener('error', show, { once: true });
        }
      });
    }, { threshold: 0.15 })
    : null;

  WORKS.forEach((w) => {
    const count = w.photos.length;
    const card = document.createElement('article');
    card.className = 'work';
    card.hidden = true;
    card.innerHTML = `
      <button class="work__frame" type="button" aria-label="Открыть фото: ${escapeHtml(w.title)}">
        <img src="${thumbUrl(w.photos[0])}" alt="${escapeHtml(w.alt || w.title)}" loading="lazy" decoding="async"${w.cover ? ` style="object-position: ${escapeHtml(w.cover)}"` : ''}>
      </button>
      <div class="work__cap">
        <h3 class="work__title">${escapeHtml(w.title)}</h3>
        <span class="work__cat">${escapeHtml(w.category)}${count > 1 ? `, ${count} фото` : ''}</span>
      </div>
      ${w.note ? `<p class="work__note">${escapeHtml(w.note)}</p>` : ''}`;
    const img = $('img', card);
    // превью ещё не сделано: один раз переключаемся на оригинал
    img.addEventListener('error', () => { if (img.src.includes('/thumbs/')) img.src = photoUrl(w.photos[0]); }, { once: true });
    $('.work__frame', card).addEventListener('click', () => {
      const list = filtered();
      Lightbox.open(list, list.indexOf(w));
    });
    grid.appendChild(card);
    cardsById.set(w.id, card);
  });

  // перестроение без View Transitions (они блокируют нажатия на время анимации):
  // карточки, которые остаются, переезжают со старого места (FLIP), новые поднимаются по очереди
  // (класс is-new из renderWorks). Повторное нажатие посреди анимации продолжает движение
  // с текущего положения: замер берётся до отмены предыдущих анимаций
  const flips = new Map();
  function relayout(update) {
    if (reduceMotion) { update(); return; }
    const before = new Map();
    cardsById.forEach((card, id) => { if (!card.hidden) before.set(id, card.getBoundingClientRect()); });
    flips.forEach((a) => a.cancel());
    flips.clear();
    update();
    cardsById.forEach((card, id) => {
      const a = before.get(id);
      if (card.hidden || !a) return;
      const b = card.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      flips.set(id, card.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        { duration: 560, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      ));
    });
  }

  const filtered = () => (activeCategory === 'Все' ? WORKS : WORKS.filter((w) => w.category === activeCategory));

  if (WORKS.length >= FILTERS_FROM) {
    const counts = new Map();
    WORKS.forEach((w) => counts.set(w.category, (counts.get(w.category) || 0) + 1));
    [['Все', WORKS.length], ...counts].forEach(([cat, n]) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'pill';
      chip.dataset.category = cat;
      chip.setAttribute('aria-pressed', String(cat === activeCategory));
      chip.innerHTML = `${escapeHtml(cat)}<span class="pill__count">${n}</span>`;
      chip.addEventListener('click', () => {
        if (cat === activeCategory) return;
        activeCategory = cat;
        shownCount = FIRST_BATCH;
        $$('.pill', filtersEl).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.category === cat)));
        relayout(() => renderWorks(true));
      });
      filtersEl.appendChild(chip);
    });
    filtersEl.hidden = false;
  }

  if (moreBtn) {
    moreBtn.addEventListener('click', () => {
      const from = shownCount;
      shownCount += BATCH;
      relayout(() => renderWorks(true));
      // фокус на первую новую работу, чтобы с клавиатуры не возвращаться к началу
      const first = filtered()[from];
      if (first) $('.work__frame', cardsById.get(first.id)).focus({ preventScroll: true });
    });
  }

  // раскладка по показанным работам: полные тройки = большая + две малые,
  // хвост из одной работы = во всю ширину, из двух = пополам.
  // animate: работы, которых раньше не было на экране, поднимаются по очереди
  // (после фильтра и «Показать ещё»; при первой отрисовке не анимируем)
  function renderWorks(animate = false) {
    const added = [];
    const list = filtered();
    const shown = list.slice(0, shownCount);
    const fullGroups = Math.floor(shown.length / 3);
    const tail = shown.length - fullGroups * 3;

    const wasVisible = new Set(WORKS.filter((w) => !cardsById.get(w.id).hidden).map((w) => w.id));
    WORKS.forEach((w) => { cardsById.get(w.id).hidden = !shown.includes(w); });
    let newIndex = 0;
    shown.forEach((w, i) => {
      const card = cardsById.get(w.id);
      const group = Math.floor(i / 3);
      card.classList.remove('work--big', 'work--small', 'work--wide', 'work--half', 'is-flip', 'is-new');
      if (group < fullGroups) {
        card.classList.add(i % 3 === 0 ? 'work--big' : 'work--small');
        card.classList.toggle('is-flip', group % 2 === 1);
      } else {
        card.classList.add(tail === 1 ? 'work--wide' : 'work--half');
      }
      if (!wasVisible.has(w.id)) {
        added.push(w.id);
        // карточка появляется вместе с фото: не ждём, пока наблюдатель проявит снимок
        if (wasVisible.size) card.classList.add('is-shown');
        if (animate && !reduceMotion) {
          card.style.setProperty('--d', newIndex++ * 70 + 'ms');
          void card.offsetWidth;
          card.classList.add('is-new');
        }
      }
      if (!card.dataset.watched) {
        card.dataset.watched = '1';
        if (showIO) showIO.observe(card); else card.classList.add('is-shown');
      }
    });

    if (moreWrap) {
      const left = list.length - shown.length;
      moreWrap.hidden = left <= 0;
      if (left > 0) {
        const next = Math.min(BATCH, left);
        moreBtn.textContent = `Показать ещё ${next}`;
        moreNote.textContent = `Показано ${shown.length} из ${list.length}`;
      }
    }
    return added;
  }
  renderWorks();

  /* ========================================================
     LIGHTBOX: все фото всех работ подряд, свайп и стрелки
     ======================================================== */
  const Lightbox = (() => {
    const el = $('#lightbox');
    const track = $('#lb-track');
    const viewport = $('.lightbox__viewport', el);
    const titleEl = $('#lb-title');
    const typeEl = $('#lb-type');
    const counterEl = $('#lb-counter');
    const prevBtn = $('.lightbox__nav--prev', el);
    const nextBtn = $('.lightbox__nav--next', el);
    const closeBtn = $('.lightbox__bar [data-close]', el);

    let slides = [];   // { work, workIndex, photo, photoIndex }
    let works = [];
    let index = 0;
    let lastFocus = null;

    // в каждом слайде два слоя: превью (уже в кэше после сетки, видно сразу)
    // и полное фото, которое проявляется поверх, как только загрузится
    function buildSlides() {
      track.innerHTML = '';
      slides.forEach((s) => {
        const slide = document.createElement('div');
        slide.className = 'lightbox__slide';
        const n = s.work.photos.length;
        slide.innerHTML = `
          <div class="lightbox__pic">
            <img class="lightbox__thumb" alt="" draggable="false" decoding="async">
            <img class="lightbox__full" alt="${escapeHtml((s.work.alt || s.work.title) + (n > 1 ? `, фото ${s.photoIndex + 1} из ${n}` : ''))}" draggable="false" decoding="async">
          </div>`;
        const thumb = $('.lightbox__thumb', slide);
        const full = $('.lightbox__full', slide);
        thumb.dataset.src = thumbUrl(s.photo);
        full.dataset.src = photoUrl(s.photo);
        thumb.addEventListener('error', () => { thumb.hidden = true; }, { once: true });
        full.addEventListener('load', () => full.classList.add('is-loaded'), { once: true });
        track.appendChild(slide);
      });
    }

    function loadAround(i) {
      [i - 1, i, i + 1, i + 2].forEach((n) => {
        if (n < 0 || n >= slides.length) return;
        $$('img', track.children[n]).forEach((img) => { if (!img.src && img.dataset.src) img.src = img.dataset.src; });
      });
    }

    function render(animate) {
      const s = slides[index];
      const n = s.work.photos.length;
      track.classList.toggle('is-animating', !!animate);
      track.style.transform = `translateX(${-index * 100}%)`;
      titleEl.textContent = s.work.title;
      typeEl.textContent = s.work.category + (n > 1 ? `, фото ${s.photoIndex + 1} из ${n}` : '');
      counterEl.textContent = works.length > 1 ? `Работа ${s.workIndex + 1} из ${works.length}` : '';
      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === slides.length - 1;
      loadAround(index);
    }

    const go = (i) => { index = Math.max(0, Math.min(slides.length - 1, i)); render(true); };
    const next = () => go(index + 1);
    const prev = () => go(index - 1);

    function open(list, workIndex) {
      works = list;
      slides = list.flatMap((work, wi) => work.photos.map((photo, pi) => ({ work, workIndex: wi, photo, photoIndex: pi })));
      index = Math.max(0, slides.findIndex((s) => s.workIndex === workIndex));
      lastFocus = document.activeElement;
      buildSlides();
      render(false);
      el.hidden = false;
      document.body.classList.add('is-locked');
      void el.offsetWidth;
      el.classList.add('is-open');
      requestAnimationFrame(() => closeBtn.focus());
      document.addEventListener('keydown', onKey);
    }

    function finishClose() {
      if (el.hidden) return;
      el.hidden = true;
      document.body.classList.remove('is-locked');
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    function close() {
      if (!el.classList.contains('is-open')) return;
      document.removeEventListener('keydown', onKey);
      el.classList.remove('is-open');
      resetZoom();
      setTimeout(finishClose, reduceMotion ? 0 : 280);
    }

    function onKey(e) {
      if (e.key === 'Escape') return close();
      if (e.key === 'ArrowRight') return next();
      if (e.key === 'ArrowLeft') return prev();
      if (e.key === 'Tab') {
        const f = $$('button:not([disabled])', el).filter((b) => b.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    /* ----- свайп ----- */
    let dragging = false, startX = 0, startY = 0, dx = 0, locked = null, pid = null;
    viewport.addEventListener('pointerdown', (e) => {
      if (slides.length < 2) return;
      dragging = true; locked = null; dx = 0;
      startX = e.clientX; startY = e.clientY; pid = e.pointerId;
      track.classList.remove('is-animating');
    });
    viewport.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const mx = e.clientX - startX;
      const my = e.clientY - startY;
      if (locked === null) {
        if (Math.abs(mx) < 6 && Math.abs(my) < 6) return;
        locked = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
        if (locked === 'x') { try { viewport.setPointerCapture(pid); } catch (_) {} }
      }
      if (locked !== 'x') return;
      e.preventDefault();
      dx = mx;
      if ((index === 0 && dx > 0) || (index === slides.length - 1 && dx < 0)) dx *= 0.32;
      track.style.transform = `translateX(${-index * 100 + (dx / viewport.clientWidth) * 100}%)`;
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      if (locked === 'x') {
        const threshold = viewport.clientWidth * 0.18;
        if (dx <= -threshold) index = Math.min(slides.length - 1, index + 1);
        else if (dx >= threshold) index = Math.max(0, index - 1);
        render(true);
      }
      locked = null; dx = 0;
    }
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);
    $$('[data-close]', el).forEach((b) => b.addEventListener('click', close));

    return { open };
  })();

  /* ========================================================
     HERO: слайдшоу работ. Время показа задаёт CSS-анимация полоски
     прогресса (её конец переключает слайд), поэтому пауза = пауза анимации.
     ======================================================== */
  (() => {
    const hero = $('#hero');
    const slidesEl = $('#hero-slides');
    if (!hero || !slidesEl) return;
    const SLIDE_MS = 5000;
    // ширина фото на экране: на телефоне квадрат (фото 4:3 шире блока), на десктопе во всю ширину
    const HERO_SIZES = '(max-width: 860px) 70vw, 100vw';
    // hero: 'mobile' = работа в слайдах только на телефоне: вертикальный кадр на весь экран там идеален,
    // а в горизонтальную рамку компьютера попадал бы только кусок стены
    const onPhone = window.matchMedia('(max-width: 860px)').matches;
    const inHero = (w) => w.hero === true || (w.hero === 'mobile' && onPhone) || (w.hero === 'desktop' && !onPhone);
    const list = WORKS.some(inHero) ? WORKS.filter(inHero) : WORKS.slice(0, 5);
    if (list.length < 2) return;

    const bar = $('.hero__bar', hero);
    const progress = $('#hero-progress');
    const capTitle = $('#hero-caption-title');
    const capCat = $('#hero-caption-cat');
    const count = $('#hero-count');
    const pauseBtn = $('#hero-pause');
    hero.style.setProperty('--slide-ms', SLIDE_MS + 'ms');

    // слайды: первый уже есть в HTML (если совпадает), остальные создаём, фото грузим по мере надобности
    const first = $('.hero__slide', slidesEl);
    const slides = list.map((w, i) => {
      // первый слайд уже лежит в HTML: на телефоне там свой кадр (data-id-mobile, <picture>)
      const firstId = first && ((onPhone && first.dataset.idMobile) || first.dataset.id);
      if (i === 0 && first && firstId === w.id) {
        first.dataset.id = w.id;
        $('img', first).alt = w.alt || w.title;
        return first;
      }
      const fig = document.createElement('figure');
      fig.className = 'hero__slide';
      fig.dataset.id = w.id;
      const img = document.createElement('img');
      img.alt = w.alt || w.title;
      img.decoding = 'async';
      // только полное фото (превью 900 px на весь экран мылятся); большая версия для больших экранов
      img.dataset.src = photoUrl(w.heroPhoto || w.photos[0]);
      if (w.large) img.dataset.srcset = `${photoUrl(w.photos[0])} 1800w, ${photoUrl(w.large)} 2800w`;
      // кадрирование: на компьютере и на телефоне своя точка фокуса (CSS берёт --fx / --fxm)
      if (w.focus) img.style.setProperty('--fx', w.focus);
      if (w.focusMobile) img.style.setProperty('--fxm', w.focusMobile);
      if (w.heroMobile) {
        // на телефоне кадр вертикальный: отдельное фото, чтобы мебель не обрезалась до узкой полосы
        const pic = document.createElement('picture');
        const src = document.createElement('source');
        src.media = '(max-width: 860px)';
        src.dataset.srcset = photoUrl(w.heroMobile);
        pic.append(src, img);
        fig.appendChild(pic);
      } else {
        fig.appendChild(img);
      }
      return fig;
    });
    if (first && !slides.includes(first)) first.remove();
    slides.forEach((sl) => { if (!sl.isConnected) slidesEl.appendChild(sl); });
    const load = (i) => {
      const img = $('img', slides[i]);
      const src = $('source', slides[i]);
      if (src && src.dataset.srcset && !src.srcset) src.srcset = src.dataset.srcset;
      if (img.dataset.src && !img.getAttribute('src')) {
        if (img.dataset.srcset) { img.sizes = HERO_SIZES; img.srcset = img.dataset.srcset; }
        img.src = img.dataset.src;
      }
    };

    const segs = list.map((w, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hero__seg';
      b.setAttribute('aria-label', `Фото ${i + 1}: ${w.title}`);
      b.innerHTML = '<span></span>';
      b.addEventListener('click', () => go(i));
      progress.appendChild(b);
      return b;
    });

    let index = 0;
    let stopped = reduceMotion;   // пользователь нажал паузу (или просит меньше движения)
    // временная пауза, незаметная пользователю: вкладка в фоне или hero ушёл с экрана.
    // Курсор и фокус паузу не ставят: иначе после нажатия «плей» показ тут же снова вставал
    const away = { tab: false, screen: false };
    let held = false;

    function go(i) {
      index = (i + list.length) % list.length;
      load(index);
      load((index + 1) % list.length);   // следующее фото заранее
      slides.forEach((sl, k) => {
        sl.classList.toggle('is-current', k === index);
        sl.setAttribute('aria-hidden', String(k !== index));
      });
      segs.forEach((b, k) => {
        b.classList.toggle('is-done', k < index);
        b.classList.remove('is-current');
        b.setAttribute('aria-current', String(k === index));
      });
      void segs[index].offsetWidth;   // перезапуск анимации полоски
      segs[index].classList.add('is-current');
      if (stopped) segs[index].classList.add('is-done');
      capTitle.textContent = list[index].title;
      capCat.textContent = list[index].category;
      count.textContent = `${index + 1} / ${list.length}`;
    }

    const sync = () => { held = away.tab || away.screen; hero.classList.toggle('is-paused', stopped || held); };
    progress.addEventListener('animationend', () => { if (!stopped && !held) go(index + 1); });

    pauseBtn.addEventListener('click', () => {
      stopped = !stopped;
      hero.classList.toggle('is-stopped', stopped);
      pauseBtn.setAttribute('aria-label', stopped ? 'Запустить смену фото' : 'Остановить смену фото');
      $('#hero-caption').setAttribute('aria-live', stopped ? 'polite' : 'off');
      go(index);
      sync();
    });
    hero.classList.toggle('is-stopped', stopped);
    if (stopped) pauseBtn.setAttribute('aria-label', 'Запустить смену фото');

    const stage = $('#hero-stage');
    document.addEventListener('visibilitychange', () => { away.tab = document.hidden; sync(); });
    if (hasIO) new IntersectionObserver(([e]) => { away.screen = !e.isIntersecting; sync(); }, { threshold: 0.2 }).observe(hero);

    // свайп по фото на телефоне
    let sx = 0, sy = 0, swiping = false;
    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || e.target.closest('a, button')) return;
      swiping = true; sx = e.clientX; sy = e.clientY;
    });
    stage.addEventListener('pointerup', (e) => {
      if (!swiping) return;
      swiping = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index + (dx < 0 ? 1 : -1));
    });
    stage.addEventListener('pointercancel', () => { swiping = false; });

    // подпись открывает работу в просмотре
    $('#hero-caption').addEventListener('click', () => Lightbox.open(WORKS, WORKS.indexOf(list[index])));

    bar.hidden = false;
    go(0);
    sync();
  })();
})();
