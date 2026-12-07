let allAlbums = [];
let currentYear = 'all';
let searchQuery = '';

async function init() {
  try {
    const res = await fetch('./albums.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allAlbums = await res.json();
    setupYearFilters();
    renderAlbums();
  } catch (err) {
    document.getElementById('album-list').innerHTML =
      '<p style="color:white; text-align:center;">無法讀取 albums.json，請確認檔案位於 public 資料夾內並透過伺服器或 Cloudflare Pages 開啟。</p>';
  }
}

function setupYearFilters() {
  const filterContainer = document.getElementById('year-filters');
  const years = [...new Set(allAlbums.map(a => a.year))].sort((a, b) => b - a);

  years.forEach(year => {
    const btn = document.createElement('button');
    btn.className = 'year-btn';
    btn.dataset.year = year;
    btn.textContent = year;
    btn.addEventListener('click', () => {
      document.querySelectorAll('.year-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentYear = String(year);
      renderAlbums();
    });
    filterContainer.appendChild(btn);
  });

  filterContainer.querySelector('[data-year="all"]').addEventListener('click', (e) => {
    document.querySelectorAll('.year-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    currentYear = 'all';
    renderAlbums();
  });
}

function renderAlbums() {
  const container = document.getElementById('album-list');
  const q = searchQuery.trim().toLowerCase();

  const filtered = allAlbums.filter(album => {
    const matchYear = currentYear === 'all' || String(album.year) === currentYear;
    const matchText =
      !q ||
      album.title.toLowerCase().includes(q) ||
      album.tracks.some(t => t.name.toLowerCase().includes(q));
    return matchYear && matchText;
  });

  if (filtered.length === 0) {
    container.innerHTML = '<p style="text-align:center; padding: 2rem; color: white;">找不到符合條件的專輯或歌曲 🎵</p>';
    return;
  }

  const grouped = filtered.reduce((acc, album) => {
    (acc[album.year] = acc[album.year] || []).push(album);
    return acc;
  }, {});

  const sortedYears = Object.keys(grouped).sort((a, b) => b - a);

  container.innerHTML = sortedYears.map(year => `
    <div class="year-section">
      <h2 class="year-title">${year}</h2>
      ${grouped[year].map(album => {
        const t = album.theme;
        const cardStyle = `
          --card-bg: ${t.cardBg};
          --card-accent: ${t.accent};
          --card-text: ${t.text};
          --card-muted: ${t.muted};
          --card-border: ${t.border};
        `;

        // 只為有提供 mv 連結的歌曲渲染 MV 按鈕
        const tracksHtml = album.tracks.map(track => {
          const titleTag = track.isTitle ? '<span class="title-badge">TITLE</span>' : '';
          const mvBtn = track.mv
            ? `<a class="mv-link" href="${track.mv}" target="_blank" rel="noopener">▶ MV</a>`
            : '';
          return `
            <li>
              <span class="track-name">${track.name}${titleTag}</span>
              ${mvBtn}
            </li>
          `;
        }).join('');

        const spotifyAction = album.spotifyId
          ? `<button class="embed-btn" onclick="toggleSpotify('${album.id}', '${album.spotifyId}')">🎧 展開 Spotify 試聽</button>
             <div class="spotify-container" id="spotify-${album.id}"></div>`
          : `<a class="embed-btn" style="text-decoration:none; display:inline-block;" href="https://open.spotify.com/search/${encodeURIComponent('NMIXX ' + album.title)}" target="_blank" rel="noopener">🎧 在 Spotify 搜尋試聽</a>`;

        return `
          <div class="album-card" style="${cardStyle}">
            <div class="album-top">
              <div class="album-cover-wrap">
                <img class="album-cover" src="${album.cover}" alt="${album.title} 封面"
                  onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                <div class="cover-fallback" style="display:none;">✦<br>${album.title}</div>
              </div>
              <div class="album-meta">
                <div class="album-header">
                  <h3 class="album-title">${album.title}</h3>
                  <div class="album-badges">
                    <span class="album-type">${album.type}</span>
                    <button class="vibe-btn" onclick="applyPageVibe('${album.id}')">🎨 套用背景</button>
                  </div>
                </div>
                <div class="album-date">發行日期：${album.date}</div>
                <p class="album-concept">${album.concept}</p>
              </div>
            </div>
            <ul class="tracklist">${tracksHtml}</ul>
            ${spotifyAction}
          </div>
        `;
      }).join('')}
    </div>
  `).join('');
}

// 切換整頁背景為指定專輯的視覺色調
window.applyPageVibe = function(albumId) {
  const album = allAlbums.find(a => a.id === albumId);
  if (!album) return;
  document.documentElement.style.setProperty('--page-bg', album.theme.pageBg);
  document.getElementById('current-vibe').textContent = `🎨 當前背景氛圍：${album.title}`;
};

// 延遲載入 Spotify 播放器
window.toggleSpotify = function(albumId, spotifyId) {
  const box = document.getElementById(`spotify-${albumId}`);
  if (box.style.display === 'block') {
    box.style.display = 'none';
    return;
  }
  box.style.display = 'block';
  if (!box.innerHTML) {
    box.innerHTML = `
      <iframe style="border-radius:12px"
        src="https://open.spotify.com/embed/album/${spotifyId}?utm_source=generator"
        width="100%" height="352" frameBorder="0" allowfullscreen=""
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy">
      </iframe>`;
  }
};

document.getElementById('search-input').addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderAlbums();
});

document.getElementById('random-btn').addEventListener('click', () => {
  if (allAlbums.length === 0) return;
  const allTracks = allAlbums.flatMap(album =>
    album.tracks.map(track => ({ ...track, albumTitle: album.title, year: album.year, albumId: album.id }))
  );
  const pick = allTracks[Math.floor(Math.random() * allTracks.length)];

  // 順便將整頁背景切換成抽中歌曲所屬專輯的氛圍
  window.applyPageVibe(pick.albumId);

  const actionHtml = pick.mv
    ? `<a class="action-btn" style="text-decoration:none;" href="${pick.mv}" target="_blank" rel="noopener">▶ 觀看官方 MV</a>`
    : `<a class="action-btn" style="text-decoration:none;" href="https://open.spotify.com/search/${encodeURIComponent('NMIXX ' + pick.name)}" target="_blank" rel="noopener">🎧 前往 Spotify 搜尋</a>`;

  const box = document.getElementById('random-result');
  box.style.display = 'flex';
  box.innerHTML = `
    <div>
      <strong>🎲 今日推薦：</strong> ${pick.name}
      <span style="opacity: 0.75; font-size: 0.9rem;">（收錄於《${pick.albumTitle}》, ${pick.year}）</span>
    </div>
    ${actionHtml}
  `;
});

init();