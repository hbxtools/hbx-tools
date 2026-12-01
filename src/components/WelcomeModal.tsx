import { useEffect } from 'react';
import { HbxLogo } from './HbxLogo';

interface WelcomeModalProps {
  isOpen: boolean;
  channelClicked: boolean;
  hasUnlockedTools: boolean;
  channelClickedAt: number | null;
  onJoinChannelClick: () => void;
  onClose: () => void;
}

export function WelcomeModal({
  isOpen,
  channelClicked,
  hasUnlockedTools,
  channelClickedAt,
  onJoinChannelClick,
  onClose,
}: WelcomeModalProps) {
  const canDismiss = hasUnlockedTools || channelClicked;

  useEffect(() => {
    const handleReturnFromTelegram = () => {
      if (document.visibilityState === 'hidden') return;
      if (!isOpen) return;
      if (
        channelClicked &&
        !hasUnlockedTools &&
        channelClickedAt !== null &&
        Date.now() - channelClickedAt >= 1200
      ) {
        onClose();
      }
    };

    window.addEventListener('focus', handleReturnFromTelegram);
    document.addEventListener('visibilitychange', handleReturnFromTelegram);
    return () => {
      window.removeEventListener('focus', handleReturnFromTelegram);
      document.removeEventListener('visibilitychange', handleReturnFromTelegram);
    };
  }, [isOpen, channelClicked, hasUnlockedTools, channelClickedAt, onClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && canDismiss) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, canDismiss, onClose]);

  if (!isOpen) return null;

  let statusText = 'First join our Telegram channel (@hbx_marketiing), then enter HBX Tools.';
  if (hasUnlockedTools) {
    statusText = 'Thanks for joining @hbx_marketiing on Telegram!';
  } else if (channelClicked) {
    statusText = 'Joined @hbx_marketiing? Now click below to enter HBX Tools.';
  }

  return (
    <div
      className="welcome-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && canDismiss) {
          onClose();
        }
      }}
    >
      <div className="welcome-modal-card">
        {canDismiss && (
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close welcome popup"
            onClick={onClose}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        )}

        <div className="modal-header-center">
          <div className="modal-logo-wrap" aria-hidden="true">
            <HbxLogo />
          </div>
          <span className="modal-badge">HBX Marketing</span>
          <h2 id="welcome-modal-title" className="modal-title">
            Welcome to HBX Tools
          </h2>
          <p className="modal-desc">
            Official toolkit by <strong style={{ color: 'var(--text-main)' }}>HBX Marketing</strong>{' '}
            — Token Extractor, 2FA Codes &amp; US Names.
          </p>
        </div>

        <div className="modal-features">
          <div className="modal-feature-row">
            <div className="modal-feature-icon" aria-hidden="true">
              <svg
                width="16"
                height="16"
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
            <div>
              <p className="modal-feature-title">Token Extractor</p>
              <p className="modal-feature-sub">Extract auth_token from cookies instantly</p>
            </div>
          </div>

          <div className="modal-feature-row">
            <div className="modal-feature-icon" aria-hidden="true">
              <svg
                width="16"
                height="16"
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
            <div>
              <p className="modal-feature-title">2FA Code Generator</p>
              <p className="modal-feature-sub">Live 6-digit TOTP codes with 30s timer</p>
            </div>
          </div>

          <div className="modal-feature-row">
            <div className="modal-feature-icon" aria-hidden="true">
              <svg
                width="16"
                height="16"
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
            <div>
              <p className="modal-feature-title">US Names</p>
              <p className="modal-feature-sub">Random US full names &amp; @usernames</p>
            </div>
          </div>
        </div>

        <div className="modal-telegram-box">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flexShrink: 0 }}
            aria-hidden="true"
          >
            <path d="m22 2-7 20-4-9-9-4Z" />
            <path d="M22 2 11 13" />
          </svg>
          <p>{statusText}</p>
        </div>

        <div className="modal-privacy-note">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#00ba7c"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          <span>100% Private — Runs locally in your browser.</span>
        </div>

        {!canDismiss ? (
          <a
            href="https://t.me/hbx_marketiing"
            target="_blank"
            rel="noopener noreferrer"
            className="modal-enter-btn"
            onClick={onJoinChannelClick}
          >
            <span>Enter HBX Tools</span>
          </a>
        ) : (
          <button type="button" className="modal-enter-btn" onClick={onClose}>
            Enter HBX Tools
          </button>
        )}

        <a
          href="https://t.me/hbx_backup"
          target="_blank"
          rel="noopener noreferrer"
          className="modal-free-tools-link"
        >
          <span>Join here to get more free tools (@hbx_backup)</span>
        </a>
      </div>
    </div>
  );
}
