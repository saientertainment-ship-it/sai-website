import { articles, categories, channels, issues, issueSections, storyMapEntries } from './content/editorial.js';
import { about, campaigns, description, project, standards } from './content/pages.js';

const main = document.querySelector('#main');
const nav = document.querySelector('#nav');
const menu = document.querySelector('#menu');
const entries = Object.entries(categories);
const published = articles.filter(item => item.publicationStatus === 'published').sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
const editions = issues.filter(item => item.status === 'published').sort((a, b) => b.publicationDate.localeCompare(a.publicationDate));
const legacyCategories = { screen: 'worlds', sound: 'craft', brand: 'industry' };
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
const date = value => value ? '<time datetime="' + esc(value) + '">' + esc(new Intl.DateTimeFormat('en-US', {dateStyle: 'long', timeZone: 'UTC'}).format(new Date(value))) + '</time>' : '';
const link = (route, label, className = '') => '<a class="' + className + '" href="#' + esc(route) + '">' + esc(label) + '</a>';
const section = (title, body) => '<section><h2>' + esc(title) + '</h2><p>' + esc(body) + '</p></section>';
const page = (title, text, kicker = '') => '<div class="page-head">' + (kicker ? '<p class="eyebrow">' + esc(kicker) + '</p>' : '') + '<h1>' + esc(title) + '</h1>' + (text ? '<p class="lead">' + esc(text) + '</p>' : '') + '</div>';
const motif = '<div class="motif" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>';
const categoryLinks = () => entries.map(([key, item]) => link('category/' + key, item.title)).join('');
const navItems = [['home', 'SAI'], ...entries.map(([key, item]) => ['category/' + key, item.title]), ['weekly', 'SAI Weekly'], ['about', 'About']];

nav.innerHTML = navItems.map(([route, title]) => link(route, title)).join('');
document.querySelector('#footer').innerHTML = '<div class="shell footer-grid"><div><a href="#home" aria-label="SAI Entertainment home"><img src="assets/brand/logo-reversed.png" width="233" height="83" alt=""></a><h2>What happens in between.</h2><p>Global gaming. Connected perspectives.</p></div><nav aria-label="Editorial sections">' + categoryLinks() + link('weekly', 'SAI Weekly') + link('stories', 'Article archive') + '</nav><nav aria-label="About and campaigns">' + [['about','About'],['standards','Editorial Standards'],['corrections','Corrections Policy'],['contact','Contact'],['campaign/beyond-borders','Beyond Borders'],['campaign/behind-the-screen','Behind the Screen']].map(([route,title]) => link(route,title)).join('') + channels.map(item => '<a href="' + url(item.url) + '">' + esc(item.label) + '</a>').join('') + '</nav><p class="footer-note">' + project + ' © ' + new Date().getFullYear() + ' SAI Entertainment.</p></div>';

function picture(item, loading = 'lazy') {
  return item.coverImage ? '<img class="cover-image" src="' + url(item.coverImage) + '" alt="' + esc(item.coverImageAlt) + '" width="' + esc(item.coverWidth || 1200) + '" height="' + esc(item.coverHeight || 800) + '" loading="' + loading + '">' : '<div class="placeholder" aria-hidden="true">' + motif + '</div>';
}

const cards = (items, empty) => items.length ? '<div class="cards">' + items.map(item => '<article class="card">' + link('article/' + item.slug, item.title, 'card-link') + picture(item) + '<p class="eyebrow">' + esc(categoryTitle(item.primaryCategory)) + ' / ' + esc(item.contentType) + '</p><h3 aria-hidden="true">' + esc(item.title) + '</h3><p>' + esc(item.summary) + '</p><p class="card-date">' + date(item.publishedAt) + (item.readingTime ? ' · ' + esc(item.readingTime) + ' min read' : '') + '</p></article>').join('') + '</div>' : '<p class="empty">' + esc(empty) + '</p>';

const desk = (title, items, empty, route = '', action = '') => '<section class="desk"><div class="section-head"><h2>' + title + '</h2>' + (route ? link(route, action + ' ↗', 'text-link') : '') + '</div>' + cards(items, empty) + '</section>';

