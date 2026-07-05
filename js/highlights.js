const FOOTBALL_FEED_URL = 'https://www.thesportsdb.com/api/v1/json/3/eventsnextleague.php?id=4328';
const CRICKET_FEED_URL = 'https://www.espncricinfo.com/rss/livescores.xml';
const RSS_PROXY_URL = 'https://api.allorigins.win/raw?url=';

const grid = document.getElementById('matchesGrid');
const liveCount = document.getElementById('liveCount');
const filterButtons = document.querySelectorAll('.filter-btn');
let highlights = [];

function formatTime(value) {
  if (!value) return 'Live now';
  try {
    return new Date(value).toLocaleString();
  } catch (error) {
    return value;
  }
}

function normalizeFootballMatches(data) {
  const matches = Array.isArray(data?.events) ? data.events : [];
  return matches.slice(0, 6).map((match) => ({
    title: `${match.strHomeTeam || 'Home'} vs ${match.strAwayTeam || 'Away'}`,
    sport: 'football',
    category: match.league?.name || 'Football Match',
    image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80',
    description: `${match.strStatus || 'Live'} • ${match.strLeague || 'Top league'}`,
    time: formatTime(match.dateEvent || match.strTimestamp),
    link: `match.html?id=${match.idEvent || ''}`
  }));
}

function parseCricketItems(xmlText) {
  if (!xmlText) return [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  const items = Array.from(doc.querySelectorAll('item'));

  return items.slice(0, 4).map((item) => ({
    title: item.querySelector('title')?.textContent || 'Cricket update',
    description: item.querySelector('description')?.textContent?.replace(/<[^>]+>/g, '').trim() || 'Latest cricket update',
    sport: 'cricket',
    category: 'Cricket Live',
    image: 'https://images.unsplash.com/photo-1543357480-c60d40007a3f?auto=format&fit=crop&w=800&q=80',
    time: 'Live update',
    link: item.querySelector('link')?.textContent || 'cricket.html'
  }));
}

async function loadHighlights() {
  if (grid) {
    grid.innerHTML = '<div class="highlight-card"><div class="highlight-card-content"><p>Loading live matches...</p></div></div>';
  }

  const cards = [];

  try {
    const footballData = await window.fetchWithCache(FOOTBALL_FEED_URL, {
      cacheKey: `highlights:football:${FOOTBALL_FEED_URL}`,
      ttl: 8 * 60 * 1000,
      retries: 2,
      responseType: 'json',
      fallbackValue: { events: [] }
    });
    cards.push(...normalizeFootballMatches(footballData));
  } catch (error) {
    console.warn('Football highlight feed unavailable:', error);
  }

  try {
    const xmlText = await window.fetchWithCache(`${RSS_PROXY_URL}${encodeURIComponent(CRICKET_FEED_URL)}`, {
      cacheKey: `highlights:cricket:${CRICKET_FEED_URL}`,
      ttl: 8 * 60 * 1000,
      retries: 2,
      responseType: 'text',
      fallbackValue: ''
    });
    cards.push(...parseCricketItems(xmlText));
  } catch (error) {
    console.warn('Cricket highlight feed unavailable:', error);
  }

  highlights = cards.slice(0, 8);
  renderHighlights();
}

function renderHighlights(filter = 'all') {
  const visible = highlights.filter((match) => filter === 'all' || match.sport === filter);

  if (!grid) return;

  if (!visible.length) {
    grid.innerHTML = '<div class="highlight-card"><div class="highlight-card-content"><p>No live highlights are available right now. Please try again shortly.</p></div></div>';
  } else {
    grid.innerHTML = visible.map((match) => `
      <article class="highlight-card">
        <img src="${match.image}" alt="${match.title}">
        <div class="highlight-card-content">
          <span class="highlight-card-badge">${match.category}</span>
          <h3>${match.title}</h3>
          <p>${match.description}</p>
          <div class="highlight-meta">
            <span>${match.time}</span>
            <span>${match.sport === 'football' ? '⚽ Football' : '🏏 Cricket'}</span>
          </div>
          <a class="highlight-link" href="${match.link}" target="_blank" rel="noreferrer">View update →</a>
        </div>
      </article>
    `).join('');
  }

  if (liveCount) {
    liveCount.textContent = visible.length;
  }
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');
    renderHighlights(button.dataset.filter || 'all');
  });
});

loadHighlights();
