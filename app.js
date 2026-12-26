const form = document.querySelector('#repo-form');
const input = document.querySelector('#repo-input');
const button = document.querySelector('#analyze-button');
const statusBox = document.querySelector('#status');
const results = document.querySelector('#results');

const number = value => new Intl.NumberFormat('en', { notation: value >= 10000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(value ?? 0);
const date = value => value ? new Date(value).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Unknown';

function parseRepository(value) {
  const trimmed = value.trim().replace(/\/$/, '');
  const match = trimmed.match(/^(?:https?:\/\/github\.com\/)?([\w.-]+)\/([\w.-]+?)(?:\.git)?$/i);
  if (!match) throw new Error('Enter a GitHub URL or a repository in the format owner/repository.');
  return { owner: match[1], repo: match[2] };
}

async function github(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
  });
  if (!response.ok) {
    if (response.status === 404) throw new Error('Repository not found, or it is not public. Check the URL and try again.');
    if (response.status === 403 || response.status === 429) throw new Error('GitHub API rate limit reached. Please wait a little and try again.');
    throw new Error(`GitHub returned an error (${response.status}). Please try again later.`);
  }
  return response.json();
}

function showStatus(message, isError = false) {
  statusBox.textContent = message;
  statusBox.classList.toggle('error', isError);
  statusBox.hidden = false;
}

function addStat(label, value) {
  const card = document.createElement('div');
  card.className = 'stat';
  const title = document.createElement('div'); title.className = 'stat-label'; title.textContent = label;
  const content = document.createElement('div'); content.className = 'stat-value'; content.textContent = value;
  card.append(title, content);
  return card;
}

function renderIssues(issues) {
  const list = document.querySelector('#issues-list');
  list.replaceChildren();
  const candidates = issues.filter(issue => !issue.pull_request);
  if (!candidates.length) {
    const empty = document.createElement('p'); empty.className = 'empty';
    empty.textContent = 'No beginner-labelled issues were found in the latest results. Check the repository issue tracker for other ways to help.';
    list.append(empty); return;
  }
  candidates.slice(0, 8).forEach(issue => {
    const item = document.createElement('article'); item.className = 'issue';
    const link = document.createElement('a'); link.href = issue.html_url; link.target = '_blank'; link.rel = 'noreferrer'; link.textContent = `#${issue.number} · ${issue.title}`;
    const meta = document.createElement('div'); meta.className = 'issue-meta';
    const comments = document.createElement('span'); comments.textContent = `${issue.comments} comments`;
    const updated = document.createElement('span'); updated.textContent = `Updated ${date(issue.updated_at)}`;
    meta.append(comments, updated);
    (issue.labels || []).slice(0, 3).forEach(label => {
      const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = typeof label === 'string' ? label : label.name; meta.append(tag);
    });
    item.append(link, meta); list.append(item);
  });
}

async function analyze(value) {
  results.hidden = true;
  statusBox.hidden = true;
  button.disabled = true;
  button.textContent = 'Analyzing…';
  try {
    const { owner, repo } = parseRepository(value);
    const base = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
    showStatus('Fetching public repository information from GitHub…');
    const [data, languages, issues, readme] = await Promise.all([
      github(base), github(`${base}/languages`),
      github(`${base}/issues?state=open&per_page=100&sort=updated`),
      github(`${base}/readme`).catch(() => null)
    ]);
    const beginnerIssues = issues.filter(issue => !issue.pull_request && (issue.labels || []).some(label => /good first issue|beginner|help wanted|first timers/i.test(label.name)));
    document.querySelector('#repo-name').textContent = data.full_name;
    document.querySelector('#repo-description').textContent = data.description || 'No description provided by this repository.';
    const repoLink = document.querySelector('#repo-link'); repoLink.href = data.html_url;
    const readmeLink = document.querySelector('#readme-link'); readmeLink.href = `${data.html_url}/blob/${data.default_branch || 'main'}/README.md`;
    const languageNames = Object.keys(languages);
    const primaryLanguage = data.language || languageNames[0] || 'Not specified';
    const stats = document.querySelector('#stats'); stats.replaceChildren(
      addStat('STARS', number(data.stargazers_count)), addStat('FORKS', number(data.forks_count)),
      addStat('OPEN ISSUES', number(data.open_issues_count)), addStat('MAIN LANGUAGE', primaryLanguage)
    );
    renderIssues(beginnerIssues);
    const preview = document.querySelector('#readme-preview');
    if (readme?.content) {
      const decoded = atob(readme.content.replace(/\n/g, ''));
      preview.textContent = new TextDecoder().decode(Uint8Array.from(decoded, char => char.charCodeAt(0))).slice(0, 7000);
    } else preview.textContent = 'No README file was found for this repository.';
    results.hidden = false;
    statusBox.hidden = true;
    results.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    showStatus(error.message || 'Something went wrong. Please try again.', true);
  } finally {
    button.disabled = false;
    button.innerHTML = 'Explore repository <span aria-hidden="true">→</span>';
  }
}

form.addEventListener('submit', event => { event.preventDefault(); analyze(input.value); });
document.querySelectorAll('[data-repo]').forEach(example => example.addEventListener('click', () => { input.value = example.dataset.repo; analyze(input.value); }));
