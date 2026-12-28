// "See my thinking": short notes that point at parts of the page.
(function () {
  const TOUR = [
    { page: 'index', at: '#outcomes h2', text: 'This is why I built the first version. I wanted clients to see how the product fits each business outcome, not just what it does.' },
    { page: 'index', at: '.steps', text: 'I tried a more text-heavy version and dropped it. Each step now gets a line and three bullets.' },
    { page: 'outcomes', at: '.pick', text: 'One outcome at a time. I wanted people to see what the product can do without having to work for it.' },
    { page: 'outcomes', at: '.map h2', text: 'I wanted clients to see where everything fits. This is the whole product on one screen.' },
    { page: 'start-here', at: '.outcome-box', text: 'Every step says what you get from it, so the value is clear before you carry on.' },
    { page: 'features', at: '#btn-advisor', text: 'Businesses and advisors get separate views, so nobody has to read past features meant for someone else.' },
    { page: 'features', at: '.feature-why', text: 'One line on why each feature matters. If a client only reads this line, that is enough.' },
    { page: 'tools', at: '.tool-card', text: 'Trying something for two minutes shows more than a page of text. On the original site, sales used the free tools to bring in leads.' },
    { page: 'resources', at: '.hero-search', text: 'If I built the original again, I would make it more compact. So this page is short: six guides, four downloads and a few answers.' }
  ];
  const here = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
  const params = new URLSearchParams(location.search);
  const store = { get() { try { return sessionStorage.getItem('rk_notes'); } catch (e) { return null; } }, set(v) { try { sessionStorage.setItem('rk_notes', v); } catch (e) {} } };
  const mine = TOUR.map((n, i) => ({ ...n, i, el: n.page === here ? document.querySelector(n.at) : null })).filter(n => n.el);
  let on = params.get('notes') === 'on' || store.get() === 'on';
  let open = null;

  const toggle = document.createElement('button');
  toggle.className = 'rk-think';
  document.body.appendChild(toggle);

  const card = document.createElement('div');
  card.className = 'rk-note';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', 'Note from Ishan');
  card.innerHTML = '<p></p><div><span></span><button data-go="-1">Back</button><button data-go="1">Next</button><button data-close>Close</button></div>';
  card.hidden = true;
  document.body.appendChild(card);

  mine.forEach(n => {
    n.dot = document.createElement('button');
    n.dot.className = 'rk-pin';
    n.dot.textContent = n.i + 1;
    n.dot.setAttribute('aria-label', 'Note ' + (n.i + 1) + ' of ' + TOUR.length);
    n.dot.addEventListener('click', () => show(n));
    document.body.appendChild(n.dot);
  });

  function place() {
    mine.forEach(n => {
      const r = n.el.getBoundingClientRect();
      n.dot.style.display = on && r.width ? '' : 'none';
      n.dot.style.left = Math.max(6, r.left + scrollX - 14) + 'px';
      n.dot.style.top = r.top + scrollY - 14 + 'px';
    });
    if (open && innerWidth > 700) {
      // Sit above the target so it stays visible, or beside it near the top of the page.
      const d = open.dot.getBoundingClientRect();
      const top = d.top + scrollY - card.offsetHeight - 14;
      const above = top > 120;
      card.classList.toggle('beside', !above);
      card.style.left = Math.min(above ? d.left + scrollX : open.el.getBoundingClientRect().right + 20, innerWidth - 356) + 'px';
      card.style.top = (above ? top : d.top + scrollY) + 'px';
    } else {
      card.style.left = card.style.top = '';
    }
  }
  function show(n) {
    if (open) open.dot.classList.remove('on');
    open = n;
    n.dot.classList.add('on');
    card.hidden = false;
    card.querySelector('p').textContent = n.text;
    card.querySelector('span').textContent = (n.i + 1) + ' of ' + TOUR.length;
    card.querySelector('[data-go="-1"]').disabled = n.i === 0;
    card.querySelector('[data-go="1"]').disabled = n.i === TOUR.length - 1;
    place();
    n.el.scrollIntoView({ block: innerWidth > 700 ? 'center' : 'start', behavior: 'instant' });
    if (innerWidth <= 700 || n.el.offsetHeight > innerHeight * .6) scrollBy(0, n.el.getBoundingClientRect().top - 150);
    if (innerWidth > 700) scrollBy({ top: Math.min(0, card.getBoundingClientRect().top - 90), behavior: 'instant' });
    n.dot.focus({ preventScroll: true });
  }
  function close() {
    card.hidden = true;
    if (open) { open.dot.classList.remove('on'); open.dot.focus({ preventScroll: true }); }
    open = null;
  }
  function go(i) {
    const n = mine.find(x => x.i === i);
    if (n) show(n);
    else location.href = TOUR[i].page + '.html?notes=on&n=' + (i + 1);
  }
  function render() {
    toggle.textContent = on ? 'Hide my thinking' : 'See my thinking';
    toggle.setAttribute('aria-pressed', on);
    place();
  }
  toggle.addEventListener('click', () => {
    on = !on;
    store.set(on ? 'on' : 'off');
    if (!on && open) { close(); toggle.focus(); }
    render();
    if (on) { if (mine[0]) show(mine[0]); else go(0); }
  });
  card.addEventListener('click', e => {
    if (e.target.dataset.go) go(open.i + Number(e.target.dataset.go));
    if ('close' in e.target.dataset) close();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) close(); });
  addEventListener('resize', place);
  new ResizeObserver(place).observe(document.body);

  if (on) store.set('on');
  render();
  addEventListener('load', () => {
    place();
    const want = mine.find(x => x.i === Number(params.get('n')) - 1);
    if (on && want) show(want);
    else if (params.get('notes') === 'on' && mine[0]) show(mine[0]);
  });
})();
