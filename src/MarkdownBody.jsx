import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import bodies from "virtual:content-bodies";
export default function MarkdownBody({ copy, language, page, section, t }) {
  const body = useRef(null);
  const [result, setResult] = useState({ path: "", html: "", error: false });
  useEffect(() => {
    let active = true;
    const loader = bodies[copy.path];
    Promise.resolve()
      .then(() => {
        if (!loader) throw Error("Missing article");
        return loader();
      })
      .then((module) => {
        if (active)
          setResult({ path: copy.path, html: module.default, error: false });
      })
      .catch(() => {
        if (active) setResult({ path: copy.path, html: "", error: true });
      });
    return () => {
      active = false;
    };
  }, [copy.path]);
  // A local Markdown link must stay on the current post or project route.
  // Giving the headings matching IDs also supports clicking the same link twice.
  useLayoutEffect(() => {
    const root = body.current;
    if (!root) return;
    const prefix = `/${page}/${copy.id}/`;
    for (const link of root.querySelectorAll('a[href^="#"]:not([href^="#/"])')) {
      link.setAttribute("href", `#${prefix}${link.hash.slice(1)}`);
    }
    for (const heading of root.querySelectorAll("h2, h3")) {
      heading.id = prefix + heading.textContent;
      if (section === encodeURIComponent(heading.textContent))
        heading.scrollIntoView();
    }
  }, [result, page, copy.id, section]);
  const lang = copy.language === "zh" ? "zh-CN" : copy.language;
  return (
    <>
      {copy.language !== language && (
        <p className="translation-notice">{t("Translation pending")}</p>
      )}
      {result.path !== copy.path ? (
        <p role="status">{t("Loading article")}</p>
      ) : result.error ? (
        <p role="alert">{t("Article load error")}</p>
      ) : (
        <div
          ref={body}
          className="markdown-body"
          lang={lang}
          dangerouslySetInnerHTML={{ __html: result.html }}
        />
      )}
    </>
  );
}
