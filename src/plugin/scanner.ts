import { LayerMetadata, ChildLayerSummary, CanvasCounts, ScanScope } from '../shared/types';

/**
 * Scans layers based on the requested scope, with options to exclude locked and chosen canvas areas
 */
export async function scanLayers(
  scope: ScanScope = 'selection',
  excludeLocked: boolean = true,
  excludeAreaIds: string[] = []
): Promise<LayerMetadata[]> {
  const excludedSet = new Set(excludeAreaIds);
  const nodesToScan: SceneNode[] = [];
  const visitedNodeIds = new Set<string>();

  const isExcluded = (node: SceneNode): boolean => {
    // Check if node is explicitly excluded
    if (excludedSet.has(node.id)) return true;

    // Check if any ancestor is in excluded area
    let current: BaseNode | null = node.parent;
    while (current && current.type !== 'PAGE' && current.type !== 'DOCUMENT') {
      if (excludedSet.has(current.id)) return true;
      current = current.parent;
    }

    // Check locked status
    if (excludeLocked && 'locked' in node && node.locked) {
      return true;
    }

    return false;
  };

  const addNode = (node: SceneNode) => {
    if (!visitedNodeIds.has(node.id) && !isExcluded(node)) {
      visitedNodeIds.add(node.id);
      nodesToScan.push(node);
    }
  };

  switch (scope) {
    case 'selection': {
      const selected = figma.currentPage ? figma.currentPage.selection : [];
      for (const node of selected) {
        addNode(node);
        if ('findAll' in node) {
          try {
            const childNodes = (node as ChildrenMixin).findAll(() => true);
            for (const child of childNodes) {
              addNode(child);
            }
          } catch {}
        }
      }
      break;
    }
    case 'page': {
      if (figma.currentPage) {
        try {
          const allPageNodes = figma.currentPage.findAll(() => true);
          for (const node of allPageNodes) {
            addNode(node);
          }
        } catch {
          for (const node of figma.currentPage.children) {
            addNode(node);
          }
        }
      }
      break;
    }
    case 'file': {
      for (const page of figma.root.children) {
        try {
          if (typeof page.loadAsync === 'function') {
            await page.loadAsync();
          }
          const pageNodes = page.findAll(() => true);
          for (const node of pageNodes) {
            addNode(node);
          }
        } catch {
          try {
            for (const node of page.children) {
              addNode(node);
            }
          } catch {}
        }
      }
      break;
    }
  }

  return nodesToScan.map((node) => extractLayerMetadata(node));
}

/**
 * Computes layer counts and locked layer counts dynamically from the Figma document
 */
export async function getCanvasCounts(): Promise<CanvasCounts> {
  try {
    const selection = figma.currentPage ? figma.currentPage.selection : [];

    // 1. Calculate selection total layers and locked count
    let totalInSelection = selection.length;
    let lockedInSelection = 0;
    for (const node of selection) {
      if ('locked' in node && node.locked) {
        lockedInSelection++;
      }
      if ('findAll' in node) {
        try {
          const nested = (node as ChildrenMixin).findAll(() => true);
          totalInSelection += nested.length;
          lockedInSelection += nested.filter((n) => 'locked' in n && n.locked).length;
        } catch {}
      }
    }

    // 2. Calculate current page counts
    let pageTotalCount = 0;
    let lockedOnPage = 0;
    if (figma.currentPage) {
      try {
        const pageNodes = figma.currentPage.findAll(() => true);
        pageTotalCount = pageNodes.length;
        lockedOnPage = pageNodes.filter((n) => 'locked' in n && n.locked).length;
      } catch {
        try {
          const ch = figma.currentPage.children || [];
          pageTotalCount = ch.length;
          lockedOnPage = ch.filter((n) => 'locked' in n && n.locked).length;
        } catch {}
      }
    }

    // 3. Calculate file counts
    let totalFileNodes = 0;
    let lockedInFile = 0;
    try {
      for (const page of figma.root.children) {
        if (figma.currentPage && page.id === figma.currentPage.id) {
          totalFileNodes += pageTotalCount;
          lockedInFile += lockedOnPage;
        } else {
          try {
            if (typeof page.loadAsync === 'function') {
              await page.loadAsync();
            }
            const pNodes = page.findAll(() => true);
            totalFileNodes += pNodes.length;
            lockedInFile += pNodes.filter((n) => 'locked' in n && n.locked).length;
          } catch {
            try {
              const ch = page.children || [];
              totalFileNodes += ch.length;
              lockedInFile += ch.filter((n) => 'locked' in n && n.locked).length;
            } catch {
              totalFileNodes += 1;
            }
          }
        }
      }
    } catch {}

    const safePageCount = Math.max(pageTotalCount, figma.currentPage?.children?.length || 0);
    const safeFileCount = Math.max(totalFileNodes, safePageCount);

    return {
      selection: totalInSelection,
      page: safePageCount,
      file: safeFileCount,
      lockedCount: lockedOnPage,
      lockedByScope: {
        selection: lockedInSelection,
        page: lockedOnPage,
        file: Math.max(lockedInFile, lockedOnPage),
      },
    };
  } catch (err) {
    console.error('getCanvasCounts fallback due to error:', err);
    return {
      selection: figma.currentPage?.selection?.length || 0,
      page: figma.currentPage?.children?.length || 0,
      file: figma.currentPage?.children?.length || 0,
      lockedCount: 0,
      lockedByScope: {
        selection: 0,
        page: 0,
        file: 0,
      },
    };
  }
}

export async function countNodesInAreas(areaIds: string[]): Promise<number> {
  let count = 0;
  for (const id of areaIds) {
    const node = await figma.getNodeByIdAsync(id);
    if (node && !node.removed) {
      count++;
      if ('findAll' in node) {
        try {
          count += (node as ChildrenMixin).findAll(() => true).length;
        } catch {}
      }
    }
  }
  return count;
}

export function extractLayerMetadata(node: SceneNode): LayerMetadata {
  const metadata: LayerMetadata = {
    id: node.id,
    name: node.name,
    type: node.type,
    isLocked: 'locked' in node ? node.locked : false,
    width: 'width' in node ? Math.round(node.width) : undefined,
    height: 'height' in node ? Math.round(node.height) : undefined,
  };

  if (node.parent && node.parent.type !== 'PAGE' && node.parent.type !== 'DOCUMENT') {
    metadata.parentId = node.parent.id;
    metadata.parentName = node.parent.name;
  }

  if ('children' in node && Array.isArray(node.children)) {
    metadata.children = node.children.map((child: SceneNode): ChildLayerSummary => ({
      id: child.id,
      name: child.name,
      type: child.type,
      characters: child.type === 'TEXT' && 'characters' in child ? (child as TextNode).characters : undefined,
    }));
  }

  return metadata;
}
