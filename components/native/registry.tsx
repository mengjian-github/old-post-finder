import type { ComponentType } from "react";
import type { PageContent } from "@/lib/content";
import type { Route, SiteConfig } from "@/lib/site-config";
import HomePage from "./HomePage";
import TwitterSearchByDatePage from "./TwitterSearchByDatePage";
import OldTweetFinderPage from "./OldTweetFinderPage";
import PricingPage from "./PricingPage";
import ContactPage from "./ContactPage";
import PrivacyPage from "./PrivacyPage";
import TermsPage from "./TermsPage";
import CookiesPage from "./CookiesPage";
import RefundPage from "./RefundPage";
import SearchOperatorsPage from "./SearchOperatorsPage";

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/twitter-search-by-date/": TwitterSearchByDatePage,
  "/old-tweet-finder/": OldTweetFinderPage,
  "/pricing/": PricingPage,
  "/contact/": ContactPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
  "/cookies/": CookiesPage,
  "/refund/": RefundPage,
  "/searchers-want-the-full-list/": SearchOperatorsPage,
};
