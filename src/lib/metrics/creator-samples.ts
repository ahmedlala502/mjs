import { PublishedSnapshot } from '@/lib/types/schema';

/**
 * Extract a sample of image-format deliverable thumbnails for a creator
 * from the published snapshot content. Non-video content is preferred so
 * the strip shows real photo deliverables (carousels, posts, stories).
 *
 * Used to enrich creator cards with a visual sample of the influencer's work.
 */
export function getCreatorSampleImages(
  snapshot: PublishedSnapshot | undefined | null,
  creatorId: string,
  limit = 4
): string[] {
  if (!snapshot?.content || !creatorId) return [];

  const isVideo = (item: { content_type?: string; platform?: string }) => {
    const type = (item.content_type || '').toLowerCase();
    const plat = (item.platform || '').toLowerCase();
    return type.includes('reel') || type.includes('video') || plat === 'tiktok' || plat === 'youtube';
  };

  const seen = new Set<string>();
  const images: string[] = [];

  for (const item of snapshot.content) {
    if (item.influencer_id !== creatorId) continue;
    if (isVideo(item)) continue;
    const thumb = item.thumbnail_url || item.media_url;
    if (!thumb || seen.has(thumb)) continue;
    seen.add(thumb);
    images.push(thumb);
    if (images.length >= limit) break;
  }

  return images;
}