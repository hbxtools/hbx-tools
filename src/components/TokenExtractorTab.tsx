import { useMemo, useState } from 'react';
import { copyText, downloadFile, extractAuthToken, maskToken } from '../utils/hbxTools';
import { HbxLogo } from './HbxLogo';

interface CookieRow {
  serial: number;
  token: string | null;
  isDuplicate: boolean;
}

export function TokenExtractorTab() {
  const [rawInput, setRawInput] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'missing'>('all');
  const [deduplicate, setDeduplicate] = useState(false);
  const [mask, setMask] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [copiedRow, setCopiedRow] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const parsed = useMemo(() => {
    const lines = rawInput.split(/\r?\n/).filter((l) => l.trim() !== '');
    const seen = new Set<string>();
    let duplicates = 0;

    const rows: CookieRow[] = lines.map((line, idx) => {
      const token = extractAuthToken(line);
      let isDup = false;
      if (token !== null) {
        if (seen.has(token)) {
          isDup = true;
          duplicates += 1;
        } else {
          seen.add(token);
        }
      }
      return { serial: idx + 1, token, isDuplicate: isDup };
    });

    const validRows = rows.filter((r) => r.token !== null);
    const activeValid = deduplicate ? validRows.filter((r) => !r.isDuplicate) : validRows;
    const missingCount = rows.length - validRows.length;

    const visible = rows.filter((r) => {
      if (filterMode === 'missing') return r.token === null;
      if (deduplicate && r.isDuplicate) return false;
      return true;
    });

    return { rows, activeValid, missingCount, duplicates, visible };
  }, [rawInput, deduplicate, filterMode]);

  const handleCopyRow = async (serial: number, token: string) => {
    if (await copyText(token)) {
      setCopiedRow(serial);
      setTimeout(() => {
        setCopiedRow((prev) => (prev === serial ? null : prev));
      }, 1800);
    }
  };

  const handleCopyAll = async () => {
    if (parsed.activeValid.length === 0) return;
    const text = parsed.activeValid.map((r) => r.token as string).join('\n');
    if (await copyText(text)) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleDownloadTxt = () => {
    if (parsed.activeValid.length === 0) return;
    const text = parsed.activeValid.map((r) => r.token as string).join('\n');
    void downloadFile('x-auth-tokens.txt', text, 'text/plain;charset=utf-8');
  };

  const handleDownloadCsv = () => {
    if (parsed.activeValid.length === 0) return;
    const rows = parsed.activeValid.map(
      (r) => `${r.serial},"${(r.token as string).replace(/"/g, '""')}"`,
    );
    void downloadFile(
      'x-auth-tokens.csv',
      ['Serial,Auth Token', ...rows].join('\n'),
      'text/csv;charset=utf-8',
    );
  };

  const handleDrop = async (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      const contents = await Promise.all(files.map((f) => f.text()));
      setRawInput((prev) => (prev ? `${prev}\n${contents.join('\n')}` : contents.join('\n')));
      return;
    }
    const droppedText = e.dataTransfer.getData('text/plain');
    if (droppedText) {
      setRawInput((prev) => (prev ? `${prev}\n${droppedText}` : droppedText));
    }
  };

  return (
    <div className="two-col tab-panel-animate">
      <section
        className={`col-stack drop-zone${dragging ? ' dragging' : ''}`}
        aria-labelledby="cookie-input-heading"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <div className="section-top">
          <h2 id="cookie-input-heading" className="section-title">
            Cookies Input
          </h2>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-red"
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
          <span className="bn-badge">এখানে cookie paste করুন</span>
        </div>

        <div className="cookie-input-wrap">
          {rawInput.length === 0 && (
            <div className="cookie-watermark" aria-hidden="true">
              <HbxLogo />
            </div>
          )}
          <textarea
            className="input-box cookie-textarea"
            spellCheck={false}
            autoComplete="off"
            placeholder="Paste here"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
          />
        </div>
      </section>

      <section className="col-divider" aria-labelledby="cookie-output-heading">
        <div className="section-top">
          <div>
            <h2 id="cookie-output-heading" className="section-title">
              Extracted Tokens
            </h2>
            <div className="stats-line">
              <span>
                Total Lines:{' '}
                <strong className="mono" style={{ color: 'var(--text-main)' }}>
                  {parsed.rows.length}
                </strong>
              </span>
              <span className="stats-dot">·</span>
              <span>
                Tokens Found:{' '}
                <strong className="mono" style={{ color: 'var(--green-text)' }}>
                  {parsed.activeValid.length}
                </strong>
              </span>
              {parsed.missingCount > 0 && (
                <>
                  <span className="stats-dot">·</span>
                  <span>
                    Missing:{' '}
                    <strong className="mono" style={{ color: 'var(--red-text)' }}>
                      {parsed.missingCount}
                    </strong>
                  </span>
                </>
              )}
              {parsed.duplicates > 0 && (
                <>
                  <span className="stats-dot">·</span>
                  <span>
                    Duplicates:{' '}
                    <strong className="mono" style={{ color: 'var(--text-main)' }}>
                      {parsed.duplicates}
                    </strong>
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="btn-row">
            <button
              type="button"
              className="btn btn-green"
              disabled={parsed.activeValid.length === 0}
              onClick={handleCopyAll}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
              </svg>
              <span>{copiedAll ? 'Copied!' : 'Copy All'}</span>
            </button>
            <button
              type="button"
              className="btn btn-green"
              disabled={parsed.activeValid.length === 0}
              onClick={handleDownloadTxt}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
              </svg>
              <span>.txt</span>
            </button>
            <button
              type="button"
              className="btn btn-green"
              disabled={parsed.activeValid.length === 0}
              onClick={handleDownloadCsv}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                <path d="M8 13h2" />
                <path d="M14 13h2" />
                <path d="M8 17h2" />
                <path d="M14 17h2" />
              </svg>
              <span>.csv</span>
            </button>
          </div>
        </div>

        <div className="toolbar-row">
          <div className="mini-tabs" role="tablist" aria-label="Filter extracted lines">
            <button
              type="button"
              className={`mini-tab-btn${filterMode === 'all' ? ' active' : ''}`}
              onClick={() => setFilterMode('all')}
            >
              All ({parsed.rows.length})
            </button>
            <button
              type="button"
              className={`mini-tab-btn${filterMode === 'missing' ? ' active' : ''}`}
              onClick={() => setFilterMode('missing')}
            >
              Missing ({parsed.missingCount})
            </button>
          </div>

          <div className="btn-row">
            <button
              type="button"
              className={`btn btn-sm ${deduplicate ? 'btn-green' : 'btn-neutral'}`}
              onClick={() => setDeduplicate((d) => !d)}
            >
              {deduplicate ? 'Unique Only: On' : 'Remove Duplicates'}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mask ? 'btn-red' : 'btn-neutral'}`}
              onClick={() => setMask((m) => !m)}
            >
              {mask ? 'Masked' : 'Mask'}
            </button>
          </div>
        </div>

        <div className="well-box cookie-results">
          {parsed.rows.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
                  <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
                </svg>
              </div>
              <p className="empty-title">No tokens extracted yet</p>
              <p className="empty-desc">
                Paste your cookies on the left to extract auth_token values in exact serial order.
              </p>
            </div>
          ) : parsed.visible.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">No matching lines in this filter</p>
              <p className="empty-desc">Switch back to All to inspect every pasted line.</p>
            </div>
          ) : (
            <ul className="result-list">
              {parsed.visible.map((row) => (
                <li
                  key={`${row.serial}-${row.token ?? 'missing'}`}
                  className={`result-item${row.token === null ? ' error-row' : ''}`}
                >
                  <div className="result-left">
                    <span className="serial-num">{row.serial}.</span>
                    {row.token !== null ? (
                      <code className="token-text">{mask ? maskToken(row.token) : row.token}</code>
                    ) : (
                      <span className="error-text">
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
                        <span>No auth_token found on this line</span>
                      </span>
                    )}
                  </div>
                  {row.token !== null && (
                    <button
                      type="button"
                      className="btn btn-xs btn-green"
                      onClick={() => handleCopyRow(row.serial, row.token as string)}
                    >
                      {copiedRow === row.serial ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {parsed.activeValid.length > 0 && (
          <div className="note-footer">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
              <path d="M14 2v4a2 2 0 0 0 2 2h4" />
              <path d="M10 9H8" />
              <path d="M16 13H8" />
              <path d="M16 17H8" />
            </svg>
            <span>
              Only valid {deduplicate ? 'unique ' : ''}tokens are included when copying or
              downloading{mask ? ' (even while masked)' : ''}.
            </span>
          </div>
        )}
      </section>
    </div>
  );
}
