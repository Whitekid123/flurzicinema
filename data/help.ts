export const helpTopics = [
  { name: "Movies & series", description: "Explore titles, weekly charts and release dates." },
  { name: "Watchlist", description: "Save titles and find them again in this browser." },
  { name: "Troubleshooting", description: "Missing posters, search results and keyboard controls." },
] as const;

type HelpArticle = {
  id: string;
  category: typeof helpTopics[number]["name"];
  title: string;
  body: string;
  href: string;
  link: string;
};

export const helpArticles: HelpArticle[] = [
  {
    id: "discover", category: "Movies & series",
    title: "How do I find a movie or series?",
    body: "Open Explore to search the current selection. Narrow the results by genre, release year or format. Choose a title to read its synopsis.",
    href: "/explore", link: "Explore titles",
  },
  {
    id: "trending", category: "Movies & series",
    title: "Where do the weekly rankings and ratings come from?",
    body: "Trending This Week follows The Movie Database (TMDB) charts. Movies and series have separate rankings. The star score is the average TMDB user rating out of ten.",
    href: "/movies", link: "See trending movies",
  },
  {
    id: "release", category: "Movies & series",
    title: "Is a new release playing near me?",
    body: "TMDB supplies release dates and theater listings. Dates vary by country. Check your local cinema for its schedule and ticket availability.",
    href: "/premieres", link: "Browse upcoming releases",
  },
  {
    id: "playback", category: "Movies & series",
    title: "Can I watch or download a title?",
    body: "Flurzi Cinema lets you browse movies and series without an account or payment. Full-length streaming, video downloads and subscriptions are unavailable here.",
    href: "/series", link: "Browse series",
  },
  {
    id: "save", category: "Watchlist",
    title: "How do I save or remove a title?",
    body: "Open a title in Explore and choose Add to watchlist. To undo a save, open the title again and choose Remove from watchlist.",
    href: "/explore", link: "Explore titles",
  },
  {
    id: "saved", category: "Watchlist",
    title: "Where can I find my watchlist?",
    body: "Open Explore and choose Saved stories to see your saved titles in the current collection. Reset any other filters if a title is missing.",
    href: "/explore?saved=1", link: "Open my watchlist",
  },
  {
    id: "storage", category: "Watchlist",
    title: "Why is my watchlist empty on another device?",
    body: "Your saves stay in the browser where you made them. Switch back to the same browser and profile. Clearing site data removes the list. If storage is blocked, saves may disappear when you refresh.",
    href: "/legal/cookies", link: "How browser storage works",
  },
  {
    id: "images", category: "Troubleshooting",
    title: "Why is a poster missing?",
    body: "You can still open a title when its artwork is unavailable. Check your connection and reload the page. Some titles have no poster on TMDB.",
    href: "/legal/copyright", link: "About artwork and credits",
  },
  {
    id: "search", category: "Troubleshooting",
    title: "Why does my search show no results?",
    body: "Choose Reset filters and try a shorter title. Explore searches the current collection, so a movie or series outside that selection may be missing.",
    href: "/explore", link: "Start a new search",
  },
  {
    id: "keyboard", category: "Troubleshooting",
    title: "How do I browse with a keyboard?",
    body: "On Movies or Series, press Tab to reach a poster. Use the left and right arrow keys to move along its row. Press Enter to see details and Escape to close them.",
    href: "/movies", link: "Browse movies",
  },
];
