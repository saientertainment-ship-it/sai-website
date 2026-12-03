import { articles, categories, channels, issues, issueSections, storyMapEntries } from './content/editorial.js';
import { about, campaigns, description, project, standards } from './content/pages.js';
import { actionSteps, arrow, arrowUp, artFor, glyph, weeklyCover } from './art.js';
import { initMotion, teardownMotion, animateMenu } from './motion.js';

const main = document.querySelector('#main');
const header = document.querySelector('.site-header');
const nav = document.querySelector('#nav');
const menuButton = document.querySelector('#menu');
const mobileMenu = document.querySelector('#mobile-menu');
const entries = Object.entries(categories);
const published = articles.filter(item => item.publicationStatus === 'published').sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
const editions = issues.filter(item => item.status === 'published').sort((a, b) => b.publicationDate.localeCompare(a.publicationDate));
const legacyCategories = { screen: 'worlds', sound: 'craft', brand: 'industry' };
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const categoryTitle = key => Object.hasOwn(categories, key) ? categories[key].title : '';
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const url = value => {
  try {
    const parsed = new URL(value || '#', location.href);
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol) ? esc(value) : '';
  } catch {
    return '';
  }
};
const date = value => value ? '<time datetime="' + esc(value) + '">' + esc(new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(value))) + '</time>' : '';
const link = (route, label, className = '') => '<a class="' + className + '" href="#' + esc(route) + '">' + esc(label) + '</a>';
const action = (route, label, ghost = false) => '<a class="action' + (ghost ? ' action--ghost' : '') + '" href="#' + esc(route) + '"><span>' + esc(label) + '</span>' + actionSteps + '</a>';
const arrowLink = (route, label) => '<a class="arrow-link" href="#' + esc(route) + '"><span class="link">' + esc(label) + '</span>' + arrow + '</a>';

// Brand photography (SAI_Phase_2 / SAI_Phase_3 mockups, resized for the web)
const kit = (name, alt, { loading = 'lazy', sizes = '(min-width: 1024px) 50vw, 100vw', priority = false } = {}) =>
  '<img src="assets/kit/' + name + '-1500.jpg" srcset="assets/kit/' + name + '-760.jpg 760w, assets/kit/' + name + '-1500.jpg 1500w" sizes="' + sizes + '" width="1500" height="1060" alt="' + esc(alt) + '" loading="' + loading + '" decoding="async"' + (priority ? ' fetchpriority="high"' : '') + '>';

const categoryArt = {
  worlds: ['worlds-set', 'SAI Fictional Worlds sticker sheet with individual stickers'],
  craft: ['craft-set', 'SAI Developer’s Desk sticker sheet with individual stickers'],
  play: ['play-set', 'SAI Gaming Icons sticker sheet with individual stickers'],
  industry: ['industry-set', 'SAI Gaming Through Time sticker sheet with individual stickers'],
  culture: ['culture-set', 'SAI coaster collection, one coaster for each editorial section']
};
const shortLabel = { worlds: 'Worlds & lore', craft: 'Making games', play: 'Playing games', industry: 'The business', culture: 'Games & society' };

/* ---------- Shared building blocks ---------- */

function picture(item, loading = 'lazy') {
  return item.coverImage
    ? '<img class="cover-image' + (item.coverFit === 'contain' ? ' fit-contain' : '') + '" src="' + url(item.coverImage) + '" alt="' + esc(item.coverImageAlt) + '" width="' + esc(item.coverWidth || 1200) + '" height="' + esc(item.coverHeight || 800) + '" loading="' + loading + '" decoding="async">'
    : '<div class="placeholder">' + artFor(item.primaryCategory || 'pattern') + '</div>';
}

const pageHead = ({ title, lead = '', meta = '', crumbs = [], cat = '', theme = 'light', split = 'words' }) =>
  '<header class="page-head field' + (cat ? ' cat-page' : '') + '" data-theme="' + theme + '"' + (cat ? ' data-cat="' + esc(cat) + '"' : '') + '><div class="wrap">'
  + (crumbs.length ? '<nav class="crumbs label" aria-label="Breadcrumb">' + crumbs.map(([route, label]) => link(route, label, 'link')).join('<span aria-hidden="true">/</span>') + '</nav>' : '')
  + '<h1 class="page-title" data-split="' + split + '">' + esc(title) + '</h1>'
  + (lead || meta ? '<div class="page-intro"><p class="lead" data-reveal>' + esc(lead) + '</p>' + (meta ? '<div class="page-meta" data-reveal>' + meta + '</div>' : '<div></div>') + '</div>' : '')
  + '</div></header>';

const row = item => '<a class="row" href="#article/' + esc(item.slug) + '" data-row>'
  + '<span class="row-cat label">' + esc(categoryTitle(item.primaryCategory)) + '</span>'
  + '<span class="row-title">' + esc(item.title) + '</span>'
  + '<span class="row-kind">' + esc(item.contentType) + (item.publishedAt ? ' · ' + date(item.publishedAt) : '') + (item.readingTime ? ' · ' + esc(item.readingTime) + ' min' : '') + '</span>'
  + '<span class="row-arrow">' + arrow + '</span></a>';

// A published story as a visual piece: cover, meta, title, summary.
const storyPiece = (item, variant = '', loading = 'lazy') => '<a class="piece story ' + variant + '" href="#article/' + esc(item.slug) + '" data-piece>'
  + '<div class="piece-media piece-media--photo" style="--ratio:' + esc(item.coverWidth || 1500) + ' / ' + esc(item.coverHeight || 1000) + '">' + picture(item, loading) + '</div>'
  + '<div class="piece-body"><div class="piece-meta"><span class="label label--mark">' + esc(categoryTitle(item.primaryCategory)) + '</span><span class="label muted">' + esc(item.contentType) + ' · ' + date(item.publishedAt) + '</span></div>'
  + '<h3 class="h3 piece-title"><span>' + esc(item.title) + '</span></h3><p class="piece-dek">' + esc(item.summary) + '</p></div></a>';

