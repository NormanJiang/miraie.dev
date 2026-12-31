import React from "react";

export default function ArticleMeta({ article, language, t }) {
  const { publishedAt, aiGenerated } = article;
  const date = language
    ? new Date(`${publishedAt}T12:00:00`).toLocaleDateString(language, {
        dateStyle: "long",
      })
    : publishedAt;
  return (
    <span className="article-meta">
      <time dateTime={publishedAt}>{date}</time>
      {aiGenerated && <span className="ai-badge">{t("AI generated")}</span>}
    </span>
  );
}
