import { LayerMetadata, ChildLayerSummary } from '../shared/types';

/**
 * Scans selected Figma layers and collects metadata for the naming engine
 */
export function scanSelection(): LayerMetadata[] {
  const selection = figma.currentPage.selection;
  return selection.map((node) => extractLayerMetadata(node));
}

export function extractLayerMetadata(node: SceneNode): LayerMetadata {
  const metadata: LayerMetadata = {
    id: node.id,
    name: node.name,
    type: node.type,
    width: 'width' in node ? Math.round(node.width) : undefined,
    height: 'height' in node ? Math.round(node.height) : undefined,
  };

  if (node.parent && node.parent.type !== 'PAGE' && node.parent.type !== 'DOCUMENT') {
    metadata.parentId = node.parent.id;
    metadata.parentName = node.parent.name;
  }

  // Extract immediate children if node is a container
  if ('children' in node && Array.isArray(node.children)) {
    metadata.children = node.children.map((child: SceneNode): ChildLayerSummary => ({
      id: child.id,
      name: child.name,
      type: child.type,
    }));
  }

  return metadata;
}