const perspectives = () => '<section class="desk"><div class="section-head"><h2>Five perspectives.</h2><span class="eyebrow">One connected world</span></div><div class="perspectives">' + entries.map(([key, item]) => '<a href="#category/' + key + '"><span class="angle" aria-hidden="true">↗</span><h3>' + esc(item.title) + '</h3><p>' + esc(item.description) + '</p></a>').join('') + '</div></section>';

const cover = () => '<div class="weekly-cover" role="img" aria-label="SAI Weekly unpublished cover concept"><span class="eyebrow">SAI / WEEKLY</span>' + motif + '<span class="cover-title">The spaces between the stories.</span><span class="eyebrow">Cover concept</span></div>';
const weeklyFeature = () => {
  const issue = editions[0];
  return '<section class="weekly-feature">' + (issue ? picture(issue) : cover()) + '<div><p class="eyebrow">The digital magazine</p><h2>' + esc(issue?.title || 'SAI Weekly.') + '</h2>' + (issue ? '<p>Issue ' + esc(issue.issueNumber) + ' · ' + date(issue.publicationDate) + '</p>' : '') + '<p>' + esc(issue?.description || 'Selected developments and deeper editorial features, brought together in a weekly edition. No issue has been published yet.') + '</p><div class="actions">' + link(issue ? 'issue/' + issue.slug : 'weekly/concept', issue ? 'Read the Issue ↗' : 'View cover concept ↗', 'button') + link('weekly', 'Explore the Archive ↗', 'text-link') + '</div></div></section>';
};

function home() {
  const featured = published.find(item => item.featured);
  const hero = featured
    ? '<div class="hero-copy"><p class="eyebrow">' + esc(categoryTitle(featured.primaryCategory)) + ' / ' + esc(featured.contentType) + '</p><h1>' + esc(featured.title) + '</h1><p>' + esc(featured.summary) + '</p><p>' + date(featured.publishedAt) + '</p>' + link('article/' + featured.slug, 'Read the Story ↗', 'button') + '</div>' + picture(featured, 'eager')
    : '<div class="hero-copy"><p class="eyebrow">Independent global gaming editorial</p><h1>What happens<br>in between<span class="amber-period">.</span></h1><p>Stories about games and the people, creative decisions and industries that shape them.</p><div class="actions">' + link('stories', 'Explore the archive ↗', 'button') + link('about', 'Meet SAI ↗', 'text-link') + '</div></div><div class="hero-art" aria-hidden="true">' + motif + '<span>SAI ENTERTAINMENT</span><span>DIGITAL ARCHIVE</span></div>';
  return '<div class="rail"><span>SAI DIGITAL ARCHIVE</span><span>GLOBAL GAMING. CONNECTED PERSPECTIVES.</span></div><section class="hero">' + hero + '</section>'
    + desk('Latest stories.', published.slice(0, 3), 'New reporting and features will appear here when published.', 'stories', 'All stories')
    + '<section class="perspective-feature"><div><p class="eyebrow">The SAI Perspective</p><h2>Beyond the headline.<br>In between.</h2></div><div><p>What happened? Why does it matter? What does it connect to? Our analysis follows those questions across games, studios and communities.</p>' + link('about', 'Our editorial approach ↗', 'text-link') + '</div>' + (published.some(item => ['Editorial', 'Analysis'].includes(item.contentType)) ? cards(published.filter(item => ['Editorial', 'Analysis'].includes(item.contentType)).slice(0, 3), '') : '') + '</section>'
    + perspectives() + '<div class="duo">'
    + desk('Industry Watch.', published.filter(item => item.primaryCategory === 'industry').slice(0, 3), 'Industry reporting will appear here after publication.', 'category/industry', 'Industry')
    + desk('Indie Spotlight.', published.filter(item => item.contentType === 'Indie Spotlight').slice(0, 3), 'This collection will feature independent games, small studios and experimental projects.', 'stories?type=Indie+Spotlight', 'Explore indie stories')
    + '</div>' + weeklyFeature() + '<section class="about-feature"><p class="eyebrow">About SAI</p><h2>Games are our subject.<br>Connections are our perspective.</h2><p>SAI explores the connections between video games, creative production, industry and culture, looking beyond individual headlines to understand the bigger picture.</p>' + link('about', 'About SAI ↗', 'text-link') + '</section>';
}