const emptyState = (title, text, actions = '') => '<div class="empty" data-reveal><h3 class="h3">' + esc(title) + '</h3><div class="stack-s"><p>' + esc(text) + '</p>' + actions + '</div></div>';

const rows = (items, empty, emptyTitle = 'Nothing published here yet.') => items.length
  ? '<div class="rows">' + items.map(row).join('') + '</div>'
  : emptyState(emptyTitle, empty);

const sectionHead = (title, extra = '', id = '') => '<div class="section-head"><h2 class="h2" data-split="lines"' + (id ? ' id="' + id + '"' : '') + '>' + esc(title) + '</h2>' + extra + '</div>';

const catSwitch = current => '<nav class="cat-switch" aria-label="Editorial sections">' + entries.map(([key, item]) =>
  '<a href="#category/' + key + '"' + (key === current ? ' aria-current="page"' : '') + '>' + esc(item.title) + '</a>').join('') + '</nav>';

/* ---------- Home ---------- */

function heroSection(featured) {
  const windowContent = featured && featured.coverImage
    ? picture(featured, 'eager')
    : kit('press-edition', 'The SAI Press Edition: rigid box, SAI Weekly, sticker archives and editorial cards in the Digital Archive identity', { loading: 'eager', sizes: '100vw', priority: true });
  const foot = featured
    ? '<div class="hero-cta"><p class="lead">' + esc(featured.title) + '</p><p class="muted">' + esc(featured.summary) + ' ' + date(featured.publishedAt) + '</p>' + action('article/' + featured.slug, 'Read the story') + '</div>'
    : '<div class="hero-cta"><p class="lead">Stories about games and the people, creative decisions and industries that shape them.</p><div class="actions">' + action('stories', 'Explore the archive') + arrowLink('about', 'Meet SAI') + '</div></div>';
  return '<section class="hero field" data-theme="dark" aria-labelledby="hero-title">'
    + '<canvas class="hero-canvas" aria-hidden="true"></canvas>'
    + '<div class="wrap hero-stage">'
    + '<h1 class="h-hero hero-title" id="hero-title"><span class="hero-line hero-line--a">What happens</span><span class="hero-line hero-line--b">in between<span class="amber-cell" aria-hidden="true"></span></span></h1>'
    + '<figure class="hero-window">' + windowContent + '</figure>'
    + '<div class="hero-foot">' + foot + '<nav class="hero-index" aria-label="Editorial sections">' + entries.map(([key, item]) => '<a href="#category/' + key + '">' + esc(item.title.toUpperCase()) + '</a>').join('') + '</nav></div>'
    + '</div></section>';
}

function perspectiveSection() {
  const questions = [
    ['What happened?', 'The verified development, separated from noise and speculation.', 'corner'],
    ['Why does it matter?', 'Its significance for the people who make, sell and play games.', 'step'],
    ['What does it connect to?', 'The wider connections it brings into view. The space in between.', 'step']
  ];
  return '<section class="field section perspective" data-theme="light" aria-labelledby="perspective-title"><div class="wrap">'
    + '<h2 class="visually-hidden" id="perspective-title">The SAI perspective</h2>'
    + '<div class="grid"><p class="statement-text" data-ink>SAI explores the connections between video games, creative production, industry and culture, looking beyond individual headlines to understand the bigger picture.</p></div>'
    + '<div class="grid method"><div class="method-head"><h3 class="subhead">Beyond the headline. In between.</h3>' + arrowLink('about', 'Our editorial approach') + '</div>'
    + '<ol class="method-list" role="list">' + questions.map(([q, text, kind], i) => '<li class="method-item" data-reveal>' + glyph(kind, i === 2) + '<h3>' + esc(q) + '</h3><p>' + esc(text) + '</p></li>').join('') + '</ol></div>'
    + '</div></section>';
}

function explorerSection(headingLevel = 'h2', title = 'Five perspectives.') {
  return '<section class="field section explorer-section" data-theme="dark" aria-labelledby="explorer-title"><div class="wrap">'
    + '<div class="explorer-head"><' + headingLevel + ' class="h2" id="explorer-title" data-split="lines">' + esc(title) + '</' + headingLevel + '><p class="lead">One connected world. Each section reads games from a different side of the same space.</p></div>'
    + '<div class="explorer"><ol class="cat-list" role="list">'
    + entries.map(([key, item], i) => '<li class="cat-row" data-cat="' + key + '"><a class="cat-link" href="#category/' + key + '">'
      + '<span class="cat-num">0' + (i + 1) + '</span><span class="cat-name" data-cat-name>' + esc(item.title) + '</span><span class="cat-arrow">' + arrowUp + '</span>'
      + '<span class="cat-desc">' + esc(item.description) + '</span>'
      + '<span class="cat-inline">' + kit(categoryArt[key][0], categoryArt[key][1], { sizes: '100vw' }) + '</span>'
      + '</a></li>').join('')
    + '</ol><div class="cat-preview" aria-hidden="true"><div class="cat-preview-frame">'
    + entries.map(([key], i) => kit(categoryArt[key][0], '', { sizes: '40vw' }).replace('<img ', '<img data-preview="' + key + '"' + (i === 0 ? ' class="is-current"' : '') + ' ')).join('')
    + '</div><div class="cat-preview-text">' + entries.map(([key, item], i) => '<div data-preview-text="' + key + '"' + (i ? ' hidden' : '') + '><span class="label">' + esc(shortLabel[key]) + '</span><p>' + esc(item.description) + '</p></div>').join('') + '</div></div>'
    + '</div></div></section>';
}

