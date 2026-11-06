import React, { useState } from 'react';
import { RenameProposal, ScanResultsData } from '../../../src/shared/types';
import { Header } from '../common/Header';
import { ProgressBar } from '../common/ProgressBar';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface Step2ScanResultsScreenProps {
  results: ScanResultsData;
  onBack: () => void;
  onReviewQueue: () => void;
  onPreviewChanges?: () => void;
  onDone?: () => void;
  onRenameAutomatically?: (proposals: RenameProposal[]) => void;
}

export const Step2ScanResultsScreen: React.FC<Step2ScanResultsScreenProps> = ({
  results,
  onBack,
  onReviewQueue,
  onPreviewChanges,
  onDone,
  onRenameAutomatically,
}) => {
  const [expandedSection, setExpandedSection] = useState<'auto' | 'review' | 'standard' | 'all'>('all');

  const {
    scopeLabel,
    totalScanned,
    autoFixable,
    needsReview,
    alreadyStandardizedCount,
  } = results;

  const autoCount = autoFixable.length;
  const reviewCount = needsReview.length;
  const standardCount = alreadyStandardizedCount;

  // Calculate percentages for the multi-colored progress bar
  const total = Math.max(1, autoCount + reviewCount + standardCount);
  const autoPercent = (autoCount / total) * 100;
  const reviewPercent = (reviewCount / total) * 100;
  const standardPercent = (standardCount / total) * 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Header with back button & Step 2 of 5 */}
      <Header subtitleRight="Step 2 of 5" onBack={onBack} />

      {/* 2. 5-segment progress bar with steps 1 and 2 filled */}
      <ProgressBar currentStep={2} />

      {/* 3. Main content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Title */}
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px', color: 'var(--text-primary)', marginBottom: '3px' }}>
            Scan complete
          </h1>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {totalScanned} layers scanned in {scopeLabel}.
          </p>
        </div>

        {/* 3 Metrics Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
          {/* Card 1: Auto-fixable */}
          <div
            style={{
              padding: '12px 10px',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-card)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <span style={{ fontSize: '22px', fontWeight: 700, color: 'var(--blue-primary)', lineHeight: 1 }}>
              {autoCount}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Auto-fixable</span>
          </div>

          {/* Card 2: Needs review */}
          <div
            style={{
              padding: '12px 10px',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-card)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <span style={{ fontSize: '22px', fontWeight: 700, color: '#b45309', lineHeight: 1 }}>
              {reviewCount}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Needs review</span>
          </div>

          {/* Card 3: Standardized */}
          <div
            style={{
              padding: '12px 10px',
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-card)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <span style={{ fontSize: '22px', fontWeight: 700, color: '#059669', lineHeight: 1 }}>
              {standardCount}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Standardized</span>
          </div>
        </div>

        {/* Proportional Segmented Progress Bar */}
        <div
          style={{
            height: '6px',
            borderRadius: '3px',
            backgroundColor: 'var(--border-main)',
            display: 'flex',
            overflow: 'hidden',
          }}
        >
          {autoPercent > 0 && (
            <div style={{ width: `${autoPercent}%`, backgroundColor: 'var(--blue-primary)' }} />
          )}
          {reviewPercent > 0 && (
            <div style={{ width: `${reviewPercent}%`, backgroundColor: '#f59e0b' }} />
          )}
          {standardPercent > 0 && (
            <div style={{ width: `${standardPercent}%`, backgroundColor: '#10b981' }} />
          )}
        </div>

        {/* Categorized Layer Lists */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Section 1: Auto-fixable List */}
          <div
            style={{
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-card)',
              padding: '12px 14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Auto-fixable
              </span>
              <Badge variant="blue">{autoCount}</Badge>
            </div>

            {autoFixable.length > 0 ? (
              <div
                style={{
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-subtle)',
                  fontFamily: 'var(--font-family-mono)',
                  fontSize: '11px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                {autoFixable.slice(0, 4).map((p, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{p.originalName}</span>
                    <span style={{ color: 'var(--text-muted)' }}>&rarr;</span>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.suggestedName}</span>
                  </div>
                ))}
                {autoFixable.length > 4 && (
                  <div style={{ fontSize: '10px', color: 'var(--text-secondary)', paddingTop: '2px' }}>
                    +{autoFixable.length - 4} more auto-fixable layers
                  </div>
                )}
              </div>
            ) : (
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                No layers require abbreviation fixing.
              </div>
            )}
          </div>

          {/* Section 2: Needs review List */}
          <div
            style={{
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-card)',
              padding: '12px 14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                Needs review
              </span>
              <Badge variant="warning">{reviewCount}</Badge>
            </div>

            {needsReview.length > 0 ? (
              <div
                style={{
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-subtle)',
                  fontFamily: 'var(--font-family-mono)',
                  fontSize: '11px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                {needsReview.slice(0, 4).map((r, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-primary)' }}>{r.originalName}</span>
                    <span style={{ fontSize: '10px', color: '#b45309', fontWeight: 500 }}>
                      {r.reason}
                    </span>
                  </div>
                ))}
                {needsReview.length > 4 && (
                  <div style={{ fontSize: '10px', color: 'var(--text-secondary)', paddingTop: '2px' }}>
                    +{needsReview.length - 4} more layers needing review
                  </div>
                )}
              </div>
            ) : (
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                No ambiguous or generic layers found.
              </div>
            )}
          </div>

          {/* Section 3: Already standardized */}
          <div
            style={{
              borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-card)',
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
              Already standardized
            </span>
            <Badge variant="green">{standardCount}</Badge>
          </div>
        </div>
      </div>

      {/* 4. Bottom Action Footer (Dynamic based on scan results) */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-main)', backgroundColor: 'var(--bg-app)' }}>
        {reviewCount > 0 ? (
          // Case 1: Ambiguous layers exist -> Must check them in Step 3
          <Button
            style={{ width: '100%' }}
            onClick={onReviewQueue}
          >
            Check ambiguous layers ({reviewCount}) &rarr;
          </Button>
        ) : autoCount > 0 ? (
          // Case 2: No ambiguous layers -> Skip Step 3 and preview changes in Step 4
          <Button
            style={{ width: '100%' }}
            onClick={onPreviewChanges || onReviewQueue}
          >
            Preview changes ({autoCount}) &rarr;
          </Button>
        ) : (
          // Case 3: All layers are already standardized
          <Button
            variant="secondary"
            style={{ width: '100%' }}
            onClick={onDone || onBack}
          >
            All layers standardized (Done)
          </Button>
        )}
      </div>
    </div>
  );
};
