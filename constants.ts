

export const HERO_TEXT = {
  top: "MAKE IT",
  bottom: "OFFICIAL",
  subtitle: "OUR NEXT LIL CHAPTER ©"
};


export const NARRATIVE = [
  "Somewhere between date one and this exact second, something changed in me.",
  "I stopped asking if I liked you and started figuring out how to keep you around.",
  "I'm not asking for a chance anymore. You already gave me those, and you made each one count.",
  "Now I'm asking for the boring stuff. The good mornings. The ugly days. The plans we make and then cancel.",
  "I don't need some big movie moment. I just want the real thing, with you in it.",
  "So this isn't me asking for a date. It's me asking for usss."
];

export interface Milestone {
  id: number;
  title: string;
  category: string;
  year: string;
  description: string;
  image: string;
  imageSrcSet?: string;
  videoUrl?: string;
  primaryMedia?: 'image' | 'video';
  backgroundImage?: string;
  backgroundImageSrcSet?: string;
  images?: string[];
  isSpecial?: boolean;
}

export const MILESTONES: Milestone[] = [
  {
    id: 1,
    title: "THE FIRST HANGOUT",
    category: "Where it started",
    year: "Day 01",
    description: "I remember exactly what you were wearing. I remember thinking, 'Okay, I'm in trouble.' It was just supposed to be casual, but my brain didn't get the memo.",
    image: "https://picsum.photos/800/1000?random=1"
  },
  {
    id: 2,
    title: "THAT ONE TIME",
    category: "The Shift",
    year: "The Middle",
    description: "We were just talking, but I saw a side of you that you don't show everyone. That's the version of you I want to know better.",
    image: "https://picsum.photos/800/1000?random=2"
  },
  {
    id: 3,
    title: "CAPTURED MOMENTS",
    category: "Through my lens",
    year: "Lately",
    description: "I have these photos of you. Not because I'm obsessed (okay, maybe a little), but because you look happiest when you aren't trying. That's the version of you I want to know better.",
    image: "https://picsum.photos/800/1000?random=3"
  }
];

export const WHY_I_LIKE_YOU = [
  { id: 1, description: "You control my mood 😭 — and somehow it's always for the better." },
  { id: 2, description: "You make me really happy." },
  { id: 3, description: "I love the way you care for your parents." },
  { id: 4, description: "The way you respect them and work so hard for them." },
  { id: 5, description: "You acknowledge your parents' sacrifice and pay them back with your effort." },
  { id: 6, description: "You're effortlessly beautiful, love 🥰" },
  { id: 7, description: "You've got such a beautiful personality." },
  { id: 8, description: "You make me work hard in life — and even when I've got my problems, talking to you makes them all go away." },
  { id: 9, description: "I love the way you send me photos 😭 you just can't wait for me to see them." },
  { id: 10, description: "Babe, I love the way you introduced me to your friends and included me in your personal life." },
  { id: 11, description: "😭 No one had ever given me a nickname until you. Thank you so much, love." },
  { id: 12, description: "You're the kind of person who'd see a beggar on the street asking for food and hand over what's in your hand — even if you're hungry yourself — without a second thought." },
  { id: 13, description: "I feel like in the future we might be the perfect match 😭 You're the one with more Anger (Inside Out) and I'm the cool-headed one 😭😭 match made in heaven." },
  { id: 14, description: "Bae, I really love the way you dress — your makeup, your accessories, all just on point. Nothing ever repeats, and it's all so subtle." },
  { id: 15, description: "I love that we can be serious when we need to be, and then laugh like dickheads when we're doing bakchodi." },
  { id: 16, description: "I feel like you might be the only one who can match my energy anywhere." },
  { id: 17, description: "I'm really happy that you're not judging me without getting to know me properly." },
  { id: 18, description: "I love the fact that you're so responsible." },
  { id: 19, description: "And the fact that you know who to keep close and who not to." },
  { id: 20, description: "Honestly, your kindness really inspires me." },
  { id: 21, description: "You always have the best ideas." },
  { id: 22, description: "You accept me as I am." },
  { id: 23, description: "You make even the ordinary moments special." },
  { id: 24, description: "Love, I love the way you acknowledge all my efforts. I've been hurt and I just never show it — I put so much thought behind everything I do... like, what if I lose you? I really have that fear." },
  { id: 25, description: "Thank you so much for acknowledging me for who I am and truly accepting me." }
];

