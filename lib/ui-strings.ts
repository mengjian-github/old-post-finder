// The words the site's own code writes, in every language the site serves.

const primary = {
  brand: "Old Post Finder",
  skipToContent: "Skip to the page",

  // Navigation and chrome
  navPrimary: "Primary",
  navGuides: "Guides",
  navMenu: "Menu",
  navClose: "Close menu",
  navOpen: "Open menu",
  homeLabel: "Old Post Finder home",
  footerHeading: "Old Post Finder",
  footerGroupsLabel: "Footer links",
  shipsiteCredit: "Built with ShipSite",

  // Tool field labels (match the tool specification)
  qbAccount: "Account (@handle)",
  qbAccountPlaceholder: "nasa or @nasa",
  qbKeywords: "Keywords",
  qbKeywordsPlaceholder: "wildfire",
  qbExactPhrase: "Exact phrase",
  qbExactPhrasePlaceholder: "drone spotted",
  qbExcludedWords: "Excluded words",
  qbExcludedWordsPlaceholder: "retraction",
  qbSince: "Since date",
  qbUntil: "Until date (inclusive)",
  qbDatePlaceholder: "YYYY-MM-DD",
  qbMinFaves: "Min faves",
  qbMinRetweets: "Min retweets",
  qbReplies: "Replies",
  qbRepliesAny: "Any",
  qbRepliesExclude: "Exclude replies",
  qbRepliesOnly: "Only replies",
  qbMedia: "Only posts with media",
  qbMediaAny: "Any",
  qbMediaOnly: "Posts with media",

  // Tool actions and states
  qbQueryLabel: "Your X search query",
  qbLinkLabel: "Ready-to-open link",
  qbCopy: "Copy query",
  qbCopied: "Query copied",
  qbCopyFailed: "Could not copy. Select the query and copy it.",
  qbOpenX: "Open search on X",
  qbOpenXHint: "Add a handle, keyword or date range to build the query",
  qbIdle: "Fill in a handle, keyword, phrase or date range to build your query.",
  qbReady: "Query ready. Copy it or open it on X.",
  qbReadyDates: "Since {since} through {untilInclusive} included.",
  qbReset: "Clear",
  qbSample: "Try a sample",
  qbSampleLabel: "Sample",
  qbSampleAccount: "nasa",
  qbSampleKeywords: "wildfire",
  qbSampleSince: "2025-06-01",
  qbSampleUntil: "2025-06-30",
  qbDateHint: "Both dates are inclusive. The end date is written as until: the next day.",
  qbMoreOptions: "More options",
  qbQueryPreviewNote: "Built in your browser. Nothing is sent until you open X.",
  qbBuild: "Build query",
  qbEmptyQuery: "Add a handle, keyword, phrase or date range first.",

  // Errors
  errEmpty: "Add a handle, keyword, phrase or date range first.",
  errDateOrder: "The end date is earlier than the start date. Swap the two dates.",
  errDateFormat: "Dates use YYYY-MM-DD, for example 2025-06-30.",
  errHandle: "That account handle cannot be read. Use letters, numbers and underscores.",
  errNumber: "Min faves and min retweets take whole numbers.",
  errYearRange: "Enter a first year and a last year between 2006 and 2200.",
  errYearOrder: "The last year is earlier than the first year. Swap the two years.",
  errYearSpan: "Keep the year range to 40 years or fewer per batch.",

  // Batch builder
  bbAccounts: "Accounts (@handle, one per line or comma-separated)",
  bbAccountsPlaceholder: "@acme, @usgs",
  bbFirstYear: "First year",
  bbLastYear: "Last year",
  bbYearPlaceholder: "2024",
  bbBuild: "Build rows",
  bbRowsLabel: "Batch rows",
  bbColumnsAccount: "Account",
  bbColumnsYear: "Year",
  bbColumnsQuery: "Query",
  bbColumnsLink: "Search link",
  bbSkipped: "Skipped",
  bbSkippedReason: "handle cannot be read",
  bbReady: "CSV ready: 1 row",
  bbReadyMany: "CSV ready: {count} rows",
  bbExportCsv: "Export CSV",
  bbIdle: "Add an account and a year range to build one row per account and year.",
  bbNeedAccounts: "Add at least one account handle and a year range.",
  bbCopy: "Copy",
  bbCopied: "Copied",
  bbSample: "Try a sample",
  bbSampleAccounts: "@acme, @usgs",
  bbSampleFirst: "2024",
  bbSampleLast: "2024",
  bbSingleTitle: "Single account and year",
  bbSingleAccount: "Account (@handle)",
  bbSingleYear: "Year",
  bbSingleAction: "Build link",
  bbSingleOpen: "Open on X",

  // Contact form
  contactEmailLabel: "Your email address",
  contactMessageLabel: "Your message",
  contactMessagePlaceholder: "What happened, and what you expected.",
  contactSubmit: "Send message",
  contactSending: "Sending…",
  contactSuccess: "Your message was stored and the owner will see it.",
  contactError: "Your message could not be sent. Please try again in a moment.",
  contactNeedEmail: "Add an email address so the owner can reply.",
  contactNeedMessage: "Write a message first.",

  // Pricing
  pricingMonthly: "Monthly",
  pricingYearly: "Yearly",
  pricingBillingLabel: "Billing period",
  checkoutPending: "Paid checkout is not open yet. The free builder works right now.",
  pricingFreeCta: "Open the free builder",
  pricingProCta: "Get Pro",
  pricingStudioCta: "Get Studio",
  pricingProYearlyCta: "Get Pro, billed yearly",
  pricingStudioYearlyCta: "Get Studio, billed yearly",
  pricingPassCta: "Buy the 7-Day Batch Pass",
  pricingPerMonth: "/mo",
  pricingBilledYearly: "billed {amount} yearly",
  pricingThen: "then {amount}/mo",
  pricingFirstMonth: "first month",
  pricingNewCustomers: "new customers only",
  pricingSave: "save {percent}%",
  pricingStart: "Start {plan}",
  pricingFreeAction: "Use the free builder",
  pricingRecommended: "Recommended",
  pricingPass: "One-time pass",
  pricingDays: "7 days",
  pricingClose: "Prices in USD. Cancel anytime from the billing portal.",

  // Legal and misc
  backToTool: "Build another query",
  lastChecked: "Last checked {date}",
  closingHeading: "Ready when you are",
  closingBody: "Build the query, copy the link, and open it on X in your own session.",
  legalContents: "On this page",
  faqHeading: "Questions",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

const translations: Record<string, Partial<UiStrings>> = {};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