const option = (value, title, current) => '<option value="' + esc(value) + '"' + (value === current ? ' selected' : '') + '>' + esc(title) + '</option>';
const select = (name, label, choices, current) => '<label>' + label + '<select name="' + name + '">' + choices.map(([key, title]) => option(key, title, current)).join('') + '</select></label>';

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
    isSearch ? '<label>Search terms<input type="search" name="q" value="' + esc(query) + '" placeholder="Try a game, topic or author"></label>' : '',
    !category && eligible.length ? select('category', 'Category', [['', 'All categories'], ...entries.map(([key, item]) => [key, item.title])], filterCategory) : '',
    !category && (eligible.length || filterType) ? select('type', 'Content type', [['', 'All types'], ...[...new Set([...eligible.map(item => item.contentType), filterType].filter(Boolean))].map(type => [type, type])], filterType) : '',
    years.length ? select('year', 'Publication year', [['', 'All years'], ...years.map(value => [value, value])], year) : '',
    eligible.length > 1 ? select('sort', 'Sort', [['latest', 'Latest first'], ['oldest', 'Oldest first']], sort) : '',
    category && eligible.length ? select('topic', 'Topic', [['', 'All topics'], ...category.topics.map(value => [value, value])], topic) : ''
  ].filter(Boolean);
  const featured = category && !topic ? matches.find(item => item.featured && item.primaryCategory === id) : null;
  return { title, html: page(title, intro, 'The editorial desk') + (category ? '<p class="topics">' + category.topics.map(esc).join(' · ') + '</p>' : '') +
    (filters.length ? '<form id="filters" class="filters" data-route="' + esc(category ? 'category/' + id : kind) + '">' + filters.join('') + '<button class="button" type="submit">' + (isSearch ? 'Search' : 'Apply filters') + '</button></form>' : '') +
    (featured ? desk('Featured story.', [featured], '') : '') +
    desk(isSearch ? 'Search results.' : 'Latest stories.', matches.filter(item => item !== featured), eligible.length ? 'No stories match these filters.' : isSearch ? 'The search index will populate as stories are published.' : 'No stories have been published here yet.') +
    (category ? '<nav class="related-nav" aria-label="Other perspectives">' + categoryLinks() + '</nav>' : '') };
}
function article(item) {
  const canonical = new URL('#article/' + encodeURIComponent(item.slug), location.href).href;
  const selected = (item.relatedArticles || []).filter(slug => published.some(candidate => candidate.slug === slug));
  const related = published.filter(candidate => candidate !== item).map(candidate => ({
    candidate, score: (selected.includes(candidate.slug) ? 20 : 0) + (candidate.primaryCategory === item.primaryCategory ? 4 : 0)
      + (item.relatedCategories?.includes(candidate.primaryCategory) ? 2 : 0)
      + (candidate.tags || []).filter(tag => item.tags?.includes(tag)).length
  })).filter(value => value.score > 0).sort((a, b) => b.score - a.score).slice(0, 3).map(value => value.candidate);
  const blocks = (item.body || []).map(block => section(block.heading, block.text)).join('');
  return '<article class="article"><div class="prose">' + link('category/' + item.primaryCategory, '← ' + categoryTitle(item.primaryCategory), 'text-link')
    + page(item.title, item.subtitle || item.summary, item.contentType) + '<p class="byline">' + esc(item.author) + ' · ' + date(item.publishedAt)
    + (item.updatedAt ? ' · Updated ' + date(item.updatedAt) : '') + (item.readingTime ? ' · ' + esc(item.readingTime) + ' min read' : '') + '</p></div>'
    + '<figure>' + picture(item, 'eager') + (item.imageCredit ? '<figcaption>' + (url(item.imageSource) ? '<a href="' + url(item.imageSource) + '">' + esc(item.imageCredit) + '</a>' : esc(item.imageCredit)) + '</figcaption>' : '') + '</figure>'
    + '<div class="prose">' + blocks + (item.correctionNote ? section('Correction', item.correctionNote) : '')
    + (item.sources?.length ? '<section><h2>Sources</h2><ul>' + item.sources.filter(source => url(source.url)).map(source => '<li><a href="' + url(source.url) + '">' + esc(source.label) + '</a></li>').join('') + '</ul></section>' : '')
    + '<p><a href="mailto:?subject=' + encodeURIComponent(item.title) + '&amp;body=' + encodeURIComponent(canonical) + '">Share by email</a></p></div>'
    + (related.length ? desk('Related stories.', related, '') : '') + '</article>';
}

