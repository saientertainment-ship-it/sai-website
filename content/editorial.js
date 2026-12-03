import { deskStories } from './desk-stories.js?v=1207a56';

export const categories = {
  worlds: { title: 'Worlds', description: 'Exploring the stories, characters, environments and imagined worlds that define video games.', topics: ['Storytelling', 'Lore', 'Characters', 'Worldbuilding', 'Art Direction', 'Environmental Storytelling', 'Mythology', 'Narrative Design', 'Adaptations'] },
  craft: { title: 'Craft', description: 'Behind the creative and technical processes that bring video games to life.', topics: ['Game Development', 'Game Design', 'Game Mechanics', 'Sound Design', 'Game Music', 'Animation', 'Concept Art', 'Technology', 'Game Engines', 'Creative Production', 'Independent Development'] },
  play: { title: 'Play', description: 'The latest developments, releases and experiences shaping the way we play.', topics: ['Game News', 'Game Releases', 'Trailers', 'Announcements', 'Updates', 'Game Events', 'Player Experience', 'Early Access', 'Gameplay Innovations'] },
  industry: { title: 'Industry', description: 'Understanding the business, strategies and institutions shaping the global video game industry.', topics: ['Game Studios', 'Publishers', 'Marketing', 'Business Strategy', 'Market Trends', 'Game Economics', 'Acquisitions', 'Intellectual Property', 'Distribution', 'Industry Events', 'Subscription Models', 'Independent Publishing'] },
  culture: { title: 'Culture', description: 'Exploring how games connect people, cultures, communities and everyday life.', topics: ['Gaming Communities', 'Gaming History', 'Cultural Representation', 'Player Psychology', 'Digital Friendships', 'Gaming Nostalgia', 'Accessibility', 'Online Behavior', 'Social Impact', 'Games as Art', 'Digital Culture'] }
};

