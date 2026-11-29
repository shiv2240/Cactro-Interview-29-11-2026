import { useEffect, useState } from 'react';
import { ReleasesPage } from './pages/ReleasesPage.jsx';
import { ReleaseDetailPage } from './pages/ReleaseDetailPage.jsx';

function parseReleaseIdFromPath(pathname) {
  const match = pathname.match(/^\/releases\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function App() {
  const [selectedReleaseId, setSelectedReleaseId] = useState(() =>
    parseReleaseIdFromPath(window.location.pathname)
  );

  useEffect(() => {
    const handlePopState = () => {
      setSelectedReleaseId(parseReleaseIdFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigateToRelease(id) {
    window.history.pushState({}, '', `/releases/${encodeURIComponent(id)}`);
    setSelectedReleaseId(id);
  }

  function navigateHome() {
    window.history.pushState({}, '', '/');
    setSelectedReleaseId(null);
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mb-8 text-center">
          <h1
            onClick={navigateHome}
            className="cursor-pointer text-3xl font-bold tracking-tight text-slate-900"
          >
            ReleaseCheck
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Your all-in-one release checklist tool
          </p>
        </header>

        <main>
          {selectedReleaseId ? (
            <ReleaseDetailPage
              releaseId={selectedReleaseId}
              onBack={navigateHome}
            />
          ) : (
            <ReleasesPage onSelectRelease={navigateToRelease} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