const campaignOrder = ['beyond-borders', 'behind-the-screen', 'the-invisible-border'];
function campaignPiece(id, variant) {
  const item = campaigns[id];
  return '<a class="piece ' + variant + '" href="#campaign/' + id + '" data-piece>'
    + '<div class="piece-media">' + artFor(id) + '</div>'
    + '<div class="piece-body"><div class="piece-meta"><span class="status label">' + esc(item.status) + '</span>' + (item.date ? '<span class="label muted">' + esc(item.date) + '</span>' : '') + '</div>'
    + '<h3 class="h3 piece-title"><span>' + esc(item.title) + '</span></h3><p class="piece-dek">' + esc(item.slogan) + '</p></div></a>';
}

function campaignsSection() {
  return '<section class="field section" data-theme="light" aria-labelledby="campaigns-title"><div class="wrap">'
    + sectionHead('Campaigns in development.', '<p class="muted section-note">Student campaign concepts and local prototypes. Nothing on this list has launched yet.</p>', 'campaigns-title')
    + '<div class="feature-grid">'
    + campaignPiece(campaignOrder[0], 'feature-lead')
    + campaignPiece(campaignOrder[1], 'feature-b')
    + campaignPiece(campaignOrder[2], 'feature-c')
    + '</div></div></section>';
}

function latestSection() {
  const industry = published.filter(item => item.primaryCategory === 'industry').slice(0, 3);
  const indie = published.filter(item => item.contentType === 'Indie Spotlight').slice(0, 3);
  const mini = (title, items, empty, route, label) => '<div class="mini"><div class="mini-head"><h3 class="subhead">' + esc(title) + '</h3>' + arrowLink(route, label) + '</div>'
    + (items.length ? '<div class="rows">' + items.map(row).join('') + '</div>' : '<p class="mini-empty">' + esc(empty) + '</p>') + '</div>';
  const [lead, ...rest] = published;
  const stories = lead
    ? '<div class="feature-grid stories-grid">' + storyPiece(lead, 'feature-lead')
      + rest.slice(0, 3).map((item, i) => storyPiece(item, ['story-b', 'story-c', 'story-d'][i])).join('') + '</div>'
      + (rest.length > 3 ? '<div class="rows more-rows">' + rest.slice(3, 8).map(row).join('') + '</div>' : '')
    : emptyState('The desk is open. No stories yet.', 'New reporting and features will appear here when published. Every story will answer three questions: what happened, why it matters and what it connects to.');
  return '<section class="field section latest" data-theme="light" aria-labelledby="latest-title"><div class="wrap">'
    + sectionHead('Latest stories.', arrowLink('stories', 'All stories'), 'latest-title')
    + stories
    + '<div class="mini-grid">'
    + mini('Industry Watch.', industry, 'Industry reporting will appear here after publication.', 'category/industry', 'Industry')
    + mini('Indie Spotlight.', indie, 'This collection will feature independent games, small studios and experimental projects.', 'stories?type=Indie+Spotlight', 'Explore indie stories')
    + '</div></div></section>';
}

const eras = ['Arcade', 'Game Cartridge', '8-Bit Graphics', '16-Bit Worlds', 'Handheld', 'Optical Disc', 'Early 3D', 'PC Gaming', 'Online Play', 'Indie Games', 'Virtual Reality', 'Digital Library'];
const eraFile = (label, i) => String(i + 1).padStart(2, '0') + '-' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
function erasSection() {
  return '<section class="field section eras" data-theme="light" aria-labelledby="eras-title">'
    + '<div class="wrap eras-intro"><h2 class="h2" id="eras-title" data-split="lines">Gaming Through Time.</h2><p class="lead muted">Twelve designs from the SAI sticker archive. Every change of form leaves something in between the last way we played and the next.</p></div>'
    + '<div class="eras-track-wrap" tabindex="0" role="region" aria-label="Gaming Through Time, twelve designs. Scroll horizontally."><ol class="eras-track" role="list">'
    + eras.map((label, i) => '<li class="era"><img src="assets/kit/eras/' + eraFile(label, i) + '.png" width="412" height="412" alt="" loading="lazy" decoding="async"><span class="era-n label muted">' + String(i + 1).padStart(2, '0') + ' / 12</span><h3>' + esc(label) + '</h3></li>'
      + (i < eras.length - 1 ? '<li class="era-gap' + (i === 5 ? ' is-amber' : '') + '" aria-hidden="true">' + glyph('step') + '</li>' : '')).join('')
    + '</ol></div><p class="wrap caption eras-caption">Sticker archive 02, SAI Press Edition.</p></section>';
}

function weeklySection() {
  const issue = editions[0];
  return '<section class="field section" data-theme="light" aria-labelledby="weekly-title"><div class="wrap weekly">'
    + '<div class="weekly-text"><h2 class="h-display" id="weekly-title" data-split="lines">' + esc(issue?.title || 'SAI Weekly.') + '</h2>'
    + (issue ? '<p class="label muted">Issue ' + esc(issue.issueNumber) + ' · ' + date(issue.publicationDate) + '</p>' : '')
    + '<p class="lead weekly-lead">' + esc(issue?.description || 'Selected developments and deeper editorial features, brought together in a weekly edition. No issue has been published yet.') + '</p>'
    + '<ol class="contents" role="list">' + issueSections.map(label => '<li data-reveal><span class="t">' + esc(label) + '</span><span class="k">' + glyph('corner') + '</span></li>').join('') + '</ol>'
    + '<div class="actions">' + action(issue ? 'issue/' + issue.slug : 'weekly/concept', issue ? 'Read the issue' : 'View cover concept') + arrowLink('weekly', 'Explore the archive') + '</div></div>'
    + '<figure class="weekly-media">' + kit('weekly', 'SAI Weekly print concept: covers and the Weekly Brief and Cover Story spreads', { sizes: '(min-width: 1024px) 45vw, 100vw' }) + '<figcaption class="caption">Print concept from the SAI brand kit. No issue has been published.</figcaption></figure>'
    + '</div></section>';
}

