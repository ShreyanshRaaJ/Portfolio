(() => {
  'use strict';
  const data = window.PHARMA_DATA;
  const appRoot = document.getElementById('app');
  const authorName = data.author || 'Shreyansh Raj';
  const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  const link = (label, href, className = '') => '<a class="' + e(className) + '" href="' + e(href) + '">' + e(label) + '</a>';
  const sourceById = id => data.sources.find(source => source.id === id);
  const sourcesFor = ids => ids.map(sourceById).filter(Boolean);
  const articleHref = article => '/blog/' + article.slug + '/';
  const companyHref = company => '/blog/companies/' + company.slug + '/';
  const categoryHref = category => '/blog/category/' + category.slug + '/';
  const path = window.location.pathname.replace(/\/+$/, '') || '/blog';
  const pagePath = path === '/blog' ? '/blog/' : path + '/';
  const activeFor = href => pagePath === href || (href === '/blog/categories/' && pagePath.startsWith('/blog/category/')) || (href === '/blog/companies/' && pagePath.startsWith('/blog/companies/')) ? ' aria-current="page"' : '';
  const THEME_KEY = 'pharma-theme';
  function getStoredTheme() { try { const v = localStorage.getItem(THEME_KEY); return v === 'dark' || v === 'light' ? v : null; } catch { return null; } }
  function resolveTheme() { return getStoredTheme() || 'light'; }
  function applyTheme(theme, instant = false) {
    const isDark = theme === 'dark';
    if (instant) document.documentElement.classList.add('theme-switching');
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#11151a' : '#f6f2ea');
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    });
    if (instant) {
      void document.documentElement.offsetHeight;
      requestAnimationFrame(() => document.documentElement.classList.remove('theme-switching'));
    }
  }
  applyTheme(resolveTheme());

  function renderArticleCover(article, catTitle) {
    const code = (article.type || 'Research').toUpperCase();
    const motifMap = {
      'value-chain': '<g stroke="currentColor" stroke-width="1.2" opacity="0.65"><rect x="44" y="106" width="54" height="36" rx="3"/><rect x="120" y="92" width="54" height="50" rx="3"/><rect x="196" y="76" width="54" height="66" rx="3" fill="var(--green-soft)" stroke="var(--green)"/><rect x="272" y="60" width="60" height="82" rx="3"/><path d="M98 124h20M174 118h20M250 108h20" stroke="var(--green)"/></g>',
      'patent-lifecycle': '<g fill="none" stroke-width="1.6"><line x1="44" y1="146" x2="340" y2="146" stroke="currentColor" opacity="0.35"/><path d="M48 144 C 96 150, 134 146, 160 132 C 194 108, 220 56, 252 54 C 272 54, 286 112, 336 128" stroke="var(--green)" stroke-width="2.2"/><circle cx="252" cy="54" r="4.5" fill="var(--green)"/><line x1="252" y1="42" x2="252" y2="146" stroke="var(--clay)" stroke-dasharray="3 3" stroke-width="1.1"/></g>',
      'business-models': '<g stroke="currentColor" stroke-width="1.1" fill="none"><circle cx="148" cy="108" r="48" opacity="0.5"/><circle cx="204" cy="108" r="48" stroke="var(--green)" stroke-width="1.5"/><circle cx="260" cy="108" r="48" opacity="0.5"/><circle cx="204" cy="108" r="5" fill="var(--clay)" stroke="none"/></g>',
      'financial-flow': '<g stroke="currentColor" stroke-width="1.1"><rect x="52" y="114" width="38" height="34" fill="var(--green-soft)" stroke="var(--green)"/><rect x="110" y="94" width="38" height="54" fill="var(--green-soft)" stroke="var(--green)"/><rect x="168" y="74" width="38" height="74" fill="var(--green-soft)" stroke="var(--green)"/><rect x="226" y="88" width="38" height="60" fill="none"/><rect x="284" y="64" width="38" height="84" fill="var(--green)" stroke="var(--green)"/><line x1="44" y1="148" x2="336" y2="148" opacity="0.4"/></g>',
      'regulatory-ladder': '<g stroke="currentColor" stroke-width="1.2" fill="none"><polygon points="190,46 310,98 190,150 70,98" opacity="0.4"/><polygon points="190,62 276,98 190,134 104,98" stroke="var(--green)" stroke-width="1.5"/><circle cx="190" cy="98" r="14" fill="var(--green-soft)" stroke="var(--green)"/><circle cx="190" cy="98" r="3.5" fill="var(--clay)" stroke="none"/></g>'
    };
    const motif = motifMap[article.diagram] || motifMap['business-models'];
    return '<figure class="article-cover"><svg viewBox="0 0 384 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Editorial cover plate for ' + e(article.title) + '"><rect width="384" height="240" fill="var(--surface)"/><g stroke="var(--line)" stroke-width="0.75" opacity="0.55"><line x1="0" y1="40" x2="384" y2="40"/><line x1="0" y1="196" x2="384" y2="196"/><line x1="36" y1="0" x2="36" y2="240"/><line x1="348" y1="0" x2="348" y2="240"/></g><text x="44" y="26" fill="var(--green)" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="500" letter-spacing="1.2">PHARMA INSIDER · ' + e(code) + '</text><g color="var(--ink)">' + motif + '</g><text x="44" y="220" fill="var(--muted)" font-family="Newsreader, Georgia, serif" font-size="13">' + e(catTitle) + '</text><text x="340" y="220" text-anchor="end" fill="var(--muted)" font-family="IBM Plex Mono, monospace" font-size="10">' + e(article.readTime || '7 min read') + '</text></svg></figure>';
  }

  function hairlineEditorialFigure() {
    return '<div class="hairline-stage" data-hairline aria-hidden="true"><svg class="hairline-svg" viewBox="0 0 220 160" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><g class="hairline-layer" data-depth="1" opacity="0.34"><polygon points="110,126 196,86 110,46 24,86" stroke-width="1"/><line x1="67" y1="66" x2="153" y2="106" stroke-width="0.75" stroke-dasharray="3 4"/><line x1="153" y1="66" x2="67" y2="106" stroke-width="0.75" stroke-dasharray="3 4"/></g><g class="hairline-layer" data-depth="2" opacity="0.65"><polygon points="110,104 184,70 110,36 36,70" stroke-width="1.15"/><polyline points="36,70 36,78 110,112 184,78 184,70" stroke-width="1"/><line x1="78" y1="62" x2="132" y2="87" stroke-width="0.9"/><line x1="90" y1="54" x2="144" y2="79" stroke-width="0.9"/></g><g class="hairline-layer" data-depth="3"><polygon points="110,80 172,51 110,22 48,51" stroke-width="1.4"/><polyline points="48,51 48,58 110,87 172,58 172,51" stroke-width="1.2"/><circle cx="110" cy="51" r="4.5" stroke-width="1.4"/><circle cx="88" cy="45" r="2.2" fill="currentColor" stroke="none"/><circle cx="132" cy="57" r="2.2" fill="currentColor" stroke="none"/><line x1="90" y1="45.6" x2="105.6" y2="49.8" stroke-width="1.1"/><line x1="114.4" y1="52.2" x2="130" y2="56.4" stroke-width="1.1"/></g></svg></div>';
  }

  function renderDiagram(kind) {
    const diagrams = {
      'value-chain': {
        title: 'Pharmaceutical Manufacturing Value Chain',
        credit: 'PHARMA INSIDER · Educational value-chain diagram',
        svg: '<svg viewBox="0 0 680 170" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Five-stage pharmaceutical value chain from Key Starting Materials to Patient"><g stroke="currentColor" stroke-width="1.2"><rect x="14" y="42" width="114" height="72" rx="4" class="diag-box"/><rect x="148" y="42" width="114" height="72" rx="4" class="diag-box"/><rect x="282" y="42" width="114" height="72" rx="4" class="diag-box diag-accent"/><rect x="416" y="42" width="114" height="72" rx="4" class="diag-box"/><rect x="550" y="42" width="116" height="72" rx="4" class="diag-box"/><path d="M128 78h16m-4-4 4 4-4 4M262 78h16m-4-4 4 4-4 4M396 78h16m-4-4 4 4-4 4M530 78h16m-4-4 4 4-4 4" class="diag-arrow"/></g><g class="diag-num"><text x="26" y="62">01</text><text x="160" y="62">02</text><text x="294" y="62">03</text><text x="428" y="62">04</text><text x="562" y="62">05</text></g><g class="diag-title"><text x="26" y="82">KSMs</text><text x="160" y="82">Intermediates</text><text x="294" y="82">APIs</text><text x="428" y="82">Formulations</text><text x="562" y="82">Access</text></g><g class="diag-sub"><text x="26" y="100">Base chemistry</text><text x="160" y="100">Multi-step synthesis</text><text x="294" y="100">Active substance</text><text x="428" y="100">Tablets / sterile</text><text x="562" y="100">Distributors &amp; care</text></g><text x="14" y="146" class="diag-note">Upstream concentration risk (chemistry &amp; fermentation) → Downstream brand &amp; regulatory moat (dosage &amp; distribution)</text></svg>'
      },
      'patent-lifecycle': {
        title: 'Originator Product Life Cycle & Post-Patent Revenue Curve',
        credit: 'PHARMA INSIDER · Illustrative economic curve (not to scale)',
        svg: '<svg viewBox="0 0 680 210" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustrative drug revenue curve showing R&D investment, patent exclusivity peak, and generic entry after loss of exclusivity"><line x1="48" y1="154" x2="646" y2="154" class="diag-axis"/><line x1="48" y1="24" x2="48" y2="176" class="diag-axis"/><line x1="258" y1="28" x2="258" y2="154" class="diag-dash"/><line x1="470" y1="28" x2="470" y2="154" class="diag-dash"/><path d="M56 156 C 110 162, 180 170, 258 154 C 304 128, 355 56, 430 46 C 452 44, 462 46, 470 50 C 488 94, 514 134, 636 144" class="diag-curve" stroke-width="2.2"/><circle cx="258" cy="154" r="4" class="diag-dot"/><circle cx="430" cy="46" r="4.5" class="diag-dot"/><circle cx="470" cy="50" r="4" class="diag-dot"/><g class="diag-sub"><text x="72" y="138">R&amp;D &amp; Clinical Trials</text><text x="72" y="176">(Net cash outflow)</text><text x="270" y="38">Approval &amp; Launch</text><text x="332" y="128">Patent Exclusivity Peak</text><text x="480" y="38">Loss of Exclusivity</text><text x="518" y="88">Generic / Biosimilar</text><text x="518" y="103">Price Compression</text></g></svg>'
      },
      'business-models': {
        title: 'Three Pharmaceutical Operating Models Compared',
        credit: 'PHARMA INSIDER · Structural business-model framework',
        svg: '<svg viewBox="0 0 680 185" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Comparison of Global Innovators, US Unbranded Generics, and Indian Branded Generics"><rect x="16" y="20" width="202" height="145" rx="4" class="diag-box diag-accent"/><rect x="239" y="20" width="202" height="145" rx="4" class="diag-box"/><rect x="462" y="20" width="202" height="145" rx="4" class="diag-box"/><g class="diag-num"><text x="30" y="42">MODEL A</text><text x="253" y="42">MODEL B</text><text x="476" y="42">MODEL C</text></g><g class="diag-title"><text x="30" y="64">Global Originators</text><text x="253" y="64">US Commodity Generics</text><text x="476" y="64">Indian Branded Generics</text></g><g class="diag-sub"><text x="30" y="92">• High clinical R&amp;D risk</text><text x="30" y="112">• Patent pricing power</text><text x="30" y="132">• Steep LOE cliffs</text><text x="253" y="92">• Bioequivalence focus</text><text x="253" y="112">• GPO buyer leverage</text><text x="253" y="132">• Cost &amp; cGMP execution</text><text x="476" y="92">• Doctor brand loyalty</text><text x="476" y="112">• Field-force density</text><text x="476" y="132">• Steady cash generation</text></g></svg>'
      },
      'financial-flow': {
        title: 'From Reported Revenue to Real Cash Generation',
        credit: 'PHARMA INSIDER · Annual-report diagnostic sequence',
        svg: '<svg viewBox="0 0 680 165" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Financial flow from Net Revenue through Gross Margin, R&D and SG&A, EBITDA, Working Capital and Capex to Free Cash Flow"><g stroke="currentColor" stroke-width="1.2"><rect x="12" y="38" width="120" height="72" rx="4" class="diag-box"/><rect x="148" y="38" width="120" height="72" rx="4" class="diag-box"/><rect x="284" y="38" width="120" height="72" rx="4" class="diag-box"/><rect x="420" y="38" width="120" height="72" rx="4" class="diag-box"/><rect x="556" y="38" width="112" height="72" rx="4" class="diag-box diag-accent"/><path d="M132 74h14m-4-4 4 4-4 4M268 74h14m-4-4 4 4-4 4M404 74h14m-4-4 4 4-4 4M540 74h14m-4-4 4 4-4 4" class="diag-arrow"/></g><g class="diag-title"><text x="24" y="66">Net Sales</text><text x="160" y="66">Gross Profit</text><text x="296" y="66">EBITDA</text><text x="432" y="66">Operating Cash</text><text x="568" y="66">Free Cash</text></g><g class="diag-sub"><text x="24" y="88">After rebates</text><text x="160" y="88">Less API &amp; COGS</text><text x="296" y="88">Less R&amp;D &amp; SG&amp;A</text><text x="432" y="88">Adjust working cap.</text><text x="568" y="88">Less plant capex</text></g><text x="12" y="142" class="diag-note">Key check: Track multi-year CFO / EBITDA conversion — accounting profit without cash conversion signals working-capital strain.</text></svg>'
      },
      'regulatory-ladder': {
        title: 'Manufacturing Quality & Regulatory Inspection Ladder',
        credit: 'PHARMA INSIDER · Educational compliance overview (USFDA framework)',
        svg: '<svg viewBox="0 0 680 170" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Escalation ladder from Routine cGMP Inspection to Form 483, VAI or OAI classification, Warning Letter, and Remediation"><g stroke="currentColor" stroke-width="1.2"><rect x="14" y="42" width="144" height="70" rx="4" class="diag-box"/><rect x="182" y="42" width="144" height="70" rx="4" class="diag-box"/><rect x="350" y="42" width="144" height="70" rx="4" class="diag-box"/><rect x="518" y="42" width="148" height="70" rx="4" class="diag-box diag-accent"/><path d="M158 77h20m-4-4 4 4-4 4M326 77h20m-4-4 4 4-4 4M494 77h20m-4-4 4 4-4 4" class="diag-arrow"/></g><g class="diag-num"><text x="26" y="62">STAGE 1</text><text x="194" y="62">STAGE 2</text><text x="362" y="62">STAGE 3</text><text x="530" y="62">STAGE 4</text></g><g class="diag-title"><text x="26" y="82">cGMP Inspection</text><text x="194" y="82">Form 483</text><text x="362" y="82">VAI / OAI Status</text><text x="530" y="82">Warning / Alert</text></g><g class="diag-sub"><text x="26" y="100">Site &amp; data audit</text><text x="194" y="100">Initial observations</text><text x="362" y="100">Agency classification</text><text x="530" y="100">Approval freeze risk</text></g><text x="14" y="146" class="diag-note">Precision matters: A Form 483 observation is an inspectional note, not automatically a final Warning Letter or Import Alert.</text></svg>'
      }
    };
    const item = diagrams[kind];
    if (!item) return '';
    return '<figure class="article-diagram"><div class="diagram-head">' + e(item.title) + '</div><div class="diagram-canvas">' + item.svg + '</div><figcaption>' + e(item.credit) + '</figcaption></figure>';
  }

  function renderTable(table) {
    if (!table || !table.headers || !table.rows) return '';
    const head = table.headers.map(h => '<th scope="col">' + e(h) + '</th>').join('');
    const body = table.rows.map(row => '<tr>' + row.map((cell, idx) => idx === 0 ? '<th scope="row">' + e(cell) + '</th>' : '<td>' + e(cell) + '</td>').join('') + '</tr>').join('');
    return '<div class="table-wrap"><table class="data-table"><caption>' + e(table.caption) + '</caption><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  function header() {
    const nav = [
      ['/blog/', 'Home'], ['/blog/articles/', 'Articles'], ['/blog/categories/', 'Industry Analysis'],
      ['/blog/companies/', 'Companies'], ['/blog/about/', 'About'], ['/blog/sources/', 'Research Sources']
    ];
    const navHtml = nav.map(([href, label]) => '<a href="' + href + '"' + activeFor(href) + '>' + label + '</a>').join('');
    const searchIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
    const form = '<form class="search-form" action="/blog/search/" method="get" role="search"><label class="visually-hidden" for="site-search">Search articles and companies</label><input id="site-search" type="search" name="q" placeholder="Search research" required><button type="submit" aria-label="Search">' + searchIcon + '</button></form>';
    const themeBtn = '<button class="theme-toggle" type="button" aria-label="Toggle dark mode" aria-pressed="false" title="Toggle dark mode"><svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg></button>';
    return '<a class="skip-link" href="#main-content">Skip to content</a><header class="topbar"><div class="wrap topbar-inner"><a class="brand" href="/blog/" aria-label="PHARMA INSIDER home"><span class="brand-mark" aria-hidden="true">PI</span><span class="brand-copy"><span class="brand-name">PHARMA INSIDER</span><span class="brand-tag">Understanding the Business Behind Medicines.</span></span></a><nav class="primary-nav" aria-label="Primary navigation">' + navHtml + '</nav>' + form + '<a class="portfolio-link" href="/" aria-label="Return to Shreyansh Raj portfolio">Portfolio ↗</a><div class="topbar-controls">' + themeBtn + '<button class="menu-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-panel"><span></span><span></span><span></span></button></div></div><div class="wrap mobile-panel" id="mobile-panel" hidden><nav aria-label="Mobile navigation">' + navHtml + '<a class="portfolio-link" href="/">Back to portfolio ↗</a></nav>' + form.replaceAll('site-search','mobile-site-search') + '</div></header>';
  }
  function footer() {
    return '<footer class="footer"><div class="wrap footer-inner"><div><div class="footer-brand">PHARMA INSIDER</div><p class="footer-note">Edited by ' + e(authorName) + ' · Research · Analyse · Understand</p></div><nav class="footer-links" aria-label="Footer navigation"><a href="/blog/articles/">Articles</a><a href="/blog/companies/">Companies</a><a href="/blog/sources/">Research sources</a><a href="/blog/about/">About</a><a href="/">Portfolio ↗</a></nav><span class="footer-credit">Independent pharmaceutical business &amp; industry research</span></div></footer>';
  }
  function shell(content) { appRoot.innerHTML = header() + '<main id="main-content" class="site-main"><div class="wrap">' + content + '</div></main>' + footer(); setup(); }
  function breadcrumb(items) { return '<nav class="breadcrumb" aria-label="Breadcrumb">' + items.map((item, i) => (i ? '<span aria-hidden="true">/</span>' : '') + (i === items.length - 1 ? '<span aria-current="page">' + e(item.label) + '</span>' : link(item.label, item.href))).join('') + '</nav>'; }

  function articleCard(article) {
    const category = data.categories.find(item => item.slug === article.categories[0]);
    return '<article class="card article-card" data-search-item><div class="card-top"><span class="tag">' + e(category ? category.title : 'Research') + '</span><span class="tag-meta">' + e(article.type || 'Analysis') + '</span></div><h3><a href="' + articleHref(article) + '">' + e(article.title) + '</a></h3><p class="card-copy">' + e(article.summary) + '</p><div class="card-footer"><span>By ' + e(authorName) + '</span><span aria-hidden="true">·</span><span>' + e(article.readTime || '7 min read') + '</span></div><a class="card-link" href="' + articleHref(article) + '">Read analysis <span class="arrow" aria-hidden="true">→</span></a></article>';
  }

  function companyCard(company) {
    return '<a class="card company-card" data-search-item href="' + companyHref(company) + '"><div class="card-top"><span class="tag">' + e(company.market) + '</span><span class="company-market">Company briefing</span></div><h3>' + e(company.name) + '</h3><p class="card-copy">' + e(company.angle) + '</p><span class="card-link">Open company briefing <span class="arrow" aria-hidden="true">→</span></span></a>';
  }

  function categoryCard(category) {
    const count = data.articles.filter(article => article.categories.includes(category.slug)).length;
    return '<a class="category-card" href="' + categoryHref(category) + '"><strong>' + e(category.title) + '</strong><span>' + count + (count === 1 ? ' research essay' : ' research essays') + ' <span class="arrow" aria-hidden="true">→</span></span></a>';
  }

  function sectionHead(kicker, title, copy, more) {
    return '<div class="section-head"><div><p class="section-kicker">' + e(kicker) + '</p><h2 class="section-title">' + e(title) + '</h2>' + (copy ? '<p class="section-copy">' + e(copy) + '</p>' : '') + '</div>' + (more || '') + '</div>';
  }

  function homePage() {
    const featured = ['indian-pharma-from-generics-to-global-healthcare-powerhouse', 'how-big-pharma-makes-money', 'mankind-pharma-domestic-business-specialty-healthcare'].map(slug => data.articles.find(a => a.slug === slug)).filter(Boolean);
    const companyPicks = data.companies.slice(0, 8);
    return '<section class="hero"><div class="hero-grid"><div class="hero-copy-block"><span class="eyebrow">Independent pharmaceutical business research · By ' + e(authorName) + '</span><h1>Understanding the Business Behind Medicines.</h1><p class="hero-copy">Clear, structured analysis of how global innovators and Indian drugmakers actually make money — from patent cliffs and API chemistry to manufacturing compliance, specialty pivots, and financial statements.</p><div class="hero-actions"><a class="button button-primary" href="/blog/articles/">Read Latest Research <span class="arrow" aria-hidden="true">→</span></a><a class="button button-secondary" href="/blog/companies/">Company Briefings</a></div></div><figure class="hero-visual"><img src="/blog/assets/hero-pharma.png" alt="An unlabelled medicine vial and blister strip beside an open ledger on a research desk" width="198" height="112" fetchpriority="high"><figcaption><span>PHARMA INSIDER</span><span>Business &amp; Financial Analysis</span></figcaption></figure></div></section><div class="promise" aria-label="Editorial principles"><div class="promise-item"><span class="promise-number">01</span><strong>Business Mechanics</strong></div><div class="promise-item"><span class="promise-number">02</span><strong>Financial Discipline</strong></div><div class="promise-item"><span class="promise-number">03</span><strong>Primary Sources</strong></div></div><section class="section">' + sectionHead('Featured research', 'Essential industry essays', 'Analytical deep dives written in plain English for students, founders, researchers, and curious readers.', link('Browse all 10 essays', '/blog/articles/', 'text-link')) + '<div class="grid">' + featured.map(articleCard).join('') + '</div></section><section class="section">' + sectionHead('Explore the coverage', 'Ten research domains', 'Follow the core business, regulatory, and operational forces shaping modern medicine.', link('All categories', '/blog/categories/', 'text-link')) + '<div class="category-grid">' + data.categories.map(categoryCard).join('') + '</div></section><section class="section">' + sectionHead('Corporate briefings', 'Company directory', 'Structured business-model profiles spanning four global originators and ten major Indian pharmaceutical firms.', link('Open full directory', '/blog/companies/', 'text-link')) + '<div class="company-strip">' + companyPicks.map(company => '<a class="company-chip" href="' + companyHref(company) + '"><span>' + e(company.name) + '</span><span class="company-market">' + e(company.market) + '</span></a>').join('') + '</div></section><section class="about-callout"><div><h2>Independent, analytical, and free of hype.</h2><p>PHARMA INSIDER explains pharmaceutical strategy, supply chains, manufacturing economics, and financial reporting without promotional fluff, fabricated statistics, or investment advice.</p></div>' + hairlineEditorialFigure() + '<a class="button button-primary" href="/blog/about/">About the publication <span class="arrow" aria-hidden="true">→</span></a></section>';
  }

  function listPageIntro(kicker, title, copy) { return '<header class="page-intro"><p class="section-kicker">' + e(kicker) + '</p><h1>' + e(title) + '</h1><p class="section-copy">' + e(copy) + '</p></header>'; }

  function articlesPage() {
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Articles'}]) + listPageIntro('Research archive', 'Industry Essays & Case Studies', 'Ten foundational analyses covering Big Pharma economics, India’s generic evolution, corporate case studies, API supply chains, and annual-report diagnostics.') + '<div class="tools-row"><label class="visually-hidden" for="article-filter">Filter articles</label><input class="filter-input" id="article-filter" type="search" data-filter="article-grid" placeholder="Filter by topic, company, or title"><span class="result-count" id="article-count">' + data.articles.length + ' published essays</span></div><div class="grid" id="article-grid" data-filter-list>' + data.articles.map(articleCard).join('') + '</div><p class="empty-state no-results" data-empty-for="article-grid">No essay matched that filter.</p>';
  }

  function categoriesPage() {
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Industry Analysis'}]) + listPageIntro('Topic index', 'Industry Analysis', 'Ten analytical pillars organizing PHARMA INSIDER’s coverage across strategy, finance, operations, and regulation.') + '<section class="section"><div class="category-grid">' + data.categories.map(categoryCard).join('') + '</div></section>';
  }

  function categoryPage(category) {
    const related = data.articles.filter(article => article.categories.includes(category.slug));
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Industry Analysis',href:'/blog/categories/'},{label:category.title}]) + listPageIntro('Research domain', category.title, category.description) + '<div class="page-intro-meta"><span class="tag">' + related.length + (related.length === 1 ? ' essay' : ' essays') + '</span></div><section class="section"><div class="grid">' + (related.length ? related.map(articleCard).join('') : '<p class="empty-state">No essay is tagged in this category yet.</p>') + '</div></section>';
  }

  function companiesPage() {
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Companies'}]) + listPageIntro('Corporate directory', 'Pharmaceutical Companies', 'Business-model briefings on four global originators and ten major Indian pharmaceutical leaders, paired with direct primary investor-relations links.') + '<div class="tools-row"><label class="visually-hidden" for="company-filter">Filter company profiles</label><input class="filter-input" id="company-filter" type="search" data-filter="company-grid" placeholder="Search company name or strategic focus"><span class="result-count" id="company-count">' + data.companies.length + ' company briefings</span></div><div class="grid" id="company-grid" data-filter-list>' + data.companies.map(companyCard).join('') + '</div><p class="empty-state no-results" data-empty-for="company-grid">No company briefing matched that search.</p>';
  }

  function companyPage(company) {
    const related = data.articles.filter(article => article.companies.includes(company.slug));
    const source = data.sources.find(item => item.id === ({'sun-pharmaceutical-industries':'sun','dr-reddys-laboratories':'drreddys','glenmark-pharmaceuticals':'glenmark','divis-laboratories':'divis','aurobindo-pharma':'aurobindo','torrent-pharmaceuticals':'torrent','mankind-pharma':'mankind','zydus-lifesciences':'zydus'}[company.slug] || company.slug));
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Companies',href:'/blog/companies/'},{label:company.name}]) + '<section class="profile-hero"><div><span class="tag">' + e(company.market) + ' pharmaceutical company</span><h1>' + e(company.name) + '</h1><p>' + e(company.angle) + '</p></div><span class="tag-meta">Corporate Briefing</span></section><div class="profile-sections"><section class="profile-panel"><h2>Core Strategic Drivers</h2><p>The primary operating levers that differentiate ' + e(company.name) + ' within its peer group:</p><ul>' + company.focus.map(item => '<li>' + e(item) + '</li>').join('') + '</ul></section><section class="profile-panel"><h2>Operating &amp; Quality Lens</h2><p>Key operational factors to examine alongside product strategy:</p><ul><li>Manufacturing footprint across oral solids, sterile injectables, inhalers, APIs, or biologics.</li><li>cGMP inspection history verified directly through official USFDA, EMA, or CDSCO notices.</li><li>Distribution reach, field-force productivity, and customer or product concentration.</li></ul></section><section class="profile-panel financial-panel"><h2>Financial Diagnostic Framework</h2><p>Rather than quoting stale snapshots, PHARMA INSIDER anchors corporate financial review on multi-year audited consolidated filings. Review these four measures together in ' + e(company.name) + '’s latest annual report:</p><table class="metric-ledger"><caption>Primary-source checklist (verify currency, units, and consolidated basis directly in filings)</caption><thead><tr><th scope="col">Financial Measure</th><th scope="col">What to Evaluate in Audited Statements</th></tr></thead><tbody><tr><td>Revenue &amp; Geography Mix</td><td>Organic volume vs. price growth, currency effects, and single-market concentration</td></tr><tr><td>Gross Margin &amp; R&amp;D Intensity</td><td>Pricing power, API cost shifts, and whether R&amp;D is expensed directly through the P&amp;L</td></tr><tr><td>EBITDA vs. Operating Cash Flow</td><td>Three-to-five-year cash conversion ratio and working-capital inventory/receivable trends</td></tr><tr><td>Net Debt &amp; Free Cash Flow</td><td>Post-acquisition leverage, interest coverage, capex discipline, and capital allocation</td></tr></tbody></table></section><section class="profile-panel"><h2>Key Risks to Track</h2><ul><li>Regulatory inspection outcomes and site-specific approval delays.</li><li>Patent expirations, generic price erosion, or domestic essential-medicine price caps.</li><li>Upstream API/KSM raw-material volatility and post-acquisition integration execution.</li></ul></section><section class="profile-panel"><h2>Primary Filing Source</h2><p>Start with official company annual reports, investor presentations, and regulatory disclosures before consulting third-party commentary.</p>' + (source ? '<ul class="source-list"><li><a href="' + e(source.url) + '" target="_blank" rel="noopener noreferrer">' + e(source.label) + ' ↗</a></li></ul>' : '<p>Official investor-relations source link pending.</p>') + '</section><section class="profile-panel profile-panel-wide"><h2>Related PHARMA INSIDER Essays</h2>' + (related.length ? '<div class="grid grid-two">' + related.map(articleCard).join('') + '</div>' : '<p>No essay is linked to this company briefing yet.</p>') + '</section></div>';
  }

  function articlePage(article) {
    const relatedSources = sourcesFor(article.sources);
    const tocItems = article.sections.map((section, i) => '<li><a href="#section-' + (i + 1) + '">' + e(section.title) + '</a></li>').join('');
    const sectionsHtml = article.sections.map((section, i) => {
      const paras = (section.paragraphs || (section.text ? [section.text] : [])).map(p => '<p>' + e(p) + '</p>').join('');
      const bullets = section.bullets && section.bullets.length ? '<ul>' + section.bullets.map(b => '<li>' + e(b) + '</li>').join('') + '</ul>' : '';
      return '<section class="article-section" id="section-' + (i + 1) + '"><h2>' + e(section.title) + '</h2>' + paras + bullets + '</section>';
    }).join('');
    const diagramHtml = renderDiagram(article.diagram);
    const tableHtml = renderTable(article.table);
    const findingsIdx = article.sections.length + 1;
    const sourcesIdx = article.sections.length + 2;
    const findingsHtml = article.findings && article.findings.length
      ? '<section class="article-section" id="section-' + findingsIdx + '"><div class="findings-box"><h2>Key Analytical Findings</h2><ul>' + article.findings.map(f => '<li>' + e(f) + '</li>').join('') + '</ul></div>' + (article.conclusion ? '<h2 class="conclusion-head">Balanced Conclusion</h2><p>' + e(article.conclusion) + '</p>' : '') + '</section>'
      : '';
    const relatedCompanies = article.companies.map(slug => data.companies.find(company => company.slug === slug)).filter(Boolean);
    const primaryCat = data.categories.find(category => category.slug === article.categories[0]);
    document.title = article.title + ' — PHARMA INSIDER';

    return '<div id="reading-progress" class="reading-progress" role="progressbar" aria-label="Article reading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>' +
      breadcrumb([{label:'Home',href:'/blog/'},{label:'Articles',href:'/blog/articles/'},{label:article.title}]) +
      '<header class="profile-hero article-hero"><div class="article-hero-copy"><span class="tag">' + e(primaryCat ? primaryCat.title : 'Research') + '</span><h1>' + e(article.title) + '</h1><p>' + e(article.subtitle) + '</p><div class="article-byline"><span>By <strong>' + e(authorName) + '</strong></span><span aria-hidden="true">·</span><span>' + e(article.type || 'Industry Analysis') + '</span><span aria-hidden="true">·</span><span>' + e(article.readTime || '7 min read') + '</span></div></div>' + renderArticleCover(article, primaryCat ? primaryCat.title : 'Research') + '</header>' +
      '<div class="article-layout"><article class="article-content">' +
      '<p class="article-lede">' + e(article.intro || article.summary) + '</p>' +
      diagramHtml +
      sectionsHtml +
      tableHtml +
      findingsHtml +
      '<section class="article-section" id="section-' + sourcesIdx + '"><h2>Primary Sources &amp; Official Filings</h2><p>PHARMA INSIDER avoids quoting unverified secondary estimates. Use these primary company investor-relations portals and regulator websites to cross-check latest fiscal-year figures, segment splits, and official notices:</p><ul class="source-list">' + relatedSources.map(source => '<li><a href="' + e(source.url) + '" target="_blank" rel="noopener noreferrer">' + e(source.label) + ' ↗</a></li>').join('') + '</ul><p class="editorial-note"><strong>Editorial note:</strong> Educational industry and business-model analysis only — not medical advice or investment recommendations.</p></section>' +
      '</article><aside class="toc" aria-label="Article contents"><h2>On this page</h2><ol>' + tocItems + (findingsHtml ? '<li><a href="#section-' + findingsIdx + '">Key findings &amp; conclusion</a></li>' : '') + '<li><a href="#section-' + sourcesIdx + '">Primary sources</a></li></ol></aside></div>' +
      (relatedCompanies.length ? '<section class="section">' + sectionHead('Companies discussed', 'Related company briefings', 'Explore the strategic framework behind the firms referenced in this analysis.') + '<div class="company-strip">' + relatedCompanies.slice(0, 8).map(company => '<a class="company-chip" href="' + companyHref(company) + '"><span>' + e(company.name) + '</span><span class="company-market">' + e(company.market) + '</span></a>').join('') + '</div></section>' : '');
  }

  function aboutPage() {
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'About'}]) + listPageIntro('About the publication', 'PHARMA INSIDER', 'An independent educational publication authored by ' + authorName + ', focused on the business models, economics, and operations behind global and Indian medicines.') + '<div class="about-copy"><p>Most commentary about pharmaceuticals splits into two extremes: dense scientific literature or short-term stock-market noise. PHARMA INSIDER sits in the middle — explaining how pharmaceutical companies actually generate revenue, allocate R&amp;D capital, run compliant factories, navigate regulators, and compete across global markets.</p><h2>Editorial Standards</h2><ul><li><strong>Mechanism over hype:</strong> Explain how patents, distribution, pricing rules, and chemistry actually work before debating headlines.</li><li><strong>Primary records first:</strong> Anchor company briefings on official annual reports, investor presentations, and original USFDA, EMA, CDSCO, and NPPA notices.</li><li><strong>No fabricated figures:</strong> Never invent statistics or copy unsourced secondary claims; separate enduring structural analysis from period-specific financial snapshots.</li><li><strong>Balanced perspective:</strong> Weigh competitive strengths directly against regulatory, pricing, balance-sheet, and execution risks.</li></ul><h2>Who Reads PHARMA INSIDER</h2><p>Written in clear, jargon-free English for university students, business researchers, founders, pharmaceutical-industry readers, and anyone curious about the economics of healthcare.</p><div class="disclaimer"><strong>Independent Scope:</strong> PHARMA INSIDER is an independent educational research publication authored by ' + e(authorName) + '. It does not provide medical advice, clinical guidance, or investment recommendations, and claims no institutional affiliation.</div></div>';
  }

  function sourcesPage() {
    const group = (title, key, copy) => {
      const items = data.sources.filter(source => source.group === key);
      return '<section class="source-group"><h2>' + e(title) + '</h2><p>' + e(copy) + '</p>' + (items.length ? '<ul class="source-list">' + items.map(source => '<li><a href="' + e(source.url) + '" target="_blank" rel="noopener noreferrer">' + e(source.label) + ' ↗</a></li>').join('') + '</ul>' : '') + '</section>';
    };
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Research Sources'}]) + listPageIntro('Evidence directory', 'Primary Research Sources', 'Direct links to the official corporate investor portals, regulatory agencies, and biomedical literature indices that underpin PHARMA INSIDER’s analysis.') + '<div class="source-groups">' + group('Company Filings & Investor Relations', 'companies', 'Audited annual reports, consolidated financial statements, and official investor presentations.') + group('Government & Regulatory Agencies', 'regulators', 'Primary portals for drug approvals, cGMP inspection notices, essential-medicine pricing, and sector policy.') + group('Scientific & Technical Literature', 'scientific', 'Peer-reviewed biomedical and clinical reference databases for verifying therapeutic and regulatory context.') + '</div><section class="source-method"><h2>How We Verify Claims</h2><p>Every financial or regulatory reference follows a strict primary-source checklist so readers can trace facts directly back to the original document.</p><ul><li>Confirm reporting period, financial year, currency, and consolidated vs. standalone basis.</li><li>Check regulator actions on original agency portals rather than paraphrased news summaries.</li><li>Separate management projections from realized audited performance.</li><li>Keep educational business analysis strictly distinct from medical or investment advice.</li></ul></section>';
  }

  function searchPage() {
    const query = new URLSearchParams(window.location.search).get('q') || '';
    const q = query.trim().toLowerCase();
    const foundArticles = q ? data.articles.filter(article => (article.title + ' ' + article.summary + ' ' + (article.intro || '') + ' ' + article.categories.join(' ')).toLowerCase().includes(q)) : [];
    const foundCompanies = q ? data.companies.filter(company => (company.name + ' ' + company.angle + ' ' + company.market + ' ' + company.focus.join(' ')).toLowerCase().includes(q)) : [];
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Search'}]) + listPageIntro('Search archive', 'Search Research', 'Find essays and company briefings by topic, business model, or company name.') + '<form class="search-page-form" action="/blog/search/" method="get"><label class="visually-hidden" for="page-search">Search articles and companies</label><input class="filter-input" id="page-search" name="q" type="search" value="' + e(query) + '" placeholder="Try APIs, patents, annual report, or Mankind" required><button class="button button-primary" type="submit">Search</button></form>' + (q ? '<section class="section"><p class="search-label">Research essays (' + foundArticles.length + ')</p>' + (foundArticles.length ? '<div class="grid grid-two">' + foundArticles.map(articleCard).join('') + '</div>' : '<p class="empty-state">No research essay matched that query.</p>') + '<p class="search-label" style="margin-top:28px">Company briefings (' + foundCompanies.length + ')</p>' + (foundCompanies.length ? '<div class="grid grid-two">' + foundCompanies.map(companyCard).join('') + '</div>' : '<p class="empty-state">No company briefing matched that query.</p>') + '</section>' : '<p class="status-note">Enter a pharmaceutical topic, financial concept, or company name to search the publication.</p>');
  }

  function setup() {
    applyTheme(resolveTheme());
    document.querySelectorAll('.theme-toggle').forEach(btn => btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(THEME_KEY, next); } catch {}
      applyTheme(next, true);
    }));
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
      document.querySelectorAll('[data-hairline]').forEach(stage => {
        const container = stage.closest('section') || stage;
        container.addEventListener('pointermove', event => {
          const rect = container.getBoundingClientRect();
          const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2));
          const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2));
          stage.style.setProperty('--hx', nx.toFixed(3));
          stage.style.setProperty('--hy', ny.toFixed(3));
        });
        container.addEventListener('pointerleave', () => {
          stage.style.setProperty('--hx', '0');
          stage.style.setProperty('--hy', '0');
        });
      });
    }
    const progress = document.getElementById('reading-progress');
    if (progress) {
      const updateProgress = () => {
        const articleBody = document.querySelector('.article-content');
        const start = articleBody ? articleBody.getBoundingClientRect().top + window.scrollY : 0;
        const distance = articleBody ? Math.max(1, articleBody.offsetHeight - window.innerHeight * 0.6) : 1;
        const ratio = Math.max(0, Math.min(1, (window.scrollY - start + window.innerHeight * 0.2) / distance));
        progress.style.setProperty('--reading-progress', String(ratio));
        progress.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
      };
      updateProgress();
      window.addEventListener('scroll', updateProgress, {passive:true});
      window.addEventListener('resize', updateProgress);
      const tocLinks = Array.from(document.querySelectorAll('.toc a[href^="#"]'));
      const sections = tocLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
      if ('IntersectionObserver' in window && sections.length) {
        const setCurrent = id => tocLinks.forEach(a => {
          if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        });
        setCurrent(sections[0].id);
        const observer = new IntersectionObserver(entries => {
          const visible = entries.filter(en => en.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible[0]) setCurrent(visible[0].target.id);
        }, {rootMargin: '-96px 0px -65% 0px', threshold: 0});
        sections.forEach(sec => observer.observe(sec));
      }
    }
    const toggle = document.querySelector('.menu-toggle');
    const panel = document.getElementById('mobile-panel');
    if (toggle && panel) {
      const close = () => { panel.hidden = true; toggle.setAttribute('aria-expanded','false'); toggle.setAttribute('aria-label','Open navigation menu'); };
      toggle.addEventListener('click', () => { const open = panel.hidden; panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu'); });
      panel.querySelectorAll('a').forEach(anchor => anchor.addEventListener('click', close));
      document.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) { close(); toggle.focus(); } });
      window.addEventListener('resize', () => { if (window.innerWidth > 960) close(); });
    }
    document.querySelectorAll('[data-filter]').forEach(input => input.addEventListener('input', () => {
      const list = document.getElementById(input.dataset.filter); if (!list) return;
      const query = input.value.trim().toLowerCase(); let visible = 0;
      list.querySelectorAll('[data-search-item]').forEach(item => { const match = item.textContent.toLowerCase().includes(query); item.hidden = !match; if (match) visible++; });
      const empty = document.querySelector('[data-empty-for="' + input.dataset.filter + '"]'); if (empty) empty.style.display = visible ? 'none' : 'block';
      const count = input.dataset.filter === 'article-grid' ? document.getElementById('article-count') : document.getElementById('company-count');
      if (count) count.textContent = visible + ' matching ' + (input.dataset.filter === 'article-grid' ? 'essays' : 'briefings');
    }));
  }

  const article = data.articles.find(item => pagePath === articleHref(item));
  const category = data.categories.find(item => pagePath === categoryHref(item));
  const companyPath = '/blog/companies/';
  const company = data.companies.find(item => pagePath === companyHref(item));
  if (path === '/blog' || path === '/blog/index.html') shell(homePage());
  else if (path === '/blog/articles' || path === '/blog/articles/index.html') shell(articlesPage());
  else if (path === '/blog/categories' || path === '/blog/categories/index.html') shell(categoriesPage());
  else if (path.startsWith('/blog/category/') && category) shell(categoryPage(category));
  else if (path === companyPath.slice(0,-1) || path === companyPath + 'index.html') shell(companiesPage());
  else if (path.startsWith(companyPath) && company) shell(companyPage(company));
  else if (path === '/blog/about' || path === '/blog/about/index.html') shell(aboutPage());
  else if (path === '/blog/sources' || path === '/blog/sources/index.html') shell(sourcesPage());
  else if (path === '/blog/search' || path === '/blog/search/index.html') shell(searchPage());
  else if (article) shell(articlePage(article));
  else shell(breadcrumb([{label:'Home',href:'/blog/'},{label:'Not found'}]) + '<section class="page-intro"><p class="section-kicker">404</p><h1>That research page is not here.</h1><p class="section-copy">Return to PHARMA INSIDER or browse the research archive.</p><div class="hero-actions"><a class="button button-primary" href="/blog/">PHARMA INSIDER home</a><a class="button button-light" href="/blog/articles/">Browse essays</a></div></section>');
})();