function weekly() {
  const archive = editions.slice(1).map(item => '<li>' + link('issue/' + item.slug, 'Issue ' + item.issueNumber + ' — ' + item.title) + ' · ' + date(item.publicationDate) + '</li>').join('');
  return page('SAI Weekly', 'A selective digest of global gaming, with original features and a wider view of the week.', 'The digital magazine') + weeklyFeature().replace(link('weekly', 'Explore the Archive ↗', 'text-link'), '') + '<section class="desk"><h2>Previous issues.</h2>' + (archive ? '<ul>' + archive + '</ul>' : '<p class="empty">The archive will grow as issues are published.</p>') + '</section>';
}

function edition(item) {
  const bySlug = slug => published.find(story => story.slug === slug);
  const toc = (item.tableOfContents || []).map(entry => {
    const story = bySlug(entry.articleSlug);
    return '<li>' + (story ? link('article/' + story.slug, entry.title || story.title) : esc(entry.title)) + '</li>';
  }).join('');
  const linked = (item.linkedArticles || []).map(bySlug).filter(Boolean);
  return page(item.title, item.description, 'SAI Weekly / Issue ' + item.issueNumber) + '<p>' + date(item.publicationDate) + '</p><div class="weekly-feature">' + picture(item) + '<div><h2>Contents</h2><ol>' + toc + '</ol>' + (url(item.pdfUrl) ? '<a href="' + url(item.pdfUrl) + '" class="button">Download PDF ↗</a>' : '') + '</div></div>'
    + (linked.length ? desk('From this issue.', linked, '') : '') + '<p>' + link('weekly', '← SAI Weekly archive', 'text-link') + '</p>';
}

const campaignArt = id => '<div class="campaign-art ' + id + '" aria-hidden="true">' + (id === 'the-invisible-border' ? '<i></i><i></i>' : motif) + '</div>';
const input = (name, label, max, area = false) => '<label>' + label + (area ? '<textarea required name="' + name + '" maxlength="' + max + '"></textarea>' : '<input required name="' + name + '" maxlength="' + max + '">') + '</label>';
function campaign(id) {
  const item = campaigns[id];
  const story = id === 'story-map';
  const rewrite = id === 'rewrite-it';
  let form = '';
  if (story || rewrite) {
    const fields = story ? input('place', 'A game from …', 80) + input('discovery', 'made me discover …', 300, true)
      : input('original', 'Original statement', 300, true) + input('action', 'What happened?', 160) + input('effect', 'How did it affect you or the game?', 160) + input('improvement', 'What would help next time?', 160);
    form = '<form class="prototype" id="' + id + '">' + fields + '<button type="submit" class="button">' + (story ? 'Preview reflection' : 'Build feedback') + '</button><output aria-live="polite"></output></form>';
  }
  const map = story && storyMapEntries.length ? '<section><h2>Selected reflections</h2><ul>' + storyMapEntries.map(entry => '<li>' + esc(entry.reflection) + '</li>').join('') + '</ul></section>' : '';
  return page(item.title, item.slogan, item.status) + (item.date ? '<p class="byline">' + esc(item.occasion) + ' · <time datetime="2027-05-21">' + item.date + '</time></p>' : '') + '<figure>' + campaignArt(id) + '<figcaption>Illustrative campaign concept</figcaption></figure><div class="prose">' + item.sections.map(([title, body]) => section(title, body)).join('') + form + map + '<nav class="related-nav" aria-label="Related campaigns">' + item.links.map(key => link('campaign/' + key, campaigns[key].title + ' ↗')).join('') + '</nav></div>';
}

