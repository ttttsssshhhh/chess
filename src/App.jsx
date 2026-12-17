import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCw } from 'lucide-react';

function parseIframeMarkup(markup, fallbackTitle) {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(markup, 'text/html');
    const frame = doc.querySelector('iframe');
    if (!frame) return null;

    const rawSrc = frame.getAttribute('src')?.trim() ?? '';
    const isSafeRelative = rawSrc.startsWith('/') && !rawSrc.startsWith('//');
    const isSafeHttps = rawSrc.startsWith('https://');
    if (!isSafeRelative && !isSafeHttps) return null;

    const loadingAttr = frame.getAttribute('loading');
    return {
      src: rawSrc,
      title: frame.getAttribute('title') || fallbackTitle,
      allowFullScreen: frame.hasAttribute('allowfullscreen'),
      loading: loadingAttr === 'lazy' ? 'lazy' : 'eager',
    };
  } catch {
    return null;
  }
}

export default function App() {
  const [games, setGames] = useState([]);
  const [selectedGameId, setSelectedGameId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [frameKey, setFrameKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showJsonSnippet, setShowJsonSnippet] = useState(false);
  const [liveState, setLiveState] = useState(null);

  const stageRef = useRef(null);

  const fetchGames = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await fetch('/games.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Unable to load games registry (${response.status})`);
      }
      const data = await response.json();
      const list = Array.isArray(data.games) ? data.games : [];
      setGames(list);
      if (list.length > 0) {
        setSelectedGameId((prev) =>
          prev && list.some((g) => g.id === prev) ? prev : list[0].id
        );
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load games.json');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchGames();
  }, [fetchGames]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      const payload = event.data;
      if (payload && payload.type === 'NIGHTBOARD_STATE') {
        setLiveState({
          ply: typeof payload.ply === 'number' ? payload.ply : 0,
          turn: typeof payload.turn === 'string' ? payload.turn : 'White',
          status: typeof payload.status === 'string' ? payload.status : 'playing',
          subtitle: typeof payload.subtitle === 'string' ? payload.subtitle : 'White to move',
          lastMove: typeof payload.lastMove === 'string' ? payload.lastMove : null,
          modeSummary: typeof payload.modeSummary === 'string' ? payload.modeSummary : undefined,
        });
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const activeGame = useMemo(
    () => games.find((g) => g.id === selectedGameId) ?? games[0] ?? null,
    [games, selectedGameId]
  );

  const parsedIframe = useMemo(() => {
    if (!activeGame) return null;
    return parseIframeMarkup(activeGame.iframe, activeGame.title);
  }, [activeGame]);

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframes
    }
  };

  const handleReloadFrame = () => {
    setFrameKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#0D0F12] text-[#EEF1F6]">
      {/* Top Bar: 3-zone contract */}
      <header className="border-b border-white/[0.08] bg-[#0D0F12]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#play"
            className="text-lg font-bold tracking-tight text-[#EEF1F6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4A359] focus-visible:outline-offset-4 rounded"
          >
            NightBoard
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9AA4B2]"
          >
            <a
              href="#play"
              className="hover:text-[#EEF1F6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Play Chess
            </a>
            <a
              href="#library"
              className="hover:text-[#EEF1F6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Game Library
            </a>
            <a
              href="#rules"
              className="hover:text-[#EEF1F6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Chess Rules
            </a>
            <a
              href="#shortcuts"
              className="hover:text-[#EEF1F6] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Controls
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={toggleFullscreen}
              disabled={!parsedIframe}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4A359] px-4 py-2 text-xs font-semibold text-[#111317] transition-colors hover:bg-[#E0B36E] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8 pb-20">
        {/* Game Stage */}
        <section id="play" aria-label="Active chess game">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#EEF1F6] text-balance">
                {activeGame ? activeGame.title : 'Unblocked Chess'}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#9AA4B2]">
                <span>{activeGame ? activeGame.category : 'Board Strategy'}</span>
                <span aria-hidden="true">·</span>
                <span>{liveState?.modeSummary || (activeGame ? activeGame.players : 'vs Computer · 2 Players')}</span>
                {liveState && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D4A359] font-medium">{liveState.subtitle}</span>
                    {liveState.lastMove && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[#EEF1F6]">Last: {liveState.lastMove}</span>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleReloadFrame}
                disabled={!parsedIframe}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#151921] px-3 py-2 text-xs font-medium text-[#EEF1F6] transition-colors hover:bg-[#1C222D] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5 text-[#9AA4B2]" />
                <span>Reload Frame</span>
              </button>
            </div>
          </div>

          {/* Iframe Container */}
          <div
            ref={stageRef}
            className="overflow-hidden rounded-xl border border-white/[0.1] bg-[#151921]"
          >
            {isLoading ? (
              <div className="flex h-[680px] items-center justify-center p-8 text-sm text-[#9AA4B2]">
                Loading chess board from games.json...
              </div>
            ) : loadError ? (
              <div className="flex h-[480px] flex-col items-center justify-center gap-4 p-8 text-center">
                <p className="text-sm font-medium text-[#F87171]">{loadError}</p>
                <button
                  type="button"
                  onClick={() => void fetchGames()}
                  className="rounded-lg border border-white/[0.12] bg-[#1C222D] px-4 py-2 text-xs font-semibold text-[#EEF1F6] hover:bg-[#242B38] cursor-pointer"
                >
                  Retry Loading
                </button>
              </div>
            ) : parsedIframe ? (
              <iframe
                key={`${activeGame?.id}-${frameKey}`}
                src={parsedIframe.src}
                title={parsedIframe.title}
                loading={parsedIframe.loading}
                allowFullScreen={parsedIframe.allowFullScreen}
                className="block w-full h-[720px] md:h-[740px] border-0 bg-[#0D0F12]"
              />
            ) : (
              <div className="flex h-[480px] items-center justify-center p-8 text-sm text-[#9AA4B2]">
                No valid iframe entry found in games.json.
              </div>
            )}
          </div>
        </section>

        {/* Game Library (from games.json) */}
        <section id="library" className="mt-16 border-t border-white/[0.08] pt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#EEF1F6]">Game Library</h2>
              <p className="mt-1 text-sm text-[#9AA4B2]">
                Loaded directly from <span className="font-mono text-[#EEF1F6]">games.json</span> using embedded iframe definitions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowJsonSnippet((prev) => !prev)}
              className="rounded-lg border border-white/[0.1] bg-[#151921] px-3.5 py-2 text-xs font-medium text-[#9AA4B2] transition-colors hover:bg-[#1C222D] hover:text-[#EEF1F6] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showJsonSnippet ? 'Hide JSON Entry' : 'View JSON Entry'}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {games.map((game) => {
              const isSelected = activeGame?.id === game.id;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => setSelectedGameId(game.id)}
                  className={`flex flex-col items-start rounded-xl border p-5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#D4A359]/60 bg-[#151921]'
                      : 'border-white/[0.08] bg-[#151921]/60 hover:bg-[#151921]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-3">
                    <span className="text-base font-semibold text-[#EEF1F6]">{game.title}</span>
                    {isSelected && (
                      <span className="text-xs font-semibold text-[#D4A359]">Loaded</span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-[#6C7687]">
                    <span>{game.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{game.players}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#9AA4B2]">
                    {game.description}
                  </p>
                </button>
              );
            })}
          </div>

          {showJsonSnippet && activeGame && (
            <pre className="mt-6 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#151921] p-4 font-mono text-xs leading-relaxed text-[#9AA4B2]">
              {JSON.stringify({ games }, null, 2)}
            </pre>
          )}
        </section>

        {/* Rules & Move History Reference */}
        <section id="rules" className="mt-16 border-t border-white/[0.08] pt-12">
          <h2 className="text-xl font-bold text-[#EEF1F6]">Chess Rules &amp; Move Notation</h2>
          <p className="mt-1 text-sm text-[#9AA4B2] max-w-2xl">
            Every move is validated according to standard FIDE rules and recorded in algebraic notation inside the Move History Tracker.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-[#EEF1F6]">Special Moves</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA4B2]">
                Castling (<span className="font-mono text-[#EEF1F6]">O-O</span> and{' '}
                <span className="font-mono text-[#EEF1F6]">O-O-O</span>) is legal when neither the king nor rook has moved and no intermediate square is under attack. En passant captures and pawn promotion (<span className="font-mono text-[#EEF1F6]">=Q</span>) are automatically prompted.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#EEF1F6]">Algebraic Notation</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA4B2]">
                Moves record piece initials (<span className="font-mono text-[#EEF1F6]">N, B, R, Q, K</span>), captures (<span className="font-mono text-[#EEF1F6]">x</span>), disambiguation when two identical pieces share a target square, check (<span className="font-mono text-[#EEF1F6]">+</span>), and checkmate (<span className="font-mono text-[#EEF1F6]">#</span>).
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#EEF1F6]">Draws &amp; Replay</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA4B2]">
                Games automatically detect stalemate, threefold repetition, insufficient material, and the fifty-move rule. Click any move in the Move History table to inspect the board at that exact turn.
              </p>
            </div>
          </div>
        </section>

        {/* Controls & Shortcuts */}
        <section id="shortcuts" className="mt-16 border-t border-white/[0.08] pt-12">
          <h2 className="text-xl font-bold text-[#EEF1F6]">Controls &amp; Keyboard Shortcuts</h2>
          <div className="mt-6 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#151921]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-xs font-semibold text-[#6C7687]">
                  <th className="px-5 py-3">Input</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-[#9AA4B2]">
                <tr>
                  <td className="px-5 py-3 font-mono text-xs text-[#EEF1F6]">Click Piece &amp; Square</td>
                  <td className="px-5 py-3">Select a piece to reveal legal targets, then click a highlighted square to move.</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-mono text-xs text-[#EEF1F6]">Click Move Row</td>
                  <td className="px-5 py-3">Jump the board directly to any recorded ply in the Move History Tracker.</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-mono text-xs text-[#EEF1F6]">Left / Right Arrow</td>
                  <td className="px-5 py-3">Step backward or forward through move history while the game frame is focused.</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-mono text-xs text-[#EEF1F6]">Escape</td>
                  <td className="px-5 py-3">Clear current piece selection or close the pawn promotion prompt.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0D0F12]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-[#6C7687]">
          <span>NightBoard · Unblocked Classic Chess</span>
          <div className="flex items-center gap-6">
            <a href="#play" className="hover:text-[#9AA4B2] transition-colors">
              Top
            </a>
            <a href="#library" className="hover:text-[#9AA4B2] transition-colors">
              games.json
            </a>
            <a href="#rules" className="hover:text-[#9AA4B2] transition-colors">
              Rules
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