export const WHY_I_LIKE_YOU_CLOSING = "Love, I'm sorry if I keep ranting on. I just don't want to repeat myself or keep saying the same things — I want my reasons to be genuine, not something copied from AI. It's only the beginning. The more I get to know you and spend time with you, the more reasons you give me to love you. I've got so much more to discover about you. Love you lots, my cutie ❤️";

export interface Letter {
  id: number | string;
  title: string;
  date?: string;
  body: string;
  signature?: string;
}

export const LETTERS: Letter[] = [
  {
    id: 'sample-1',
    title: "For the days I don't say it enough",
    date: '2026-11-20',
    body:
      "I'm not great at saying these things out loud, so I'm putting them here instead.\n\n" +
      "I notice everything. The way you go quiet when you're thinking, the way you say my name when you're tired, the way you make an ordinary Tuesday feel like something I want to remember.\n\n" +
      "I don't know where this goes. I just know the days feel lighter with you in them. And I don't wanna be careful about saying that anymore.\n\n" +
      "So this is me, not being careful.",
    signature: 'Always, me.',
  },
  {
    id: 'sample-2',
    title: "For the days you don't feel like yourself",
    date: '2026-11-27',
    body:
      "On the days you're tired of being strong for everyone, you don't have to be strong for me.\n\n" +
      "You can be quiet. You can be a mess. You can tell me the same thing four times and I'll still listen like it's the first.\n\n" +
      "I fell for the version of you that laughs too loud and sends ten photos in a row. But I'm staying for the version that needs someone to just sit beside her and not ask questions.\n\n" +
      "If that's today, I'm already hereee.",
    signature: "Yours, if you'll have me.",
  },
];

export const FUTURE_MEMORIES = [
  {
    id: 1,
    title: "The 'Golden Hour' Shot",
    description: "Me taking a candid of you laughing at a terrible joke I made, with the sunset hitting your face perfectly. No filters needed."
  },
  {
    id: 2,
    title: "The Coffee Date",
    description: "A Sunday morning where we argue about which coffee shop is better. You win, obviously."
  },
  {
    id: 3,
    title: "The Blurry Night Out",
    description: "A low-quality photo of high-quality fun. Just us, somewhere in the city, realizing we don't want the night to end."
  },
  {
    id: 4,
    title: "The 'I Told You So' Look",
    description: "The face you make when you beat me at bowling/mini-golf/mariokart. I want to frame that victory."
  }
];

export const PLACES = [
  {
    id: 1,
    name: "The Late Night Diner",
    subtitle: "2:00 AM",
    description: "Pancakes, bad coffee, and conversations about the universe. The best dates happen when the world is asleep.",
    image: "https://images.unsplash.com/photo-1550966871-3ed3c6227685?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: 2,
    name: "The Art Museum",
    subtitle: "Culture Trip",
    description: "We walk around pretending to understand abstract art while secretly judging it. Then we find the one painting we actually like.",
    image: "https://images.unsplash.com/photo-1518998053901-5348d3969105?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: 3,
    name: "A Rooftop Somewhere",
    subtitle: "City Lights",
    description: "Just us, the skyline, and comfortable silence. Maybe a drink, maybe just the view. No agenda.",
    image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: 4,
    name: "The Sunset Drive",
    subtitle: "Windows Down",
    description: "No destination. Just a good playlist (I'll let you DJ) and the open road until the stars come out.",
    image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: 5,
    name: "The Live Gig",
    subtitle: "Loud & Close",
    description: "Sticky floors, cheap drinks, and music so loud we have to lean in close to talk.",
    image: "https://images.unsplash.com/photo-1514525253440-b393452e8d26?q=80&w=800&auto=format&fit=crop"
  }
];

