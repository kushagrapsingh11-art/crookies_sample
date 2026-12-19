/* ============================================================
   Crookie Co. — quiet motion
   One scroll pass. Layout is measured on load/resize only.
   ============================================================ */
(() => {
  'use strict';

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

  /* Original Crookie Co. counter data */
  const MENU = [
    { t: 'Cookies', s: 'Single or combo of 2', g: [
      ['', [['Classic choco chip treat', '79 / 139'], ['Deep dark chocolate', '99 / 159'], ['Red velvet dream', '89 / 159'], ['Choco pista bliss', '119 / 199'], ['Nutella choco', '109 / 179'], ['Biscoff affair', '89 / 149'], ['Dark Oreo dream', '99 / 159'], ['Cookie with ice cream', '199']]]
    ]},
    { t: 'Cookie tins', s: 'Mini or regular', g: [
      ['', [['Chip dip', '129 / 229'], ['Midnight choco', '149 / 249'], ['Velvet treat', '159 / 259'], ['Choco pista bliss', '169 / 269'], ['Nutella melt', '199 / 299'], ['Dark Oreo dream', '149 / 249'], ['Biscoff affair', '139 / 239']]]
    ]},
    { t: 'Croissants', s: 'Butter, stuffed and spiralled', g: [
      ['Croissants and sandwiches', [['Butter croissant', '99'], ['Nutella croissant', '249'], ['Paneer tikka croissant sandwich', '299'], ['Peri peri paneer croissant sandwich', '329'], ['Aloo crunch croissant sandwich', '219'], ['Peri peri aloo crunch croissant sandwich', '259'], ['Rainbow lava cheese croissant', '249'], ['Mozzarella pull croissant', '199'], ['Garlic croissant sticks', '149', '5 pieces']]],
      ['Spiral croissants', [['Dark chocolate', '225'], ['Chocochip', '175'], ['Pistachio', '185'], ['Nutella', '250'], ['Red velvet', '215'], ['Rainbow lava', '225']]]
    ]},
    { t: 'Korean buns', s: 'Soft, creamy, cheesy', g: [
      ['', [['Creamy classic bun', '139'], ['Korean spice cheese bun', '149'], ['Pizza creamy cheese bun', '165'], ['Pizza spice cream cheese bun', '175']]]
    ]},
    { t: 'Coffee', s: 'Hot, iced and cold', g: [
      ['Hot and iced', [['Espresso', '110'], ['Cappuccino', '125 / 160'], ['Americano', '100 / 135'], ['Café latte', '135 / 175', 'Caramel or hazelnut +30'], ['Café mocha', '155 / 190'], ['Iced Americano', '110'], ['Iced latte', '175', 'Caramel or hazelnut +30'], ['Iced mocha', '190']]],
      ['Cold coffee', [['Classic cold coffee', '155', 'Caramel or hazelnut +30'], ['Cold coffee with ice cream', '180'], ['Chocochip cold coffee', '185'], ['Affogato', '145'], ['Cookie affogato', '250', 'With the cookie of your choice']]]
    ]},
    { t: 'Drinks', s: 'Chocolate, coolers and ruby', g: [
      ['Chocolate', [['Cold coco', '129'], ['Hot chocolate', '199 / 249']]],
      ['Coolers', [['Zombie mojito', '149'], ['Sleepy girl', '129'], ['Blue lagoon', '129'], ['Rose lemonade', '159']]],
      ['Ruby drinks', [['Iced ruby latte', '249'], ['Ruby café latte', '299'], ['Ruby rose', '329'], ['Ruby affair', '249'], ['Ruby mocha', '259']]]
    ]}
  ];

  /* navigation */
  const nav = $('#nav');
  const burger = $('#burger');
  const links = $('#navLinks');

  const setMenu = (open) => {
    links.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* reveals */
  const rises = $$('.rise');
  if ('IntersectionObserver' in window && !RM) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    rises.forEach((el, i) => { el.style.setProperty('--d', i % 4); io.observe(el); });
  } else rises.forEach((el) => el.classList.add('in'));

  /* gallery: uncover photos like a tray being set down */
  const galleryItems = $$('.gallery__item');
  if (galleryItems.length) {
    if ('IntersectionObserver' in window && !RM) {
      const galleryIO = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add('is-in'); galleryIO.unobserve(entry.target); }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -4% 0px' });
      galleryItems.forEach((el) => galleryIO.observe(el));
    } else galleryItems.forEach((el) => el.classList.add('is-in'));
  }

  /* tabbed counter */
  const tabs = $('#tabs');
  const menuIntro = $('#menuIntro');
  const menuList = $('#menuList');

  if (tabs && menuIntro && menuList) {
    menuList.id = 'menuList';
    menuList.setAttribute('role', 'tabpanel');

    const rowObserver = ('IntersectionObserver' in window && !RM)
      ? new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) { entry.target.classList.add('is-in'); rowObserver.unobserve(entry.target); }
          });
        }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' })
      : null;

    const render = (index) => {
      const cat = MENU[index];
      const buttons = $$('button', tabs);
      buttons.forEach((button, i) => {
        const active = i === index;
        button.setAttribute('aria-selected', String(active));
        button.tabIndex = active ? 0 : -1;
      });
      menuList.setAttribute('aria-labelledby', `menuTab${index}`);
      menuIntro.innerHTML = `<h3>${cat.t}</h3><p>${cat.s}</p>`;

      const frag = document.createDocumentFragment();
      cat.g.forEach(([title, items]) => {
        if (title) {
          const heading = document.createElement('p');
          heading.className = 'group-title';
          heading.textContent = title;
          frag.appendChild(heading);
        }
        items.forEach(([name, price, note], i) => {
          const row = document.createElement('div');
          row.className = 'row';
          row.style.setProperty('--d', Math.min(i, 9));
          row.innerHTML = `<b>${name}</b><i></i><em>${price}</em>${note ? `<small>${note}</small>` : ''}`;
          frag.appendChild(row);
        });
      });
      menuList.replaceChildren(frag);

      const rows = $$('.row', menuList);
      if (rowObserver) rows.forEach((row) => rowObserver.observe(row));
      else rows.forEach((row) => row.classList.add('is-in'));
    };

    MENU.forEach((cat, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = `menuTab${index}`;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', 'menuList');
      button.setAttribute('aria-selected', String(index === 0));
      button.tabIndex = index === 0 ? 0 : -1;
      button.textContent = cat.t;
      button.addEventListener('click', () => render(index));
      tabs.appendChild(button);
    });

    tabs.addEventListener('keydown', (e) => {
      const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
      if (!keys.includes(e.key)) return;
      const buttons = $$('button', tabs);
      const current = buttons.indexOf(document.activeElement);
      if (current < 0) return;
      e.preventDefault();
      let next;
      if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = buttons.length - 1;
      else if (e.key === 'ArrowRight') next = (current + 1) % buttons.length;
      else next = (current - 1 + buttons.length) % buttons.length;
      buttons[next].focus();
      render(next);
    });

    render(0);
  }

  /* cached measurements */
  const progress = $('.progress i');
  const hero = $('.hero');
  const heroLines = $('.hero__lines');
  const lineArt = $('#lineArt');
  const feature = $('.feature');
  const featureImg = $('#featureImg');
  const m = {
    docMax: 1,
    heroTop: 0,
    heroSpan: 1,
    fTop: 0,
    fSpan: 1
  };

  const measure = () => {
    m.docMax = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (hero) {
      m.heroTop = hero.offsetTop;
      m.heroSpan = Math.max(1, hero.offsetHeight - innerHeight * 0.35);
    }
    if (heroLines) {
      heroLines.setAttribute('viewBox', innerWidth <= 900 ? '360 0 480 1050' : '0 0 1200 800');
    }
    if (feature) {
      m.fTop = feature.offsetTop;
      m.fSpan = Math.max(1, feature.offsetHeight);
    }
  };

  let queued = false;
  const update = () => {
    queued = false;
    const y = scrollY;
    nav.classList.toggle('is-stuck', y > 30);
    progress.style.transform = `scaleX(${clamp(y / m.docMax)})`;

    if (lineArt) {
      const p = RM ? 1 : clamp((y - m.heroTop) / m.heroSpan);
      lineArt.style.setProperty('--p', p.toFixed(3));
    }
    if (heroLines && !RM) {
      const p = clamp((y - m.heroTop) / m.heroSpan);
      heroLines.style.transform = `translate3d(0,${(p * 44).toFixed(2)}px,0)`;
    }

    if (featureImg) {
      if (RM || innerWidth <= 900) {
        if (featureImg.style.transform) featureImg.style.transform = '';
      } else {
        const p = clamp((y + innerHeight - m.fTop) / (m.fSpan + innerHeight));
        featureImg.style.transform = `translate3d(0,${((0.5 - p) * 40).toFixed(2)}px,0)`;
      }
    }
  };

  const onScroll = () => { if (!queued) { requestAnimationFrame(update); queued = true; } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); update(); }, { passive: true });
  addEventListener('load', () => { measure(); update(); }, { once: true });
  if (document.fonts?.ready) document.fonts.ready.then(() => { measure(); update(); }).catch(() => {});

  measure();
  update();
})();