function aboutFeature() {
  return '<section class="field section about-feature" data-theme="olive" aria-labelledby="about-feature-title"><div class="wrap grid">'
    + '<h2 class="h-display" id="about-feature-title" data-split="lines">Games are our subject. Connections are our perspective.</h2>'
    + '<div class="about-feature-body"><p class="lead">' + esc(about[0][1]) + '</p>' + action('about', 'About SAI') + '</div>'
    + '</div></section>';
}

// A running line of this week's headlines under the hero: the news, in between the sections.
function tickerSection() {
  if (!published.length) return '';
  const items = published.slice(0, 6).map(item => '<a href="#article/' + esc(item.slug) + '"><span class="label">' + esc(categoryTitle(item.primaryCategory)) + '</span>' + esc(item.title) + '</a><span class="ticker-cell" aria-hidden="true"></span>').join('');
  return '<section class="ticker field" data-theme="olive" aria-label="Latest headlines"><div class="ticker-track"><div class="ticker-set">' + items + '</div><div class="ticker-set" aria-hidden="true" inert>' + items + '</div></div></section>';
}

function home() {
  const featured = published.find(item => item.featured);
  return heroSection(featured) + tickerSection() + latestSection() + perspectiveSection() + explorerSection() + campaignsSection() + erasSection() + weeklySection() + aboutFeature();
}

/* ---------- Archive, category, search ---------- */

const option = (value, title, current) => '<option value="' + esc(value) + '"' + (value === current ? ' selected' : '') + '>' + esc(title) + '</option>';
const select = (name, label, choices, current) => '<label class="field-select"><span class="label">' + label + '</span><select name="' + name + '">' + choices.map(([key, title]) => option(key, title, current)).join('') + '</select></label>';

function archive(kind, id, params) {
  const category = kind === 'category' && categoryTitle(id) ? categories[id] : null;
  const isSearch = kind === 'search';
  const eligible = category ? published.filter(item => item.primaryCategory === id || item.relatedCategories?.includes(id)) : published;
  const query = params.get('q')?.trim() || '';
  const filterCategory = params.get('category') || '';
  const filterType = params.get('type') || '';
  const topic = params.get('topic') || '';
  const year = params.get('year') || '';
  const sort = params.get('sort') || 'latest';
  const years = [...new Set(eligible.map(item => item.publishedAt.slice(0, 4)))];
  const matches = eligible.filter(item => {
    const searchable = [item.title, item.summary, item.subtitle, categoryTitle(item.primaryCategory), ...(item.relatedCategories || []).map(categoryTitle), item.author, ...(item.tags || []), ...(item.subcategories || []), ...(item.body || []).flatMap(block => [block.heading, block.text])].join(' ').toLowerCase();
    return query.toLowerCase().split(/\s+/).every(term => searchable.includes(term)) &&
      (!filterCategory || item.primaryCategory === filterCategory || item.relatedCategories?.includes(filterCategory)) &&
      (!filterType || item.contentType === filterType) && (!topic || item.subcategories?.includes(topic)) &&
      (!year || item.publishedAt.startsWith(year));
  });
  if (sort === 'oldest') matches.reverse();
  const title = category?.title || (isSearch ? 'Search' : 'Article archive');
  const intro = category?.description || (isSearch ? 'Search published stories by title, author, topic or article text.' : 'Browse published reporting, features and analysis across our five editorial categories.');
  const filters = [
    isSearch ? '<label class="search"><span class="label">Search terms</span><input type="search" name="q" value="' + esc(query) + '" placeholder="Try a game, topic or author…" autocomplete="off" spellcheck="false"></label>' : '',
    !category && eligible.length ? select('category', 'Category', [['', 'All categories'], ...entries.map(([key, item]) => [key, item.title])], filterCategory) : '',
    !category && (eligible.length || filterType) ? select('type', 'Content type', [['', 'All types'], ...[...new Set([...eligible.map(item => item.contentType), filterType].filter(Boolean))].map(type => [type, type])], filterType) : '',
    years.length ? select('year', 'Publication year', [['', 'All years'], ...years.map(value => [value, value])], year) : '',
    eligible.length > 1 ? select('sort', 'Sort', [['latest', 'Latest first'], ['oldest', 'Oldest first']], sort) : '',
    category && eligible.length ? select('topic', 'Topic', [['', 'All topics'], ...category.topics.map(value => [value, value])], topic) : ''
  ].filter(Boolean);
  const featured = category && !topic ? matches.find(item => item.featured && item.primaryCategory === id) : null;
  const list = matches.filter(item => item !== featured);
  const emptyText = eligible.length ? 'No stories match these filters.' : isSearch ? 'The search index will populate as stories are published.' : 'No stories have been published here yet.';

  const head = pageHead({
    title, lead: intro, cat: category ? id : '', split: category ? 'chars' : 'words',
    crumbs: category ? [['home', 'SAI'], ['stories', 'Archive']] : [['home', 'SAI']],
    meta: category ? '<ul class="covers" role="list">' + category.topics.map(topicLabel => '<li>' + glyph('corner') + esc(topicLabel) + '</li>').join('') + '</ul>' : ''
  });

  const media = category ? '<section class="field" data-theme="light"><div class="wrap"><figure class="cat-hero-media" data-mask>' + kit(categoryArt[id][0], categoryArt[id][1], { loading: 'eager', sizes: '100vw' }) + '</figure><p class="caption cat-hero-caption">From the SAI brand kit.</p></div></section>' : '';

  const form = filters.length
    ? '<form id="filters" class="filters" data-route="' + esc(category ? 'category/' + id : kind) + '" role="search"><div class="filter-fields">' + filters.join('') + '</div><button class="action" type="submit"><span>' + (isSearch ? 'Search' : 'Apply filters') + '</span>' + actionSteps + '</button></form>'
    : '';

  const results = (featured ? '<div class="featured-story">' + sectionHead('Featured story.') + '<div class="feature-grid">' + storyPiece(featured, 'feature-lead') + '</div></div>' : '')
    + (list.length || !eligible.length || isSearch || matches.length === 0
      ? '<div class="results">' + sectionHead(isSearch ? 'Search results.' : 'Latest stories.', list.length ? '<p class="muted results-count" role="status">' + list.length + (list.length === 1 ? ' story' : ' stories') + '</p>' : '')
        + (category && list.length
          ? '<div class="feature-grid stories-grid">' + list.slice(0, 4).map((item, i) => storyPiece(item, i ? ['story-b', 'story-c', 'story-d'][i - 1] : 'feature-lead', i ? 'lazy' : 'eager')).join('') + '</div>'
            + (list.length > 4 ? '<div class="rows more-rows">' + list.slice(4).map(row).join('') + '</div>' : '')
          : rows(list, emptyText, eligible.length ? 'No matches.' : isSearch ? 'Nothing to search yet.' : 'Nothing published here yet.')) + '</div>'
      : '');

  return {
    title,
    description: category ? category.description : undefined,
    html: head + media + '<section class="field section archive-body" data-theme="light"><div class="wrap">' + form + results
      + (category ? '<div class="related-sections"><h2 class="label muted">Other sections</h2>' + catSwitch(id) + '</div>' : '')
      + '</div></section>'
  };
}