export const TERMS_AND_CONDITIONS = [
  {
    title: "Clause 1: The Official Title",
    content: "From today, 'us' has a name. Boyfriend and girlfriend. I plan on using mine a looot."
  },
  {
    title: "Clause 2: The Good Days",
    content: "I get the good days. Road trips, playlists, 2 a.m. talks, and every plan we make at 11 p.m. and actually keep."
  },
  {
    title: "Clause 3: The Bad Days",
    content: "I also get the rough ones. You don't have to be okay around me. I'm not going anywhere."
  },
  {
    title: "Clause 4: Bad Jokes",
    content: "You agree to laugh at 30% of my bad jokes out of pity. The other 70% you are free to roll your eyes at."
  },
  {
    title: "Clause 5: Hoodie Theft Protocol",
    content: "If you get cold, my hoodie is legally yours. For good. I'm told this is how relationships work."
  },
  {
    title: "Clause 6: Spider Defense Pact",
    content: "I agree to be the designated spider remover. In return, you agree to handle any moths, because those things are unpredictable."
  },
  {
    title: "Clause 7: The Fry Tax",
    content: "I will order my own fries, but I acknowledge that 20% of them will inevitably end up on your plate. This is a non negotiable tax."
  },
  {
    title: "Clause 8: Aux Cord Veto",
    content: "You have full DJ privileges. However, I reserve the right to veto any track that sounds like a lawnmower or a sad whale."
  },
  {
    title: "Clause 9: The First To Know Rule",
    content: "You're the first person I want to tell about my day, good or bad. That's not changing."
  },
  {
    title: "Clause 10: No Expiry Date",
    content: "This one isn't a trial run. It gets renewed every morning, for as long as you'll have meeee."
  }
];

export const AUDIO_TRACKS = {
  HERO: {
    id: 'hero',
    url: 'https://assets.mixkit.co/music/preview/mixkit-dreaming-big-31.mp3', // Lofi / Chill
    title: 'The Beginning',
    vibe: 'Just a thought'
  },
  MILESTONES: {
    id: 'milestones',
    url: 'https://assets.mixkit.co/music/preview/mixkit-driving-ambition-32.mp3', // Sentimental Piano
    title: 'Our History',
    vibe: 'Nostalgic'
  },
  WHY_I_LIKE_YOU: {
    id: 'why-i-like-you',
    url: 'https://assets.mixkit.co/music/preview/mixkit-serene-view-443.mp3', // Soft/Sweet
    title: 'Just You',
    vibe: 'Appreciation'
  },
  FUTURE: {
    id: 'future',
    url: 'https://assets.mixkit.co/music/preview/mixkit-valley-sunset-127.mp3', // Dreamy Synth
    title: 'What Could Be',
    vibe: 'Dreaming'
  },
  PLACES: {
    id: 'places',
    url: 'https://assets.mixkit.co/music/preview/mixkit-going-higher-53.mp3', // Upbeat / Travel
    title: 'The Journey',
    vibe: 'Adventure'
  },
  PROPOSAL: {
    id: 'proposal',
    url: 'https://assets.mixkit.co/music/preview/mixkit-hazy-after-hours-132.mp3', // Cinematic Swell
    title: 'The Question',
    vibe: 'Just for you'
  }
};

export const UI_SFX = {
  HOVER: 'https://assets.mixkit.co/sfx/preview/mixkit-modern-click-box-check-1120.mp3', // Very short tick/pop
  CLICK: 'https://assets.mixkit.co/sfx/preview/mixkit-software-interface-back-2575.mp3', // Soft wooden/glass click
  CARD_SLIDE: 'https://assets.mixkit.co/sfx/preview/mixkit-paper-slide-1530.mp3', // Paper slide
  SIGNATURE: 'https://assets.mixkit.co/sfx/preview/mixkit-pencil-writing-on-paper-1988.mp3', // Scribble
  SUCCESS: 'https://assets.mixkit.co/sfx/preview/mixkit-magic-sweep-game-trophy-257.mp3', // Chime
  MODAL: 'https://assets.mixkit.co/sfx/preview/mixkit-air-woosh-1489.mp3' // Soft air whoosh
};
