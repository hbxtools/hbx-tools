import { useCallback, useEffect, useState } from 'react';
import { HbxLogo } from './components/HbxLogo';
import { TokenExtractorTab } from './components/TokenExtractorTab';
import { TotpGeneratorTab } from './components/TotpGeneratorTab';
import { UsNamesTab } from './components/UsNamesTab';
import { WelcomeModal } from './components/WelcomeModal';

type TabId = 'extractor' | '2fa' | 'us-name';
type ThemeMode = 'black' | 'white';

const THEME_STORAGE_KEY = 'x-extractor-theme';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'white' ? 'white' : 'black';
    } catch {
      return 'black';
    }
  });
  const [activeTab, setActiveTab] = useState<TabId>('extractor');

  const [isWelcomeOpen, setIsWelcomeOpen] = useState(true);
  const [channelClicked, setChannelClicked] = useState(false);
  const [hasUnlockedTools, setHasUnlockedTools] = useState(false);
  const [channelClickedAt, setChannelClickedAt] = useState<number | null>(null);

  useEffect(() => {
    if (theme === 'white') {
      document.documentElement.setAttribute('data-theme', 'white');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme === 'white' ? '#f4f6f8' : '#0a0a0a');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const handleJoinChannelClick = useCallback(() => {
    setChannelClicked(true);
    setChannelClickedAt(Date.now());
  }, []);

  const handleCloseWelcome = useCallback(() => {
    if (!hasUnlockedTools && !channelClicked) return;
    setHasUnlockedTools(true);
    setIsWelcomeOpen(false);
  }, [hasUnlockedTools, channelClicked]);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <button
            type="button"
            className="brand"
            title="About HBX Tools"
            onClick={() => setIsWelcomeOpen(true)}
          >
            <div className="brand-logo" aria-hidden="true">
              <HbxLogo />
            </div>
            <div className="brand-text">
              <div className="brand-title-row">
                <h1 className="brand-title">HBX Tools</h1>
                <span className="brand-highlight-pill">HBX Marketing</span>
              </div>
              <p className="brand-subtitle">Official X Cookie &amp; 2FA Suite</p>
            </div>
          </button>

          <div className="theme-switcher" role="group" aria-label="Color theme">
            <button
              type="button"
              className={`theme-option${theme === 'black' ? ' active' : ''}`}
              aria-pressed={theme === 'black'}
              title="Black (Dark Mode)"
              onClick={() => setTheme('black')}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
              <span>Black</span>
            </button>
            <button
              type="button"
              className={`theme-option${theme === 'white' ? ' active' : ''}`}
              aria-pressed={theme === 'white'}
              title="White (Light Mode)"
              onClick={() => setTheme('white')}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
              </svg>
              <span>White</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        <div className="top-banners-grid">
          <section role="status" aria-label="Security Notice" className="security-banner">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <p>100% Private — Runs locally in your browser.</p>
          </section>

          <a
            href="https://t.me/hbx_backup"
            target="_blank"
            rel="noopener noreferrer"
            className="free-tools-banner"
          >
            <span className="free-tools-left">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#facc15"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ flexShrink: 0 }}
                aria-hidden="true"
              >
                <rect x="3" y="8" width="18" height="4" rx="1" />
                <path d="M12 8v13" />
                <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
              </svg>
              <span>Join here to get more free tools</span>
            </span>
            <span className="free-tools-cta">
              <span>Join Free</span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 3h6v6" />
                <path d="M10 14 21 3" />
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              </svg>
            </span>
          </a>
        </div>

        <div className="tab-bar-wrap">
          <div role="tablist" aria-label="Tool Switcher" className="tab-bar">
            <button
              type="button"
              role="tab"
              className={`tab-btn${activeTab === 'extractor' ? ' active' : ''}`}
              aria-selected={activeTab === 'extractor'}
              onClick={() => setActiveTab('extractor')}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
                <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
              </svg>
              <span>Token Extractor</span>
            </button>

            <button
              type="button"
              role="tab"
              className={`tab-btn${activeTab === '2fa' ? ' active' : ''}`}
              aria-selected={activeTab === '2fa'}
              onClick={() => setActiveTab('2fa')}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
              </svg>
              <span>2FA Code</span>
            </button>

            <button
              type="button"
              role="tab"
              className={`tab-btn${activeTab === 'us-name' ? ' active' : ''}`}
              aria-selected={activeTab === 'us-name'}
              onClick={() => setActiveTab('us-name')}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <polyline points="16 11 18 13 22 9" />
              </svg>
              <span>US Names</span>
            </button>
          </div>
        </div>

        <div className="card-shell">
          {activeTab === 'extractor' && <TokenExtractorTab />}
          {activeTab === '2fa' && <TotpGeneratorTab />}
          {activeTab === 'us-name' && <UsNamesTab />}
        </div>
      </main>

      <WelcomeModal
        isOpen={isWelcomeOpen}
        channelClicked={channelClicked}
        hasUnlockedTools={hasUnlockedTools}
        channelClickedAt={channelClickedAt}
        onJoinChannelClick={handleJoinChannelClick}
        onClose={handleCloseWelcome}
      />
    </>
  );
}
