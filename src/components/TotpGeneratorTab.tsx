import { useEffect, useMemo, useRef, useState } from 'react';
import {
  copyText,
  downloadFile,
  formatTotp,
  generateTotp,
  parseTotpLine,
  type TotpEntry,
} from '../utils/hbxTools';

export function TotpGeneratorTab() {
  const [rawInput, setRawInput] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'invalid'>('all');
  const [mask, setMask] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [codesMap, setCodesMap] = useState<Record<number, string>>({});
  const [copiedKey, setCopiedKey] = useState<number | 'single' | 'all' | null>(null);
  const timerStartRef = useRef<number>(Date.now());
  const lastSignatureRef = useRef<string>('');

  const { entries, valid, invalidCount, keysSignature } = useMemo(() => {
    const lines = rawInput.split(/\r?\n/).filter((l) => l.trim() !== '');
    const parsedEntries: TotpEntry[] = lines.map((line, i) => parseTotpLine(line, i + 1));
    const validEntries = parsedEntries.filter((e) => e.secret !== null);
    const sig = validEntries.map((e) => `${e.serial}:${e.secret}`).join('|');
    return {
      entries: parsedEntries,
      valid: validEntries,
      invalidCount: parsedEntries.length - validEntries.length,
      keysSignature: sig,
    };
  }, [rawInput]);

  const hasActive = valid.length > 0;

  useEffect(() => {
    if (keysSignature !== lastSignatureRef.current) {
      lastSignatureRef.current = keysSignature;
      timerStartRef.current = Date.now();
    }
  }, [keysSignature]);

  useEffect(() => {
    if (!hasActive) {
      setCodesMap({});
      return;
    }

    let cancelled = false;
    const compute = async (currentMs: number) => {
      const nextMap: Record<number, string> = {};
      await Promise.all(
        valid.map(async (entry) => {
          try {
            nextMap[entry.serial] = await generateTotp(entry, currentMs);
          } catch {
            // Skip invalid
          }
        }),
      );
      if (!cancelled) {
        setCodesMap(nextMap);
      }
    };

    const initialNow = Date.now();
    setNowMs(initialNow);
    void compute(initialNow);

    const interval = setInterval(() => {
      const tickNow = Date.now();
      setNowMs(tickNow);
      void compute(tickNow);
    }, 1000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [hasActive, valid]);

  const elapsedSec = Math.max(0, Math.floor((nowMs - timerStartRef.current) / 1000));
  const rem = 30 - (elapsedSec % 30);
  const ratio = rem / 30;
  const expiring = rem <= 5;

  const exportableCodes = valid.map((e) => codesMap[e.serial]).filter(Boolean);
  const showBulk = entries.length > 1;

  const handleCopy = async (code: string, target: number | 'single') => {
    if (await copyText(code)) {
      setCopiedKey(target);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === target ? null : prev));
      }, 1800);
    }
  };

  const handleCopyAll = async () => {
    if (exportableCodes.length === 0) return;
    if (await copyText(exportableCodes.join('\n'))) {
      setCopiedKey('all');
      setTimeout(() => {
        setCopiedKey((prev) => (prev === 'all' ? null : prev));
      }, 2000);
    }
  };

  const handleDownloadTxt = () => {
    if (exportableCodes.length === 0) return;
    void downloadFile('x-2fa-codes.txt', exportableCodes.join('\n'), 'text/plain;charset=utf-8');
  };

  const visible = entries.filter((e) => (filterMode === 'invalid' ? e.secret === null : true));

  return (
    <div className="two-col compact ratio-12 tab-panel-animate">
      <section
        className="col-stack compact"
        aria-labelledby="totp-input-heading"
        style={{ justifyContent: 'space-between' }}
      >
        <div className="col-stack compact">
          <div className="section-top">
            <h2 id="totp-input-heading" className="section-title compact">
              2FA Secret Key
            </h2>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-sm btn-red"
                disabled={rawInput.length === 0}
                onClick={() => setRawInput('')}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18" />
                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                </svg>
                <span>Clear</span>
              </button>
            </div>
          </div>

          <div>
            <span className="bn-badge compact">এখানে 2FA secret key দিন</span>
          </div>

          <textarea
            className="input-box totp-textarea"
            spellCheck={false}
            autoComplete="off"
            placeholder="Paste here"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
          />
        </div>

        <div className="timer-box">
          <div className="timer-meta">
            <span className="timer-label">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>30s Code Cycle</span>
            </span>
            <span
              className="mono"
              style={{
                color: hasActive
                  ? expiring
                    ? 'var(--red-text)'
                    : 'var(--green-text)'
                  : 'var(--text-subtle)',
                fontWeight: hasActive ? 600 : 500,
              }}
            >
              {hasActive ? `${rem}s remaining` : 'Starts after key'}
            </span>
          </div>
          <div className="timer-track">
            <div
              className="timer-fill"
              style={{
                transform: `scaleX(${hasActive ? ratio : 0})`,
                background: hasActive
                  ? expiring
                    ? 'var(--red)'
                    : '#16a34a'
                  : 'var(--text-subtle)',
              }}
            />
          </div>
        </div>
      </section>

      <section className="col-divider compact" aria-labelledby="totp-output-heading">
        <div className="section-top">
          <div>
            <h2 id="totp-output-heading" className="section-title compact">
              2FA Verification Code
            </h2>
            <div className="stats-line compact">
              <span>
                Keys:{' '}
                <strong className="mono" style={{ color: 'var(--text-main)' }}>
                  {entries.length}
                </strong>
              </span>
              <span className="stats-dot">·</span>
              <span>
                Active:{' '}
                <strong className="mono" style={{ color: 'var(--green-text)' }}>
                  {valid.length}
                </strong>
              </span>
              {invalidCount > 0 && (
                <>
                  <span className="stats-dot">·</span>
                  <span>
                    Invalid:{' '}
                    <strong className="mono" style={{ color: 'var(--red-text)' }}>
                      {invalidCount}
                    </strong>
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="btn-row">
            {showBulk && (
              <>
                <button
                  type="button"
                  className="btn btn-sm btn-green"
                  disabled={exportableCodes.length === 0}
                  onClick={handleCopyAll}
                >
                  {copiedKey === 'all' ? 'Copied!' : 'Copy All'}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-green"
                  disabled={exportableCodes.length === 0}
                  onClick={handleDownloadTxt}
                >
                  .txt
                </button>
              </>
            )}
            <button
              type="button"
              className={`btn btn-sm ${mask ? 'btn-red' : 'btn-neutral'}`}
              onClick={() => setMask((m) => !m)}
            >
              {mask ? 'Masked' : 'Mask'}
            </button>
          </div>
        </div>

        {showBulk && (
          <div className="toolbar-row">
            <div className="mini-tabs" role="tablist" aria-label="Filter 2FA entries">
              <button
                type="button"
                className={`mini-tab-btn${filterMode === 'all' ? ' active' : ''}`}
                onClick={() => setFilterMode('all')}
              >
                All ({entries.length})
              </button>
              <button
                type="button"
                className={`mini-tab-btn${filterMode === 'invalid' ? ' active' : ''}`}
                onClick={() => setFilterMode('invalid')}
              >
                Invalid ({invalidCount})
              </button>
            </div>
          </div>
        )}

        <div className="well-box totp-results">
          {entries.length === 0 ? (
            <div className="empty-state compact">
              <div className="empty-icon compact">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                </svg>
              </div>
              <p className="empty-title compact">Ready for 2FA Secret Key</p>
              <p className="empty-desc compact">
                Paste a secret key to generate a live 6-digit code.
              </p>
            </div>
          ) : entries.length === 1 && valid.length === 1 && filterMode === 'all' ? (
            (() => {
              const single = valid[0];
              const rawCode = codesMap[single.serial];
              const sRem = single.period - (elapsedSec % single.period);
              return (
                <div className="spotlight-wrap">
                  {single.label && (
                    <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)' }}>
                      {single.label}
                    </p>
                  )}
                  <div className="spotlight-card">
                    <code className="spotlight-code">
                      {rawCode ? (mask ? '••• •••' : formatTotp(rawCode)) : '------'}
                    </code>
                    <p
                      className="spotlight-sub"
                      style={{ color: sRem <= 5 ? 'var(--red-text)' : 'var(--text-muted)' }}
                    >
                      Refreshes in {sRem}s
                    </p>
                  </div>
                  {rawCode && (
                    <button
                      type="button"
                      className="btn btn-sm btn-green"
                      onClick={() => handleCopy(rawCode, 'single')}
                    >
                      {copiedKey === 'single' ? 'Code Copied!' : 'Copy 6-Digit Code'}
                    </button>
                  )}
                </div>
              );
            })()
          ) : visible.length === 0 ? (
            <div className="empty-state compact">
              <p className="empty-title compact">No matching entries in this filter</p>
              <p className="empty-desc compact">
                Switch back to All to inspect every entered secret.
              </p>
            </div>
          ) : (
            <ul className="result-list">
              {visible.map((entry) => {
                const rawCode = codesMap[entry.serial];
                const eRem = entry.period - (elapsedSec % entry.period);
                return (
                  <li
                    key={`${entry.serial}-${entry.secret ?? 'invalid'}`}
                    className={`result-item${entry.secret === null ? ' error-row' : ''}`}
                  >
                    <div className="result-left">
                      <span className="serial-num">{entry.serial}.</span>
                      {entry.secret !== null ? (
                        <>
                          <code
                            className="mono"
                            style={{
                              fontSize: '15px',
                              fontWeight: 700,
                              letterSpacing: '0.14em',
                              color: 'var(--text-main)',
                              userSelect: 'all',
                            }}
                          >
                            {rawCode ? (mask ? '••• •••' : formatTotp(rawCode)) : '------'}
                          </code>
                          {entry.label && (
                            <span
                              style={{
                                fontSize: '12px',
                                color: 'var(--text-muted)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {entry.label}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="error-text" style={{ fontSize: '12px' }}>
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" x2="12" y1="8" y2="12" />
                            <line x1="12" x2="12.01" y1="16" y2="16" />
                          </svg>
                          <span>Invalid 2FA secret key on this line</span>
                        </span>
                      )}
                    </div>
                    {entry.secret !== null && rawCode && (
                      <div className="btn-row">
                        <span
                          className="mono"
                          style={{
                            fontSize: '12px',
                            color: eRem <= 5 ? 'var(--red-text)' : 'var(--text-muted)',
                          }}
                        >
                          {eRem}s
                        </span>
                        <button
                          type="button"
                          className="btn btn-xs btn-green"
                          onClick={() => handleCopy(rawCode, entry.serial)}
                        >
                          {copiedKey === entry.serial ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
