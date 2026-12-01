import { useState } from 'react';
import {
  copyText,
  downloadFile,
  formatPersonText,
  generateNamesBatch,
  type GeneratedPerson,
  type NameFormat,
  type NameGender,
} from '../utils/hbxTools';

const COUNTS = [1, 5, 10, 25, 50] as const;

export function UsNamesTab() {
  const [gender, setGender] = useState<NameGender>('all');
  const [count, setCount] = useState<number>(10);
  const [format, setFormat] = useState<NameFormat>('full');
  const [people, setPeople] = useState<GeneratedPerson[]>(() => generateNamesBatch('all', 10));
  const [copiedRow, setCopiedRow] = useState<number | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleGenerate = (nextGender = gender, nextCount = count) => {
    setPeople(generateNamesBatch(nextGender, nextCount));
  };

  const handleCopyRow = async (person: GeneratedPerson) => {
    if (await copyText(formatPersonText(person, format))) {
      setCopiedRow(person.serial);
      setTimeout(() => {
        setCopiedRow((prev) => (prev === person.serial ? null : prev));
      }, 1800);
    }
  };

  const handleCopyAll = async () => {
    if (people.length === 0) return;
    if (await copyText(people.map((p) => formatPersonText(p, format)).join('\n'))) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleDownloadTxt = () => {
    if (people.length === 0) return;
    void downloadFile(
      'us-names.txt',
      people.map((p) => formatPersonText(p, format)).join('\n'),
      'text/plain;charset=utf-8',
    );
  };

  return (
    <div className="two-col ratio-12 tab-panel-animate">
      <section
        className="col-stack"
        style={{ justifyContent: 'space-between' }}
        aria-labelledby="name-options-heading"
      >
        <div className="col-stack">
          <div className="section-top">
            <h2 id="name-options-heading" className="section-title">
              US Name Generator
            </h2>
            <button
              type="button"
              className="btn btn-red"
              disabled={people.length === 0}
              onClick={() => setPeople([])}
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

          <div className="control-group">
            <span className="control-label">Gender</span>
            <div className="pill-grid-3">
              {(['all', 'male', 'female'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`pill-option${gender === g ? ' active' : ''}`}
                  onClick={() => {
                    setGender(g);
                    handleGenerate(g, count);
                  }}
                >
                  {g === 'all' ? 'All' : g === 'male' ? 'Male' : 'Female'}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <span className="control-label">How many names</span>
            <div className="pill-grid-5">
              {COUNTS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`pill-option mono${count === c ? ' active' : ''}`}
                  onClick={() => {
                    setCount(c);
                    handleGenerate(gender, c);
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <span className="control-label">Output Format</span>
            <div className="pill-grid-3">
              {(
                [
                  { id: 'full', label: 'Full Name' },
                  { id: 'with_username', label: 'Name + @user' },
                  { id: 'username_only', label: 'Username' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`pill-option${format === f.id ? ' active' : ''}`}
                  onClick={() => setFormat(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-green generate-btn"
          onClick={() => handleGenerate()}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
            <path d="M8 16H3v5" />
          </svg>
          <span>Generate Random US Names</span>
        </button>
      </section>

      <section className="col-divider" aria-labelledby="name-output-heading">
        <div className="section-top">
          <div>
            <h2 id="name-output-heading" className="section-title">
              Generated US Names
            </h2>
            <p className="stats-line" style={{ marginTop: '4px' }}>
              Total Generated:{' '}
              <strong className="mono" style={{ color: 'var(--green-text)' }}>
                {people.length}
              </strong>
            </p>
          </div>

          <div className="btn-row">
            <button
              type="button"
              className="btn btn-green"
              disabled={people.length === 0}
              onClick={handleCopyAll}
            >
              {copiedAll ? 'Copied!' : 'Copy All'}
            </button>
            <button
              type="button"
              className="btn btn-green"
              disabled={people.length === 0}
              onClick={handleDownloadTxt}
            >
              .txt
            </button>
          </div>
        </div>

        <div className="well-box names-results">
          {people.length === 0 ? (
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
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <polyline points="16 11 18 13 22 9" />
                </svg>
              </div>
              <p className="empty-title">No names generated yet</p>
              <p className="empty-desc">
                Click Generate Random US Names to create a fresh list of American names.
              </p>
            </div>
          ) : (
            <ul className="result-list">
              {people.map((person) => (
                <li key={`${person.serial}-${person.username}`} className="result-item">
                  <div className="result-left">
                    <span className="serial-num">{person.serial}.</span>
                    {format === 'with_username' ? (
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          gap: '4px 10px',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '14px',
                            fontWeight: 500,
                            color: 'var(--text-main)',
                            userSelect: 'all',
                          }}
                        >
                          {person.fullName}
                        </span>
                        <span
                          className="mono"
                          style={{
                            fontSize: '12px',
                            color: 'var(--text-muted)',
                            userSelect: 'all',
                          }}
                        >
                          @{person.username}
                        </span>
                      </div>
                    ) : (
                      <span
                        className={format === 'username_only' ? 'mono' : ''}
                        style={{
                          fontSize: '14px',
                          fontWeight: format === 'username_only' ? 400 : 500,
                          color: 'var(--text-main)',
                          userSelect: 'all',
                        }}
                      >
                        {formatPersonText(person, format)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-xs btn-green"
                    onClick={() => handleCopyRow(person)}
                  >
                    {copiedRow === person.serial ? 'Copied' : 'Copy'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
