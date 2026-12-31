import { useEffect, useState } from "react";
import { profile, projectCategories } from "./data.js";
import { translator } from "./i18n.js";
import { localizedContent } from "./content.js";
import { albums } from "../content/albums.js";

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
export async function contentIndex(language = "en", scope) {
  const t = translator(language);
  const { default: index } = await import("virtual:content-search");
  const bodies = new Map(index.map(({ path, text }) => [path, text]));
  const articleFields = (p) => ({
    title: p.title,
    language: p.language === "zh" ? "zh-CN" : p.language,
    text: [p.summary, bodies.get(p.path), ...p.tags.map((tag) => t(tag))].join(" "),
    keywords: [
      p.id.replaceAll("-", " "),
      p.aiGenerated ? t("AI generated") : "",
      ...p.tags.map((tag) => `#${tag}`),
      t(projectCategories.find(({ id }) => id === p.category)?.name || ""),
    ].join(" "),
  });
  const posts = localizedContent("blog", language);
  // In global search show a shared article once. Project search keeps its project URL.
  const projects = localizedContent("projects", language).filter(
    (item) => scope === "Projects" || !item.inBlog,
  );
  return [
    ...posts.map((p) => ({
      id: `post-${p.id}`,
      ...articleFields(p),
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
      ...articleFields(p),
      href: `#/project/${p.id}`,
      type: "Projects",
    })),
    ...albums.map((album) => ({
      id: `album-${album.id}`,
      title: album.title[language],
      keywords: [t("Albums"), album.title.zh, album.title.en].join(" "),
      text: album.rows.flat().map((photo) => photo[language]).join(" · "),
      href: `#/albums/${album.id}`,
      type: "Albums",
      language: language === "zh" ? "zh-CN" : language,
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
  return (await contentIndex(language, scope))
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