/* ---------- Article ---------- */

function article(item) {
  const canonical = new URL('#article/' + encodeURIComponent(item.slug), location.href).href;
  const selected = (item.relatedArticles || []).filter(slug => published.some(candidate => candidate.slug === slug));
  const related = published.filter(candidate => candidate !== item).map(candidate => ({
    candidate, score: (selected.includes(candidate.slug) ? 20 : 0) + (candidate.primaryCategory === item.primaryCategory ? 4 : 0)
      + (item.relatedCategories?.includes(candidate.primaryCategory) ? 2 : 0)
      + (candidate.tags || []).filter(tag => item.tags?.includes(tag)).length
  })).filter(value => value.score > 0).sort((a, b) => b.score - a.score).slice(0, 3).map(value => value.candidate);
  const paragraphs = text => String(text || '').split(/\n\s*\n/).map(p => '<p>' + esc(p.trim()) + '</p>').join('');
  const blocks = (item.body || []).map(block => (block.heading ? '<h2>' + esc(block.heading) + '</h2>' : '') + paragraphs(block.text)).join('');
  return '<div class="progress" aria-hidden="true"><span class="progress-bar"></span><span class="progress-head"></span></div>'
    + '<article class="article">'
    + '<header class="field article-head" data-theme="light"><div class="wrap">'
    + '<div class="meta-top">' + link('category/' + item.primaryCategory, categoryTitle(item.primaryCategory), 'label label--mark link') + '<span class="label muted">' + esc(item.contentType) + '</span></div>'
    + '<h1 class="article-title" data-split="words">' + esc(item.title) + '</h1>'
    + '<p class="standfirst" data-reveal>' + esc(item.subtitle || item.summary) + '</p>'
    + '<p class="byline" data-reveal><span>' + esc(item.author) + '</span><span>' + date(item.publishedAt) + (item.updatedAt ? ' · Updated ' + date(item.updatedAt) : '') + '</span>' + (item.readingTime ? '<span>' + esc(item.readingTime) + ' min read</span>' : '') + '</p>'
    + '<figure class="article-figure"><div class="frame">' + picture(item, 'eager') + '</div>' + (item.imageCredit ? '<figcaption class="caption">' + (url(item.imageSource) ? '<a class="link" href="' + url(item.imageSource) + '">' + esc(item.imageCredit) + '</a>' : esc(item.imageCredit)) + '</figcaption>' : '') + '</figure>'
    + '</div></header>'
    + '<div class="field" data-theme="light"><div class="wrap"><div class="prose">' + blocks
    + (item.correctionNote ? '<div class="note"><h2>Correction</h2><p>' + esc(item.correctionNote) + '</p></div>' : '')
    + (item.sources?.length ? '<h2>Sources</h2><ul>' + item.sources.filter(source => url(source.url)).map(source => '<li><a href="' + url(source.url) + '">' + esc(source.label) + '</a></li>').join('') + '</ul>' : '')
    + '<p class="share"><a class="arrow-link" href="mailto:?subject=' + encodeURIComponent(item.title) + '&amp;body=' + encodeURIComponent(canonical) + '"><span class="link">Share by email</span>' + arrow + '</a></p>'
    + '</div></div></div>'
    + (related.length ? '<section class="field section" data-theme="light"><div class="wrap">' + sectionHead('Related stories.') + '<div class="rows">' + related.map(row).join('') + '</div></div></section>' : '')
    + '</article>';
}

/* ---------- SAI Weekly ---------- */

function weeklyBlock(issue, withArchiveLink = true) {
  return '<div class="weekly weekly--page">'
    + '<figure class="weekly-cover" data-mask>' + (issue ? picture(issue) : weeklyCover()) + '</figure>'
    + '<div class="weekly-text"><h2 class="h2" data-split="lines">' + esc(issue?.title || 'Edition in preparation.') + '</h2>'
    + (issue ? '<p class="label muted">Issue ' + esc(issue.issueNumber) + ' · ' + date(issue.publicationDate) + '</p>' : '')
    + '<p class="lead weekly-lead">' + esc(issue?.description || 'Selected developments and deeper editorial features, brought together in a weekly edition. No issue has been published yet.') + '</p>'
    + '<div class="actions">' + action(issue ? 'issue/' + issue.slug : 'weekly/concept', issue ? 'Read the issue' : 'View cover concept') + (withArchiveLink ? arrowLink('weekly', 'Explore the archive') : '') + '</div></div></div>';
}

