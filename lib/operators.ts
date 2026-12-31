// The site's reference of X (Twitter) search operators.
// Every example is a complete query that can be pasted into X search, loaded
// into the query builder, and checked against a live result.

export type OperatorGroupId = "accounts" | "dates" | "engagement" | "media" | "words";

export type SearchOperator = {
  id: string;
  group: OperatorGroupId;
  /** The operator token as it is written in the query. */
  token: string;
  /** How to write it, with a placeholder where a value goes. */
  syntax: string;
  /** What it keeps in, or keeps out of, the result. */
  filters: string;
  /** A complete query the visitor can run on X as-is. */
  example: string;
  /** Extra check to look for in the real result. */
  check?: string;
};

export const OPERATOR_GROUP_TITLES: Record<OperatorGroupId, string> = {
  accounts: "Accounts: from:, to: and @",
  dates: "Dates: since: and until: in UTC",
  engagement: "Engagement: min_faves and min_retweets",
  media: "Media and replies: filter:links, filter:media, filter:replies",
  words: "Words and language",
};

export const SEARCH_OPERATORS: SearchOperator[] = [
  {
    id: "from",
    group: "accounts",
    token: "from:",
    syntax: "from:handle",
    filters: "Only posts written by that account.",
    example: "from:nasa launch",
    check: "Every result carries the @nasa name above the text.",
  },
  {
    id: "to",
    group: "accounts",
    token: "to:",
    syntax: "to:handle",
    filters: "Only posts that reply to that account.",
    example: "to:nasa launch",
    check: "The account sits under the reply arrow on every result.",
  },
  {
    id: "at",
    group: "accounts",
    token: "@",
    syntax: "@handle",
    filters: "Posts that mention the account, at the start or anywhere in the text.",
    example: "@nasa launch",
  },
  {
    id: "since",
    group: "dates",
    token: "since:",
    syntax: "since:YYYY-MM-DD",
    filters: "Posts published on or after that UTC day.",
    example: "wildfire since:2025-06-01",
    check: "The oldest result is dated 1 June 2025 or later.",
  },
  {
    id: "until",
    group: "dates",
    token: "until:",
    syntax: "until:YYYY-MM-DD",
    filters: "Posts published before that UTC day, so the day before is the last one included.",
    example: "wildfire since:2025-06-01 until:2025-07-01",
    check: "Nothing carries a date of 1 July 2025 or later.",
  },
  {
    id: "min-faves",
    group: "engagement",
    token: "min_faves:",
    syntax: "min_faves:N",
    filters: "Posts with at least N likes.",
    example: "wildfire min_faves:500",
    check: "No result shows fewer than 500 likes.",
  },
  {
    id: "min-retweets",
    group: "engagement",
    token: "min_retweets:",
    syntax: "min_retweets:N",
    filters: "Posts with at least N reposts.",
    example: "wildfire min_retweets:100",
    check: "No result shows fewer than 100 reposts.",
  },
  {
    id: "filter-links",
    group: "media",
    token: "filter:links",
    syntax: "filter:links",
    filters: "Posts that contain a link.",
    example: "wildfire filter:links",
    check: "Every result shows a card or a t.co link.",
  },
  {
    id: "filter-media",
    group: "media",
    token: "filter:media",
    syntax: "filter:media",
    filters: "Posts with a photo or a video.",
    example: "wildfire filter:media",
    check: "Every result opens on an image or video.",
  },
  {
    id: "filter-replies",
    group: "media",
    token: "filter:replies",
    syntax: "filter:replies",
    filters: "Only replies, with the reply arrow shown on each post.",
    example: "from:nasa filter:replies",
  },
  {
    id: "minus-filter-replies",
    group: "media",
    token: "-filter:replies",
    syntax: "-filter:replies",
    filters: "Drops replies and keeps only posts that start a conversation.",
    example: "from:nasa -filter:replies",
    check: "No result in the list shows a reply arrow.",
  },
  {
    id: "phrase",
    group: "words",
    token: "\"\"",
    syntax: "\"two words\"",
    filters: "Posts with those words next to each other in that order.",
    example: "\"drone spotted\" wildfire",
    check: "The phrase is highlighted in the result text.",
  },
  {
    id: "or",
    group: "words",
    token: "OR",
    syntax: "term OR term",
    filters: "Posts with either term; OR must be capitals.",
    example: "wildfire OR smoke california",
  },
  {
    id: "minus",
    group: "words",
    token: "-",
    syntax: "-word",
    filters: "Removes posts that contain that word.",
    example: "wildfire -retraction",
    check: "No result in the list contains the dropped word.",
  },
  {
    id: "hashtag",
    group: "words",
    token: "#",
    syntax: "#topic",
    filters: "Posts carrying that hashtag.",
    example: "#wildfire smoke",
  },
  {
    id: "url",
    group: "words",
    token: "url:",
    syntax: "url:domain.com",
    filters: "Posts that link to that domain.",
    example: "wildfire url:noaa.gov",
    check: "Every result links out to noaa.gov.",
  },
  {
    id: "lang",
    group: "words",
    token: "lang:",
    syntax: "lang:en",
    filters: "Posts written in that language code.",
    example: "wildfire lang:en",
  },
  {
    id: "filter-images",
    group: "media",
    token: "filter:images",
    syntax: "filter:images",
    filters: "Posts with at least one image.",
    example: "wildfire filter:images",
    check: "Every result shows a photo, not a video player.",
  },
  {
    id: "filter-videos",
    group: "media",
    token: "filter:videos",
    syntax: "filter:videos",
    filters: "Posts with a video.",
    example: "wildfire filter:videos",
    check: "Every result shows a video player.",
  },
  {
    id: "filter-native-video",
    group: "media",
    token: "filter:native_video",
    syntax: "filter:native_video",
    filters: "Posts with a video uploaded to X itself, not an embedded player.",
    example: "wildfire filter:native_video",
  },
  {
    id: "filter-verified",
    group: "accounts",
    token: "filter:verified",
    syntax: "filter:verified",
    filters: "Posts written by verified accounts.",
    example: "wildfire filter:verified",
    check: "Every result shows a verified badge by the name.",
  },
  {
    id: "near",
    group: "words",
    token: "near:",
    syntax: "near:place",
    filters: "Posts geotagged near that place.",
    example: "wildfire near:Los Angeles",
  },
  {
    id: "within",
    group: "words",
    token: "within:",
    syntax: "within:50mi",
    filters: "Narrows near: to a distance, in mi or km.",
    example: "wildfire near:Los Angeles within:50mi",
    check: "Each result shows a place name beside the date.",
  },
  {
    id: "geocode",
    group: "words",
    token: "geocode:",
    syntax: "geocode:lat,lon,radius",
    filters: "A circle drawn from coordinates instead of a place name.",
    example: "wildfire geocode:34.05,-118.24,50km",
  },
];

/** The list of operators a group section explains in depth. */
export function operatorsInGroup(group: OperatorGroupId): SearchOperator[] {
  return SEARCH_OPERATORS.filter((op) => op.group === group);
}

/** A link to X search that runs this exact query. */
export function verifyHref(example: string): string {
  return "https://x.com/search?q=" + encodeURIComponent(example);
}

/** A link to the query builder on this page that loads and builds this query. */
export function rebuildHref(example: string): string {
  return "/searchers-want-the-full-list/?q=" + encodeURIComponent(example) + "&run=1#tool";
}
