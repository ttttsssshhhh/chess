(() => {
  'use strict';

  const ICONS = {
    maximize:
      '<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>',
    minimize:
      '<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"></polyline><polyline points="20 10 14 10 14 4"></polyline><line x1="14" y1="10" x2="21" y2="3"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>',
  };

  const state = {
    games: [],
    selectedGameId: '',
    basePrefix: './',
    isLoading: true,
    loadError: null,
    showJsonSnippet: false,
    liveState: null,
    frameRevision: 0,
  };

  const elStageTitle = document.getElementById('stage-title');
  const elStageMeta = document.getElementById('stage-meta');
  const elStageContainer = document.getElementById('stage-container');
  const elBtnFullscreen = document.getElementById('btn-fullscreen');
  const elBtnReload = document.getElementById('btn-reload');
  const elBtnToggleJson = document.getElementById('btn-toggle-json');
  const elLibraryGrid = document.getElementById('library-grid');
  const elJsonPreview = document.getElementById('json-preview');

  function resolveRelativeSrc(rawSrc, basePrefix) {
    if (rawSrc.startsWith('https://')) return rawSrc;
    if (rawSrc.startsWith('./')) {
      return `${basePrefix}${rawSrc.slice(2)}`;
    }
    if (rawSrc.startsWith('/') && !rawSrc.startsWith('//')) {
      return `${basePrefix}${rawSrc.slice(1)}`;
    }
    return null;
  }

  function parseIframeMarkup(markup, fallbackTitle, basePrefix) {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(markup, 'text/html');
      const frame = doc.querySelector('iframe');
      if (!frame) return null;

      const rawSrc = frame.getAttribute('src')?.trim() ?? '';
      const resolvedSrc = resolveRelativeSrc(rawSrc, basePrefix);
      if (!resolvedSrc) return null;

      const loadingAttr = frame.getAttribute('loading');
      return {
        src: resolvedSrc,
        title: frame.getAttribute('title') || fallbackTitle,
        allowFullScreen: frame.hasAttribute('allowfullscreen'),
        loading: loadingAttr === 'lazy' ? 'lazy' : 'eager',
      };
    } catch {
      return null;
    }
  }

  function getActiveGame() {
    return state.games.find((g) => g.id === state.selectedGameId) || state.games[0] || null;
  }

  function renderMeta() {
    const activeGame = getActiveGame();
    elStageTitle.textContent = activeGame ? activeGame.title : 'Unblocked Chess';

    elStageMeta.innerHTML = '';
    const parts = [];

    const catSpan = document.createElement('span');
    catSpan.textContent = activeGame ? activeGame.category : 'Board Strategy';
    parts.push(catSpan);

    const modeSpan = document.createElement('span');
    modeSpan.textContent =
      (state.liveState && state.liveState.modeSummary) ||
      (activeGame ? activeGame.players : 'vs Computer · 2 Players');
    parts.push(modeSpan);

    if (state.liveState) {
      const statusSpan = document.createElement('span');
      statusSpan.className = 'meta-accent';
      statusSpan.textContent = state.liveState.subtitle;
      parts.push(statusSpan);

      if (state.liveState.lastMove) {
        const moveSpan = document.createElement('span');
        moveSpan.className = 'font-mono meta-move';
        moveSpan.textContent = `Last: ${state.liveState.lastMove}`;
        parts.push(moveSpan);
      }
    }

    parts.forEach((node, index) => {
      if (index > 0) {
        const sep = document.createElement('span');
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '·';
        elStageMeta.appendChild(sep);
      }
      elStageMeta.appendChild(node);
    });
  }

  function renderStage(forceReloadFrame = false) {
    const activeGame = getActiveGame();
    const parsedIframe = activeGame
      ? parseIframeMarkup(activeGame.iframe, activeGame.title, state.basePrefix)
      : null;

    elBtnFullscreen.disabled = !parsedIframe;
    elBtnReload.disabled = !parsedIframe;

    if (state.isLoading) {
      elStageContainer.innerHTML =
        '<div class="stage-placeholder">Loading chess board from games.json...</div>';
      return;
    }

    if (state.loadError) {
      elStageContainer.innerHTML = '';
      const wrap = document.createElement('div');
      wrap.className = 'stage-placeholder';

      const msg = document.createElement('p');
      msg.className = 'stage-error';
      msg.textContent = state.loadError;
      wrap.appendChild(msg);

      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'btn btn-secondary';
      retryBtn.textContent = 'Retry Loading';
      retryBtn.addEventListener('click', () => {
        void fetchGames();
      });
      wrap.appendChild(retryBtn);

      elStageContainer.appendChild(wrap);
      return;
    }

    if (!parsedIframe) {
      elStageContainer.innerHTML =
        '<div class="stage-placeholder">No valid iframe entry found in games.json.</div>';
      return;
    }

    const existingFrame = elStageContainer.querySelector('iframe');
    const desiredKey = `${activeGame.id}-${state.frameRevision}`;
    if (
      !forceReloadFrame &&
      existingFrame &&
      existingFrame.dataset.frameKey === desiredKey
    ) {
      return;
    }

    elStageContainer.innerHTML = '';
    const iframeEl = document.createElement('iframe');
    iframeEl.className = 'game-iframe';
    iframeEl.src = parsedIframe.src;
    iframeEl.title = parsedIframe.title;
    iframeEl.loading = parsedIframe.loading;
    iframeEl.allowFullscreen = parsedIframe.allowFullScreen;
    iframeEl.dataset.frameKey = desiredKey;
    elStageContainer.appendChild(iframeEl);
  }

  function renderLibrary() {
    const activeGame = getActiveGame();
    elLibraryGrid.innerHTML = '';

    state.games.forEach((game) => {
      const isSelected = activeGame && activeGame.id === game.id;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `library-card${isSelected ? ' active' : ''}`;
      card.addEventListener('click', () => {
        if (state.selectedGameId === game.id) return;
        state.selectedGameId = game.id;
        state.frameRevision += 1;
        renderMeta();
        renderStage(true);
        renderLibrary();
      });

      const topRow = document.createElement('div');
      topRow.className = 'library-card-top';

      const title = document.createElement('span');
      title.className = 'library-card-title';
      title.textContent = game.title;
      topRow.appendChild(title);

      if (isSelected) {
        const loadedTag = document.createElement('span');
        loadedTag.className = 'library-card-status';
        loadedTag.textContent = 'Loaded';
        topRow.appendChild(loadedTag);
      }

      const meta = document.createElement('div');
      meta.className = 'library-card-meta';

      const cat = document.createElement('span');
      cat.textContent = game.category;
      const dot = document.createElement('span');
      dot.setAttribute('aria-hidden', 'true');
      dot.textContent = '·';
      const players = document.createElement('span');
      players.textContent = game.players;
      meta.append(cat, dot, players);

      const desc = document.createElement('p');
      desc.className = 'library-card-desc';
      desc.textContent = game.description;

      card.append(topRow, meta, desc);
      elLibraryGrid.appendChild(card);
    });

    elBtnToggleJson.textContent = state.showJsonSnippet ? 'Hide JSON Entry' : 'View JSON Entry';
    if (state.showJsonSnippet && state.games.length > 0) {
      elJsonPreview.textContent = JSON.stringify({ games: state.games }, null, 2);
      elJsonPreview.classList.remove('hidden');
    } else {
      elJsonPreview.classList.add('hidden');
    }
  }

  function renderFullscreenButton() {
    const isFs = Boolean(document.fullscreenElement);
    elBtnFullscreen.innerHTML = `${isFs ? ICONS.minimize : ICONS.maximize}<span>${
      isFs ? 'Exit Fullscreen' : 'Fullscreen'
    }</span>`;
  }

  async function fetchGames() {
    state.isLoading = true;
    state.loadError = null;
    renderStage();

    try {
      let basePrefix = './';
      let response = await fetch('./games.json', { cache: 'no-store' });

      // Fallback when GitHub Pages serves the raw repository root without Vite build
      if (!response.ok) {
        const publicResponse = await fetch('./public/games.json', { cache: 'no-store' });
        if (publicResponse.ok) {
          response = publicResponse;
          basePrefix = './public/';
        }
      }

      if (!response.ok) {
        throw new Error(`Unable to load games registry (${response.status})`);
      }

      const data = await response.json();
      const list = Array.isArray(data.games) ? data.games : [];
      state.games = list;
      state.basePrefix = basePrefix;
      if (list.length > 0 && !list.some((g) => g.id === state.selectedGameId)) {
        state.selectedGameId = list[0].id;
      }
    } catch (err) {
      state.loadError = err instanceof Error ? err.message : 'Failed to load games.json';
    } finally {
      state.isLoading = false;
      renderMeta();
      renderStage(true);
      renderLibrary();
    }
  }

  elBtnReload.addEventListener('click', () => {
    state.frameRevision += 1;
    renderStage(true);
  });

  elBtnFullscreen.addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) {
        await elStageContainer.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted frames
    }
  });

  elBtnToggleJson.addEventListener('click', () => {
    state.showJsonSnippet = !state.showJsonSnippet;
    renderLibrary();
  });

  document.addEventListener('fullscreenchange', renderFullscreenButton);

  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin && window.location.origin !== 'null') return;
    const payload = event.data;
    if (payload && payload.type === 'NIGHTBOARD_STATE') {
      state.liveState = {
        ply: typeof payload.ply === 'number' ? payload.ply : 0,
        turn: typeof payload.turn === 'string' ? payload.turn : 'White',
        status: typeof payload.status === 'string' ? payload.status : 'playing',
        subtitle: typeof payload.subtitle === 'string' ? payload.subtitle : 'White to move',
        lastMove: typeof payload.lastMove === 'string' ? payload.lastMove : null,
        modeSummary: typeof payload.modeSummary === 'string' ? payload.modeSummary : undefined,
      };
      renderMeta();
    }
  });

  renderFullscreenButton();
  void fetchGames();
})();
