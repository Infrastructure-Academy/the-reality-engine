import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { resolveStoryLocale, type StoryLocale } from "@/lib/storyLocale";

function browserTags(): string[] {
  if (typeof navigator === "undefined") return [];
  if (navigator.languages && navigator.languages.length > 0) return [...navigator.languages];
  return navigator.language ? [navigator.language] : [];
}

/** Interface language, then the browser list, decides which authored story is shown. */
export function useStoryLocale(): StoryLocale {
  const { lang } = useLanguage();
  const [tags] = useState(browserTags);
  return resolveStoryLocale(lang, tags);
}