function weekly() {
  const archiveList = editions.slice(1).map(item => '<li>' + link('issue/' + item.slug, 'Issue ' + item.issueNumber + ' — ' + item.title, 'link') + ' · ' + date(item.publicationDate) + '</li>').join('');
  return pageHead({ title: 'SAI Weekly', lead: 'A selective digest of global gaming, with original features and a wider view of the week.', crumbs: [['home', 'SAI']], meta: '<p class="label muted">The digital magazine</p>' })
    + '<section class="field section" data-theme="light"><div class="wrap">' + weeklyBlock(editions[0], false)
    + '<div class="previous">' + sectionHead('Previous issues.') + (archiveList ? '<ul class="issue-list">' + archiveList + '</ul>' : emptyState('No previous issues.', 'The archive will grow as issues are published.')) + '</div>'
    + '</div></section>';
}

function weeklyConcept() {
  return pageHead({ title: 'Weekly cover concept', lead: 'An unpublished design and reading structure for the digital magazine.', crumbs: [['home', 'SAI'], ['weekly', 'SAI Weekly']] })
    + '<section class="field section" data-theme="light"><div class="wrap weekly weekly--page">'
    + '<figure class="weekly-cover" data-mask>' + weeklyCover() + '</figure>'
    + '<div class="weekly-text"><h2 class="h2" data-split="lines">Proposed sections</h2><ol class="contents" role="list">' + issueSections.map(label => '<li data-reveal><span class="t">' + esc(label) + '</span><span class="k">' + glyph('corner') + '</span></li>').join('') + '</ol>'
    + '<div class="actions">' + arrowLink('weekly', 'SAI Weekly archive') + '</div></div></div></section>';
}

function edition(item) {
  const bySlug = slug => published.find(story => story.slug === slug);
  const toc = (item.tableOfContents || []).map(entry => {
    const story = bySlug(entry.articleSlug);
    return '<li><span class="t">' + (story ? link('article/' + story.slug, entry.title || story.title, 'link') : esc(entry.title)) + '</span></li>';
  }).join('');
  const linked = (item.linkedArticles || []).map(bySlug).filter(Boolean);
  return pageHead({ title: item.title, lead: item.description, crumbs: [['home', 'SAI'], ['weekly', 'SAI Weekly']], meta: '<p class="label muted">SAI Weekly / Issue ' + esc(item.issueNumber) + '</p><p class="muted">' + date(item.publicationDate) + '</p>' })
    + '<section class="field section" data-theme="light"><div class="wrap weekly weekly--page"><figure class="weekly-cover">' + picture(item) + '</figure><div class="weekly-text"><h2 class="h2">Contents</h2><ol class="contents" role="list">' + toc + '</ol>'
    + (url(item.pdfUrl) ? '<a href="' + url(item.pdfUrl) + '" class="action"><span>Download PDF</span>' + actionSteps + '</a>' : '') + '</div></div>'
    + (linked.length ? '<div class="wrap">' + sectionHead('From this issue.') + '<div class="rows">' + linked.map(row).join('') + '</div></div>' : '')
    + '<div class="wrap back">' + arrowLink('weekly', 'SAI Weekly archive') + '</div></section>';
}

/* ---------- Campaigns ---------- */

const input = (name, label, max, area = false) => '<label class="proto-field"><span class="label">' + label + '</span>' + (area ? '<textarea required name="' + name + '" maxlength="' + max + '" rows="4" autocomplete="off"></textarea>' : '<input required name="' + name + '" maxlength="' + max + '" autocomplete="off">') + '</label>';
function campaign(id) {
  const item = campaigns[id];
  const story = id === 'story-map';
  const rewrite = id === 'rewrite-it';
  let form = '';
  if (story || rewrite) {
    const fields = story ? input('place', 'A game from …', 80) + input('discovery', 'made me discover …', 300, true)
      : input('original', 'Original statement', 300, true) + input('action', 'What happened?', 160) + input('effect', 'How did it affect you or the game?', 160) + input('improvement', 'What would help next time?', 160);
    form = '<form class="prototype" id="' + id + '" novalidate>' + fields + '<button type="submit" class="action"><span>' + (story ? 'Preview reflection' : 'Build feedback') + '</span>' + actionSteps + '</button><output aria-live="polite"></output></form>';
  }
  const map = story && storyMapEntries.length ? '<h2>Selected reflections</h2><ul>' + storyMapEntries.map(entry => '<li>' + esc(entry.reflection) + '</li>').join('') + '</ul>' : '';
  const meta = '<p class="status-line"><span class="status label">' + esc(item.status) + '</span></p>' + (item.date ? '<p class="muted">' + esc(item.occasion) + ' · <time datetime="2027-05-21">' + item.date + '</time></p>' : '');
  return pageHead({ title: item.title, lead: item.slogan, meta, crumbs: [['home', 'SAI'], ['about', 'About']] })
    + '<section class="field" data-theme="light"><div class="wrap"><figure class="campaign-figure"><div class="campaign-art" data-mask>' + artFor(id) + '</div><figcaption class="caption">Illustrative campaign concept</figcaption></figure></div></section>'
    + '<section class="field" data-theme="light"><div class="wrap"><div class="prose prose--campaign">' + item.sections.map(([title, body]) => '<h2>' + esc(title) + '</h2><p>' + esc(body) + '</p>').join('') + form + map + '</div></div></section>'
    + '<section class="field section related-campaigns" data-theme="dark"><div class="wrap"><h2 class="label">Related</h2><ul class="related-list" role="list">'
    + item.links.map(key => '<li><a class="next" href="#campaign/' + key + '"><span class="label">' + esc(campaigns[key].status) + '</span><span class="next-title">' + esc(campaigns[key].title) + '</span></a></li>').join('')
    + '</ul></div></section>';
}

