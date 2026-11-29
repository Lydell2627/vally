'use client';

import React, { useState } from 'react';
import { useClient } from 'sanity';

const METRICS_ID = 'metrics-singleton';

type Action = 'no-count' | 'proposal' | 'submissions' | 'local' | 'create';

const cardStyle: React.CSSProperties = {
  border: '1px solid rgba(127,127,127,0.25)',
  borderRadius: 8,
  padding: 16,
  marginBottom: 12,
};

const buttonStyle: React.CSSProperties = {
  padding: '8px 14px',
  borderRadius: 6,
  border: '1px solid rgba(127,127,127,0.35)',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  font: 'inherit',
  marginRight: 8,
  marginTop: 8,
};

const criticalStyle: React.CSSProperties = {
  ...buttonStyle,
  borderColor: '#c8322b',
  color: '#c8322b',
};

const noticeStyle = (tone: 'ok' | 'error'): React.CSSProperties => ({
  ...cardStyle,
  borderColor: tone === 'ok' ? 'rgba(48,160,88,0.6)' : 'rgba(200,50,43,0.6)',
  background: tone === 'ok' ? 'rgba(48,160,88,0.08)' : 'rgba(200,50,43,0.08)',
});

export function ResetTool() {
  const client = useClient({ apiVersion: '2024-01-01' });
  const [busy, setBusy] = useState<Action | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const run = async (action: Action, task: () => Promise<string>) => {
    setBusy(action);
    setMessage('');
    setError('');
    try {
      setMessage(await task());
    } catch (e: any) {
      setError(e?.message || 'Something went wrong. Are you logged in as an editor?');
    } finally {
      setBusy(null);
    }
  };

  const metricsExists = () =>
    client.fetch<boolean>(`defined(*[_id == $id][0])`, { id: METRICS_ID });

  const resetNoCount = () =>    run('no-count', async () => {
      if (await metricsExists()) {
        await client.patch(METRICS_ID).set({ noCount: 0, lastNoClickAt: null }).commit();
      }
      return 'The "No" counter has been reset to 0.';
    });

  const resetProposal = () =>
    run('proposal', async () => {
      if (await metricsExists()) {
        await client
          .patch(METRICS_ID)
          .set({
            noCount: 0,
            lastNoClickAt: null,
            hasSaidYes: false,
            yesClickedAt: null,
            totalNoBeforeYes: null,
            hasSigned: false,
            signatureName: null,
            signedAt: null,
          })
          .commit();
      }
      return 'Proposal state reset: no-count, YES and signature are clear.';
    });

  const deleteSubmissions = () =>
    run('submissions', async () => {
      const ids = await client.fetch<string[]>(`*[_type == "submission"]._id`);
      if (ids.length) {
        const tx = client.transaction();
        ids.forEach((id) => tx.delete(id));
        await tx.commit();
      }
      return `Deleted ${ids.length} submission${ids.length === 1 ? '' : 's'}.`;
    });

  const clearLocal = () =>
    run('local', async () => {
      try {
        localStorage.removeItem('vally_said_yes');
        localStorage.removeItem('vally_yes_at');
      } catch {
        throw new Error('localStorage is not available in this browser.');
      }
      return 'Cleared the local YES + pinned date on this browser.';
    });

  const createMetrics = () =>
    run('create', async () => {
      if (await metricsExists()) return 'The metrics document already exists.';
      await client.createIfNotExists({
        _id: METRICS_ID,
        _type: 'metrics',
        noCount: 0,
        hasSigned: false,
        hasSaidYes: false,
      });
      return 'Metrics document created. It now appears under “Proposal Metrics”.';
    });

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 24 }}>
      <h1 style={{ fontSize: 24, margin: '0 0 8px' }}>Reset</h1>
      <p style={{ margin: '0 0 24px', opacity: 0.7, lineHeight: 1.5 }}>
        Clear proposal activity and submissions. These actions run with your logged-in Studio
        account, so you need editor access.
      </p>

      <div style={cardStyle}>
        <h2 style={{ fontSize: 15, margin: '0 0 4px' }}>Proposal</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          <button style={buttonStyle} disabled={busy !== null} onClick={resetNoCount}>
            {busy === 'no-count' ? 'Resetting…' : 'Reset "No" counter'}
          </button>
          <button
            style={buttonStyle}
            disabled={busy !== null}
            onClick={() => {
              if (confirm('Reset the YES answer and signature? The no-count will also go to 0.')) {
                resetProposal();
              }
            }}
          >
            {busy === 'proposal' ? 'Resetting…' : 'Reset YES + signature'}
          </button>
          <button style={buttonStyle} disabled={busy !== null} onClick={clearLocal}>
            {busy === 'local' ? 'Clearing…' : 'Clear this browser’s YES/date'}
          </button>
          <button style={buttonStyle} disabled={busy !== null} onClick={createMetrics}>
            {busy === 'create' ? 'Creating…' : 'Create metrics document'}
          </button>
        </div>
      </div>

      <div style={cardStyle}>
        <h2 style={{ fontSize: 15, margin: '0 0 4px' }}>Submissions</h2>
        <p style={{ margin: '0 0 8px', opacity: 0.7, fontSize: 13 }}>
          Dream spots, signatures and proposal answers.
        </p>
        <button
          style={criticalStyle}
          disabled={busy !== null}
          onClick={() => {
            if (confirm('Delete every submission? This cannot be undone.')) {
              deleteSubmissions();
            }
          }}
        >
          {busy === 'submissions' ? 'Deleting…' : 'Delete all submissions'}
        </button>
      </div>

      {message && <div style={noticeStyle('ok')}>{message}</div>}
      {error && <div style={noticeStyle('error')}>{error}</div>}
    </div>
  );
}
