(() => {
  'use strict';
  const data = window.PHARMA_DATA;
  const appRoot = document.getElementById('app');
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
  const THEME_KEY = 'site-theme';
  const themeMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function getStoredTheme() { try { const v = localStorage.getItem(THEME_KEY); return v === 'dark' || v === 'light' ? v : null; } catch { return null; } }
  function resolveTheme() { return getStoredTheme() || (themeMedia && themeMedia.matches ? 'dark' : 'light'); }
  function applyTheme(theme, instant = false) {
    const isDark = theme === 'dark';
    if (instant) document.documentElement.classList.add('theme-switching');
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#111613' : '#f4f1e8');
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

  function hairlineEditorialFigure() {
    return '<div class="hairline-stage" data-hairline aria-hidden="true"><svg class="hairline-svg" viewBox="0 0 220 160" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><g class="hairline-layer" data-depth="1" opacity="0.34"><polygon points="110,126 196,86 110,46 24,86" stroke-width="1"/><line x1="67" y1="66" x2="153" y2="106" stroke-width="0.75" stroke-dasharray="3 4"/><line x1="153" y1="66" x2="67" y2="106" stroke-width="0.75" stroke-dasharray="3 4"/></g><g class="hairline-layer" data-depth="2" opacity="0.65"><polygon points="110,104 184,70 110,36 36,70" stroke-width="1.15"/><polyline points="36,70 36,78 110,112 184,78 184,70" stroke-width="1"/><line x1="78" y1="62" x2="132" y2="87" stroke-width="0.9"/><line x1="90" y1="54" x2="144" y2="79" stroke-width="0.9"/></g><g class="hairline-layer" data-depth="3"><polygon points="110,80 172,51 110,22 48,51" stroke-width="1.4"/><polyline points="48,51 48,58 110,87 172,58 172,51" stroke-width="1.2"/><circle cx="110" cy="51" r="4.5" stroke-width="1.4"/><circle cx="88" cy="45" r="2.2" fill="currentColor" stroke="none"/><circle cx="132" cy="57" r="2.2" fill="currentColor" stroke="none"/><line x1="90" y1="45.6" x2="105.6" y2="49.8" stroke-width="1.1"/><line x1="114.4" y1="52.2" x2="130" y2="56.4" stroke-width="1.1"/></g></svg></div>';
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
    return '<footer class="footer"><div class="wrap footer-inner"><div><div class="footer-brand">PHARMA INSIDER</div><p class="footer-note">Research · Analyse · Understand</p></div><nav class="footer-links" aria-label="Footer navigation"><a href="/blog/articles/">Articles</a><a href="/blog/companies/">Companies</a><a href="/blog/sources/">Research sources</a><a href="/blog/about/">About</a><a href="/">Portfolio ↗</a></nav><span class="footer-credit">Independent educational research publication</span></div></footer>';
  }
  function shell(content) { appRoot.innerHTML = header() + '<main id="main-content" class="site-main"><div class="wrap">' + content + '</div></main>' + footer(); setup(); }
  function breadcrumb(items) { return '<nav class="breadcrumb" aria-label="Breadcrumb">' + items.map((item, i) => (i ? '<span aria-hidden="true">/</span>' : '') + (i === items.length - 1 ? '<span aria-current="page">' + e(item.label) + '</span>' : link(item.label, item.href))).join('') + '</nav>'; }
  function draftTag() { return '<span class="tag tag-draft">Draft · Research outline</span>'; }
  function articleCard(article) {
    const category = data.categories.find(item => item.slug === article.categories[0]);
    return '<article class="card article-card" data-search-item><div class="card-top"><span class="tag">' + e(category ? category.title : 'Research') + '</span>' + draftTag() + '</div><h3>' + e(article.title) + '</h3><p class="card-copy">' + e(article.summary) + '</p><div class="card-footer"><span>Working outline</span><span aria-hidden="true">·</span><span>No verified figures or publication date</span></div><a class="card-link" href="' + articleHref(article) + '">View draft structure <span class="arrow" aria-hidden="true">→</span></a></article>';
  }
  function companyCard(company) {
    return '<a class="card company-card" data-search-item href="' + companyHref(company) + '"><div class="card-top"><span class="tag">' + e(company.market) + '</span><span class="company-market">Research profile</span></div><h3>' + e(company.name) + '</h3><p class="card-copy">' + e(company.angle) + '</p><span class="card-link">Open research profile <span class="arrow" aria-hidden="true">→</span></span></a>';
  }
  function categoryCard(category) {
    const count = data.articles.filter(article => article.categories.includes(category.slug)).length;
    return '<a class="category-card" href="' + categoryHref(category) + '"><strong>' + e(category.title) + '</strong><span>' + count + (count === 1 ? ' draft planned' : ' drafts planned') + ' <span class="arrow" aria-hidden="true">→</span></span></a>';
  }
  function sectionHead(kicker, title, copy, more) {
    return '<div class="section-head"><div><p class="section-kicker">' + e(kicker) + '</p><h2 class="section-title">' + e(title) + '</h2>' + (copy ? '<p class="section-copy">' + e(copy) + '</p>' : '') + '</div>' + (more || '') + '</div>';
  }
  function homePage() {
    const featured = ['indian-pharma-from-generics-to-global-healthcare-powerhouse','mankind-pharma-domestic-business-specialty-healthcare','how-big-pharma-makes-money'].map(slug => data.articles.find(a => a.slug === slug)).filter(Boolean);
    const companyPicks = data.companies.slice(0, 8);
    return '<section class="hero"><div class="hero-grid"><div class="hero-copy-block"><span class="eyebrow">Independent pharmaceutical industry research</span><h1>Understanding the Business Behind Medicines.</h1><p class="hero-copy">Exploring the global pharmaceutical industry through business strategy, financial analysis, operational insights and industry research.</p><div class="hero-actions"><a class="button button-primary" href="/blog/categories/">Explore Research <span class="arrow" aria-hidden="true">→</span></a><a class="button button-secondary" href="/blog/articles/">Browse Articles</a></div></div><figure class="hero-visual"><img src="/blog/assets/hero-pharma.png" alt="An unlabelled medicine vial and blister strip beside an open ledger on a pale research desk" width="198" height="112" fetchpriority="high"><figcaption><span>PHARMA INSIDER</span><span>Editorial research</span></figcaption></figure></div></section><div class="promise" aria-label="Editorial principles"><div class="promise-item"><span class="promise-number">01</span><strong>Research</strong></div><div class="promise-item"><span class="promise-number">02</span><strong>Analyse</strong></div><div class="promise-item"><span class="promise-number">03</span><strong>Understand</strong></div></div><section class="section">' + sectionHead('Featured research', 'Current editorial plans', 'Working outlines are presented as drafts. No article is presented as completed research.', link('See all article drafts', '/blog/articles/', 'text-link')) + '<div class="grid">' + featured.map(articleCard).join('') + '</div><p class="status-note">All ten article plans are marked as drafts. Company claims, financial figures and references must be verified from primary sources before publication.</p></section><section class="section">' + sectionHead('Explore the coverage', 'Research categories', 'Browse the questions that guide the publication’s research programme.', link('Browse all categories', '/blog/categories/', 'text-link')) + '<div class="category-grid">' + data.categories.map(categoryCard).join('') + '</div></section><section class="section">' + sectionHead('Company research', 'Company directory', 'Profiles use a consistent framework and remain in progress until their evidence has been reviewed.', link('Open the directory', '/blog/companies/', 'text-link')) + '<div class="company-strip">' + companyPicks.map(company => '<a class="company-chip" href="' + companyHref(company) + '"><span>' + e(company.name) + '</span><span class="company-market">' + e(company.market) + '</span></a>').join('') + '</div></section><section class="about-callout"><div><h2>Independent, educational and evidence-led.</h2><p>PHARMA INSIDER explores the business behind medicines. We analyse pharmaceutical companies, financial performance, manufacturing, market strategies and industry developments to make the pharmaceutical industry easier to understand.</p></div>' + hairlineEditorialFigure() + '<a class="button button-primary" href="/blog/about/">About the publication <span class="arrow" aria-hidden="true">→</span></a></section>';
  }
  function listPageIntro(kicker, title, copy) { return '<header class="page-intro"><p class="section-kicker">' + e(kicker) + '</p><h1>' + e(title) + '</h1><p class="section-copy">' + e(copy) + '</p></header>'; }
  function articlesPage() {
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Articles'}]) + listPageIntro('Editorial desk', 'Article drafts', 'These are research structures, not finished articles. Each draft lists the evidence and questions to resolve before publication.') + '<div class="tools-row"><label class="visually-hidden" for="article-filter">Filter article drafts</label><input class="filter-input" id="article-filter" type="search" data-filter="article-grid" placeholder="Filter article titles and topics"><span class="result-count" id="article-count">' + data.articles.length + ' working outlines</span></div><div class="grid" id="article-grid" data-filter-list>' + data.articles.map(articleCard).join('') + '</div><p class="empty-state no-results" data-empty-for="article-grid">No draft matches that search.</p>';
  }
  function categoriesPage() {
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Industry Analysis'}]) + listPageIntro('Research index', 'Industry analysis', 'Ten categories organise the publication’s research questions. A category page may have no linked article draft yet.') + '<section class="section"><div class="category-grid">' + data.categories.map(categoryCard).join('') + '</div></section>';
  }
  function categoryPage(category) {
    const related = data.articles.filter(article => article.categories.includes(category.slug));
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Industry Analysis',href:'/blog/categories/'},{label:category.title}]) + listPageIntro('Research category', category.title, category.description) + '<div class="page-intro-meta"><span class="tag">' + related.length + (related.length === 1 ? ' draft planned' : ' drafts planned') + '</span><span class="tag tag-draft">Research in progress</span></div><section class="section"><div class="grid">' + (related.length ? related.map(articleCard).join('') : '<p class="empty-state">No article draft is linked to this category yet. The category remains available for future research.</p>') + '</div></section>';
  }
  function companiesPage() {
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Companies'}]) + listPageIntro('Company research directory', 'Companies', 'Search the directory for global and Indian pharmaceutical companies. Profiles provide research prompts and remain in progress until the evidence has been checked.') + '<div class="tools-row"><label class="visually-hidden" for="company-filter">Filter company profiles</label><input class="filter-input" id="company-filter" type="search" data-filter="company-grid" placeholder="Search company or research topic"><span class="result-count" id="company-count">' + data.companies.length + ' planned profiles</span></div><div class="grid" id="company-grid" data-filter-list>' + data.companies.map(companyCard).join('') + '</div><p class="empty-state no-results" data-empty-for="company-grid">No company profile matches that search.</p>';
  }
  function companyPage(company) {
    const related = data.articles.filter(article => article.companies.includes(company.slug));
    const source = data.sources.find(item => item.id === ({'sun-pharmaceutical-industries':'sun','dr-reddys-laboratories':'drreddys','glenmark-pharmaceuticals':'glenmark','divis-laboratories':'divis','aurobindo-pharma':'aurobindo','torrent-pharmaceuticals':'torrent','mankind-pharma':'mankind','zydus-lifesciences':'zydus'}[company.slug] || company.slug));
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Companies',href:'/blog/companies/'},{label:company.name}]) + '<section class="profile-hero"><div><span class="tag">' + e(company.market) + ' company research</span><h1>' + e(company.name) + '</h1><p>' + e(company.angle) + '</p></div><span class="tag tag-draft">Profile in progress</span></section><div class="profile-sections"><section class="profile-panel"><h2>Business model and portfolio</h2><p>Document the company’s business model from current company reports. The prompts below define the research scope; they are not findings.</p><ul><li>Map products, customers, channels and revenue sources.</li><li>Record product, segment and geographic concentration where disclosed.</li><li>Distinguish company reporting from independent analysis.</li></ul></section><section class="profile-panel"><h2>Operations</h2><p>Build an evidence-based view of manufacturing, sourcing, quality and distribution.</p><ul><li>Verify manufacturing footprint, APIs, capacity and utilisation.</li><li>Review quality systems and original regulatory notices.</li><li>Document distribution and supply-chain dependencies.</li></ul></section><section class="profile-panel financial-panel"><h2>Financial analysis</h2><p>Compare three to five years where the filings support a consistent comparison.</p><table class="metric-ledger"><caption>Research fields only. Figures are not shown before source checks.</caption><thead><tr><th scope="col">Measure</th><th scope="col">Evidence to record</th></tr></thead><tbody><tr><td>Revenue</td><td>Segment, geography, period, currency and units</td></tr><tr><td>EBITDA and margin</td><td>Company definition, calculation basis and comparable period</td></tr><tr><td>PAT and margin</td><td>Accounting basis and comparable period</td></tr><tr><td>Debt and cash flow</td><td>Cash, borrowings, operating cash flow and capital expenditure</td></tr></tbody></table></section><section class="profile-panel"><h2>Strategy</h2><p>Test strategic priorities against disclosed activity and results.</p><ul>' + company.focus.map(item => '<li>' + e(item) + '</li>').join('') + '<li>Review R&amp;D, acquisitions, partnerships and market expansion.</li></ul></section><section class="profile-panel"><h2>Risks and evidence gaps</h2><p>Evaluate regulatory, pricing, competition, supply-chain, product-concentration and execution risks. Add company-specific risks only after checking primary sources.</p><ul><li>Identify conflicting or incomplete evidence.</li><li>Explain uncertainty without turning it into a conclusion.</li></ul></section><section class="profile-panel"><h2>Primary source starting point</h2><p>Use company reports and official filings first. A starting point is not a citation for a claim until the relevant document, page and reporting period are recorded.</p>' + (source ? '<ul class="source-list"><li><a href="' + e(source.url) + '" target="_blank" rel="noopener noreferrer">' + e(source.label) + ' ↗</a></li></ul>' : '<p>No company source link is logged yet.</p>') + '</section><section class="profile-panel profile-panel-wide"><h2>Article plans</h2>' + (related.length ? '<div class="grid grid-two">' + related.map(articleCard).join('') + '</div>' : '<p>No article draft is linked to this company yet.</p>') + '</section></div>';
  }
  function articlePage(article) {
    const relatedSources = sourcesFor(article.sources);
    const toc = article.sections.map((section, i) => '<li><a href="#section-' + (i + 1) + '">' + e(section.title) + '</a></li>').join('');
    const sections = article.sections.map((section, i) => '<section class="article-section" id="section-' + (i + 1) + '"><h2>' + e(section.title) + '</h2><p>' + e(section.text) + '</p><ul>' + section.bullets.map(bullet => '<li>' + e(bullet) + '</li>').join('') + '</ul></section>').join('');
    const relatedCompanies = article.companies.map(slug => data.companies.find(company => company.slug === slug)).filter(Boolean);
    return '<div id="reading-progress" class="reading-progress" role="progressbar" aria-label="Article reading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>' + breadcrumb([{label:'Home',href:'/blog/'},{label:'Articles',href:'/blog/articles/'},{label:article.title}]) + '<header class="profile-hero article-hero"><div class="article-hero-copy"><span class="tag">' + e(data.categories.find(category => category.slug === article.categories[0])?.title || 'Research') + '</span><h1>' + e(article.title) + '</h1><p>' + e(article.subtitle) + '</p><div class="page-intro-meta">' + draftTag() + '<span class="tag">No publication date assigned</span></div></div><figure class="article-cover"><img src="/blog/assets/hero-pharma.png" alt="An unlabelled medicine vial and blister strip beside an open ledger on a pale research desk" width="198" height="112" loading="eager"><figcaption><span>PHARMA INSIDER</span><span>Research outline</span></figcaption></figure></header><div class="article-layout"><article class="article-content"><p class="draft-notice"><strong>Draft — not published research.</strong> This page is a working structure. It contains research prompts only; company claims, financial figures and article-specific references have not been fact-checked. No reading-time estimate is shown for an unfinished draft.</p><p class="article-lede">' + e(article.summary) + '</p>' + sections + '<section class="article-section" id="section-' + (article.sections.length + 1) + '"><h2>Sources to consult</h2><p>These are research starting points, not citations for claims. Record the exact report, page, date, period and reporting basis before publication.</p><ul class="source-list">' + relatedSources.map(source => '<li><a href="' + e(source.url) + '" target="_blank" rel="noopener noreferrer">' + e(source.label) + ' ↗</a></li>').join('') + '</ul></section><section class="article-section" id="section-' + (article.sections.length + 2) + '"><h2>Publication checks</h2><ul><li>Verify every material claim and number against a traceable source.</li><li>State financial year, units, currency and consolidated or standalone basis.</li><li>Include risks and counterarguments, not only company strengths.</li><li>Keep company-reported facts separate from independent analysis.</li><li>Use no medical advice or investment recommendations.</li></ul></section></article><aside class="toc" aria-label="Article outline"><h2>On this page</h2><ol>' + toc + '<li><a href="#section-' + (article.sections.length + 1) + '">Sources to consult</a></li><li><a href="#section-' + (article.sections.length + 2) + '">Publication checks</a></li></ol></aside></div>' + (relatedCompanies.length ? '<section class="section">' + sectionHead('Related research', 'Company profiles', 'Related profiles are also working research briefs.') + '<div class="company-strip">' + relatedCompanies.slice(0, 8).map(company => '<a class="company-chip" href="' + companyHref(company) + '"><span>' + e(company.name) + '</span><span class="company-market">' + e(company.market) + '</span></a>').join('') + '</div></section>' : '');
  }
  function aboutPage() {
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'About'}]) + listPageIntro('About the publication', 'PHARMA INSIDER', 'An independent educational and research publication about pharmaceutical business and industry.') + '<div class="about-copy"><p>PHARMA INSIDER explores the business behind medicines. We analyse pharmaceutical companies, financial performance, manufacturing, market strategies and industry developments to make the pharmaceutical industry easier to understand.</p><h2>Our editorial approach</h2><ul><li>Start with a clear research question and use primary sources for company financials and regulatory facts.</li><li>Explain the business model, operations and financial performance in accessible professional English.</li><li>State financial periods, units and reporting bases, and keep facts separate from analysis.</li><li>Disclose uncertainty, limitations and evidence gaps.</li><li>Publish company and article research only after source checks are complete.</li></ul><h2>Who this is for</h2><p>Students, entrepreneurs, pharmaceutical-industry readers and people who want to understand how medicine businesses operate.</p><div class="disclaimer"><strong>Scope:</strong> PHARMA INSIDER is an educational and research publication. It is not a medical-advice website or an investment-advisory service. No institutional affiliation or professional pharmaceutical credential is claimed.</div></div>';
  }
  function sourcesPage() {
    const group = (title, key, copy) => {
      const items = data.sources.filter(source => source.group === key);
      return '<section class="source-group"><h2>' + e(title) + '</h2><p>' + e(copy) + '</p>' + (items.length ? '<ul class="source-list">' + items.map(source => '<li><a href="' + e(source.url) + '" target="_blank" rel="noopener noreferrer">' + e(source.label) + ' ↗</a></li>').join('') + '</ul>' : '') + '</section>';
    };
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Research Sources'}]) + listPageIntro('Evidence library', 'Research sources', 'Primary records come first. The links below are starting points; each published claim must point to the specific report, filing, notice or paper that supports it.') + '<div class="source-groups">' + group('Companies', 'companies', 'Company annual reports, audited statements, investor materials and official announcements.') + group('Government and regulators', 'regulators', 'Official government publications and regulator notices for policy, pricing, approvals, inspections and compliance.') + group('Industry reports', 'industry', 'Use reports only after recording the publisher, date, method, definitions and limitations. No third-party industry report has been selected for the current draft outlines.') + group('Financial publications', 'financial', 'Use reputable financial journalism for context and timelines, and cite the specific article. No article-level financial-publication source has been added yet.') + group('Scientific and technical publications', 'scientific', 'Use peer-reviewed or official technical sources for scientific and regulatory explanations. Add a specific paper only after checking its methods and relevance.') + '</div><section class="source-method"><h2>Research log required for every article</h2><p>Keep the evidence traceable so another reader can reproduce the analysis.</p><ul><li>Claim or data point and the paragraph that uses it.</li><li>Source title, publisher and direct URL.</li><li>Report page or section, date and reporting period.</li><li>Consolidated or standalone basis, currency and units.</li><li>Verification status and calculation notes.</li></ul></section>';
  }
  function searchPage() {
    const query = new URLSearchParams(window.location.search).get('q') || '';
    const q = query.trim().toLowerCase();
    const foundArticles = q ? data.articles.filter(article => (article.title + ' ' + article.summary + ' ' + article.categories.join(' ')).toLowerCase().includes(q)) : [];
    const foundCompanies = q ? data.companies.filter(company => (company.name + ' ' + company.angle + ' ' + company.market).toLowerCase().includes(q)) : [];
    return breadcrumb([{label:'Home',href:'/blog/'},{label:'Search'}]) + listPageIntro('Search the publication', 'Search research', 'Search working article outlines and company research profiles.') + '<form class="search-page-form" action="/blog/search/" method="get"><label class="visually-hidden" for="page-search">Search articles and companies</label><input class="filter-input" id="page-search" name="q" type="search" value="' + e(query) + '" placeholder="Try APIs, financial analysis or a company name" required><button class="button button-primary" type="submit">Search</button></form>' + (q ? '<section class="section"><p class="search-label">Article drafts (' + foundArticles.length + ')</p>' + (foundArticles.length ? '<div class="grid grid-two">' + foundArticles.map(articleCard).join('') + '</div>' : '<p class="empty-state">No article draft matched that search.</p>') + '<p class="search-label" style="margin-top:28px">Company profiles (' + foundCompanies.length + ')</p>' + (foundCompanies.length ? '<div class="grid grid-two">' + foundCompanies.map(companyCard).join('') + '</div>' : '<p class="empty-state">No company profile matched that search.</p>') + '</section>' : '<p class="status-note">Enter a topic, article title or company name to search the current research plans.</p>');
  }
  function setup() {
    applyTheme(resolveTheme());
    document.querySelectorAll('.theme-toggle').forEach(btn => btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(THEME_KEY, next); } catch {}
      applyTheme(next, true);
    }));
    if (themeMedia && themeMedia.addEventListener) {
      themeMedia.addEventListener('change', event => { if (!getStoredTheme()) applyTheme(event.matches ? 'dark' : 'light', true); });
    }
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
      if (count) count.textContent = visible + ' matching ' + (input.dataset.filter === 'article-grid' ? 'drafts' : 'profiles');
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
  else shell(breadcrumb([{label:'Home',href:'/blog/'},{label:'Not found'}]) + '<section class="page-intro"><p class="section-kicker">404</p><h1>That research page is not here.</h1><p class="section-copy">Return to the publication or browse its current draft outlines.</p><div class="hero-actions"><a class="button button-primary" href="/blog/">PHARMA INSIDER home</a><a class="button button-light" href="/blog/articles/">Browse article drafts</a></div></section>');
})();