/* ---------- Institutional pages ---------- */

const valueRows = list => '<ol class="values" role="list">' + list.map(([title, body]) => '<li data-reveal><strong>' + esc(title) + '</strong><span>' + esc(body) + '</span></li>').join('') + '</ol>';

function aboutPage() {
  return pageHead({ title: 'About SAI', lead: description, crumbs: [['home', 'SAI']], meta: '<p class="tagline">What happens in between<span class="amber-cell" aria-hidden="true"></span></p>' })
    + '<section class="field" data-theme="light"><div class="wrap"><figure class="about-figure" data-mask>' + kit('desk', 'SAI desk mat and keyboard in the Digital Archive identity', { loading: 'eager', sizes: '100vw' }) + '</figure></div></section>'
    + '<section class="field section" data-theme="light"><div class="wrap">' + valueRows(about) + '<div class="about-links">' + arrowLink('standards', 'Editorial Standards') + arrowLink('corrections', 'Corrections Policy') + arrowLink('contact', 'Contact') + '</div></div></section>'
    + explorerSection('h2', 'Five perspectives.');
}

function standardsPage() {
  return pageHead({ title: 'Editorial Standards', lead: 'How we report, credit and correct our work.', crumbs: [['home', 'SAI'], ['about', 'About']] })
    + '<section class="field section" data-theme="light"><div class="wrap">' + valueRows(standards) + '<div class="about-links">' + arrowLink('corrections', 'Corrections Policy') + '</div></div></section>';
}

function correctionsPage() {
  return pageHead({ title: 'Corrections Policy', lead: 'How we handle factual errors and material updates.', crumbs: [['home', 'SAI'], ['about', 'About']] })
    + '<section class="field section" data-theme="light"><div class="wrap">' + valueRows([
      ['What to include', 'Identify the article, the passage and the issue. Include a source where possible to help us verify the correction.'],
      ['How corrections appear', 'We review the evidence, update verified errors and add a dated correction note when a change materially affects the story.']
    ]) + '<div class="about-links">' + arrowLink('contact', 'Contact options') + '</div></div></section>';
}

function contactPage() {
  return pageHead({ title: 'Contact', lead: 'General inquiries, editorial feedback, corrections, press inquiries and collaboration proposals.', crumbs: [['home', 'SAI'], ['about', 'About']] })
    + '<section class="field section" data-theme="light"><div class="wrap">'
    + (channels.length ? '<ul class="values" role="list">' + channels.map(item => '<li><strong><a class="link" href="' + url(item.url) + '">' + esc(item.label) + '</a></strong></li>').join('') + '</ul>' : emptyState('No public channel yet.', 'A public contact channel has yet to be confirmed.'))
    + '</div></section>';
}

const missing = (title, lead, route, actionLabel) => ({
  title,
  html: pageHead({ title, lead }) + '<section class="field section" data-theme="light"><div class="wrap">' + action(route, actionLabel) + '</div></section>'
});

function resolve(route, id, params) {
  switch (route) {
    case 'home': return { title: 'Global Gaming Editorial', html: home() };
    case 'category': return categoryTitle(id) || Object.hasOwn(legacyCategories, id) ? archive(route, legacyCategories[id] || id, params) : missing('Category unavailable', 'Explore the five current editorial categories in the archive.', 'stories', 'Article archive');
    case 'search':
    case 'stories': return archive(route, id, params);
    case 'article': {
      const item = published.find(entry => entry.slug === id);
      return item ? { title: item.title, description: item.summary, html: article(item) } : missing('Story unavailable', categoryTitle(id) || Object.hasOwn(legacyCategories, id) ? 'This address previously led to an editorial preview. Explore the current category for published reporting.' : 'This story is unavailable in the published archive.', categoryTitle(legacyCategories[id] || id) ? 'category/' + (legacyCategories[id] || id) : 'stories', 'Explore current stories');
    }
    case 'weekly': return id === 'concept' ? { title: 'Weekly cover concept', html: weeklyConcept() } : { title: 'SAI Weekly', html: weekly() };
    case 'issue': {
      const item = editions.find(entry => entry.slug === id);
      if (item) return { title: item.title, description: item.description, html: edition(item) };
      return id === '01' ? resolve('weekly', 'concept', params) : missing('Issue unavailable', 'This issue is unavailable in the published archive.', 'weekly', 'SAI Weekly archive');
    }
    case 'editors-note': return resolve('weekly', 'concept', params);
    case 'about': return { title: 'About SAI', html: aboutPage() };
    case 'standards': return { title: 'Editorial Standards', html: standardsPage() };
    case 'corrections': return { title: 'Corrections Policy', html: correctionsPage() };
    case 'contact': return { title: 'Contact', html: contactPage() };
    case 'campaign': if (Object.hasOwn(campaigns, id)) return { title: campaigns[id].title, description: campaigns[id].slogan, html: campaign(id) }; break;
  }
  return missing('Page unavailable', 'Find the latest reporting and editorial sections from the home page.', 'home', 'Go to SAI');
}

/* ---------- Footer ---------- */

