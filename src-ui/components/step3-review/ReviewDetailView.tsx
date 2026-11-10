import React, { useState, useEffect } from 'react';
import { NeedsReviewProposal, AISuggestionOption, NamingProfile } from '../../../src/shared/types';
import { Header } from '../common/Header';
import { ProgressBar } from '../common/ProgressBar';
import { Button } from '../common/Button';
import { OpenRouterService } from '../../services/openRouterService';
import { ChevronLeft, ChevronRight, Sparkles, Loader2, Image as ImageIcon, Check } from 'lucide-react';

interface ReviewDetailViewProps {
  item: NeedsReviewProposal;
  index: number;
  total: number;
  resolvedCount: number;
  activeProfile: NamingProfile;
  thumbnailUrl?: string;
  onBackToList: () => void;
  onUseName: (nodeId: string, chosenName: string, rememberForSimilar: boolean, isManual?: boolean) => void;
  onSkipItem: () => void;
  onPrevItem?: () => void;
  onNextItem?: () => void;
}

export const ReviewDetailView: React.FC<ReviewDetailViewProps> = ({
  item,
  index,
  total,
  resolvedCount,
  activeProfile,
  thumbnailUrl,
  onBackToList,
  onUseName,
  onSkipItem,
  onPrevItem,
  onNextItem,
}) => {
  const [activeTab, setActiveTab] = useState<'ai' | 'manual'>('ai');
  const [suggestions, setSuggestions] = useState<AISuggestionOption[]>(item.aiSuggestions || []);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState<number>(0);
  const [manualInput, setManualInput] = useState<string>(item.finalName || item.suggestedName);
  const [rememberSimilar, setRememberSimilar] = useState<boolean>(true);
  const [isLoadingAI, setIsLoadingAI] = useState<boolean>(false);

  // Fetch AI suggestions if not already loaded
  useEffect(() => {
    let isCancelled = false;

    if (!item.aiSuggestions || item.aiSuggestions.length === 0) {
      setIsLoadingAI(true);
      OpenRouterService.getSuggestions(item, activeProfile)
        .then((res) => {
          if (!isCancelled) {
            setSuggestions(res);
            setIsLoadingAI(false);
            if (res.length > 0) {
              setManualInput(res[0].name);
            }
          }
        })
        .catch(() => {
          if (!isCancelled) {
            const fallback = OpenRouterService.generateHeuristicSuggestions(item, activeProfile);
            setSuggestions(fallback);
            setIsLoadingAI(false);
          }
        });
    } else {
      setSuggestions(item.aiSuggestions);
      setManualInput(item.finalName || item.suggestedName);
    }

    return () => {
      isCancelled = true;
    };
  }, [item.nodeId, activeProfile]);

  const handleApply = () => {
    const isManualTab = activeTab === 'manual';
    let finalChosen = manualInput.trim();
    if (!isManualTab && suggestions[selectedSuggestionIndex]) {
      finalChosen = suggestions[selectedSuggestionIndex].name;
    }
    onUseName(item.nodeId, finalChosen || item.originalName, rememberSimilar, isManualTab);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. Header with back to queue & Step 3 of 5 */}
      <Header subtitleRight="Step 3 of 5" onBack={onBackToList} />

      {/* 2. Progress Bar */}
      <ProgressBar currentStep={3} />

      {/* 3. Title row with navigation chevrons */}
      <div style={{ padding: '12px 16px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px', color: 'var(--text-primary)', margin: 0 }}>
            Needs review
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Layer {index + 1} of {total}
            </span>
            {onPrevItem && (
              <button
                onClick={onPrevItem}
                disabled={index === 0}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '2px',
                  cursor: index === 0 ? 'default' : 'pointer',
                  color: index === 0 ? 'var(--text-muted)' : 'var(--blue-primary)',
                  display: 'inline-flex',
                }}
              >
                <ChevronLeft size={14} />
              </button>
            )}
            {onNextItem && (
              <button
                onClick={onNextItem}
                disabled={index === total - 1}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '2px',
                  cursor: index === total - 1 ? 'default' : 'pointer',
                  color: index === total - 1 ? 'var(--text-muted)' : 'var(--blue-primary)',
                  display: 'inline-flex',
                }}
              >
                <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Scrollable Container */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Layer Context Card (Matching wireframe) */}
        <div
          style={{
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--border-main)',
            backgroundColor: 'var(--bg-card)',
            padding: '12px',
            display: 'flex',
            gap: '12px',
          }}
        >
          {/* Left Thumbnail Box */}
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            {thumbnailUrl ? (
              <img
                src={thumbnailUrl}
                alt="Layer preview"
                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
              />
            ) : (
              <ImageIcon size={24} color="var(--text-muted)" />
            )}
          </div>

          {/* Right Info & Structural Hierarchy */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.5px' }}>
              CURRENT NAME
            </span>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {item.originalName}
            </span>

            {/* Breadcrumb Context Path */}
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ color: 'var(--text-muted)' }}>
                {item.parentName ? `${item.parentName} / Context` : 'Root Canvas'}
              </span>

              {/* Children snippets */}
              {item.childrenSummary && item.childrenSummary.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginTop: '2px' }}>
                  {item.childrenSummary.slice(0, 3).map((child, cIdx) => (
                    <span key={cIdx} style={{ fontSize: '10px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {child.type.charAt(0) + child.type.slice(1).toLowerCase()} &middot; {child.characters ? `"${child.characters}"` : child.name}
                    </span>
                  ))}
                  {item.childrenSummary.length > 3 && (
                    <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>
                      +{item.childrenSummary.length - 3} more children
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Segmented Control Toggle: Rename manually | Suggest with AI */}
        <div
          style={{
            display: 'flex',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-subtle)',
            padding: '3px',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <button
            onClick={() => setActiveTab('manual')}
            style={{
              flex: 1,
              padding: '6px 10px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              backgroundColor: activeTab === 'manual' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'manual' ? 'var(--text-primary)' : 'var(--text-muted)',
              boxShadow: activeTab === 'manual' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            Rename manually
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            style={{
              flex: 1,
              padding: '6px 10px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              backgroundColor: activeTab === 'ai' ? '#FFFFFF' : 'transparent',
              color: activeTab === 'ai' ? 'var(--blue-primary)' : 'var(--text-muted)',
              boxShadow: activeTab === 'ai' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              transition: 'all 0.15s ease',
            }}
          >
            <Sparkles size={13} />
            Suggest with AI
          </button>
        </div>

        {/* Tab 1: AI Suggestions */}
        {activeTab === 'ai' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.4px' }}>
              AI SUGGESTIONS
            </span>

            {isLoadingAI ? (
              <div
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  borderRadius: 'var(--radius-card)',
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-main)',
                }}
              >
                <Loader2 size={20} color="var(--blue-primary)" className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Analyzing layer context with OpenRouter AI...
                </span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {suggestions.map((s, sIdx) => {
                  const isSelected = selectedSuggestionIndex === sIdx;

                  return (
                    <div
                      key={sIdx}
                      onClick={() => {
                        setSelectedSuggestionIndex(sIdx);
                        setManualInput(s.name);
                      }}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-card)',
                        border: isSelected ? '1.5px solid var(--blue-primary)' : '1px solid var(--border-main)',
                        backgroundColor: isSelected ? '#F0F7FF' : 'var(--bg-card)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        {/* Radio indicator */}
                        <div
                          style={{
                            width: '16px',
                            height: '16px',
                            borderRadius: '50%',
                            border: isSelected ? '5px solid var(--blue-primary)' : '1.5px solid var(--border-main)',
                            backgroundColor: '#FFFFFF',
                            boxSizing: 'border-box',
                            flexShrink: 0,
                          }}
                        />
                        <span
                          style={{
                            fontFamily: 'var(--font-family-mono)',
                            fontSize: '12px',
                            fontWeight: isSelected ? 600 : 500,
                            color: 'var(--text-primary)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {s.name}
                        </span>
                      </div>

                      {/* Best match / Alternative pill badge */}
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: '10px',
                          backgroundColor: s.type === 'best' ? '#E0F2FE' : '#F3F4F6',
                          color: s.type === 'best' ? '#0369A1' : '#6B7280',
                          flexShrink: 0,
                        }}
                      >
                        {s.type === 'best' ? 'Best match' : 'Alternative'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Checkbox: Remember this for similar names with Sleek Checkbox */}
            <div
              onClick={() => setRememberSimilar(!rememberSimilar)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '12px',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                marginTop: '4px',
                userSelect: 'none',
              }}
            >
              <div
                style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '4px',
                  border: rememberSimilar ? '1.5px solid var(--blue-primary)' : '1.5px solid #D1D5DB',
                  backgroundColor: rememberSimilar ? 'var(--blue-primary)' : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'all 0.15s ease',
                }}
              >
                {rememberSimilar && <Check size={11} strokeWidth={3} color="#FFFFFF" />}
              </div>
              <span style={{ fontWeight: 500 }}>Remember this for similar names</span>
            </div>

            {/* Privacy note */}
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0 0', lineHeight: 1.4 }}>
              Only this layer text and children are sent, never the whole file.
            </p>
          </div>
        )}

        {/* Tab 2: Rename Manually */}
        {activeTab === 'manual' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.4px' }}>
              CUSTOM NAME
            </span>

            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="e.g. Input/Password"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-card)',
                fontFamily: 'var(--font-family-mono)',
                fontSize: '13px',
                color: 'var(--text-primary)',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>
        )}
      </div>

      {/* 5. Sticky Bottom Action Buttons */}
      <div style={{ display: 'flex', gap: '8px', padding: '12px 16px', borderTop: '1px solid var(--border-main)', backgroundColor: 'var(--bg-app)' }}>
        <Button
          variant="secondary"
          style={{ flex: 1 }}
          onClick={onSkipItem}
        >
          Skip for now
        </Button>
        <Button
          style={{ flex: 1.5 }}
          onClick={handleApply}
        >
          Use selected name
        </Button>
      </div>
    </div>
  );
};
