/* SAI Weekly renderer — turns an issue record (window.SAI_ISSUE) into A4 pages. */
(function () {
  const I = window.SAI_ISSUE;
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // allow *italic* and **bold** in copy
  const md = s => esc(s).replace(/&lt;(\/?(?:em|br|b|i|span)(?:\s[^&]*?)?)&gt;/g, '<$1>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  const paras = t => (Array.isArray(t) ? t : String(t || '').split(/\n\n+/)).map(p => `<p>${md(p)}</p>`).join('');
  const img = n => `assets/img/${n}.jpg`;
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
  const SECTIONS = {
    worlds: { t: 'Worlds', v: 'v-worlds' }, craft: { t: 'Behind the Craft', v: 'v-craft' },
    industry: { t: 'Industry Watch', v: 'v-industry' }, culture: { t: 'Cultural Lens', v: 'v-culture' },
    play: { t: 'Scoreboard', v: 'v-play' }, indie: { t: 'Indie Spotlight', v: 'v-play' }
  };
  let pageNo = 0;
  const sourcesAll = [];
  const registerSrc = (it) => { (it.s || []).forEach(([l, u]) => sourcesAll.push({ h: it.h, l, u })); };

  const folio = (label, dark) => `<div class="folio"><span>SAI Weekly · No. ${esc(I.no)} · ${esc(I.dateLong)}</span><span>${esc(label || '')}</span><span class="n">${String(pageNo).padStart(2, '0')}</span></div>`;
  const runhead = (sec, right) => `<div class="runhead"><span class="sec"><i class="cell"></i>${esc(sec)}</span><span>${esc(right || 'What happens in between.')}</span></div>`;
  const page = (cls, html, label) => { pageNo++; return `<section class="page ${cls || ''}" data-p="${pageNo}">${html}${label === false ? '' : folio(label)}</section>`; };
  const CR = window.SAI_CREDITS || {};
  const usedImgs = [];
  const credit = n => { const c = CR[n]; if (!c) return ''; if (!usedImgs.includes(n)) usedImgs.push(n); const a = (c.artist || 'Unknown').replace(/\s*\(.*?\)\s*/g, ' ').trim().slice(0, 48); return `Photo: ${a} · ${c.license} · Wikimedia Commons`; };
  const photo = (name, { h = '60mm', duo = '', tag = '', cap = '', pos = '' } = {}) =>
    `<figure><div class="ph ${duo}" style="height:${h}">${name ? `<img src="${img(name)}" alt="${esc(cap)}" ${pos || (CR[name] && CR[name].pos) ? `style="object-position:${pos || CR[name].pos}"` : ''}>` : ''}${tag ? `<span class="tag">${esc(tag)}</span>` : ''}${name ? `<span class="credit">${esc(credit(name))}</span>` : ''}</div>${cap ? `<figcaption class="cap">${md(cap)}</figcaption>` : ''}</figure>`;
  // b = [image, caption, duo?, object-position?]
  const band = b => b ? `<div class="band"><div class="ph ${b[2] || ''}"><img src="${img(b[0])}" alt="${esc(b[1] || '')}" ${b[3] ? `style="object-position:${b[3]}"` : ''}><span class="credit">${esc(credit(b[0]))}</span></div>${b[1] ? `<div class="cap">${md(b[1])}</div>` : ''}</div>` : '';
  const src = it => (it.s && it.s.length) ? `<div class="src">${it.s.map(([l, u]) => `${esc(l)} (${esc(host(u))})`).join(' · ')}</div>` : '';
  const why = it => it.w ? `<div class="why"><b>${esc(it.wl || 'Why it matters')}</b>${md(it.w)}</div>` : '';
  const kick = (it, fallback) => `<div class="kicker">${esc(it.k || fallback || '')}${it.d ? ` · <span class="meta" style="color:inherit">${esc(it.d)}</span>` : ''}</div>`;

  function article(it, { hc = 'h-m', drop = false, cols = '', fallback = '' } = {}) {
    registerSrc(it);
    return `<article>${kick(it, fallback)}<h3 class="${hc} mt2">${md(it.h)}</h3>${it.dek ? `<p class="dek mt2">${md(it.dek)}</p>` : ''}<div class="body ${drop ? 'drop' : ''} ${cols} mt3">${paras(it.b)}</div>${why(it)}${src(it)}</article>`;
  }

  /* ---------------- pages ---------------- */
  function cover() {
    const bars = Array.from({ length: 34 }, (_, i) => `<i class="${[0, 3, 7, 8, 12, 17, 20, 25, 26, 31, 33].includes(i) ? 'w' : ''}"></i>`).join('');
    return `<section class="page cover" data-p="1">
      <div class="bg"><img src="${img(I.cover.img)}" alt="${esc(I.cover.alt)}"></div>
      <div class="top"><span>No. ${esc(I.no)}</span><span>${esc(I.dateLong)}</span><span>Global gaming, in context</span></div>
      <div class="mast"><span class="sai">SAI</span><span class="wk">Weekly</span><span class="kr">사 이</span></div>
      <div class="strap"><span>What happens in between.</span><span>${esc(I.weekRange)}</span><span>${esc(I.price || 'Free edition')}</span></div>
      <div class="lines">${I.cover.lines.map(l => `<div><small>${esc(l[0])}</small>${md(l[1])}</div>`).join('')}</div>
      <div class="main"><div class="kicker">${esc(I.cover.kicker)}</div><h1>${md(I.cover.title)}</h1><p>${md(I.cover.dek)}</p></div>
      <div class="foot"><span>SAI Entertainment<br>Worlds · Craft · Play · Industry · Culture</span><span style="max-width:70mm;text-align:center;font-size:5pt;letter-spacing:.08em">${esc(I.cover.photoNote || '')}<br>${esc(credit(I.cover.img))}</span><span class="barcode">${bars}</span></div>
      <i class="frag tr" style="right:8mm;top:6.5mm;width:7mm;height:7mm"></i>
    </section>`;
  }

  function contents() {
    const ed = I.editor;
    const toc = I.toc.map(t => `<div class="toc-item"><div class="no">${esc(t[0])}</div><div><div class="sec">${esc(t[1])}</div><h4>${md(t[2])}</h4><p>${md(t[3])}</p></div></div>`).join('');
    return page('', `<div class="inner">
      ${runhead('Contents', `No. ${I.no} · ${I.weekRange}`)}
      <div class="grid" style="grid-template-columns:1.25fr 1fr;gap:8mm;margin-top:6mm;flex:1;min-height:0">
        <div class="col">
          <div class="h-xxl">In this<br><em style="font-weight:300;color:var(--olive)">issue.</em></div>
          <div class="toc-grid" style="grid-template-columns:1fr">${toc}</div>
        </div>
        <div class="col">
          ${photo(I.editorImg, { h: '82mm', duo: 'duo forest', cap: I.editorImgCap })}
          <div class="kicker mt5">Editor's Letter</div>
          <h3 class="h-m mt2">${md(ed.h)}</h3>
          <div class="body mt3" style="font-size:7.9pt">${paras(ed.b)}</div>
          <div class="mt3" style="font:italic 500 9pt/1 var(--serif)">— The SAI Editorial Desk</div>
        </div>
      </div>
      <div class="grid mt4" style="grid-template-columns:repeat(4,1fr);gap:3mm">${[[I.story.img, 'Cover Story'], [I.worlds.lead.img, 'Worlds'], [I.industry.lead.img, 'Industry'], [I.play.img, 'Scoreboard']].map(([n, l]) => `<div>${photo(n, { h: '30mm' })}<div class="kicker mt1">${l}</div></div>`).join('')}</div>
      </div>`, 'Contents');
  }

  function brief() {
    const items = I.brief.map((it, i) => { registerSrc(it); return `<div class="bi"><div class="no">${String(i + 1).padStart(2, '0')}</div><div><div class="meta">${esc(it.k)} · ${esc(it.d)}</div><h4 class="mt1">${md(it.h)}</h4><p>${md(it.b)}</p>${src(it)}</div></div>`; }).join('');
    return page('dark', `<div class="inner">
      ${runhead('The Weekly Brief', 'Ten things, in context')}
      <div class="row" style="justify-content:space-between;align-items:flex-end;margin:5mm 0 3mm">
        <div class="h-xl">The Weekly<br><em style="font-weight:300;color:var(--amber)">Brief.</em></div>
        <p class="dek" style="max-width:70mm;text-align:right">${md(I.briefDek)}</p>
      </div>
      <div class="brief">${items}</div></div>`, 'The Weekly Brief');
  }

  function coverOpener() {
    const c = I.story;
    return `<section class="page dark" data-p="${++pageNo}">
      <div class="abs" style="inset:0"><div class="ph ${c.openerDuo || ''}" style="height:100%"><img src="${img(c.img)}" alt="${esc(c.alt)}" ${c.pos ? `style="object-position:${c.pos}"` : ''}><span class="credit" style="top:auto;bottom:9mm;right:var(--m)">${esc(credit(c.img))}</span></div></div>
      <div class="abs" style="inset:0;background:linear-gradient(180deg,rgba(26,33,27,.2) 0%,rgba(26,33,27,.05) 35%,rgba(26,33,27,.92) 72%,#1a211b 100%)"></div>
      <div class="abs" style="left:var(--m);right:var(--m);top:var(--mt)">${runhead('Cover Story', c.runRight || 'What happened · Why it matters · In between')}</div>
      <div class="abs" style="left:var(--m);right:var(--m);bottom:22mm">
        <div class="kicker">${esc(c.kicker)}</div>
        <h2 class="h-xxl mt3" style="max-width:180mm">${md(c.title)}</h2>
        <p class="dek mt4" style="max-width:140mm;font-size:12.5pt;color:#e6e1d4">${md(c.dek)}</p>
        <div class="row g6 mt5">${c.stats.slice(0, 3).map(s => `<div class="stat sm" style="flex:1;border-top:1pt solid var(--amber);padding-top:2mm"><div class="n">${esc(s[0])}</div><div class="l">${md(s[1])}</div></div>`).join('')}</div>
      </div>
      ${folio('Cover Story')}</section>`;
  }

  function coverBody() {
    const c = I.story; registerSrc(c);
    const chart = c.chart ? `<div class="mt4"><div class="kicker mb2">${esc(c.chart.t)}</div><div class="bars">${c.chart.rows.map(r => `<div class="row ${r[3] ? 'hi' : ''}"><span>${esc(r[0])}</span><span class="bar"><i style="width:${r[1]}%"></i></span><span class="v">${esc(r[2])}</span></div>`).join('')}</div>${c.chart.note ? `<div class="note mt2">${md(c.chart.note)}</div>` : ''}</div>` : '';
    return page('', `<div class="inner">
      ${runhead('Cover Story', c.kicker)}
      <div class="grid" style="grid-template-columns:1fr 1fr 62mm;gap:6mm;margin-top:6mm;${c.band ? '' : 'flex:1;min-height:0'}">
        <div class="body drop" style="grid-column:1/3;column-count:2;column-gap:6mm">
          ${c.sections.map(s => `<p style="break-after:avoid"><b style="font:700 6.4pt/1 var(--sans);letter-spacing:.2em;text-transform:uppercase;color:var(--olive)">${esc(s[0])}</b></p>${paras(s[1])}`).join('')}
        </div>
        <aside class="col g4">
          <div class="pull">“${md(c.pull)}”</div>
          <div class="note">${md(c.pullNote || '')}</div>
          ${c.stats.slice(3).map(s => `<div class="stat sm" style="border-top:1pt solid var(--olive);padding-top:2mm"><div class="n">${esc(s[0])}</div><div class="l">${md(s[1])}</div></div>`).join('')}
          ${chart}
          ${c.img2 ? photo(c.img2, { h: '44mm', cap: c.img2Cap }) : ''}
        </aside>
      </div>
      ${band(c.band)}
      ${src(c)}</div>`, 'Cover Story');
  }

  function sectionOpenerHead(key, sub) {
    const S = SECTIONS[key];
    return `<div class="row" style="justify-content:space-between;align-items:flex-end;margin-top:4mm"><div class="${S.v}">${esc(S.t)}</div><p class="dek" style="max-width:62mm;text-align:right;font-size:9pt">${md(sub || '')}</p></div><div class="rule mt3"></div>`;
  }

  // lead story with big image + up to 3 secondary items
  function sectionPage(key, sec, { dark = false, duo = '' } = {}) {
    const S = SECTIONS[key];
    const lead = sec.lead, items = sec.items || [];
    const n = items.length;
    const cols = n >= 3 ? 3 : n;
    return page(dark ? 'dark' : '', `<div class="inner">
      ${runhead(S.t, sec.run || '')}
      ${sectionOpenerHead(key, sec.sub)}
      <div class="grid mt4" style="grid-template-columns:1.15fr 1fr;gap:6mm">
        ${photo(lead.img, { h: sec.leadH || '78mm', duo, tag: lead.tag || '', cap: lead.cap, pos: lead.pos || '' })}
        ${article(lead, { hc: 'h-l', drop: true, fallback: S.t })}
      </div>
      ${n ? `<div class="grid mt5" style="grid-template-columns:repeat(${cols},1fr);gap:5mm;border-top:1.2pt solid currentColor;padding-top:3.5mm">${items.map(it => `<div>${it.img ? photo(it.img, { h: it.ih || '28mm', duo: it.duo || '', cap: it.ic || '', pos: it.ip || '' }) + '<div class="mt2"></div>' : ''}${article(it, { hc: 'h-s', fallback: S.t })}</div>`).join('')}</div>` : ''}
      ${band(sec.band)}
    </div>`, S.t);
  }

  // dense news page (Industry Watch part 2 / mixed)
  function newsGrid(key, list, { title, sub, chart, dark = false, from = '' } = {}) {
    const S = SECTIONS[key];
    const ch = chart ? `<div class="${dark ? 'card' : 'box-forest'}" style="break-inside:avoid"><div class="kicker">${esc(chart.t)}</div><div class="bars mt3">${chart.rows.map(r => `<div class="row ${r[3] ? 'hi' : ''}"><span>${esc(r[0])}</span><span class="bar"><i style="width:${r[1]}%"></i></span><span class="v">${esc(r[2])}</span></div>`).join('')}</div>${chart.note ? `<div class="note mt2" style="color:#b9b5a7">${md(chart.note)}</div>` : ''}</div>` : '';
    return page(dark ? 'dark' : '', `<div class="inner">
      ${runhead(S.t, title || '')}
      ${sub ? `<p class="dek mt3" style="max-width:150mm">${md(sub)}</p>` : ''}
      <div class="cols-3 mt4" style="column-rule:.5pt solid var(--rule)">
        ${list.map(it => `<div style="break-inside:avoid;margin-bottom:4.2mm">${it.img ? photo(it.img, { h: it.ih || '30mm', duo: it.duo || '', cap: it.ic || '', pos: it.ip || '' }) + '<div class="mt2"></div>' : ''}${article(it, { hc: 'h-s', fallback: S.t })}</div>`).join('')}
        ${ch}
      </div>${band(I[from + 'Band'])}</div>`, S.t);
  }

  function scoreboard() {
    const P = I.play;
    const rows = P.table.map(r => `<tr class="${r[3] ? 'hi' : ''}"><td class="r">${esc(r[0])}</td><td>${md(r[1])}</td><td style="text-align:right" class="r">${esc(r[2])}</td></tr>`).join('');
    return page('dark', `<div class="inner">
      ${runhead('Play · Scoreboard', P.run || 'Results, records and the numbers behind them')}
      ${sectionOpenerHead('play', P.sub)}
      <div class="grid mt4" style="grid-template-columns:1fr 1fr;gap:6mm">
        <div>${photo(P.img, { h: '62mm', cap: P.cap })}
          <table class="score mt4"><thead><tr><th>Date</th><th>Result</th><th style="text-align:right">Event</th></tr></thead><tbody>${rows}</tbody></table>
          ${P.tableSrc ? `<div class="src">${esc(P.tableSrc)}</div>` : ''}
        </div>
        <div class="col g4">${P.items.map(it => article(it, { hc: 'h-s', fallback: 'Play' })).join('<div class="rule"></div>')}</div>
      </div>${band(P.band)}</div>`, 'Scoreboard');
  }

  function indie() {
    const D = I.indie;
    return page('stone', `<div class="inner">
      ${runhead('Indie Spotlight', D.run || 'Small teams, sharp ideas')}
      ${sectionOpenerHead('indie', D.sub)}
      <div class="grid mt4" style="grid-template-columns:1.1fr 1fr;gap:6mm">
        ${photo(D.img, { h: '70mm', cap: D.cap })}
        <div class="col g3">${D.items.slice(0, 2).map(it => `<div class="card">${article(it, { hc: 'h-s', fallback: 'Indie' })}</div>`).join('')}</div>
      </div>
      <div class="grid mt4" style="grid-template-columns:repeat(${Math.min(3, D.items.length - 2)},1fr);gap:5mm">${D.items.slice(2).map(it => `<div class="card">${article(it, { hc: 'h-s', fallback: 'Indie' })}</div>`).join('')}</div>
      ${band(D.band)}
    </div>`, 'Indie Spotlight');
  }

  function numbers() {
    const N = I.numbers;
    return page('olive', `<div class="inner">
      ${runhead('By the Numbers', 'This week, counted')}
      <div class="h-xl mt5" style="color:var(--parchment)">The week<br><em style="font-weight:300;color:var(--amber)">in numbers.</em></div>
      <div class="grid mt6" style="grid-template-columns:repeat(2,1fr);gap:6mm 8mm">
        ${N.map(s => `<div class="stat" style="border-top:1pt solid rgba(242,238,227,.5);padding-top:3mm"><div class="n">${esc(s[0])}</div><div class="l" style="font-size:7.6pt">${md(s[1])}</div><div class="src" style="color:#cfd3bd">${esc(s[2])}</div></div>`).join('')}
      </div></div>`, 'By the Numbers');
  }

  function whatsNext() {
    const W = I.next;
    return page('dark', `<div class="inner">
      ${runhead("What's Next", 'Dates to keep')}
      <div class="grid mt5" style="grid-template-columns:1fr 1.35fr;gap:8mm;flex:1">
        <div class="col">
          <div class="h-xl">What's<br><em style="font-weight:300;color:var(--amber)">next.</em></div>
          <p class="dek mt4">${md(W.sub)}</p>
          <div class="mt5">${photo(W.img, { h: '92mm', duo: W.duo || '' , cap: W.cap })}</div>
        </div>
        <div class="cal">${W.events.map(e => `<div class="ev"><div class="d">${esc(e[0])}<small>${esc(e[1])}</small></div><div><h4>${md(e[2])}</h4><p>${md(e[3])}</p></div></div>`).join('')}</div>
      </div></div>`, "What's Next");
  }

  function sourcesPage() {
    const seen = new Set();
    const all = sourcesAll.filter(s => { const k = s.u; if (seen.has(k)) return false; seen.add(k); return true; });
    const FIRST = 20, MORE = 54;
    const list = all.slice(0, FIRST);
    const rest = [];
    for (let i = FIRST; i < all.length; i += MORE) rest.push(all.slice(i, i + MORE));
    const li = s => `<li><b>${md(s.h)}</b>${esc(s.l)}<br><span>${esc(s.u)}</span></li>`;
    const cont = rest.map(chunk => page('', `<div class="inner">
      ${runhead('Sources & Credits', 'Sources, continued')}
      <ul class="sources mt4" style="column-count:3">${chunk.map(li).join('')}</ul></div>`, 'Sources'));
    return [page('', `<div class="inner">
      ${runhead('Sources & Credits', 'Transparency is a value, not a footnote')}
      <div class="grid mt4" style="grid-template-columns:1fr 2.2fr;gap:8mm">
        <div class="col g3">
          <div class="h-l">Sources &amp;<br>credits.</div>
          <p class="body" style="font-size:7.3pt">${md(I.method)}</p>
          <div class="box-forest"><div class="kicker">Photography</div><p class="body mt2" style="font-size:6.4pt;line-height:1.4">${md('Photographs are free-licensed files from Wikimedia Commons, used under the licence shown. Some show the place, person or hardware a story is about rather than the event itself; captions say which.')}</p>
            <div class="mt2" style="font:500 5.3pt/1.35 var(--mono);color:#c9c5b6">${usedImgs.map(n => { const c = CR[n]; return `${esc(c.title)} — ${esc((c.artist || '').slice(0, 40))}, ${esc(c.license)}`; }).join('<br>')}</div></div>
          <div class="note">SAI Weekly is a nonprofit graduation project by Public Relations and Advertising students at Çankaya University (HİR 403). Editorial Desk: Fatıma Betül Aydın (design), Emre Bulut (copy), Seymen Değirmenci (social & sourcing).</div>
        </div>
        <ul class="sources">${list.map(li).join('')}</ul>
      </div></div>`, 'Sources'), ...cont];
  }

  function backCover() {
    const cells = [];
    const c = 10, r = 15, pick = (i) => ['a', 'b', 'c', '', 'b', 'a', '', 'c', 'a', 'b', '', ''][(i * 7 + (i >> 3)) % 12];
    for (let i = 0; i < c * r; i++) cells.push(`<span class="${i === 63 ? 'x' : pick(i)}"></span>`);
    return `<section class="page dark" data-p="${++pageNo}">
      <div class="pattern" style="--c:${c};--pc:#2f3b30">${cells.join('')}</div>
      <div class="abs" style="left:14mm;right:14mm;bottom:16mm">
        <div class="kicker">Next week · No. ${esc(I.nextNo)}</div>
        <div class="h-l mt3" style="max-width:150mm">${md(I.nextTeaser)}</div>
        <div class="rule mt5" style="border-color:#55624f"></div>
        <div class="row mt4" style="justify-content:space-between;align-items:flex-end">
          <div><div style="font:800 40pt/.8 var(--serif);letter-spacing:-.04em">SAI</div><div style="font:600 6.6pt/1 var(--sans);letter-spacing:.42em;margin-top:2mm">ENTERTAINMENT</div></div>
          <div style="text-align:right"><div style="font:italic 400 15pt/1.1 var(--serif);color:var(--amber)">What happens in between.</div><div class="meta mt2" style="color:var(--stone)">Exploring the connections that shape gaming.</div></div>
        </div>
      </div></section>`;
  }

  /* ---------------- assemble ---------------- */
  pageNo = 1;
  const out = [cover(), contents(), brief(), coverOpener(), coverBody()];
  I.order.forEach(o => {
    if (o.t === 'section') out.push(sectionPage(o.key, I[o.from || o.key], o));
    else if (o.t === 'grid') out.push(newsGrid(o.key, I[o.from], Object.assign({}, o, { chart: I[o.chartFrom] })));
    else if (o.t === 'play') out.push(scoreboard());
    else if (o.t === 'indie') out.push(indie());
    else if (o.t === 'numbers') out.push(numbers());
    else if (o.t === 'next') out.push(whatsNext());
  });
  out.push(...sourcesPage(), backCover());

  document.title = `SAI Weekly No. ${I.no} — ${I.cover.titlePlain || ''}`;
  const book = document.getElementById('book');
  book.innerHTML = out.map(p => `<div class="pg-scale">${p}</div>`).join('');

  // count items for QA
  window.SAI_COUNT = (I.brief.length + 1 + I.order.reduce((a, o) => a + (o.t === 'section' ? 1 + (I[o.from || o.key].items || []).length : o.t === 'grid' ? I[o.from].length : o.t === 'play' ? I.play.items.length + I.play.table.length * 0 : o.t === 'indie' ? I.indie.items.length : 0), 0));

  /* ---------------- viewer ---------------- */
  const PX = 793.7; // 210mm in CSS px
  let mode = localStorage.getItem('saiw-mode') || 'spreads';
  function layout() {
    const vw = document.documentElement.clientWidth;
    book.className = 'book ' + mode;
    const per = mode === 'spreads' ? 2 : 1;
    const z = Math.min(1.25, (vw - 60) / (PX * per));
    document.documentElement.style.setProperty('--z', z.toFixed(4));
    book.querySelector('.spacer')?.remove();
    if (mode === 'spreads') { const sp = document.createElement('div'); sp.className = 'pg-scale spacer'; sp.style.visibility = 'hidden'; book.prepend(sp); book.style.width = (PX * 2 * z) + 'px'; book.style.margin = '0 auto'; }
    else { book.style.width = ''; }
  }
  document.getElementById('mode')?.addEventListener('click', () => { mode = mode === 'spreads' ? 'single' : 'spreads'; localStorage.setItem('saiw-mode', mode); layout(); });
  document.getElementById('print')?.addEventListener('click', () => window.print());
  window.addEventListener('resize', layout);
  window.addEventListener('beforeprint', () => { book.querySelector('.spacer')?.remove(); });
  window.addEventListener('afterprint', layout);
  layout();
  // drop photo bands that ended up too short to read as a picture
  const fitBands = () => book.querySelectorAll('.band').forEach(b => { b.style.display = ''; if (b.offsetHeight < 24 * 3.78) b.style.display = 'none'; });
  fitBands(); document.fonts.ready.then(fitBands);

  // QA helpers (dev only): jump to a page; list pages whose content runs past the folio line
  window.goPage = n => { const p = book.querySelectorAll('.page')[n - 1]; window.scrollTo(0, p.parentElement.getBoundingClientRect().top + scrollY - document.querySelector('.viewer-bar').offsetHeight); };
  window.qa = () => [...book.querySelectorAll('.page')].map((p, i) => {
    const pr = p.getBoundingClientRect(), z = pr.height / p.offsetHeight, limit = pr.bottom - 11 * 3.78 * z;
    let over = 0; p.querySelectorAll('.inner *').forEach(el => { if (el.children.length === 0 && el.textContent.trim()) { const b = el.getBoundingClientRect().bottom; if (b > limit) over = Math.max(over, Math.round((b - limit) / z)); } });
    const inner = p.querySelector('.inner'); const colOver = inner ? [...inner.querySelectorAll('[class*=cols], .body')].some(c => c.scrollWidth > c.clientWidth + 2) : false;
    return over || colOver ? `p${i + 1}: +${over}px${colOver ? ' (columns overflow)' : ''}` : null;
  }).filter(Boolean);
})();