function footer() {
  const sections = entries.map(([key, item]) => link('category/' + key, item.title)).join('') + link('weekly', 'SAI Weekly') + link('stories', 'Article archive');
  const aboutLinks = [['about', 'About'], ['standards', 'Editorial Standards'], ['corrections', 'Corrections Policy'], ['contact', 'Contact'], ['campaign/beyond-borders', 'Beyond Borders'], ['campaign/behind-the-screen', 'Behind the Screen']].map(([route, title]) => link(route, title)).join('')
    + channels.map(item => '<a href="' + url(item.url) + '">' + esc(item.label) + '</a>').join('');
  const logo = header.querySelector('.logo').outerHTML;
  return '<div class="wrap">'
    + '<p class="footer-tag" aria-hidden="true">What happens<br>in between<span class="amber-cell"></span></p>'
    + '<div class="footer-grid">'
    + '<div class="footer-about"><h2 class="label">SAI Entertainment</h2><p>Global gaming. Connected perspectives.</p></div>'
    + '<nav aria-label="Editorial sections"><h2 class="label">Sections</h2><div class="footer-links">' + sections + '</div></nav>'
    + '<nav aria-label="About and campaigns"><h2 class="label">About &amp; campaigns</h2><div class="footer-links">' + aboutLinks + '</div></nav>'
    + '</div>'
    + '<div class="footer-base"><a class="brand-lg" href="#home" aria-label="SAI Entertainment home">' + logo + '</a><p class="footer-note"><small>' + esc(project) + ' © ' + new Date().getFullYear() + ' SAI Entertainment.</small></p></div>'
    + '</div>';
}
document.querySelector('#footer').innerHTML = footer();

/* ---------- Header & menu ---------- */

let menuOpen = false;
function setMenu(open, { returnFocus = false } = {}) {
  if (open === menuOpen) return;
  menuOpen = open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
  header.classList.toggle('menu-open', open);
  document.body.classList.toggle('menu-locked', open);
  animateMenu(mobileMenu, open, () => {
    if (open) mobileMenu.querySelector('a')?.focus({ preventScroll: true });
    else if (returnFocus) menuButton.focus();
  });
}
menuButton.addEventListener('click', () => setMenu(!menuOpen, { returnFocus: true }));
mobileMenu.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => {
  if (!menuOpen) return;
  if (event.key === 'Escape') { setMenu(false, { returnFocus: true }); return; }
  if (event.key === 'Tab') {
    const focusables = [menuButton, ...mobileMenu.querySelectorAll('a')];
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});
window.matchMedia('(min-width: 1100px)').addEventListener('change', event => { if (event.matches) setMenu(false); });

// Header: hides while reading down, returns on the way up; its ink follows the field underneath.
let lastY = window.scrollY;
let ticking = false;
function updateHeader() {
  ticking = false;
  const y = window.scrollY;
  const probe = header.offsetHeight / 2;
  let theme = 'light';
  for (const field of document.querySelectorAll('#main [data-theme], #footer')) {
    const rect = field.getBoundingClientRect();
    if (rect.top <= probe && rect.bottom > probe) { theme = field.dataset.theme || 'light'; break; }
  }
  header.dataset.ink = theme === 'light' ? 'light' : 'dark';
  header.classList.toggle('is-solid', y > 24);
  if (!menuOpen) {
    if (y > 240 && y - lastY > 6) header.classList.add('is-hidden');
    else if (lastY - y > 6 || y < 240) header.classList.remove('is-hidden');
  }
  lastY = y;
}
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateHeader); } }, { passive: true });
header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

/* ---------- Router ---------- */

let firstRender = true;
function render(focus = false) {
  const [path, query] = (location.hash.slice(1) || 'home').split(/\?(.*)/s);
  const [route, id] = path.split('/');
  const result = resolve(route, id, new URLSearchParams(query));
  const swap = () => {
    teardownMotion();
    main.innerHTML = result.html;
    document.title = result.title + ' | SAI Entertainment';
    document.querySelector('meta[name="description"]').content = result.description || description;
    document.documentElement.dataset.route = route;
    document.querySelector('meta[name="theme-color"]').content = route === 'home' ? '#242D25' : '#F2EEE3';
    const current = route === 'category' ? 'category/' + (legacyCategories[id] || id) : route;
    for (const item of document.querySelectorAll('#nav a, #mobile-menu a')) {
      if (item.hash === '#' + current) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    setMenu(false);
    window.scrollTo(0, 0);
    header.classList.remove('is-hidden');
    updateHeader();
    initMotion(route, main, { first: firstRender });
    if (focus === true) main.focus({ preventScroll: true });
  };
  if (!firstRender && document.startViewTransition && !reducedMotion.matches) {
    // A quick second navigation skips the running transition; its DOM update still applies.
    const transition = document.startViewTransition(swap);
    const ignore = () => {};
    transition.ready.catch(ignore);
    transition.finished.catch(ignore);
    transition.updateCallbackDone.catch(ignore);
  } else {
    swap();
  }
  firstRender = false;
}

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});

main.addEventListener('submit', event => {
  const form = event.target;
  event.preventDefault();
  const formData = new FormData(form);
  if (form.id === 'filters') {
    const params = new URLSearchParams([...formData].filter(([, value]) => value.trim()));
    location.hash = form.dataset.route + (params.size ? '?' + params.toString() : '');
    return;
  }
  const field = name => formData.get(name).trim();
  const output = form.querySelector('output');
  if ([...formData.values()].some(value => !value.trim())) {
    output.textContent = 'Please complete each field.';
    output.dataset.state = 'error';
    [...form.querySelectorAll('input, textarea')].find(control => !control.value.trim())?.focus();
    return;
  }
  output.dataset.state = 'ok';
  if (form.id === 'story-map') {
    output.textContent = 'A game from ' + field('place') + ' made me discover ' + field('discovery');
  } else if (form.id === 'rewrite-it') {
    output.textContent = 'I noticed ' + field('action') + '. That affected the game because ' + field('effect') + '. Next time, could we try ' + field('improvement') + '?';
  }
});

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('hashchange', () => render(true));
render();