// Published 3 December 2026 by the SAI Editorial Desk. Facts are attributed to the linked sources;
// Cover images are credited to their respective sources under each story.
export const articles = [
  {
    id: 'a-2026-001',
    slug: 'grand-theft-auto-vi-arrives',
    title: 'Grand Theft Auto VI arrives, thirteen years after V',
    subtitle: 'Rockstar’s Leonida opened on 19 November. The launch is being measured as an entertainment event, not only a game release.',
    summary: 'Grand Theft Auto VI launched on PlayStation 5 and Xbox Series X|S on 19 November 2026, after two delays and a record pre-order run.',
    author: 'SAI Editorial Desk',
    primaryCategory: 'play',
    relatedCategories: ['industry', 'worlds'],
    subcategories: ['Game Releases'],
    tags: ['Grand Theft Auto VI', 'Rockstar Games', 'Open world'],
    contentType: 'News',
    publishedAt: '2026-12-03',
    readingTime: 4,
    coverImage: "https://media-rockstargames-com.akamaized.net/tina-uploads/posts/39ak81277255o9/72074994d6364ad0de8872aa971fc47653f644ab.jpg",
    coverImageAlt: "Grand Theft Auto VI image from Rockstar’s launch gallery announcement",
    coverWidth: 3840,
    coverHeight: 2160,
    imageCredit: "Image: Rockstar Games",
    imageSource: "https://www.rockstargames.com/newswire/article/39ak81277255o9/explore-the-grand-theft-auto-vi-launch-gallery",
    body: [
      { heading: 'What Happened?', text: 'Rockstar Games released Grand Theft Auto VI on 19 November 2026 for PlayStation 5 and Xbox Series X|S. It is the eighth main entry in the series and the first since Grand Theft Auto V in 2013.\n\nThe game is set in Leonida, a fictional state modelled on Florida, and its Miami-inspired Vice City. It follows Jason Duval and Lucia Caminos, a couple pulled into a state-wide conspiracy after a robbery goes wrong. Lucia is the series’ first female protagonist who is not optional.\n\nRockstar first confirmed the project in February 2022 and formally revealed it on 5 December 2023. The release then moved twice before settling on its November date.' },
      { heading: 'Why It Matters.', text: 'Wikipedia’s summary of launch coverage reports 32.5 million copies sold before release and US$3.79 billion in day-one retail sales, which it describes as the biggest entertainment launch in history. It also lists a critics’ score of 99 on Metacritic.\n\nThose figures are reported, not audited by SAI, and early sales numbers are often revised. Even with that caution, the scale changes how the rest of the industry plans its calendar, its marketing and its expectations of what a single release can do.' },
      { heading: 'In Between.', text: 'Thirteen years sit between Grand Theft Auto V and VI: a full console generation, the rise of live-service games and one of the largest leaks the industry has seen, when unfinished footage spread in September 2022.\n\nAt launch the game is available only on consoles. What follows on other platforms, and how players live in Leonida once the first wave is over, is the part of this story still to be written.' }
    ],
    sources: [
      { label: 'Grand Theft Auto VI, Wikipedia', url: 'https://en.wikipedia.org/wiki/Grand_Theft_Auto_VI' },
      { label: 'Grand Theft Auto 6 is ready to roll, CBS News', url: 'https://www.cbsnews.com/news/grand-theft-auto-6-release-date-price-what-to-know/' }
    ],
    relatedArticles: ['the-game-awards-2026-nominees'],
    featured: true,
    publicationStatus: 'published'
  },
  {
    id: 'a-2026-002',
    slug: 'bilibili-gaming-win-worlds-2026',
    title: 'Bilibili Gaming win Worlds 2026 in Brooklyn',
    subtitle: 'BLG came back from a game down to beat Gen.G 3–1 and end the LCK’s four-year hold on the title.',
    summary: 'Bilibili Gaming beat Gen.G 3–1 at the Barclays Center on 14 November 2026 to win their first League of Legends World Championship.',
    author: 'SAI Editorial Desk',
    primaryCategory: 'culture',
    relatedCategories: ['play', 'industry'],
    subcategories: ['Gaming Communities'],
    tags: ['League of Legends', 'Esports', 'Worlds 2026', 'Bilibili Gaming', 'Gen.G'],
    contentType: 'News',
    publishedAt: '2026-12-03',
    readingTime: 3,
    coverImage: "https://static.invenglobal.com/upload/image/2026/11/16/r1794855099964826.jpeg",
    coverImageAlt: "Bilibili Gaming at the 2026 League of Legends Worlds final",
    coverWidth: 708,
    coverHeight: 398,
    imageCredit: "Image: Riot Games / Inven Global",
    imageSource: "https://www.invenglobal.com/articles/28661/bilibili-gaming-win-worlds-2026-beating-geng-3-1-in-the-final",
    body: [
      { heading: 'What Happened?', text: 'Bilibili Gaming (BLG), representing China’s LPL, won the 2026 League of Legends World Championship on 14 November at the Barclays Center in Brooklyn, New York. They lost the first game of the best-of-five final to Gen.G of Korea’s LCK, then won three in a row.\n\nBLG mid laner Zhuo “Knight” Ding was named Most Valuable Player. It is BLG’s first world title, two years after they lost the 2024 final.' },
      { heading: 'Why It Matters.', text: 'The result is the LPL’s first world title since 2021 and ends a run of four consecutive LCK championships from 2022 to 2025. Knight became the first Chinese mid laner to win Worlds, and BLG’s Park “Viper” Do-hyeon won his second title after his 2021 win with Edward Gaming.\n\nIt was also the first Worlds final held on the East Coast of the United States, and the first since 2021 not to feature T1.' },
      { heading: 'In Between.', text: 'A Chinese team beating a Korean team in an arena in New York, watched by viewers in many languages at once: the final is a small map of how competitive play moves across borders.\n\nThe broadcast ran with English, Chinese and Korean casting desks. The rivalry between leagues is the headline; the shared audience that forms around it is the culture.' }
    ],
    sources: [
      { label: '2026 League of Legends World Championship final, Wikipedia', url: 'https://en.wikipedia.org/wiki/2026_League_of_Legends_World_Championship_final' },
      { label: 'Bilibili Gaming win Worlds 2026, Inven Global', url: 'https://www.invenglobal.com/articles/28661/bilibili-gaming-win-worlds-2026-beating-geng-3-1-in-the-final' }
    ],
    relatedArticles: [],
    featured: false,
    publicationStatus: 'published'
  },
  {
    id: 'a-2026-003',
    slug: 'the-game-awards-2026-nominees',
    title: 'The Game Awards 2026: six games, one week to go',
    subtitle: 'Nominees were named on 17 November. Grand Theft Auto VI leads with eight nominations ahead of the 10 December show.',
    summary: 'The Game Awards announced its 2026 nominees on 17 November. The ceremony takes place on 10 December at the Peacock Theater in Los Angeles.',
    author: 'SAI Editorial Desk',
    primaryCategory: 'industry',
    relatedCategories: ['culture'],
    subcategories: ['Industry Events'],
    tags: ['The Game Awards', 'Game of the Year', 'Awards'],
    contentType: 'News',
    publishedAt: '2026-12-03',
    readingTime: 3,
    coverImage: "https://static.gameinformer.com/sites/default/files/styles/content_header_l/public/2026/11/17/327afc26/tga_keyart_2026.jpg.webp",
    coverImageAlt: "The Game Awards 2026 key art accompanying the nominees announcement",
    imageCredit: "Image: The Game Awards / Game Informer",
    imageSource: "https://gameinformer.com/2026/11/17/here-are-the-nominees-for-the-game-awards-2026",
    body: [
      { heading: 'What Happened?', text: 'The Game Awards announced its 2026 nominees on 17 November. The Game of the Year shortlist has six titles: 007 First Light (IO Interactive), Control Resonant (Remedy Entertainment), Grand Theft Auto VI (Rockstar Games), The Legend of Zelda: Ocarina of Time (Nintendo), Phantom Blade Zero (S-Game) and Resident Evil Requiem (Capcom).\n\nGrand Theft Auto VI leads all games with eight nominations. The show, hosted and produced by Geoff Keighley, takes place on 10 December at the Peacock Theater in Los Angeles.' },
      { heading: 'Why It Matters.', text: 'Nominees were chosen by a jury drawn from 160 media outlets, with specialist juries for categories such as accessibility and esports. Games released on or before 20 November were eligible, which brought Grand Theft Auto VI in by a single day.\n\nThis year the show will also stream on Disney+ and, for the first time, inside Roblox. Where an awards show is watched says as much about the industry as who wins.' },
      { heading: 'In Between.', text: 'The Game of the Year list sets a remake of a 1998 classic beside a game that launched three weeks before the ceremony. Between them sit new work from Remedy, Capcom, IO Interactive and the Chinese studio S-Game.\n\nWe will report the winners after the show. Until then, the shortlist itself is the clearest picture of what the medium chose to celebrate in 2026.' }
    ],
    sources: [
      { label: 'The Game Awards 2026, Wikipedia', url: 'https://en.wikipedia.org/wiki/The_Game_Awards_2026' },
      { label: 'The Game Awards 2026 nominees announced, Gematsu', url: 'https://www.gematsu.com/2026/11/the-game-awards-2026-nominees-announced' },
      { label: 'Here are the nominees for The Game Awards 2026, Game Informer', url: 'https://gameinformer.com/2026/11/17/here-are-the-nominees-for-the-game-awards-2026' }
    ],
    relatedArticles: ['grand-theft-auto-vi-arrives', 'ocarina-of-time-returns'],
    featured: false,
    publicationStatus: 'published'
  },
  {
    id: 'a-2026-004',
    slug: 'ocarina-of-time-returns',
    title: 'Ocarina of Time returns, and shares the top score with GTA VI',
    subtitle: 'Nintendo’s remake for Switch 2 arrived on 5 November. Its 1998 original and this month’s biggest launch now sit side by side.',
    summary: 'Nintendo released The Legend of Zelda: Ocarina of Time for Nintendo Switch 2 on 5 November 2026. It is nominated for Game of the Year.',
    author: 'SAI Editorial Desk',
    primaryCategory: 'worlds',
    relatedCategories: ['craft', 'culture'],
    subcategories: ['Worldbuilding'],
    tags: ['The Legend of Zelda', 'Nintendo', 'Remake', 'Nintendo Switch 2'],
    contentType: 'Analysis',
    publishedAt: '2026-12-03',
    readingTime: 3,
    coverImage: "https://assets.nintendo.com/image/upload/c_fill,w_1200/q_auto/f_auto/dpr_2.0/store/software/switch2/70010000130792/b7e880a0e35b13823754e660a362e6b56b5a9a16dcb74f54abc0a2a3142de940",
    coverImageAlt: "The Legend of Zelda: Ocarina of Time Nintendo Switch 2 edition artwork",
    coverWidth: 2400,
    coverHeight: 1350,
    imageCredit: "Image: Nintendo",
    imageSource: "https://www.nintendo.com/us/store/products/the-legend-of-zelda-ocarina-of-time-switch-2/",
    body: [
      { heading: 'What Happened?', text: 'Nintendo released The Legend of Zelda: Ocarina of Time for Nintendo Switch 2 on 5 November 2026, developed by Nintendo EPD. Wikipedia’s list of the year’s releases records a Metacritic score of 95 for the new version.\n\nThe game is one of six nominees for Game of the Year at The Game Awards on 10 December.' },
      { heading: 'Why It Matters.', text: 'The original Ocarina of Time, released in 1998, has long held the highest critics’ average on Metacritic, at 99. Grand Theft Auto VI has now matched that score, according to Wikipedia’s summary of its reception.\n\nA remake competing for the year’s top award raises a question the medium keeps returning to: how much of a world’s value lies in the original design, and how much in how it is rebuilt for each new generation of hardware.' },
      { heading: 'In Between.', text: 'Twenty-eight years separate the two versions of Hyrule. In that space, the original became a reference point for how 3D worlds are built and explored.\n\nThis month the oldest and newest entries in the record books share the same number. One returns to a world players already know; the other invents a new one. The worlds are different. The ambition to make a place feel real is the same.' }
    ],
    sources: [
      { label: '2026 in video games, Wikipedia', url: 'https://en.wikipedia.org/wiki/2026_in_video_games' },
      { label: 'The Game Awards 2026, Wikipedia', url: 'https://en.wikipedia.org/wiki/The_Game_Awards_2026' },
      { label: 'Grand Theft Auto VI, Wikipedia', url: 'https://en.wikipedia.org/wiki/Grand_Theft_Auto_VI' }
    ],
    relatedArticles: ['the-game-awards-2026-nominees'],
    featured: false,
    publicationStatus: 'published'
  },
  ...deskStories
];
export const issues = [];
export const storyMapEntries = [];
export const channels = [];
export const issueSections = ["Editor's Note", 'The Weekly Brief', 'Cover Story', 'Worlds', 'Behind the Craft', 'Industry Watch', 'Cultural Lens', 'Indie Spotlight', "What's Next"];
