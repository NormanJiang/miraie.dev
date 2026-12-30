import manifest from "virtual:content";

export function localizedContent(kind, language) {
  return manifest[kind].map(
    ({ translations }) =>
      translations[language] || translations.en || translations.zh,
  );
}
