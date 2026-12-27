(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const KINDS = { woven: 'Woven', leather: 'Leather', studs: 'Studs and conchos', icon: 'Icon Series', extras: 'Dogs and extras' };
  const query = new URLSearchParams(location.search);
  const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
  const photo = (file, alt) => make('img', { loading: 'lazy', alt, width: 800, height: 1000, src: 'img/' + file });
  const priceOf = (s) => s.price || 'Price to come';

  // Menu
  const menuBtn = $('[data-menu]'), menu = $('#menu');
  const setMenu = (open) => { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Close' : 'Menu'; };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  // Bag, kept in this browser
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem('bag')) || []; } catch (e) { bag = []; }
  if (!Array.isArray(bag)) bag = [];
  bag = bag.filter((id) => STRAPS.some((s) => s.id === id));
  const showCount = () => { $('[data-bag]').textContent = bag.length ? `Bag (${bag.length})` : 'Bag'; };
  const saveBag = () => { try { localStorage.setItem('bag', JSON.stringify(bag)); } catch (e) { /* private browsing */ } showCount(); };
  showCount();

  // Straps falling on the home page. They wait above the red section until it's well in view.
  const drop = $('.drop');
  if (drop && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    drop.classList.add('wait');
    const eye = new IntersectionObserver((seen) => {
      if (!seen.some((x) => x.isIntersecting)) return;
      eye.disconnect();
      drop.classList.replace('wait', 'go');
    }, { rootMargin: '0px 0px -30% 0px' });
    eye.observe(drop);
  }

  // Tapping a strap: it tugs down and snaps back, the others pull up out of the way,
  // and the one you picked comes toward you as its page opens.
  const hung = drop ? [...drop.querySelectorAll('.straps a')] : [];
  if (hung.length && hung[0].animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let busy = false;
    const reset = () => { busy = false; hung.forEach((x) => { x.getAnimations().forEach((m) => { if (!m.animationName) m.cancel(); }); x.classList.remove('press', 'picked'); }); };
    const release = () => hung.forEach((x) => x.classList.remove('press'));
    hung.forEach((el, n) => {
      el.addEventListener('pointerdown', () => { if (!busy) el.classList.add('press'); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => el.addEventListener(t, release));
      el.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (busy) return;
        busy = true; release(); el.classList.add('picked');
        const box = el.getBoundingClientRect(), toMiddle = innerWidth / 2 - (box.left + box.width / 2);
        hung.forEach((x, i) => {
          if (x !== el) x.animate([{ transform: 'none' }, { transform: 'scaleY(1.03)', offset: 0.25, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: 'translateY(-112%)' }], { duration: 430, delay: 130 + 35 * Math.abs(i - n), easing: 'ease-out', fill: 'both' });
        });
        const pull = el.animate([
          { transform: 'none', easing: 'cubic-bezier(.2,.8,.3,1)' },
          { transform: 'scaleY(1.075)', offset: 0.2, easing: 'cubic-bezier(.4,0,.2,1)' },
          { transform: 'translateY(-12px)', offset: 0.4, easing: 'ease-in-out' },
          { transform: 'translateY(0)', offset: 0.52, easing: 'cubic-bezier(.6,0,.3,1)' },
          { transform: `translate(${toMiddle}px, 0) scale(2.1)` },
        ], { duration: 800, fill: 'both' });
        pull.finished.then(() => { location.href = el.href; }, () => {});
      });
    });
    addEventListener('pageshow', (e) => { if (e.persisted) reset(); });
  }

  // Shop
  const grid = $('[data-grid]');
  if (grid) {
    const FIRST = 24, filters = $('[data-filters]'), more = $('[data-more]');
    let kind = KINDS[query.get('show')] ? query.get('show') : 'all', all = query.has('all');
    const draw = () => {
      const list = STRAPS.filter((s) => (kind === 'all' ? s.kind !== 'extras' : s.kind === kind));
      const shown = all ? list : list.slice(0, FIRST);
      grid.replaceChildren(...shown.map((s) => make('a', { className: 'card', href: 'strap.html?strap=' + s.id }, photo(s.photos[0], ''), make('strong', { textContent: s.name }), make('span', { textContent: s.price || KINDS[s.kind] }))));
      more.hidden = shown.length === list.length;
      more.firstElementChild.textContent = `Show ${list.length - shown.length} more`;
      filters.replaceChildren(...[['all', 'All'], ...Object.entries(KINDS)].map(([k, label]) => {
        const b = make('button', { type: 'button', textContent: label });
        b.setAttribute('aria-pressed', k === kind);
        b.dataset.kind = k;
        return b;
      }));
    };
    const remember = () => {
      const q = new URLSearchParams();
      if (kind !== 'all') q.set('show', kind);
      if (all) q.set('all', '1');
      history.replaceState(null, '', q.size ? '?' + q : location.pathname);
    };
    filters.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      kind = b.dataset.kind; all = false; draw(); remember();
      $(`[data-kind="${kind}"]`, filters).focus();
    });
    more.firstElementChild.addEventListener('click', () => { all = true; draw(); remember(); grid.children[FIRST].focus({ preventScroll: true }); });
    draw();
  }

  // One strap
  const page = $('[data-strap]');
  if (page) {
    const s = STRAPS.find((x) => x.id === query.get('strap'));
    if (!s) { location.replace('shop.html'); return; }
    document.title = `${s.name} | Jodi Head Guitar Wear`;
    $('[data-name]').textContent = s.name;
    $('[data-price]').textContent = s.kind === 'icon' ? '' : priceOf(s);
    $('[data-about]').textContent = s.about;
    $('[data-photos]').replaceChildren(...s.photos.map((f, i) => photo(f, `${s.name}, photo ${i + 1}`)));
    $('[data-own]').hidden = s.kind === 'icon';
    $('[data-levys]').hidden = s.kind !== 'icon';
    $('[data-add]').addEventListener('click', () => { bag.push(s.id); saveBag(); location.href = 'bag.html'; });
    if (/\/shop(\.html)?(\?|$)/.test(document.referrer) && document.referrer.startsWith(location.origin)) {
      $('[data-back]').addEventListener('click', (e) => { e.preventDefault(); history.back(); });
    }
  }

  // Bag page
  const rows = $('[data-rows]');
  if (rows) {
    const draw = () => {
      rows.replaceChildren(...bag.map((id, i) => {
        const s = STRAPS.find((x) => x.id === id);
        const remove = make('button', { type: 'button', className: 'link', textContent: 'Remove' });
        remove.setAttribute('aria-label', `Remove ${s.name}`);
        remove.addEventListener('click', () => { bag.splice(i, 1); saveBag(); $('[data-paid]').hidden = true; draw(); });
        const img = photo(s.photos[0], ''); img.className = 'thumb';
        return make('div', { className: 'row' }, img, make('div', { className: 'what' }, make('strong', { textContent: s.name }), make('br'), remove), make('strong', { textContent: priceOf(s) }));
      }));
      $('[data-empty]').hidden = bag.length > 0;
      $('[data-pay]').hidden = !bag.length;
    };
    $('[data-pay]').addEventListener('click', () => { $('[data-pay]').hidden = true; $('[data-paid]').hidden = false; });
    draw();
  }

  // Custom strap form (preview only, sends nothing)
  const form = $('[data-custom]');
  if (form) {
    const flip = (sent) => { form.hidden = sent; $('[data-sent]').hidden = !sent; };
    form.addEventListener('submit', (e) => { e.preventDefault(); flip(true); });
    $('[data-again]').addEventListener('click', () => flip(false));
  }
})();
