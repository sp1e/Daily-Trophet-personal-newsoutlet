// Publisher-level context, not a rating of individual articles or factual reliability.
// Verified from the linked AllSides profiles on 2026-10-09. US political scale.
export const profiles = {
  Reuters: { leaning: 'center', confidence: 'high', url: 'https://www.allsides.com/news-source/reuters-media-bias' },
  AP: { leaning: 'lean-left', scope: 'us-politics', url: 'https://www.allsides.com/news-source/associated-press-media-bias' },
  'Associated Press': { leaning: 'lean-left', scope: 'us-politics', url: 'https://www.allsides.com/news-source/associated-press-media-bias' },
  'BBC News': { leaning: 'center', url: 'https://www.allsides.com/news-source/bbc-news-media-bias' },
  'The New York Times': { leaning: 'lean-left', url: 'https://www.allsides.com/news-source/new-york-times-news-media-bias' },
  'Al Jazeera': { leaning: 'lean-left', confidence: 'low', url: 'https://www.allsides.com/news-source/al-jazeera-media-bias' },
  'The Guardian': { leaning: 'left', confidence: 'low', url: 'https://www.allsides.com/news-source/guardian-media-bias' },
  'Financial Times': { leaning: 'center', url: 'https://www.allsides.com/news-source/financial-times-media-bias' }
};
export const profileChecked = '2026-10-09';
export const methodology = 'https://www.allsides.com/about/media-bias-rating-methods';
