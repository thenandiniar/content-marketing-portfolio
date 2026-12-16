const stages = ['Idea', 'Research', 'Drafting', 'Editing', 'Review', 'Scheduled', 'Published'];
const platforms = ['Instagram', 'YouTube', 'LinkedIn', 'Other'];

const sections = {
  dashboard: { title: 'Dashboard', description: 'Browse the workspace or see where your content stands.' },
  research: { title: 'Topic & trend research', description: 'Add sources and your observations manually.', fields: [
    ['title', 'Topic or trend'], ['source', 'Source URL', 'url'], ['date', 'Observed on', 'date'], ['notes', 'Findings', 'textarea'],
  ] },
  competitors: { title: 'Competitor analysis', description: 'Record dated examples and what you learned from them.', fields: [
    ['title', 'Competitor or creator'], ['source', 'Example URL', 'url'], ['date', 'Observed on', 'date'], ['notes', 'Format, positioning, and opportunity', 'textarea'],
  ] },
  audience: { title: 'Audience research', description: 'Record audience questions and the evidence behind them.', fields: [
    ['title', 'Audience segment'], ['question', 'Question or pain point'], ['source', 'Source URL', 'url'], ['notes', 'Insight and evidence', 'textarea'],
  ] },
  ideas: { title: 'Content ideas', description: 'Manage the pipeline. Add a date here to place an idea on your calendar.', fields: [
    ['title', 'Idea title'], ['platform', 'Platform', platforms], ['stage', 'Status', stages], ['date', 'Publish date', 'date'], ['notes', 'Angle and objective', 'textarea'],
  ] },
  writing: { title: 'Hook, script & CTA', description: 'Write by hand or export a prompt assembled from your draft. The studio makes no AI API calls.', fields: [
    ['title', 'Draft title'], ['idea', 'Content idea', 'idea'], ['hook', 'Hook', 'textarea'], ['script', 'Script', 'textarea'], ['cta', 'Call to action', 'textarea'],
  ] },
  calendar: { title: 'Content calendar', description: 'Upcoming and past publish dates from your content ideas.' },
  editing: { title: 'Video editing workflow', description: 'Track editing work and review decisions. Editing and rendering happen in your editor.', fields: [
    ['title', 'Edit title'], ['idea', 'Content idea', 'idea'], ['stage', 'Edit step', ['Footage selection', 'Rough cut', 'Captions', 'B-roll & sound', 'Review', 'Export ready']], ['notes', 'Timeline notes and checklist', 'textarea'], ['export', 'Export location or filename'],
  ] },
  assets: { title: 'Asset library', description: 'Catalog files by location and usage rights. Originals stay in place.', fields: [
    ['title', 'Asset name'], ['idea', 'Content idea', 'idea'], ['type', 'Asset type', ['B-roll', 'Graphic', 'SFX', 'Captions', 'Footage', 'Other']], ['location', 'File location or URL'], ['rights', 'Owner and usage permission'], ['notes', 'Tags or usage notes', 'textarea'],
  ] },
  seo: { title: 'SEO & publishing copy', description: 'Keep your target phrase and platform copy together.', fields: [
    ['title', 'Working title'], ['idea', 'Content idea', 'idea'], ['keyword', 'Target keyword'], ['seoTitle', 'Publishing title'], ['caption', 'Caption', 'textarea'], ['description', 'Description', 'textarea'],
  ] },
  analytics: { title: 'Analytics', description: 'Enter actual figures from your own platform reports. Each row preserves its scope, dates, and evidence reference.', fields: [
    ['title', 'Measurement scope or post title'], ['platform', 'Platform', platforms, true], ['metric', 'Metric', ['Views', 'Impressions', 'Followers', 'Subscribers', 'Engagements', 'Clicks'], true],
    ['value', 'Actual count', 'number', true], ['date', 'Snapshot date', 'date', true], ['period', 'Reporting period or lifetime', 'text', true], ['source', 'Evidence filename or URL', 'text', true],
  ] },
  reports: { title: 'Production reports', description: 'Export the current production pipeline and analytics, or back up this browser’s records.' },
};

const storageKey = 'thenandiniar-content-studio-v1';
const view = document.querySelector('#view');
const heading = document.querySelector('#view-title');
const description = document.querySelector('#description');
const navigation = document.querySelector('#navigation');
const notice = document.querySelector('#notice');
let records = {};
let section = sectionFromUrl();
let selectedId = null;

try {
  records = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
} catch {
  notice.textContent = 'Saved data could not be loaded in this browser.';
}

