(() => {
  // mobile menu
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Zatvori meni' : 'Otvori meni');
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-lock', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) setMenu(false); });

  // menu tabs
  const tabs = [...document.querySelectorAll('.tab')];
  const selectTab = (t) => {
    tabs.forEach(x => { const on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; selectTab(n); n.focus(); }
    });
  });

  // calendar
  const EV = {
    '2026-12-25': { type: 'svirka', time: '21:00', name: 'Svirka uživo', desc: 'Rock veče uživo u prizemlju, pored bine. Rezerviši sto na vreme.' },
    '2026-12-26': { type: 'svirka', time: '21:00', name: 'Akustično veče uživo', desc: 'Opušteno akustično veče uz gitaru i dobro pivo.' },
    '2026-12-28': { type: 'kviz', time: '20:00', name: 'Fudbalski kviz', desc: 'Potpuno novi koncept i novi kviz master. Okupi ekipu i prijavi se za sto.' },
    '2027-01-01': { type: 'svirka', time: '21:00', name: 'Novogodišnja svirka uživo', desc: 'Prva svirka u 2027. uz rock hitove.' },
    '2027-01-02': { type: 'svirka', time: '21:00', name: 'Svirka uživo', desc: 'Vikend uz bend uživo i točeno pivo.' },
    '2027-01-04': { type: 'kviz', time: '20:00', name: 'Fudbalski kviz', desc: 'Ponedeljak je rezervisan za fudbalski kviz u 20:00.' },
    '2027-01-08': { type: 'svirka', time: '21:00', name: 'Rock veče uživo', desc: 'Petak uz bend uživo na bini u prizemlju.' },
    '2027-01-09': { type: 'svirka', time: '21:00', name: 'Svirka uživo', desc: 'Subotnje veče uz muziku uživo.' },
    '2027-01-11': { type: 'kviz', time: '20:00', name: 'Fudbalski kviz', desc: 'Ponedeljak je rezervisan za fudbalski kviz u 20:00.' },
  };
  const MONTHS = ['Januar','Februar','Mart','April','Maj','Jun','Jul','Avgust','Septembar','Oktobar','Novembar','Decembar'];
  const DAYS = ['nedelja','ponedeljak','utorak','sreda','četvrtak','petak','subota'];
  const MON_GEN = ['januara','februara','marta','aprila','maja','juna','jula','avgusta','septembra','oktobra','novembra','decembra'];
  const range = [{ y: 2026, m: 11 }, { y: 2027, m: 0 }];
  let mi = 0, filter = 'sve', selected = '2026-12-28';
  const grid = document.getElementById('calGrid');
  const title = document.getElementById('calTitle');
  const detail = document.getElementById('calDetail');
  const prev = document.getElementById('calPrev');
  const next = document.getElementById('calNext');
  const list = document.getElementById('progList');
  const pad = n => String(n).padStart(2, '0');
  const key = (y, m, d) => y + '-' + pad(m + 1) + '-' + pad(d);
  const todayKey = (() => { const t = new Date(); return key(t.getFullYear(), t.getMonth(), t.getDate()); })();
  const match = ev => filter === 'sve' || ev.type === filter;
  const fmtDate = k => { const [y, m, d] = k.split('-').map(Number); const dt = new Date(y, m - 1, d); const dn = DAYS[dt.getDay()]; return dn.charAt(0).toUpperCase() + dn.slice(1) + ', ' + d + '. ' + MON_GEN[m - 1] + ' ' + y + '.'; };
  const icons = {
    kviz: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.2l3.6 2.6-1.4 4.2h-4.4L8.4 9.8z" fill="currentColor"/></svg>',
    svirka: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    clock: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5.3l3.4 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  };
  function renderCal() {
    const { y, m } = range[mi];
    title.textContent = MONTHS[m] + ' ' + y;
    prev.disabled = mi === 0; next.disabled = mi === range.length - 1;
    grid.innerHTML = '';
    const first = (new Date(y, m, 1).getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    for (let i = 0; i < first; i++) { const e = document.createElement('span'); e.className = 'day empty'; grid.appendChild(e); }
    for (let d = 1; d <= days; d++) {
      const k = key(y, m, d);
      const ev = EV[k];
      const el = document.createElement(ev ? 'button' : 'span');
      el.className = 'day' + (ev ? ' ev ev-' + ev.type : '') + (k === todayKey ? ' today' : '') + (ev && k === selected ? ' sel' : '') + (ev && !match(ev) ? ' dim' : '');
      el.textContent = d;
      if (ev) {
        el.type = 'button';
        el.dataset.k = k;
        el.setAttribute('aria-label', fmtDate(k) + ', ' + ev.time + ', ' + ev.name);
        el.setAttribute('aria-pressed', String(k === selected));
        el.addEventListener('click', () => { selected = k; renderCal(); renderDetail(); });
      }
      grid.appendChild(el);
    }
  }
  function renderDetail() {
    const ev = EV[selected];
    if (!ev) { detail.innerHTML = ''; return; }
    const label = ev.type === 'kviz' ? 'Kviz' : 'Svirka uživo';
    detail.innerHTML = '<span class="cd-type">' + icons[ev.type] + label + '</span>' +
      '<p class="cd-date">' + fmtDate(selected) + '</p>' +
      '<h3>' + ev.name + '</h3>' +
      '<p class="cd-time">' + icons.clock + 'Početak u ' + ev.time + '</p>' +
      '<p>' + ev.desc + '</p>' +
      '<a class="btn btn-light" href="tel:+381652057133">Rezerviši sto · 065 205 71 33</a>';
  }
  function renderList() {
    const { y, m } = range[mi];
    const pref = y + '-' + pad(m + 1);
    const rows = Object.keys(EV).filter(k => k.startsWith(pref) && match(EV[k])).sort();
    list.innerHTML = rows.map(k => { const ev = EV[k]; const [yy, mm, dd] = k.split('-').map(Number); const dn = DAYS[new Date(yy, mm - 1, dd).getDay()];
      return '<button type="button" class="pl-row" data-k="' + k + '"><span class="d">' + dn + ' ' + dd + '. ' + pad(mm) + '.</span><span class="t">' + ev.time + '</span><span class="n">' + ev.name + '<small>' + ev.desc + '</small></span><span class="k">' + icons[ev.type] + (ev.type === 'kviz' ? 'Kviz' : 'Svirka') + '</span></button>'; }).join('') || '<p style="color:#A3A6AB;padding:16px 4px">Nema događaja za izabrani filter u ovom mesecu.</p>';
    list.querySelectorAll('.pl-row').forEach(b => b.addEventListener('click', () => { selected = b.dataset.k; renderCal(); renderDetail(); document.querySelector('.cal-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  }
  prev.addEventListener('click', () => { if (mi > 0) { mi--; afterMonth(); } });
  next.addEventListener('click', () => { if (mi < range.length - 1) { mi++; afterMonth(); } });
  function afterMonth() {
    const { y, m } = range[mi]; const pref = y + '-' + pad(m + 1);
    if (!selected.startsWith(pref)) { const f = Object.keys(EV).filter(k => k.startsWith(pref) && match(EV[k])).sort()[0]; if (f) selected = f; }
    renderCal(); renderDetail(); renderList();
  }
  document.querySelectorAll('.flt').forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.f;
    document.querySelectorAll('.flt').forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
    const cur = EV[selected];
    if (cur && !match(cur)) { const { y, m } = range[mi]; const pref = y + '-' + pad(m + 1); const f = Object.keys(EV).filter(k => k.startsWith(pref) && match(EV[k])).sort()[0]; if (f) selected = f; }
    renderCal(); renderDetail(); renderList();
  }));
  renderCal(); renderDetail(); renderList();

  // floors
  const FL = {
    p: { num: '01', name: 'Prizemlje', tag: 'Šank, bina i svirke', desc: 'Mesto za one koji žele da budu blizu bine i šanka: svirke uživo, utakmice, kviz i točeno pivo na dohvat ruke.', tags: ['Bina', 'Šank', 'Svirke uživo', 'Kviz'], cta: 'Rezerviši u prizemlju' },
    s: { num: '02', name: 'Sprat', tag: 'Mirniji stolovi za društvo i večeru', desc: 'Sprat je mirniji deo paba, sa stolovima i separeima za društvo, večeru uz Tango burger, picu ili pastu i razgovor bez gužve.', tags: ['Mirniji stolovi', 'Separei', 'Društvo', 'Večera'], cta: 'Rezerviši na spratu' }
  };
  const flBtns = [...document.querySelectorAll('.fl')];
  const info = document.getElementById('floorInfo');
  function setFloor(b) {
    flBtns.forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    const f = FL[b.dataset.fl];
    info.innerHTML = '<p class="floor-num">' + f.num + '</p><h4>' + f.name + '</h4><p class="floor-tag">' + f.tag + '</p><p>' + f.desc + '</p><ul class="floor-tags">' + f.tags.map(t => '<li>' + t + '</li>').join('') + '</ul><a class="btn btn-dark" href="tel:+381652057133">' + f.cta + '</a>';
  }
  flBtns.forEach((b, i) => {
    b.addEventListener('click', () => setFloor(b));
    b.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = flBtns[(i + 1) % flBtns.length]; setFloor(n); n.focus(); } });
  });
})();
