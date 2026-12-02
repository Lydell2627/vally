import type { Metadata } from 'next';
import HomeClient from '../components/HomeClient';
import { WHY_I_LIKE_YOU, WHY_I_LIKE_YOU_CLOSING } from '../constants';
import { client, fileUrlFor, imageUrl, imageSrcSet, urlFor } from '../lib/sanity';

export const revalidate = 60;

const QUERY = `{
  "hero": *[_type == "hero"][0],
  "narrative": *[_type == "narrative"][0].texts,
  "milestones": *[_type == "milestone"] | order(order asc, year asc),
  "whyILikeYou": *[_type == "reason"] | order(order asc),
  "futureMemories": *[_type == "futureMemory"] | order(order asc),
  "futureGallery": *[_type == "futureGallery"] | order(order asc),
  "places": *[_type == "place"] | order(order asc),
  "terms": *[_type == "term"] | order(order asc),
  "letters": *[_type == "letter"] | order(order asc),
  "lettersIntro": *[_type == "lettersIntro"][0],
  "audioTracks": *[_type == "audioTrack"],
  "metrics": *[_type == "metrics"][0] { reactionImages, reactionSounds }
}`;

const OG_FALLBACK = {
  title: 'Vally: Make It Official',
  description: "We've had the dates. Now I want allll of it.",
};

export async function generateMetadata(): Promise<Metadata> {
  let ogImage: string | undefined;

  try {
    const source = await client.fetch(`*[_type == "place" && defined(image)][0].image`);
    if (source) {
      ogImage = (urlFor(source) as any).width(1200).height(630).fit('crop').quality(75).auto('format').url();
    }
  } catch (error) {
    console.warn('OG image fetch failed', error);
  }

  return {
    title: OG_FALLBACK.title,
    description: OG_FALLBACK.description,
    openGraph: {
      title: OG_FALLBACK.title,
      description: OG_FALLBACK.description,
      type: 'website',
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: OG_FALLBACK.title,
      description: OG_FALLBACK.description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

async function getContent() {
  try {
    const data = await client.fetch(QUERY);
    if (!data) return { cmsData: null, audioConfig: undefined };

    // Audio tracks — background & reel. Prefer an external high-quality
    // source (320kbps / WAV) over the uploaded file when one is provided.
    const config: any = {};
    data.audioTracks?.forEach((track: any) => {
      const url = track.url || (track.file ? fileUrlFor(track.file) : undefined);
      if (url && track.role) {
        if (track.role === 'background') {
          config.backgroundUrl = url;
          if (track.volume != null) config.backgroundVolume = track.volume;
        } else if (track.role === 'reel') {
          config.reelUrl = url;
          if (track.volume != null) config.reelVolume = track.volume;
        }
      }
    });

    const cmsData = {
      hero: data.hero
        ? {
            top: data.hero.top || data.hero.title,
            bottom: data.hero.bottom,
            subtitle: data.hero.subtitle,
          }
        : null,
      narrative: data.narrative,
      milestones: data.milestones?.map((m: any) => {
        const resolvedVideo = m.video ? fileUrlFor(m.video) : m.videoUrl || '';
        const hasImage = !!m.image;
        const hasVideo = !!resolvedVideo;
        const preference = m.primaryMedia;

        const primaryMedia: 'image' | 'video' =
          preference === 'video'
            ? (hasVideo ? 'video' : 'image')
            : preference === 'image'
              ? (hasImage ? 'image' : 'video')
              : (hasImage ? 'image' : 'video');

        return {
          ...m,
          image: imageUrl(m.image, 1200, 72),
          imageSrcSet: imageSrcSet(m.image),
          videoUrl: resolvedVideo,
          primaryMedia,
          backgroundImage: imageUrl(m.backgroundImage, 1600, 68),
          backgroundImageSrcSet: imageSrcSet(m.backgroundImage, [640, 1080, 1600], 68),
          images: m.images?.map((img: any) => imageUrl(img, 1200, 72)) || [],
        };
      }),
      // Use the CMS list once it's substantially filled; otherwise the
      // hand-written list in constants.ts is the source of truth.
      whyILikeYou: (data.whyILikeYou?.length || 0) >= 10
        ? data.whyILikeYou.map((r: any) => ({
            ...r,
            description: r.text || r.description,
          }))
        : WHY_I_LIKE_YOU,
      whyClosing: WHY_I_LIKE_YOU_CLOSING,
      futureMemories: data.futureMemories?.map((fm: any) => ({
        ...fm,
        image: imageUrl(fm.image, 1600, 72),
        imageSrcSet: imageSrcSet(fm.image, [800, 1200, 1600], 72),
      })),
      futureGallery: data.futureGallery?.map((fg: any) => ({
        ...fg,
        image: imageUrl(fg.image, 900, 72),
        imageSrcSet: imageSrcSet(fg.image, [480, 800, 1200], 72),
        images: fg.images?.map((img: any) => imageUrl(img, 1600, 72)) || [],
      })),
      places: data.places?.map((p: any) => ({
        ...p,
        image: imageUrl(p.image, 1600, 70),
        imageSrcSet: imageSrcSet(p.image, [640, 1080, 1600, 1920], 70),
      })),
      terms: data.terms?.map((t: any) => ({
        ...t,
        content: t.content || t.description,
      })),
      letters: (data.letters || []).map((l: any) => ({
        id: l._id,
        title: l.title,
        date: l.date,
        body: l.body,
        signature: l.signature,
      })),
      lettersIntro: data.lettersIntro
        ? {
            eyebrow: data.lettersIntro.eyebrow,
            title: data.lettersIntro.title,
            subtitle: data.lettersIntro.subtitle,
          }
        : null,
      metrics: {
        reactionImages: data.metrics?.reactionImages?.map((img: any) => imageUrl(img, 800, 72)) || [],
        reactionSounds: data.metrics?.reactionSounds?.map((snd: any) => fileUrlFor(snd)).filter(Boolean) || [],
      },
    };

    return {
      cmsData,
      audioConfig: Object.keys(config).length > 0 ? config : undefined,
    };
  } catch (error) {
    console.warn('Sanity fetch failed, falling back to local constants.', error);
    return { cmsData: null, audioConfig: undefined };
  }
}

export default async function Home() {
  const { cmsData, audioConfig } = await getContent();
  return <HomeClient cmsData={cmsData} audioConfig={audioConfig} />;
}
