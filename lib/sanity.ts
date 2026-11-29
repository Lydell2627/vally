
import { createClient } from 'next-sanity';
import imageUrlBuilder from '@sanity/image-url';

// Using the values from your environment variables
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '6gzyu3p8';
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2024-01-01';

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
});

const builder = imageUrlBuilder(client);

export const urlFor = (source: any) => {
  if (!source) return { url: () => '' };
  return builder.image(source);
};

// Detects Sanity write failures caused by a read-only (viewer) API token.
export const isSanityPermissionError = (error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes('insufficientPermissions') || message.toLowerCase().includes('insufficient permissions');
};

// Responsive image helpers — keep payloads small on phones.
export const IMAGE_WIDTHS = [480, 800, 1200, 1600];

export const imageUrl = (source: any, width = 1200, quality = 72) => {
  if (!source) return '';
  if (typeof source === 'string') return source;
  try {
    return (urlFor(source) as any).width(width).quality(quality).auto('format').url();
  } catch (e) {
    return '';
  }
};

export const imageSrcSet = (source: any, widths: number[] = IMAGE_WIDTHS, quality = 72) => {
  if (!source || typeof source === 'string') return undefined;
  const entries = widths
    .map((w) => {
      const url = imageUrl(source, w, quality);
      return url ? `${url} ${w}w` : null;
    })
    .filter(Boolean);
  return entries.length ? entries.join(', ') : undefined;
};

// Helper to get the URL for files (MP3s, PDFs, etc)
export const fileUrlFor = (source: any) => {
  if (!source || !source.asset || !source.asset._ref) return null;

  // Format: file-assetid-extension
  const [_file, id, extension] = source.asset._ref.split('-');
  return `https://cdn.sanity.io/files/${projectId}/${dataset}/${id}.${extension}`;
};
