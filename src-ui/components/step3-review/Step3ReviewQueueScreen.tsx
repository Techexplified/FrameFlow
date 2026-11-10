import React, { useState, useEffect, useRef } from 'react';
import { NeedsReviewProposal, NamingProfile, UIToPluginMessage } from '../../../src/shared/types';
import { ReviewQueueListView } from './ReviewQueueListView';
import { ReviewDetailView } from './ReviewDetailView';
import { OpenRouterService } from '../../services/openRouterService';

interface Step3ReviewQueueScreenProps {
  needsReview: NeedsReviewProposal[];
  activeProfile: NamingProfile;
  onBack: () => void;
  onCompleteReview: (updatedReviewItems: NeedsReviewProposal[]) => void;
  onSkipReview: () => void;
  onUpdateItems?: (items: NeedsReviewProposal[]) => void;
}

export const Step3ReviewQueueScreen: React.FC<Step3ReviewQueueScreenProps> = ({
  needsReview,
  activeProfile,
  onBack,
  onCompleteReview,
  onSkipReview,
  onUpdateItems,
}) => {
  const [items, setItems] = useState<NeedsReviewProposal[]>(needsReview);
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [checkedIds, setCheckedIds] = useState<Set<string>>(
    new Set(needsReview.map((n) => n.nodeId))
  );
  const [resolvedIds, setResolvedIds] = useState<Set<string>>(new Set());
  const [thumbnails, setThumbnails] = useState<Map<string, string>>(new Map());
  const [isLoadingAI, setIsLoadingAI] = useState<boolean>(false);
  const aiBatchFetchedRef = useRef<boolean>(false);

  // Sync if parent updates needsReview
  useEffect(() => {
    setItems(needsReview);
  }, [needsReview]);

  // Batch-fetch real AI suggestions on initial queue entry so queue list & detail view match
  useEffect(() => {
    if (aiBatchFetchedRef.current) return;

    const itemsNeedingAI = items.filter(
      (item) => !item.aiSuggestions || item.aiSuggestions.length === 0
    );

    if (itemsNeedingAI.length > 0) {
      aiBatchFetchedRef.current = true;
      setIsLoadingAI(true);

      OpenRouterService.batchGetSuggestions(itemsNeedingAI, activeProfile)
        .then((suggestionMap) => {
          setItems((prevItems) => {
            const updated = prevItems.map((item) => {
              const suggestions = suggestionMap.get(item.nodeId);
              if (suggestions && suggestions.length > 0) {
                const bestMatch = suggestions[0].name;
                return {
                  ...item,
                  suggestedName: item.isEdited ? item.suggestedName : bestMatch,
                  finalName: item.isEdited ? item.finalName : bestMatch,
                  aiSuggestions: suggestions,
                  source: 'ai' as const,
                };
              }
              return item;
            });
            onUpdateItems?.(updated);
            return updated;
          });
        })
        .finally(() => {
          setIsLoadingAI(false);
        });
    }
  }, [activeProfile]);

  // Listen for thumbnail updates from Figma
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const msg = event.data?.pluginMessage;
      if (msg && msg.type === 'LAYER_THUMBNAIL_READY') {
        setThumbnails((prev) => new Map(prev).set(msg.nodeId, msg.dataUrl));
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleToggleCheck = (nodeId: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const handleToggleCheckAll = () => {
    if (checkedIds.size === items.length) {
      setCheckedIds(new Set());
    } else {
      setCheckedIds(new Set(items.map((i) => i.nodeId)));
    }
  };

  const handleSelectForDetail = (index: number) => {
    setSelectedIndex(index);
    setViewMode('detail');

    const targetItem = items[index];
    if (targetItem) {
      // Highlight & zoom into layer on Figma canvas
      const msgHighlight: UIToPluginMessage = {
        type: 'HIGHLIGHT_NODE',
        nodeId: targetItem.nodeId,
      };
      parent.postMessage({ pluginMessage: msgHighlight }, '*');

      // Request live visual thumbnail if not cached
      if (!thumbnails.has(targetItem.nodeId)) {
        const msgThumbnail: UIToPluginMessage = {
          type: 'GET_LAYER_THUMBNAIL',
          nodeId: targetItem.nodeId,
        };
        parent.postMessage({ pluginMessage: msgThumbnail }, '*');
      }
    }
  };

  const handleUseName = (
    nodeId: string,
    chosenName: string,
    rememberForSimilar: boolean,
    isManual: boolean = false
  ) => {
    const targetItem = items.find((i) => i.nodeId === nodeId);
    const targetOriginal = targetItem?.originalName;

    const nextItems = items.map((item) => {
      // If this item was updated
      if (item.nodeId === nodeId) {
        return {
          ...item,
          suggestedName: chosenName,
          finalName: chosenName,
          source: isManual ? ('manual' as const) : ('ai' as const),
          isResolved: true,
          isEdited: isManual,
          status: 'approved' as const,
        };
      }
      // If "Remember for similar names" is checked, resolve structurally identical sibling frames
      if (rememberForSimilar && targetOriginal && item.originalName === targetOriginal) {
        return {
          ...item,
          suggestedName: chosenName,
          finalName: chosenName,
          source: isManual ? ('manual' as const) : ('ai' as const),
          isResolved: true,
          isEdited: isManual,
          status: 'approved' as const,
        };
      }
      return item;
    });

    setItems(nextItems);
    onUpdateItems?.(nextItems);

    setResolvedIds((prev) => {
      const next = new Set(prev);
      next.add(nodeId);
      if (rememberForSimilar && targetOriginal) {
        items.forEach((item) => {
          if (item.originalName === targetOriginal) {
            next.add(item.nodeId);
          }
        });
      }
      return next;
    });

    // Make sure resolved items stay checked
    setCheckedIds((prev) => new Set(prev).add(nodeId));

    // Return to the queue list
    setViewMode('list');
  };

  const handleSkipDetail = () => {
    if (selectedIndex < items.length - 1) {
      handleSelectForDetail(selectedIndex + 1);
    } else {
      setViewMode('list');
    }
  };

  const handleAcceptSelected = () => {
    // Only pass items that user chose to keep checked
    const approvedItems = items.map((item) => {
      if (checkedIds.has(item.nodeId)) {
        return {
          ...item,
          status: 'approved' as const,
        };
      }
      return {
        ...item,
        status: 'rejected' as const,
      };
    });

    onUpdateItems?.(approvedItems);
    onCompleteReview(approvedItems);
  };

  if (viewMode === 'detail' && items[selectedIndex]) {
    const currentItem = items[selectedIndex];
    return (
      <ReviewDetailView
        item={currentItem}
        index={selectedIndex}
        total={items.length}
        resolvedCount={resolvedIds.size}
        activeProfile={activeProfile}
        thumbnailUrl={thumbnails.get(currentItem.nodeId)}
        onBackToList={() => setViewMode('list')}
        onUseName={handleUseName}
        onSkipItem={handleSkipDetail}
        onPrevItem={selectedIndex > 0 ? () => handleSelectForDetail(selectedIndex - 1) : undefined}
        onNextItem={selectedIndex < items.length - 1 ? () => handleSelectForDetail(selectedIndex + 1) : undefined}
      />
    );
  }

  return (
    <ReviewQueueListView
      items={items}
      checkedIds={checkedIds}
      onToggleCheck={handleToggleCheck}
      onToggleCheckAll={handleToggleCheckAll}
      onSelectForDetail={handleSelectForDetail}
      onBack={onBack}
      onAcceptSelected={handleAcceptSelected}
      onSkipAll={onSkipReview}
      isLoadingAI={isLoadingAI}
    />
  );
};
