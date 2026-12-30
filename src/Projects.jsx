import React from "react";
import { projectCategories } from "./data";
import { useSearchResults } from "./search";

function ProjectArt({ category }) {
  return (
    <svg
      className="project-art"
      viewBox="0 0 40 36"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {category === "language-learning" ? (
        <>
          <path
            fill="#352d42"
            d="M2 10h4V7h9v1h4v2h2V8h4V7h9v3h4v19H25v2H15v-2H2z"
          />
          <path fill="#ee8794" d="M4 12h32v15H24v2h-8v-2H4z" />
          <path fill="#cfab88" d="M6 10h12v2h4v-2h12v15H23v2h-6v-2H6z" />
          <path fill="#fff0ca" d="M7 9h8v1h3v2h1v12h-2v-1h-3v-1H7z" />
          <path fill="#fff8e8" d="M33 9h-8v1h-3v2h-1v12h2v-1h3v-1h7z" />
          <path
            fill="#c59c86"
            d="M9 13h6v1H9zm0 3h7v1H9zm0 3h5v1H9zm15-6h7v1h-7zm0 3h7v1h-7zm0 3h5v1h-5z"
          />
          <path fill="#df566d" d="M26 8h4v9h-1v-1h-2v1h-1z" />
          <path
            fill="#f3be67"
            d="M10 1h2v2h2v2h-2v2h-2V5H8V3h2zm24 1h2v2h-2z"
          />
        </>
      ) : (
        <>
          <path
            fill="#8094d2"
            opacity=".28"
            d="M8 29h5v-1h14v1h5v2h-5v1H13v-1H8z"
          />
          <path fill="#292f4a" d="M20 2 34 9v14l-14 7-14-7V9z" />
          <path fill="#c3e7ff" d="m20 4 11 5.5L20 15 9 9.5z" />
          <path fill="#87b6f4" d="m8 11 11 5.5V27L8 21.5z" />
          <path fill="#8188d8" d="m32 11-11 5.5V27l11-5.5z" />
          <path fill="#fff" d="m11 10 9-4.5 2 1-9 4.5zM10 14l2 1v5l-2-1z" />
          <path
            fill="#efa1bd"
            d="M33 2h2v2h2v2h-2v2h-2V6h-2V4h2zM3 19h2v2H3z"
          />
          <path
            fill="#f3be67"
            d="M5 3h2v2H5zm29 20h2v2h2v2h-2v2h-2v-2h-2v-2h2z"
          />
        </>
      )}
    </svg>
  );
}

export function ProjectCards({
  t,
  heading: Heading = "h2",
  categories = projectCategories,
}) {
  return (
    <div className="project-grid">
      {categories.map((category) => (
        <a
          className="project-card"
          key={category.id}
          href={`#/projects/${category.id}`}
        >
          <div>
            <Heading>{t(category.name)}</Heading>
            <p>{t(category.description)}</p>
            <span className="project-link">{t("Explore category")} →</span>
          </div>
          <ProjectArt category={category.id} />
        </a>
      ))}
    </div>
  );
}

export function ProjectResults({ query, language, t }) {
  const { results, searching, searchError } = useSearchResults(
    query,
    language,
    "Projects",
  );
  if (searchError)
    return (
      <p className="empty" role="alert">
        {t("Search failed")}
      </p>
    );
  if (searching || !results.length)
    return (
      <p className="empty" role="status">
        {t(searching ? "Searching" : "No projects found")}
      </p>
    );
  const categories = results.map((item) => item.category).filter(Boolean);
  const projects = results.map((item) => item.project).filter(Boolean);
  return (
    <>
      <p className="project-result-count" role="status">
        {t("Search results count", { count: results.length })}
      </p>
      {categories.length > 0 && <ProjectCards t={t} categories={categories} />}
      {projects.length > 0 && (
        <ProjectList t={t} items={projects} language={language} />
      )}
    </>
  );
}

export function ProjectList({ category, items, language, t }) {
  if (!items.length)
    return (
      <div className="empty">
        <ProjectArt category={category} />
        <p>{t("No projects yet")}</p>
      </div>
    );
  const date = new Intl.DateTimeFormat(language, { dateStyle: "long" });
  return (
    <div className="project-list">
      {items.map((item) => (
        <a
          className="project-entry"
          key={item.id}
          href={`#/project/${item.id}`}
        >
          <div className="project-entry-copy">
            <time dateTime={item.publishedAt}>
              {date.format(new Date(`${item.publishedAt}T12:00:00`))}
            </time>
            <h2 lang={item.language}>{item.title}</h2>
            <p lang={item.language}>{item.summary}</p>
            <span className="project-link">{t("Read more")} →</span>
          </div>
          <div className="project-cover" data-fit={item.coverFit}>
            {item.cover ? (
              <img
                src={item.cover}
                alt={item.coverAlt}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <ProjectArt category={item.category} />
            )}
          </div>
        </a>
      ))}
    </div>
  );
}
