// Sort product models by letter prefix, then by numeric model number.
(function () {
  var collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base', ignorePunctuation: true });
  var removedModels = new Set([
    'WC-013B', 'WC-024H', 'WC-032H', 'WC-108SW', 'WC-111SW', 'WC-142H',
    'WC-155H', 'WC-255H', 'WC-282H', 'WC-284H', 'WC-286H', 'WC-291H',
    'WC-293H', 'WC-294H', 'WC-295H', 'WC-400C', 'WC-490H', 'WC-509H',
    'WC-512HW', 'WC-606H', 'WC-702H-N', 'WC-707H', 'WC-710H', 'WC-730H',
    'WC-789H', 'WC-909H', 'WC-1003', 'WC-1115H', 'WC-2000LIFE', 'WC-2500LIFE',
    'WC-5119H', 'WC-5140H', 'WC-5200H', 'WC-5227H', 'WC-5281H', 'WC-5298H',
    'WC-5808H', 'WC-5905H', 'WC-SJ-1250', 'WC142H', 'WC294H', 'WC-2000LFIE',
    'WC-2500LFIE', 'WC-5298',
    'ADAM-JS-01SZONE', 'ADAM-JS-012', 'WC-120SW', 'WC-245H', 'WF-005SW'
  ]);
  // G2B sales order from the eight supplied screenshots (all periods).
  var salesRanks = new Map([
    'MAMMOS-485', 'ADAM-485', 'MAMMOS-480', 'WC-222H', 'MAMMOS-475',
    'WC-244H', 'CROWN-0808', 'MAMMOS-JS-01', 'WC-008C', 'WC-203C',
    'ADAM-475', 'CAPTAIN-0315', 'WC-201C', 'WC-KWE-410SB4', 'WC-228H',
    'WC-229H', 'MAMMOS-JS-07', 'WC-231H', 'WC-247H', 'WC-006H',
    'WC-223H', 'WC-103SW', 'WC-234H', 'WC-135H', 'WC-250H',
    'WC-903H', 'WC-077H', 'WC-883H', 'WC-701H', 'WC-004PM',
    'WC-222H-H', 'WC-308H', 'ADAM-JS-08', 'ADAM-JS-04', 'MAMMOS-485-A',
    'MAMMOS-JS-14', 'WC-282H', 'WC-1111H', 'WC-1208H', 'CROWN-0808-B',
    'WC-5888H', 'WC-1213H', 'MAMMOS-JS-19', 'WC-007PM', 'WC-419H',
    'WC-107SW', 'WC-488H', 'WC-5035H', 'ADAM-JS-10', 'MAMMOS-485-C',
    'WC-302H-NEW', 'WC-130SW', 'WC-309H', 'WC-002GLS', 'SWF-002',
    'WC-140SW', 'SANTA-400C', 'WC-5105SW', 'WC-080H', 'GLS-01F',
    'WC-5803H', 'ADAM-JS-011', 'SWF-008', 'ADAM-JS-17', 'WC-001GLS',
    'WCF-02TV', 'WC-205C', 'WC-204C', 'WC-5906H', 'WC-600H',
    'WC-333H', 'WC-283H-N', 'WC-733H', 'WC-019GLS', 'GLS-02F',
    'GLS-03F', 'WC-018GLS', 'WC-013GLS', 'WD-001H', 'WC-2800LIFE'
  ].map(function (model, index) { return [model, index]; }));
  salesRanks.set("WC-2224-H", salesRanks.get("WC-222H-H"));
  function modelName(card) {
    var title = card.querySelector('h3 .product-model-name') || card.querySelector('h3');
    return title ? title.textContent.trim().normalize('NFKC').replace(/_낮$/, '') : '';
  }
  function modelPrefix(name) {
    return name.split(/[0-9]/, 1)[0].replace(/[\s._-]+$/g, '');
  }
  function sortProducts() {
    document.querySelectorAll('main .catalog-grid, main .product-grid').forEach(function (grid) {
      // Exclude only the specified product models from the catalog.
      Array.from(grid.children).forEach(function (card) {
        if (card.matches('.catalog-card, .product-card') &&
            (removedModels.has(modelName(card).toUpperCase()) || /^(?:WCF-0[134678]TV|ARA-00[12]SW|WC-00[6789]GLS|MAMMOS-JS-(?:08|20)|ROTA-001|SWF-00[39]|WC-003BIS|WC-008HW)$/i.test(modelName(card)))) card.remove();
      });
      var entries = Array.from(grid.children).filter(function (card) {
        return card.matches('.catalog-card, .product-card') && modelName(card);
      }).map(function (card) {
        var name = modelName(card);
        return { card: card, name: name, prefix: modelPrefix(name) };
      });
      if (entries.length < 2) return;
      var useSalesOrder = /(?:^|\/)bridge-railing\.html$/i.test(window.location.pathname);
      var sorted = entries.slice().sort(function (a, b) {
        if (useSalesOrder) {
          var ar = salesRanks.get(a.name.toUpperCase());
          var br = salesRanks.get(b.name.toUpperCase());
          var difference = (ar === undefined ? salesRanks.size : ar) -
            (br === undefined ? salesRanks.size : br);
          if (difference) return difference;
        }
        return collator.compare(a.prefix, b.prefix) || collator.compare(a.name, b.name);
      });
      if (sorted.every(function (item, i) { return item === entries[i]; })) return;
      var slots = entries.map(function (item) {
        var slot = document.createComment('product order');
        item.card.replaceWith(slot);
        return slot;
      });
      sorted.forEach(function (item, i) { slots[i].replaceWith(item.card); });
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sortProducts, { once: true });
  } else {
    sortProducts();
  }
})();

// WELLCON shared mobile navigation — capture-phase version.
// Using capture prevents older page-specific click handlers from toggling the menu twice.
(function () {
  function closeAllSubmenus(menu) {
    menu.querySelectorAll('.mobile-submenu-wrap.open').forEach(function (wrap) {
      wrap.classList.remove('open');
      var btn = wrap.querySelector('.mobile-submenu-toggle');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  function setMenu(open) {
    var menuBtn = document.getElementById('menuBtn');
    var mobileMenu = document.getElementById('mobileMenu');
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.classList.toggle('open', open);
    menuBtn.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.documentElement.classList.toggle('mobile-nav-open', open);
    if (!open) closeAllSubmenus(mobileMenu);
  }

  document.addEventListener('click', function (e) {
    var menuBtn = e.target.closest('#menuBtn');
    if (menuBtn) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      var mobileMenu = document.getElementById('mobileMenu');
      if (!mobileMenu) return;
      setMenu(!mobileMenu.classList.contains('open'));
      return;
    }

    var submenuBtn = e.target.closest('.mobile-submenu-toggle');
    if (submenuBtn) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      var menu = submenuBtn.closest('#mobileMenu');
      var wrap = submenuBtn.closest('.mobile-submenu-wrap');
      if (!menu || !wrap) return;
      var shouldOpen = !wrap.classList.contains('open');
      menu.querySelectorAll('.mobile-submenu-wrap.open').forEach(function (other) {
        if (other !== wrap) {
          other.classList.remove('open');
          var otherBtn = other.querySelector('.mobile-submenu-toggle');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });
      wrap.classList.toggle('open', shouldOpen);
      submenuBtn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
      return;
    }

    var menuLink = e.target.closest('#mobileMenu a');
    if (menuLink) {
      setMenu(false);
      return;
    }

    var openMenu = document.querySelector('#mobileMenu.open');
    if (openMenu && !e.target.closest('#mobileMenu')) setMenu(false);
  }, true);

  window.addEventListener('resize', function () {
    if (window.innerWidth > 980) setMenu(false);
  });
})();

// Keep the expansion-joint category available in the shared product menus.
(function () {
  function addExpansionJoint() {
    document.querySelectorAll('.product-submenu, .mobile-submenu').forEach(function (menu) {
      var anchor = menu.querySelector('a[href="metal-other-fence.html"]');
      if (!anchor || menu.querySelector('a[href="expansion-joint.html"]')) return;
      var link = document.createElement('a');
      link.href = 'expansion-joint.html';
      link.textContent = '신축이음장치';
      if (location.pathname.split('/').pop() === 'expansion-joint.html') {
        link.setAttribute('aria-current', 'page');
      }
      anchor.insertAdjacentElement('afterend', link);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addExpansionJoint, { once: true });
  } else {
    addExpansionJoint();
  }
})();

// Show product categories only within the product section.
(function () {
  function insertProductBar() {
    if (location.pathname.endsWith('/') || /(?:^|\/)index\.html$/i.test(location.pathname)) return;
    if (document.body.classList.contains('home-landing') || document.querySelector('.cp-page-nav')) return;
    var header = document.querySelector('header.site-header');
    var main = document.querySelector('main');
    if (!header || !main) return;
    var menu = header.querySelector('.desktop-nav .product-menu-wrap:not(.company-menu-wrap) .product-submenu');
    if (!menu) return;
    var sections = Array.from(menu.querySelectorAll('a[href]')).filter(function (link) {
      return link.origin === location.origin && /\.html$/i.test(link.pathname) && !link.hash;
    });
    if (!sections.some(function (link) { return link.pathname === location.pathname; })) return;
    var nav = document.createElement('nav');
    nav.className = 'cp-page-nav wc-company-bar';
    nav.setAttribute('aria-label', '제품 분류');
    var list = document.createElement('ul');
    sections.forEach(function (section) {
      var item = document.createElement('li');
      var link = document.createElement('a');
      link.href = section.getAttribute('href');
      link.textContent = section.textContent.trim();
      if (section.pathname === location.pathname) link.setAttribute('aria-current', 'page');
      item.appendChild(link);
      list.appendChild(item);
    });
    nav.appendChild(list);
    main.prepend(nav);
    function positionBar() {
      var rect = header.getBoundingClientRect();
      var fixed = window.getComputedStyle(header).position === 'fixed';
      var mainTop = main.getBoundingClientRect().top + window.scrollY;
      var mobile = window.matchMedia('(max-width: 640px)').matches;
      // Match the company bar's first row at 110px (90px on mobile),
      // while preserving clearance if a product page has a taller header.
      var firstRow = Math.max(mobile ? 90 : 110,
                              rect.bottom + (fixed ? 0 : window.scrollY) + (mobile ? 14 : 18));
      nav.style.setProperty('--wc-company-bar-offset', Math.max(0, firstRow - mainTop) + 'px');
    }
    positionBar();
    window.addEventListener('resize', positionBar, { passive: true });
    window.addEventListener('load', positionBar, { once: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', insertProductBar, { once: true });
  } else {
    insertProductBar();
  }
})();

// Share the company dropdown with pages that still have an ordinary company link.
(function () {
  function installCompanyDropdowns() {
    var header = document.querySelector('header.site-header');
    if (!header) return;
    var menus = [
      ['.desktop-nav > a[href="company.html"], .desktop-nav > a[href="./company.html"]', "<div class=\"product-menu-wrap company-menu-wrap\"><a href=\"company.html\">회사소개</a><div class=\"product-submenu\" aria-label=\"회사소개 하위 메뉴\"><a href=\"company.html\">회사소개</a><a href=\"company-history.html\">회사 연혁</a><a href=\"company-business.html\">사업품목</a><a href=\"company-organization.html\">회사 조직도</a><a href=\"company-certifications.html\">산업지식재산권</a><a href=\"company-projects.html\">공사실적</a></div></div>"],
      ['#mobileMenu > a[href="company.html"], #mobileMenu > a[href="./company.html"]', "<div class=\"mobile-submenu-wrap\"><button class=\"mobile-submenu-toggle\" type=\"button\" aria-expanded=\"false\">회사소개 <span aria-hidden=\"true\">⌄</span></button><div class=\"mobile-submenu\"><a href=\"company.html\">회사소개</a><a href=\"company-history.html\">회사 연혁</a><a href=\"company-business.html\">사업품목</a><a href=\"company-organization.html\">회사 조직도</a><a href=\"company-certifications.html\">산업지식재산권</a><a href=\"company-projects.html\">공사실적</a></div></div>"]
    ];
    menus.forEach(function (entry) {
      var link = header.querySelector(entry[0]);
      if (link) link.outerHTML = entry[1];
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installCompanyDropdowns, { once: true });
  } else {
    installCompanyDropdowns();
  }
})();

// A short red afterglow behind a moving mouse, independent of the cursor shape.
(function () {
  var enabled = window.matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  var lifetime = 240;
  var points = [];
  var canvas, context, frame = 0, width = 0, height = 0, ratio = 1;

  function clear() {
    points.length = 0;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (context) context.clearRect(0, 0, width, height);
  }

  function resize() {
    if (!context) return;
    clear();
    width = window.innerWidth;
    height = window.innerHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(width * ratio);
    canvas.height = Math.ceil(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function render(now) {
    frame = 0;
    context.clearRect(0, 0, width, height);
    while (points.length && now - points[0].time >= lifetime) points.shift();
    if (!points.length) return;
    context.lineCap = 'round';
    for (var i = 1; i < points.length; i++) {
      var a = points[i - 1], b = points[i];
      var strength = Math.pow(Math.min(1, 1 - (now - a.time) / lifetime), 1.65);
      context.beginPath();
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.lineWidth = 5 * strength;
      context.strokeStyle = 'rgba(255, 24, 55,' + (strength * 0.18) + ')';
      context.stroke();
      context.lineWidth = 2 * strength;
      context.strokeStyle = 'rgba(255, 23, 58,' + (strength * 0.9) + ')';
      context.stroke();
    }
    frame = requestAnimationFrame(render);
  }

  window.addEventListener('pointermove', function (event) {
    if (event.pointerType !== 'mouse' || !enabled.matches || !document.body) return;
    if (event.target instanceof Element && event.target.closest('#introVideo, a[href^="tel:"]')) {
      clear();
      return;
    }
    if (!canvas) {
      canvas = document.createElement('canvas');
      context = canvas.getContext('2d');
      if (!context) return;
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998;';
      document.body.appendChild(canvas);
      resize();
    }
    if (!context) return;
    var now = performance.now();
    var previous = points[points.length - 1];
    if (previous && (now - previous.time > 100 ||
        Math.hypot(event.clientX - previous.x, event.clientY - previous.y) > 300)) points.length = 0;
    points.push({ x: event.clientX, y: event.clientY, time: now });
    if (points.length > 32) points.shift();
    if (!frame) frame = requestAnimationFrame(render);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', clear);
  document.addEventListener('visibilitychange', clear);
  window.addEventListener('blur', clear);
  window.addEventListener('resize', resize, { passive: true });
  if (enabled.addEventListener) enabled.addEventListener('change', clear);
})();

// Use the WELLCON mark as the native cursor.
(function () {
  if (document.getElementById('wellcon-red-cursor')) return;
  var logo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAYAAAA7MK6iAAAFlUlEQVR4nM2XXWxc1RHH/zPn7vU3jg1xEghr9iNO9q6toNqV2kIbEEpFAJVKJUg0Sh9oQQgeIgUEQa0SRVE/VLUSCCLx0CJeCB+makECESGIaEA84CAlJLv58G6yJjh21l5iee3seu+Z6YN3g7OsnU15gHm60p0zv5k5Z87MAb4joXqUFGACBACyYW+Hw7StqNLlEmUBPNM5nPhLtd6VhOuF7gL4q2jvKwxs91VPNJMhX5BUwfapaHwfACJAtA6bwBUiVmw2hEE77nmt7hwNOqDYlOpPA9CGZuJThRJihUAh304Nn4ho+kyLc9fNR47MVNb9XxErMA/t9lYGinivjfnOnC1uXZ069gWrXVZUBZFtv3F4+OyYFn/AoLbgjD80FupdQRi0is3mqsEKOATYbE/vOhj91GX+0aT1/RZjSrsAViIhAMrG7gK4Z3g4e3I2d6sBjzgsn58NreuZh8OpG1yG+l+Ge24JiH4G4N0psb80IMeKMburDs/u8v4PnDs32546usmA9jezOTwWWfdjAvzF4AvBdKAMHQ3H7upkd7+v+tKKdPIho5K20G/umSoBwCPh8HXZtWvbAEhH6thWX2VvI5mPspHYvYvBL4EV4NsBfzLiPdRpnLeF0ELQvQoQEdpqee2rMAAQN6831rx1MhpdDgBd6eQTJdUnm5j/k414D5fhl+35JTABdiLq7STQc3mRD0qqCug1BKgSLV2b6uebydy2XN33MsG+MAAsTyX+nre6pZH4hYmwt5OAyzJ2CXw+HPtbALTDF9k4y85vHCJSvgKw4rQaviC+dZnXtwfk/dHw2gEAWJlO7JsRu7GRacdYOPanmuAG5sfzor/rOp082Dg312VV62EuMERmWsQy4aYmcvZPROM/fx0wK9PJ9/Nit7Qa83RNcFHVbxI9qwALmyWLf3E4zEUR3xA6fZF//WxNX7cCbAgjc6pSpfv1txDceu/aRYXIXFRVJmrmkr+aALFCHVRVupcdcyVcXX4XYwPEANTgtfFwLEdAV2mJiBd6rYpv54QCUEWegCmAplHVFy4DW9X5urTWOAA5xFeddgJUAFWASPnXXenkTxS0NUBUG0yAMKigAAcMcgXV6ZJFy9WCRVVamQmKrCNO9gA2OBZUlKoMfl1ORI4SRQiQjnTiiznWe2BKYwCgRHWlXaC2ldmZE/mSWX6xLHM4czs+9AOQHrcq4kuHq6D6V5fpxYmol6fhxBs4lfxv5Z/6LGBZMu0K+O1snItiE1O++VUokzgOABMh775Gwy/PiN1TM+KuVOKpgurv28gMZiPrHgMA7e8PaPlQuMSBRaFEsoyNUxA9OOXTHaHM0eMAkIvGH21zzOCs2D+sSCV31gQrNptVqcSfc77/2xZ2np+MeHvo0KESAWqaNDmn+m+FNNYki23Jq31zzPHvDmUSYwAwGfH2NBHtvWDtg12p5B+rm0RVujY4ADAajm2ajsZLkxHvn5V/Rz3PzQT7OgBgfI1382QkrqOh+A8BIBMMdpyMRhsqurmI94/paLw0Go5tWmh3San0ztHw2oHpSHwqF4m/UzFaGeTGu+fB2XDvAAC8Xo7mQHd340TEezsfiU+NlJ1aDPqNC6TSuK9PnxgaVxkwrH3Xwv14xPM6a02RCvD9gB1Z7XWuD7QcdIn7ctD+4Oljn85PMx/6dYEr8AOAE00nT83aQr9RBNrnMHQm2BMiQMgRVgC+WEOAnAn2hK5poCEG3PPCA8FUYnh+WERNaJmxuJQX26FVq5pDzR1vuUT9RegtxZIv7QE3Oa22V9mXVnU/KUE/K8w03XPDuUOzlXVL2b7iS2LB64Amwt6rDtG9JeipRuLeiypHXdAaX/XN59KJB3aXt6KeDlfvE4aofOVlo7FHSGmbAt0EZJT02eXDyReq9b638j+N05SPNlsnYAAAAABJRU5ErkJggg==';
  var style = document.createElement('style');
  style.id = 'wellcon-red-cursor';
  style.textContent = '@media (hover: hover) and (pointer: fine) {' +
    'body, body *:not(#introVideo, #introVideo *, input, textarea, [contenteditable], [contenteditable] *) {' +
    'cursor:url("' + logo + '") 15 15, auto !important;' +
    '}}';
  document.head.appendChild(style);
})();

// Dock the secondary navigation below the shared header.
(function () {
  function setup() {
    var header = document.querySelector('body > header.site-header');
    var nav = document.querySelector('main > .cp-page-nav');
    if (!header || !nav) return;
    var mobile = window.matchMedia('(max-width: 800px)');
    var spacer = document.createElement('div');
    spacer.className = 'wc-subnav-spacer';
    spacer.setAttribute('aria-hidden', 'true');
    nav.replaceWith(spacer);
    header.after(nav);
    nav.classList.add('wc-fixed-subnav');
    document.body.classList.add('wc-subnav-fixed');

    function sync() {
      var bottom = header.getBoundingClientRect().bottom;
      nav.style.setProperty('--wc-header-bottom', bottom + 'px');
      var slotTop = spacer.getBoundingClientRect().top + window.scrollY;
      spacer.style.height = Math.max(0, bottom + nav.getBoundingClientRect().height - slotTop) + 'px';
    }

    function revealCurrent() {
      sync();
      if (!mobile.matches) return;
      var current = nav.querySelector('a[aria-current="page"]');
      var list = nav.querySelector('ul');
      if (!current || !list) return;
      var item = current.getBoundingClientRect();
      var area = list.getBoundingClientRect();
      if (item.right > area.right - 16) list.scrollLeft += item.right - area.right + 16;
      else if (item.left < area.left + 16) list.scrollLeft += item.left - area.left - 16;
    }

    revealCurrent();
    window.addEventListener('resize', sync, { passive: true });
    window.addEventListener('load', revealCurrent, { once: true });
    if (mobile.addEventListener) mobile.addEventListener('change', revealCurrent);
    if ('ResizeObserver' in window) {
      var observer = new ResizeObserver(sync);
      observer.observe(header);
      observer.observe(nav);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup, { once: true });
  else setup();
})();

// Touch feedback for buttons and navigation; leave mouse and keyboard input alone.
(function () {
  var selector = 'button, [role="button"], input[type="button"], input[type="submit"], a.btn, a.header-cta, .site-header a, #mobileMenu a, .cp-page-nav a';
  var lastTouch = null;
  var timer = new WeakMap();
  var style = document.createElement('style');
  style.textContent =
    '.wc-touch-feedback{filter:brightness(.84)!important}' +
    '@media(prefers-reduced-motion:no-preference){.wc-touch-feedback{animation:wc-touch-flash 160ms ease-out}}' +
    '@keyframes wc-touch-flash{from{filter:brightness(.74)}to{filter:brightness(.96)}}';
  document.head.appendChild(style);

  function control(event) {
    return event.target instanceof Element ? event.target.closest(selector) : null;
  }
  document.addEventListener('pointerdown', function (event) {
    lastTouch = event.pointerType === 'touch' ? control(event) : null;
  }, { capture: true, passive: true });
  document.addEventListener('pointercancel', function () {
    lastTouch = null;
  }, { capture: true, passive: true });

  window.addEventListener('click', function (event) {
    var button = control(event);
    var touch = event.pointerType === 'touch' ||
      (!event.pointerType && event.detail > 0 && lastTouch === button);
    lastTouch = null;
    if (!touch || !button || button.matches(':disabled, [aria-disabled="true"]')) return;
    if (typeof navigator.vibrate === 'function') navigator.vibrate(12);
    clearTimeout(timer.get(button));
    button.classList.add('wc-touch-feedback');
    timer.set(button, setTimeout(function () {
      button.classList.remove('wc-touch-feedback');
      timer.delete(button);
    }, 160));
  }, true);
})();

/* Enlarge the product card photo in the catalog's existing image viewer. */
(function () {
  var catalogPages = /\/(?:bridge-railing|design-fence|bar-fence|metal-other-fence|lane-divider|aluminum-median-barrier|expansion-joint)\.html$/i;
  if (!catalogPages.test(location.pathname)) return;

  document.addEventListener('click', function (event) {
    var image = event.target;
    if (!image || !image.matches || !image.matches('.catalog-grid .catalog-card img')) return;
    var card = image.closest('.catalog-card');
    if (!card || card.classList.contains('catalog-card--pending') || card.querySelector('img') !== image) return;

    var modal = document.getElementById('installCaseModal');
    var view = document.getElementById('installCaseImage');
    var source = image.currentSrc || image.src;
    if (!modal || !view || !source) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    var heading = card.querySelector('h3');
    var name = (heading && heading.textContent.trim()) || image.alt || '제품';
    var title = document.getElementById('installCaseTitle');
    var caption = document.getElementById('installCaseCaption');
    var note = document.getElementById('installCaseNote');

    if (title) title.textContent = '제품 이미지';
    [caption, note].forEach(function (label) {
      if (!label) return;
      label.textContent = '';
      label.hidden = true;
      label.style.display = 'none';
    });
    ['installCasePrev', 'installCaseNext'].forEach(function (id) {
      var button = document.getElementById(id);
      if (button) button.style.display = 'none';
    });
    view.src = source;
    view.alt = name + ' 제품 이미지';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }, true);

  window.addEventListener('load', function () {
    document.querySelectorAll('.catalog-grid .catalog-card img[title="클릭하여 시공사례 보기"]').forEach(function (image) {
      image.title = '클릭하여 제품 이미지 확대';
    });
  }, { once: true });
})();

// Shared company addresses and marks in the site footer.
(function () {
  var script = document.currentScript;
  var base = script && script.src ? script.src : document.baseURI;
  function applyCompanyFooter() {
    document.querySelectorAll('footer .footer-cert-row').forEach(function (row) {
      if (row.classList.contains('wellcon-footer-with-address')) return;
      var contact = row.querySelector('.footer-contact-info');
      if (!contact) return;
      var addresses = document.createElement('address');
      addresses.className = 'wellcon-footer-addresses';
      [
        ['본사', '경기 안양시 동안구 학의로 282 금강펜테리움 B동 1526호'],
        ['공장', '인천광역시 강화군 강화읍 강화산단로 189']
      ].forEach(function (entry) {
        var line = document.createElement('div');
        var label = document.createElement('strong');
        var address = document.createElement('span');
        label.textContent = entry[0];
        address.textContent = entry[1];
        line.append(label, address);
        addresses.appendChild(line);
      });
      var marks = document.createElement('div');
      marks.className = 'wellcon-footer-marks';
      [['g-pass.png', '조달청 G-PASS'], ['iso-9001.png', 'KSA ISO 9001'], ['venture-enterprise.png', '벤처확인기업']].forEach(function (entry) {
        var image = document.createElement('img');
        image.src = new URL('assets/footer/' + entry[0], base).href;
        image.alt = entry[1];
        image.loading = 'lazy';
        image.decoding = 'async';
        marks.appendChild(image);
      });
      row.append(addresses, marks);
      row.classList.add('wellcon-footer-with-address');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyCompanyFooter);
  else applyCompanyFooter();
})();

// Numbered pages for product category grids, after the existing sort.
(function () {
  var pageSize = 9;
  function installProductPagination() {
    var grids = document.querySelectorAll('main .catalog-grid, main .product-grid');
    grids.forEach(function (grid) {
      var cards = Array.from(grid.children).filter(function (el) {
        return el.matches('.catalog-card, .product-card');
      });
      if (!cards.length || grid.dataset.wcPaginated) return;
      grid.dataset.wcPaginated = 'true';
      var nav = document.createElement('nav');
      nav.className = 'wc-product-pages';
      nav.setAttribute('aria-label', '제품 목록 페이지');
      grid.after(nav);
      var page = 1;
      var query = '';
      function searchKey(value) {
        return value.normalize('NFKC').toLowerCase().replace(/[\s_\p{Pd}−]+/gu, '');
      }
      function eligible() {
        return cards.filter(function (card) {
          if (card.hidden || card.style.display === 'none') return false;
          var image = card.querySelector('img');
          return !query || searchKey(card.textContent + ' ' + (image ? image.alt : '')).includes(query);
        });
      }
      function render(moveFocus) {
        var matches = eligible();
        var pages = Math.ceil(matches.length / pageSize);
        page = Math.min(page, Math.max(pages, 1));
        var visible = new Set(matches.slice((page - 1) * pageSize, page * pageSize));
        cards.forEach(function (card) { card.toggleAttribute('data-wc-page-hidden', !visible.has(card)); });
        if (searchStatus) searchStatus.textContent = query ? '검색 결과 ' + matches.length + '개' : '';
        nav.hidden = pages <= 1;
        nav.replaceChildren();
        for (var n = 1; n <= pages; n++) {
          var button = document.createElement('button');
          button.type = 'button';
          button.textContent = String(n);
          button.dataset.page = String(n);
          button.setAttribute('aria-label', n + '페이지');
          if (n === page) button.setAttribute('aria-current', 'page');
          nav.appendChild(button);
        }
        if (moveFocus) {
          nav.querySelector('[aria-current="page"]')?.focus({preventScroll:true});
          grid.scrollIntoView({block:'start'});
        }
      }
      function openLinkedProduct() {
        var name = new URLSearchParams(location.search).get('product') || '';
        if (location.hash && (location.hash.startsWith('#product=') || !name)) {
          var raw = location.hash.replace(/^#(?:product=)?/, '');
          try { name = decodeURIComponent(raw); } catch (_) { name = raw; }
        }
        if (!name) return false;
        var index = eligible().findIndex(function (card) {
          var title = card.querySelector('h3');
          return title && title.textContent.trim().replace(/_낮$/, '').toLowerCase() === name.trim().replace(/_낮$/, '').toLowerCase();
        });
        if (index < 0) return false;
        page = Math.floor(index / pageSize) + 1;
        return true;
      }
      nav.addEventListener('click', function (event) {
        var button = event.target.closest('button[data-page]');
        if (!button || Number(button.dataset.page) === page) return;
        page = Number(button.dataset.page);
        render(true);
      });
      var search = grid.parentElement.querySelector('.page-product-search');
      var searchStatus = grid.parentElement.querySelector('.page-product-search-status');
      if (!search) {
        search = document.createElement('div');
        search.className = 'page-product-search wc-product-search';
        search.innerHTML = '<input type="search" aria-label="제품 검색" placeholder="제품명 또는 식별번호 검색"><button type="button">검색</button>';
        grid.before(search);
      }
      if (!searchStatus) {
        searchStatus = document.createElement('div');
        searchStatus.className = 'page-product-search-status';
        searchStatus.setAttribute('aria-live', 'polite');
        grid.before(searchStatus);
      }
      var input = search.querySelector('input');
      if (input) {
        function runSearch(event) {
          if (event.type === 'click' && !event.target.closest('button')) return;
          if (event.type === 'keydown' && (event.key !== 'Enter' || event.isComposing)) return;
          event.stopPropagation();
          if (event.type !== 'input') event.preventDefault();
          query = searchKey(input.value);
          page = 1;
          render(false);
        }
        ['input', 'click', 'keydown'].forEach(function (type) {
          search.addEventListener(type, runSearch, true);
        });
      }
      window.addEventListener('hashchange', function () {
        if (openLinkedProduct()) render(false);
      });
      openLinkedProduct();
      render(false);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { queueMicrotask(installProductPagination); }, {once:true});
  } else installProductPagination();
})();

// Clean model labels without changing asset URLs or model identifiers.
(function () {
  function cleanLabels() {
    document.querySelectorAll('main :is(.catalog-grid, .product-grid) > :is(.catalog-card, .product-card)').forEach(function (card) {
      var title = card.querySelector('h3');
      if (!title || !/_낮\s*$/.test(title.textContent)) return;
      var walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
      var last;
      while (walker.nextNode()) {
        if (walker.currentNode.data.trim()) last = walker.currentNode;
      }
      if (last) last.data = last.data.replace(/_낮(\s*)$/, '$1');
      var image = card.querySelector('img[alt]');
      if (image) image.alt = image.alt.replace(/_낮(\s*)$/, '$1');
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { queueMicrotask(cleanLabels); }, {once:true});
  } else cleanLabels();
})();

// Link directly to the full project gallery in both site menus.
(function(){
  function projectLinks(){
    document.querySelectorAll('.site-header .project-menu-wrap,.site-header .mobile-submenu-wrap').forEach(function(group){
      var link=group.querySelector('a[href="projects.html"],a[href="./projects.html"]');
      if(!link)return;
      var direct=link.cloneNode(false);
      direct.textContent='시공사례';
      group.replaceWith(direct);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',projectLinks);
  else projectLinks();
})();
