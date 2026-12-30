// Explicit preferences take priority. Otherwise use the browser's primary language,
// which normally follows the user's system/browser language settings.
export function initialLanguage(preference, systemLanguage) {
  if (preference === "zh" || preference === "en") return preference;
  const primary = typeof systemLanguage === "string"
    ? systemLanguage.trim().toLowerCase().split(/[-_]/)[0]
    : "";
  return primary === "zh" ? "zh" : "en";
}
