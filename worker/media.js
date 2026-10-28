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
// Context for publishers AllSides has not rated, from a source we have read. It says nothing about a leaning.
export const notes = {
  'SVT Nyheter': {
    sv: 'SVT är ett public service-företag. Lagen om public service kräver att programverksamheten utövas opartiskt och sakligt (2 kap. 5 §).',
    en: 'SVT is a Swedish public service company. The Public Service Act requires its programming to be impartial and factual (chapter 2, section 5).',
    url: 'https://data.riksdagen.se/dokument/sfs-2025-986.text',
    label: { sv: 'Lag (2025:986) om public service', en: 'Public Service Act, SFS 2025:986 (Swedish)' }
  }
};
export const methodology = 'https://www.allsides.com/about/media-bias-rating-methods';