const missing = (title, lead, route, action) => ({ title, html: page(title, lead) + '<p>' + link(route, action + ' ↗', 'button') + '</p>' });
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
    case 'weekly': return id === 'concept'
      ? { title: 'Weekly cover concept', html: page('Weekly cover concept', 'An unpublished design and reading structure for the digital magazine.', 'SAI Weekly') + '<div class="weekly-feature">' + cover() + '<div><h2>Proposed sections</h2><ul>' + issueSections.map(label => '<li>' + esc(label) + '</li>').join('') + '</ul>' + link('weekly', '← SAI Weekly archive', 'text-link') + '</div></div>' }
      : { title: 'SAI Weekly', html: weekly() };
    case 'issue': {
      const item = editions.find(entry => entry.slug === id);
      if (item) return { title: item.title, description: item.description, html: edition(item) };
      return id === '01' ? resolve('weekly', 'concept', params) : missing('Issue unavailable', 'This issue is unavailable in the published archive.', 'weekly', 'SAI Weekly archive');
    }
    case 'editors-note': return resolve('weekly', 'concept', params);
    case 'about': return { title: 'About SAI', html: page('About SAI', description, 'What happens in between.') + '<div class="prose">' + about.map(([title, body]) => section(title, body)).join('') + '</div>' + perspectives() };
    case 'standards': return { title: 'Editorial Standards', html: page('Editorial Standards', 'How we report, credit and correct our work.') + '<div class="prose">' + standards.map(([title, body]) => section(title, body)).join('') + link('corrections', 'Corrections Policy ↗', 'text-link') + '</div>' };
    case 'corrections': return { title: 'Corrections Policy', html: page('Corrections Policy', 'How we handle factual errors and material updates.') + '<div class="prose">' + section('What to include', 'Identify the article, the passage and the issue. Include a source where possible to help us verify the correction.') + section('How corrections appear', 'We review the evidence, update verified errors and add a dated correction note when a change materially affects the story.') + link('contact', 'Contact options ↗', 'text-link') + '</div>' };
    case 'contact': return { title: 'Contact', html: page('Contact', 'General inquiries, editorial feedback, corrections, press inquiries and collaboration proposals.') + '<div class="prose">' + (channels.length ? '<ul>' + channels.map(item => '<li><a href="' + url(item.url) + '">' + esc(item.label) + '</a></li>').join('') + '</ul>' : '<p class="empty">A public contact channel has yet to be confirmed.</p>') + '</div>' };
    case 'campaign': if (Object.hasOwn(campaigns, id)) return { title: campaigns[id].title, html: campaign(id) }; break;
  }
  return missing('Page unavailable', 'Find the latest reporting and editorial sections from the home page.', 'home', 'Go to SAI');
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}

function render(focus = false) {
  const [path, query] = (location.hash.slice(1) || 'home').split(/\?(.*)/s);
  const [route, id] = path.split('/');
  const result = resolve(route, id, new URLSearchParams(query));
  main.innerHTML = result.html;
  document.title = result.title + ' | SAI Entertainment';
  document.querySelector('meta[name="description"]').content = result.description || description;
  const current = route === 'category' ? 'category/' + (legacyCategories[id] || id) : route;
  for (const item of nav.querySelectorAll('a')) {
    if (item.hash === '#' + current) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
  setMenu(false);
  window.scrollTo(0, 0);
  if (focus === true) main.focus({preventScroll: true});
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.querySelector('.skip').addEventListener('click', event => {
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
  if ([...formData.values()].some(value => !value.trim())) {
    form.querySelector('output').textContent = 'Please complete each field.';
    return;
  }
  const output = form.querySelector('output');
  if (form.id === 'story-map') {
    output.textContent = 'A game from ' + field('place') + ' made me discover ' + field('discovery');
  } else if (form.id === 'rewrite-it') {
    output.textContent = 'I noticed ' + field('action') + '. That affected the game because ' + field('effect') + '. Next time, could we try ' + field('improvement') + '?';
  }
});
window.addEventListener('hashchange', () => render(true));
render();
