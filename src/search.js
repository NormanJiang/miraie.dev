import { useEffect, useState } from "react";
import { profile, projectCategories, shelves } from "./data.js";
import { translator } from "./i18n.js";
import { localizedContent } from "./content.js";

// Escape literal query terms so punctuation is never interpreted as a regex.
export function highlightParts(text, query) {
  const terms = [...new Set(query.trim().split(/\s+/).filter(Boolean))]
    .sort((a, b) => b.length - a.length)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!terms.length) return [{ text, match: false }];
  const pattern = new RegExp(terms.join("|"), "gi");
  const parts = [];
  let end = 0;
  for (const hit of text.matchAll(pattern)) {
    if (hit.index > end)
      parts.push({ text: text.slice(end, hit.index), match: false });
    parts.push({ text: hit[0], match: true });
    end = hit.index + hit[0].length;
  }
  if (end < text.length) parts.push({ text: text.slice(end), match: false });
  return parts;
}

// Derived from authored content: newly added posts and projects are indexed automatically.
export async function contentIndex(language = "en") {
  const t = translator(language);
  const { default: index } = await import("virtual:content-search");
  const text = (kind, id, lang) =>
    index.find(
      (item) => item.kind === kind && item.id === id && item.language === lang,
    )?.text || "";
  const posts = localizedContent("blog", language);
  const projects = localizedContent("projects", language);
  return [
    ...posts.map((p) => ({
      id: `post-${p.id}`,
      title: p.title,
      text: [p.summary, text("blog", p.id, p.language), ...p.tags].join(" "),
      language: p.language === "zh" ? "zh-CN" : p.language,
      href: `#/post/${p.id}`,
      type: "Blog",
    })),
    ...projectCategories.map((category) => ({
      category,
      id: `projects-${category.id}`,
      title: t(category.name),
      text: t(category.description),
      href: `#/projects/${category.id}`,
      type: "Projects",
      language: language === "zh" ? "zh-CN" : language,
    })),
    ...projects.map((p) => ({
      project: p,
      id: `project-${p.id}`,
      title: p.title,
      keywords: [
        p.id.replaceAll("-", " "),
        t(projectCategories.find(({ id }) => id === p.category).name),
        ...p.tags.map((tag) => `#${tag}`),
      ].join(" "),
      text: [p.summary, text("projects", p.id, p.language), ...p.tags].join(
        " ",
      ),
      language: p.language === "zh" ? "zh-CN" : p.language,
      href: `#/project/${p.id}`,
      type: "Projects",
    })),
    ...shelves.map((s) => ({
      id: `shelf-${s.id}`,
      title: s.name,
      text: `${s.label} ${s.description}`,
      href: `#/blog/${s.id}`,
      type: "Blog",
    })),
    {
      id: "about",
      title: profile.name,
      text: [
        profile.tagline,
        profile.intro,
        profile.about,
        profile.email,
        profile.wechat,
      ]
        .filter(Boolean)
        .join(" "),
      href: "#/about",
      type: "About me",
    },
  ];
}
export async function searchContent(query, language = "en", scope) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return (await contentIndex(language))
    .filter((item) => !scope || item.type === scope)
    .map((item) => {
      const title = item.title.toLocaleLowerCase();
      const body = item.text.toLocaleLowerCase();
      const searchable = `${title} ${body} ${item.keywords?.toLocaleLowerCase() || ""}`;
      if (!terms.every((term) => searchable.includes(term))) return null;
      const hits = terms
        .map((term) => body.indexOf(term))
        .filter((index) => index >= 0);
      const start = Math.max(0, (hits.length ? Math.min(...hits) : 0) - 35);
      return {
        ...item,
        score: terms.reduce(
          (score, term) => score + (title.includes(term) ? 10 : 1),
          0,
        ),
        snippet: `${start ? "…" : ""}${item.text.slice(start, start + 220)}${item.text.length > start + 220 ? "…" : ""}`,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}

export function useSearchResults(query, language, scope) {
  const [state, setState] = useState({
    results: [],
    searching: !!query.trim(),
  });
  useEffect(() => {
    let active = true;
    const searching = !!query.trim();
    setState({ results: [], searching });
    if (!searching) return;
    searchContent(query, language, scope)
      .then((results) => {
        if (active) setState({ results, searching: false });
      })
      .catch(() => {
        if (active)
          setState({ results: [], searching: false, searchError: true });
      });
    return () => {
      active = false;
    };
  }, [query, language, scope]);
  return state;
}
