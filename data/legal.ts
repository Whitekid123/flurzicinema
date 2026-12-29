export const legalDocuments = {
  privacy: {
    title: "Privacy",
    intro: "How browsing, search and saved titles work on Flurzi Cinema.",
    sections: [
      {
        title: "Browsing and search",
        body: "You can explore the collection without creating an account or entering payment details. Explore includes search terms and selected filters in the page address. They may appear in browser history or in a link you share.",
      },
      {
        title: "Your watchlist",
        body: "Flurzi Cinema saves title identifiers in this browser. Other people who use the same browser profile can see the list.",
      },
      {
        title: "External requests",
        body: "The server requests catalog information from The Movie Database (TMDB). Your browser requests posters and backdrops directly from image.tmdb.org. These requests share connection information, including your IP address, with the image service.",
      },
    ],
  },
  terms: {
    title: "Using Flurzi Cinema",
    intro: "Flurzi Cinema is a guide to movies and series.",
    sections: [
      {
        title: "What you can do",
        body: "Browse titles, compare ratings, check release dates and save a watchlist in your browser. The public guide offers no account registration, paid subscriptions or video playback.",
      },
      {
        title: "Availability",
        body: "The Movie Database supplies release and broadcast information. A listing here does not guarantee that a title is showing near you or available on a particular service.",
      },
      {
        title: "External links",
        body: "View on TMDB opens the original listing on a separate website. That site has its own terms and privacy information.",
      },
    ],
  },
  cookies: {
    title: "Cookies & local storage",
    intro: "Your watchlist uses browser local storage. It works without a sign-in cookie.",
    sections: [
      {
        title: "What the browser saves",
        body: "When you save a title, Flurzi Cinema adds its identifier to the flurzi-watchlist entry in local storage. This list stays in the current browser profile and does not sync across devices.",
      },
      {
        title: "Removing saved titles",
        body: "Choose Remove from watchlist on a saved title to remove it. Clearing site data in your browser settings removes the entire watchlist along with other data for this site.",
      },
      {
        title: "When storage is blocked",
        body: "If your browser prevents local storage, the list can stay in memory during your visit. Refreshing or closing the page can erase those changes.",
      },
    ],
  },
  copyright: {
    title: "Copyright & content",
    intro: "Where the movie and series information comes from.",
    sections: [
      {
        title: "Artwork and metadata",
        body: "The Movie Database (TMDB) supplies posters, backdrops, descriptions, release dates, ratings and weekly charts. Open a title on Movies or Series and select View on TMDB to see its source.",
      },
      {
        title: "Playback and reuse",
        body: "A catalog listing does not grant permission to stream, download or redistribute the film, series or artwork.",
      },
    ],
  },
};
