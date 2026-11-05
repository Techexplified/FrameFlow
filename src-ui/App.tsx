import React, { useEffect, useState } from 'react';
import { LayerMetadata, PluginToUIMessage, RenameProposal, UIToPluginMessage } from '../src/shared/types';

export const App: React.FC = () => {
  const [selection, setSelection] = useState<LayerMetadata[]>([]);
  const [proposals, setProposals] = useState<RenameProposal[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>('Ready');

  useEffect(() => {
    // Listen for messages from Figma backend
    const handleMessage = (event: MessageEvent) => {
      const msg: PluginToUIMessage = event.data?.pluginMessage;
      if (!msg) return;

      switch (msg.type) {
        case 'SELECTION_CHANGED':
          setSelection(msg.selection);
          break;
        case 'PROPOSALS_READY':
          setProposals(msg.proposals);
          setStatusMessage(`Generated ${msg.proposals.length} proposal(s).`);
          break;
        case 'APPLY_COMPLETE':
          setStatusMessage(`Successfully renamed ${msg.appliedCount} layer(s).`);
          break;
        case 'ERROR':
          setStatusMessage(`Error: ${msg.message}`);
          break;
      }
    };

    window.addEventListener('message', handleMessage);

    // Initial check for selection
    const initMsg: UIToPluginMessage = { type: 'GET_SELECTION' };
    parent.postMessage({ pluginMessage: initMsg }, '*');

    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleScan = () => {
    const msg: UIToPluginMessage = { type: 'SCAN_AND_PROPOSE' };
    parent.postMessage({ pluginMessage: msg }, '*');
  };

  return (
    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '13px', fontWeight: 600 }}>FrameFlow</h2>
        <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
          {selection.length} layer{selection.length === 1 ? '' : 's'} selected
        </span>
      </header>

      <section style={{ padding: '12px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)' }}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>
          {selection.length === 0
            ? 'Select layers on the canvas to begin.'
            : `${selection.length} layer(s) ready for analysis.`}
        </p>
        <button
          onClick={handleScan}
          disabled={selection.length === 0}
          style={{
            backgroundColor: selection.length > 0 ? 'var(--brand-blue)' : 'var(--border-color)',
            color: '#fff',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            fontWeight: 500,
          }}
        >
          Generate Proposals
        </button>
      </section>

      {proposals.length > 0 && (
        <section>
          <h3 style={{ fontSize: '11px', fontWeight: 600, marginBottom: '6px' }}>Proposals ({proposals.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {proposals.map((p) => (
              <div
                key={p.nodeId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '6px 8px',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <span>{p.originalName} &rarr; <strong>{p.suggestedName}</strong></span>
                <span style={{ fontSize: '9px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>{p.source}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer style={{ marginTop: 'auto', fontSize: '10px', color: 'var(--text-secondary)' }}>
        {statusMessage}
      </footer>
    </div>
  );
};