function sectionFromUrl() {
  const key = location.hash.slice(1);
  return Object.hasOwn(sections, key) ? key : 'dashboard';
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(label, action, style = 'outline') {
  const control = element('button', label, 'button ' + style);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}

function rows(key) {
  return records[key] ?? [];
}

function save(key, updated) {
  const next = { ...records, [key]: updated };
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
    records = next;
    return true;
  } catch {
    notice.textContent = 'The browser could not save the change. Your previous records are intact.';
    return false;
  }
}

function download(name, content, type) {
  const anchor = element('a');
  const url = URL.createObjectURL(new Blob([content], { type }));
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvCell(value) {
  let text = String(value ?? '');
  if (/^[\s]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

function displayValue(key, value) {
  if (key === 'idea') return rows('ideas').find((idea) => idea.id === value)?.title ?? 'Removed idea';
  if (key === 'value') return Number(value).toLocaleString();
  return value;
}

function recordCard(key, record, actions) {
  const card = element('article', null, 'card');
  card.append(element('h3', record.title));
  const details = element('dl');
  for (const [field, label] of sections[key].fields.slice(1)) {
    if (record[field]) {
      details.append(element('dt', label), element('dd', displayValue(field, record[field])));
    }
  }
  card.append(details);
  if (actions) {
    const toolbar = element('div', null, 'actions');
    toolbar.append(button('Edit', () => {
      selectedId = record.id;
      render();
      view.querySelector('input')?.focus();
    }), button('Delete', () => {
      if (confirm('Delete “' + record.title + '”?') && save(key, rows(key).filter(({ id }) => id !== record.id))) {
        selectedId = null;
        render('Record deleted.');
      }
    }));
    card.append(toolbar);
  }
  return card;
}

function list(key, items, actions) {
  const container = element('div', null, 'record-list');
  if (!items.length) container.append(element('p', 'No records to show.', 'caption'));
  for (const record of items) container.append(recordCard(key, record, actions));
  return container;
}

function fieldControl([key, label, type = 'text', required], value) {
  const wrapper = element('label', label);
  let input;
  if (Array.isArray(type) || type === 'idea') {
    input = element('select');
    if (type === 'idea') {
      input.add(new Option('No linked idea', ''));
      for (const idea of rows('ideas')) input.add(new Option(idea.title, idea.id));
      if (value && !rows('ideas').some(({ id }) => id === value)) input.add(new Option('Removed idea', value));
    } else {
      for (const item of type) input.add(new Option(item, item));
    }
  } else if (type === 'textarea') {
    input = element('textarea');
  } else {
    input = element('input');
    input.type = type;
    if (type === 'number') {
      input.min = '0';
      input.max = String(Number.MAX_SAFE_INTEGER);
      input.step = '1';
    }
  }
  input.name = key;
  input.required = key === 'title' || Boolean(required);
  if (value !== undefined) input.value = value;
  wrapper.append(input);
  return wrapper;
}

function recordView(key, fields) {
  const form = element('form', null, 'record-form');
  const saved = rows(key).find(({ id }) => id === selectedId);
  const submit = element('button', saved ? 'Save changes' : 'Add record', 'button primary');
  submit.type = 'submit';
  const toolbar = element('div', null, 'actions');
  toolbar.append(submit);
  if (saved) toolbar.append(button('Cancel edit', () => { selectedId = null; render(); }));
  for (const field of fields) form.append(fieldControl(field, saved?.[field[0]]));
  form.append(toolbar);
  const values = () => Object.fromEntries(
    [...new FormData(form)].map(([name, value]) => [name, value.trim()]),
  );

  if (key === 'writing') {
    toolbar.append(button('Download AI prompt', () => {
      const draft = values();
      const prompt = [
        'Review this draft for clarity, audience fit, and strength of the call to action.',
        'Preserve factual claims, flag anything that needs evidence, and suggest a revision for human review.',
        '', 'Title: ' + draft.title, 'Hook: ' + draft.hook, 'Script: ' + draft.script, 'CTA: ' + draft.cta,
      ].join('\n');
      download('draft-review-prompt.txt', prompt, 'text/plain');
    }));
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = values();
    if (fields.some(([name, , , required]) => (name === 'title' || required) && !data[name])) {
      notice.textContent = 'Fill in all required fields.';
      return;
    }
    const record = { id: saved?.id ?? crypto.randomUUID(), ...data };
    const updated = saved ? rows(key).map((row) => row.id === saved.id ? record : row) : [...rows(key), record];
    if (save(key, updated)) {
      selectedId = null;
      render('Record saved.');
    }
  });
  view.append(form);

  if (key === 'assets') {
    const sample = element('a', 'Download existing caption test');
    sample.href = 'caption-test.srt';
    sample.download = '';
    view.append(sample);
  }

  const filter = element('input', null, 'filter');
  filter.type = 'search';
  filter.placeholder = key === 'analytics' ? 'Filter by platform, metric, or source' : 'Filter saved records';
  filter.setAttribute('aria-label', 'Filter saved records');
  let results = list(key, rows(key), true);
  filter.addEventListener('input', () => {
    const query = filter.value.trim().toLowerCase();
    const filtered = rows(key).filter((row) => fields.some(([field]) =>
      row[field] && String(displayValue(field, row[field])).toLowerCase().includes(query)));
    const replacement = list(key, filtered, true);
    results.replaceWith(replacement);
    results = replacement;
  });
  view.append(filter, results);
}

const moduleGroups = [
  ['Explore', [['research', 'Topics and trends'], ['competitors', 'Market examples'], ['audience', 'Audience insights']]],
  ['Create and publish', [['ideas', 'Content pipeline'], ['writing', 'Draft and revise'], ['editing', 'Plan the edit'], ['assets', 'Catalog production files'], ['seo', 'Prepare publishing copy'], ['calendar', 'See publish dates']]],
  ['Measure and share', [['analytics', 'Record actual metrics'], ['reports', 'Export production reports']]],
];

function dashboard() {
  for (const [title, modules] of moduleGroups) {
    const group = element('section', null, 'module-group');
    const row = element('div', null, 'module-row');
    for (const [index, [key, subtitle]] of modules.entries()) {
      const link = element('a', null, 'module-card tone-' + (index % 5));
      link.href = '#' + key;
      link.append(element('strong', sections[key].title), element('span', subtitle + ' →'));
      row.append(link);
    }
    group.append(element('h3', title), row);
    view.append(group);
  }

  const pipeline = element('section', null, 'pipeline');
  const summary = element('div', null, 'grid');
  for (const stage of stages) {
    const card = element('article', null, 'card');
    card.append(element('h4', stage), element('p', String(rows('ideas').filter((row) => row.stage === stage).length)));
    summary.append(card);
  }
  pipeline.append(element('h3', 'Production pipeline'), summary);
  view.append(pipeline);
}

function reportCsv() {
  const headings = ['Record type', 'Title or scope', 'Platform', 'Status or metric', 'Date', 'Value', 'Reporting period', 'Evidence'];
  const ideas = rows('ideas').map((row) => ['Content idea', row.title, row.platform, row.stage, row.date]);
  const metrics = rows('analytics').map((row) => ['Analytics', row.title, row.platform, row.metric, row.date, row.value, row.period, row.source]);
  const lines = [headings, ...ideas, ...metrics].map((row) => headings.map((_, index) => csvCell(row[index])).join(','));
  download('production-report.csv', lines.join('\r\n'), 'text/csv;charset=utf-8');
}

function reports() {
  const toolbar = element('div', null, 'actions');
  toolbar.append(
    button('Download production CSV', reportCsv, 'primary'),
    button('Download workspace backup', () => download('studio-backup.json', JSON.stringify(records, null, 2), 'application/json')),
    button('Print report', () => window.print()),
  );
  view.append(toolbar, element('h3', 'Content pipeline', 'report-heading'), list('ideas', rows('ideas'), false),
    element('h3', 'Analytics snapshots', 'report-heading'), list('analytics', rows('analytics'), false));
}

function render(message = '') {
  const current = sections[section];
  heading.textContent = current.title;
  description.textContent = current.description;
  view.replaceChildren();
  notice.textContent = message;
  for (const item of navigation.children) {
    item.removeAttribute('aria-current');
    if (item.dataset.section === section) item.setAttribute('aria-current', 'page');
  }
  if (section === 'dashboard') dashboard();
  else if (section === 'calendar') {
    const dated = rows('ideas').filter(({ date }) => date).sort((first, second) => first.date.localeCompare(second.date));
    view.append(list('ideas', dated, false));
  } else if (section === 'reports') reports();
  else recordView(section, current.fields);
}

for (const [key, config] of Object.entries(sections)) {
  const item = element('a', config.title);
  item.href = '#' + key;
  item.dataset.section = key;
  navigation.append(item);
}

window.addEventListener('hashchange', () => {
  section = sectionFromUrl();
  selectedId = null;
  render();
  heading.focus();
});

render(notice.textContent);

