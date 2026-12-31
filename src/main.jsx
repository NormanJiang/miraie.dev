import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { profile, projectCategories, shelves } from "./data";
import { localizedContent } from "./content";
import MarkdownBody from "./MarkdownBody";
import "./styles.css";
import { languages, translator } from "./i18n";
import LanguageSwitcher from "./LanguageSwitcher";
import GlobalSearch from "./GlobalSearch";
import ContactDialog, { ContactIcon } from "./ContactDialog";
import SocialIcon from "./SocialIcon";
import { ProjectArt, ProjectCards, ProjectList, ProjectResults } from "./Projects";
import ArticleMeta from "./ArticleMeta";
import { albums } from "../content/albums";
import { AlbumIndex, AlbumPage } from "./Albums";
import portrait from "../Anna Yanami’s Winking Paper Portrait.png";
import { initialLanguage } from "./language.js";

const nav = [
  ["home", "🏠", "Home"],
  ["blog", "💻", "Blog"],
  ["projects", "🛠️", "Projects"],
  ["albums", "📷", "Albums"],
  ["about", "💾", "About me"],
];
function saved(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}
function Icon({ type }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {type === "sun" ? (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </>
      ) : type === "moon" ? (
        <path d="M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10Z" />
      ) : type === "search" ? (
        <>
          <circle cx="10" cy="10" r="6" />
          <path d="m15 15 5 5" />
        </>
      ) : type === "mail" ? (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 6 9 7 9-7" />
        </>
      ) : (
        <>
          <path d="m6 14 6-6 6 6M12 8v12" />
        </>
      )}
    </svg>
  );
}
function PageSearch({ label, placeholder, query, setQuery }) {
  return (
    <label className="search">
      <Icon type="search" />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <kbd>/</kbd>
    </label>
  );
}
function Sprout({ t }) {
  return (
    <svg
      className="sprout"
      viewBox="0 0 180 170"
      role="img"
      aria-label={t("一棵像素风小芽")}
    >
      <circle cx="90" cy="87" r="66" fill="var(--accent)" opacity=".85" />
      <g shapeRendering="crispEdges">
        <path
          fill="#24252b"
          d="M81 63h13v49H81zM53 41h28v9h13v26H69V64H53zM94 55h13V43h31v25h-13v13H94z"
        />
        <path
          fill="#97d9ad"
          d="M59 47h17v9h12v13H75V58H59zM100 61h13V49h19v13h-13v13h-19z"
        />
        <path fill="#e8d8bc" d="M57 103h68v13h-7v35H65v-35h-8z" />
        <path fill="#baa88f" d="M65 115h53v7H65zM109 122h9v29h-9z" />
        <path
          fill="#292a30"
          d="M76 129h5v7h-5zM99 129h5v7h-5zM85 140h12v4H85z"
        />
        <path fill="#f08a93" d="M70 137h9v4h-9zM102 137h9v4h-9z" />
        <path
          fill="#faf0dc"
          d="M41 76h5v5h5v5h-5v5h-5v-5h-5v-5h5zM137 94h4v5h5v4h-5v5h-4v-5h-5v-4h5z"
        />
      </g>
    </svg>
  );
}
function App() {
  const [language, setLanguage] = useState(() => {
    return initialLanguage(
      saved("garden-language", ""),
      navigator.languages?.[0] || navigator.language,
    );
  });
  const posts = localizedContent("blog", language);
  const projects = localizedContent("projects", language);
  function selectLanguage(value) {
    setLanguage(value);
    try {
      localStorage.setItem("garden-language", value);
    } catch {}
  }
  const t = translator(language);
  useEffect(() => {
    document.documentElement.lang = languages.find(
      (item) => item.code === language,
    ).locale;
  }, [language]);
  const [route, setRoute] = useState(location.hash.slice(1) || "/");
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "light",
  );
  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("garden-theme-choice", next);
    } catch {}
  }
  const [contactOpen, setContactOpen] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const change = () => {
      setRoute(location.hash.slice(1) || "/");
      setQuery("");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(root).getPropertyValue("--bg").trim();
  }, [theme]);
  const [page = "home", tag, detail] = route.split("/").filter(Boolean);
  const album = page === "albums" && albums.find(({ id }) => id === tag);
  const article =
    page === "post"
      ? posts.find(({ id }) => id === tag)
      : page === "project"
        ? projects.find(({ id }) => id === tag)
        : null;
  const category = projectCategories.find(
    ({ id }) =>
      (page === "projects" && tag === id) ||
      (page === "project" && article?.category === id),
  );
  const pageName = nav.find(([id]) => id === page)?.[2];
  let pageTitle = t(pageName || "Page not found.");
  if (page === "home") pageTitle = profile.brand;
  else if (page === "resume") pageTitle = t("Resume");
  else if (article) pageTitle = article.title;
  else if (page === "albums" && tag)
    pageTitle = album ? album.title[language] : t("Page not found.");
  else if (page === "projects" && tag)
    pageTitle = t(category?.name || "Page not found.");
  const title = `${pageTitle} · ${t("Digital Garden")}`;
  useEffect(() => {
    document.title = title;
  }, [title]);
  useEffect(() => {
    const shortcut = (e) => {
      if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName) &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        !e.isComposing &&
        !contactOpen &&
        (page === "blog" || (page === "projects" && !tag))
      ) {
        e.preventDefault();
        document.querySelector(".search input")?.focus();
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [page, tag, contactOpen]);
  const shelf = shelves.find(({ id }) => id === tag);
  const subtag = page === "blog" ? detail : undefined;
  const onShelf = tag ? posts.filter((p) => p.category === tag) : posts;
  const topics = [...new Set(onShelf.flatMap((p) => p.tags.slice(1)))];
  const topic = topics.find((name) => encodeURIComponent(name) === subtag);
  const filtered = onShelf.filter((post) => {
    if (subtag && !post.tags.slice(1).includes(topic)) return false;
    return [
      post.title,
      post.summary,
      post.aiGenerated ? t("AI generated") : "",
      post.id.replaceAll("-", " "),
      ...post.tags,
      ...post.tags.map((name) => t(name)),
    ].join(" ").toLowerCase().includes(query.trim().toLowerCase());
  });
  function PostList({ items = posts }) {
    return (
      <div className="post-list">
        {items.map((p) => (
          <a className="post-row" href={`#/post/${p.id}`} key={p.id}>
            <span className="post-icon">
              <ProjectArt category={p.category} />
            </span>
            <span className="post-info">
              <strong lang={p.language === "zh" ? "zh-CN" : p.language}>
                {p.title}
              </strong>
              <ArticleMeta article={p} language={language} t={t} />
            </span>
            <span className="tags">
              {p.tags.map((name) => (
                <span key={name}># {t(name)}</span>
              ))}
            </span>
          </a>
        ))}
      </div>
    );
  }
  function Heading({ title, to, label }) {
    return (
      <div className="section-heading">
        <h2>{title}</h2>
        {to && (
          <a className="small-button" href={to}>
            {label}
          </a>
        )}
      </div>
    );
  }
  function Intro() {
    return (
      <>
        <h1>{t("greeting", { name: profile.name })}</h1>
        <p className="subtitle">{t(profile.tagline)}</p>
        <div className="intro-grid">
          <div>
            <h3>{t("A little about this space")}</h3>
            <div className="timeline">
              <div>
                <span>{t("LEARN")}</span>
                <p>
                  <a href="#/blog/language-learning">{t("保持好奇")}</a>
                  {t("learnBody")}
                </p>
              </div>
              <div>
                <span>{t("BUILD")}</span>
                <p>
                  <a href="#/projects">{t("动手创造")}</a>
                  {t("buildBody")}
                </p>
              </div>
              <div>
                <span>{t("WRITE")}</span>
                <p>
                  <a href="#/blog">{t("记录过程")}</a>
                  {t("writeBody")}
                </p>
              </div>
              <div>
                <span>{t("LIVE")}</span>
                <p>
                  <a href="#/about">{t("认真生活")}</a>
                  {t("liveBody")}
                </p>
              </div>
            </div>
            <p className="also">
              <a href="#/about">{t("Also")}</a>
              {t("alsoBody")}
            </p>
          </div>
          <div className="mascot">
            <Sprout t={t} />
            <div className="speech">
              {t("A little corner of the internet.")}
              <br />
              <strong>{t("Make yourself at home.")}</strong>
            </div>
          </div>
        </div>
      </>
    );
  }
  let content;
  if (page === "home")
    content = (
      <>
        <section className="hero">
          <Intro />
        </section>
        <section>
          <Heading title={t("Latest")} to="#/blog" label={t("All Posts")} />
          <PostList />
        </section>
        <section>
          <Heading
            title={t("Projects")}
            to="#/projects"
            label={t("All Projects")}
          />
          <ProjectCards t={t} heading="h3" />
        </section>
      </>
    );
  else if (page === "blog")
    content = (
      <section className="page">
        <span className="breadcrumb" aria-hidden="true">
          &nbsp;
        </span>
        <h1>{t("Blog")}</h1>
        <PageSearch
          label={t("搜索文章")}
          placeholder={t("搜索文章、主题或关键词…")}
          query={query}
          setQuery={setQuery}
        />
        <div className="filters">
          <a
            className={!tag ? "selected" : ""}
            aria-current={!tag ? "page" : undefined}
            href="#/blog"
          >
            {t("全部文章")}
          </a>
          {shelves.map((s) => (
            <a
              key={s.id}
              className={tag === s.id ? "selected" : ""}
              aria-current={tag === s.id ? "page" : undefined}
              href={`#/blog/${s.id}`}
            >
              {t(s.label)}
            </a>
          ))}
        </div>
        {shelf && (
          <div className="subfilters">
            {topics.map((name) => (
              <a
                key={name}
                aria-current={topic === name ? "page" : undefined}
                href={
                  topic === name
                    ? `#/blog/${tag}`
                    : `#/blog/${tag}/${encodeURIComponent(name)}`
                }
              >
                # {t(name)}
              </a>
            ))}
          </div>
        )}
        <div className="archive-title">
          <h2>{t(topic || shelf?.label || "All Posts")}</h2>
          <span role="status">
            {t(filtered.length === 1 ? "onePost" : "postCount", {
              count: filtered.length,
            })}
          </span>
        </div>
        {filtered.length ? (
          <PostList items={filtered} />
        ) : (
          <p className="empty" role="status">
            {t("没有找到相关的文章。试试其他关键词？")}
          </p>
        )}
      </section>
    );
  else if (page === "projects" && !tag)
    content = (
      <section className="page projects-page">
        <span className="breadcrumb" aria-hidden="true">
          &nbsp;
        </span>
        <h1>{t("Projects")}</h1>
        <PageSearch
          label={t("Search projects")}
          placeholder={t("Project search hint")}
          query={query}
          setQuery={setQuery}
        />
        {query.trim() ? (
          <ProjectResults query={query} language={language} t={t} />
        ) : (
          <ProjectCards t={t} />
        )}
      </section>
    );
  else if (page === "projects" && category)
    content = (
      <section className="page">
        <a className="breadcrumb return-link" href="#/projects">
          ← {t("All Projects")}
        </a>
        <h1>{t(category.name)}</h1>
        <p className="subtitle">{t(category.description)}</p>
        <ProjectList
          category={category.id}
          items={projects.filter((item) => item.category === category.id)}
          language={language}
          t={t}
        />
      </section>
    );
  else if (page === "albums" && !tag)
    content = <AlbumIndex language={language} t={t} />;
  else if (album)
    content = <AlbumPage key={album.id} album={album} language={language} t={t} />;
  else if (page === "resume")
    content = (
      <section className="page prose resume-page">
        <a className="breadcrumb" href="#/">
          {t("Home")} /
        </a>
        <h1>{t("Resume")}</h1>
        <p className="subtitle">{profile.name} · {t("Resume intro")}</p>
        <aside className="resume-intro">{t("Resume placeholder")}</aside>
        {["Education", "Experience", "Skills"].map((section) => (
          <section key={section}>
            <hr className="about-divider" />
            <h2>{t(section)}</h2>
            <p>{t(`${section} placeholder`)}</p>
          </section>
        ))}
      </section>
    );
  else if (page === "about")
    content = (
      <section className="page prose about-page">
        <a className="breadcrumb" href="#/">
          {t("Home")} /
        </a>
        <h1>{t("About me")}</h1>
        <p className="subtitle">{t("aboutGreeting", { name: profile.name })}</p>
        <hr className="about-divider" />
        <div className="about-art">
          <Sprout t={t} />
        </div>
        <h2>{t("Welcome to my little corner.")}</h2>
        <p lang="zh-CN">{profile.intro}</p>
        <p lang="zh-CN">{profile.about}</p>
        <hr className="about-divider" />
        <h2>{t("Elsewhere")}</h2>
        <ul className="contact-list">
          <li>
            <span className="contact-line">
              <ContactIcon kind="email" />
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </span>
          </li>
          <li>
            <span className="contact-line">
              <SocialIcon kind="github" />
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub · NormanJiang ↗
              </a>
            </span>
          </li>
          <li>
            <span className="contact-line">
              <ContactIcon kind="wechat" />
              <span>
                {t("WeChat")} · {profile.wechat}
              </span>
            </span>
          </li>
        </ul>
        <hr className="about-divider" />
        <h2>{t("About this website")}</h2>
        <p>
          {t("设计致敬")}{" "}
          <a
            href="https://www.taniarascia.com/"
            target="_blank"
            rel="noreferrer"
          >
            Tania Rascia
          </a>{" "}
          {t("的个人网站：简单的布局、舒适的阅读节奏，以及一点复古的趣味。")}
        </p>
        <p>{t("Font details")}</p>
        <p lang="en">Build with GPT-6 Astra</p>
      </section>
    );
  else if (article) {
    const lang = article.language === "zh" ? "zh-CN" : article.language;
    content = (
      <article className="page prose">
        <a
          className="breadcrumb"
          href={category ? `#/projects/${category.id}` : "#/blog"}
        >
          ← {t(category ? category.name : "All Posts")}
        </a>
        <ArticleMeta article={article} t={t} />
        <h1 lang={lang}>{article.title}</h1>
        <p className="subtitle" lang={lang}>
          {article.summary}
        </p>
        {article.inBlog && (
          <div className="article-tags">
            {article.tags.map((name, index) => (
              <a
                key={name}
                href={
                  index === 0
                    ? `#/blog/${article.category}`
                    : `#/blog/${article.category}/${encodeURIComponent(name)}`
                }
              >
                # {t(name)}
              </a>
            ))}
          </div>
        )}
        <MarkdownBody
          key={`${page}/${article.path}`}
          copy={article}
          language={language}
          page={page}
          section={detail}
          t={t}
        />
        <div className="article-end">{t("✦ Thanks for reading.")}</div>
      </article>
    );
  } else
    content = (
      <section className="page">
        <h1>{t("Page not found.")}</h1>
        <p>{t("这条小径还没有开辟。")}</p>
        <a href="#/">{t("← 回到首页")}</a>
      </section>
    );
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main").focus();
        }}
      >
        {t("跳至正文")}
      </a>
      <div className="site-tools">
        <GlobalSearch t={t} route={route} language={language} />
        <LanguageSwitcher
          language={language}
          onChange={selectLanguage}
          label={t("Language")}
        />
      </div>
      {contactOpen && (
        <ContactDialog
          open={contactOpen}
          onClose={() => setContactOpen(false)}
          t={t}
        />
      )}
      <aside className="sidebar">
        <div className="brand-row">
          <a className="brand" href="#/">
            <img src="/favicon.svg?v=floppy" width="22" height="22" alt="" />
            {profile.brand}
          </a>
          <button
            className="theme-toggle"
            aria-label={
              theme === "dark" ? t("切换为浅色模式") : t("切换为深色模式")
            }
            onClick={toggleTheme}
          >
            <Icon type={theme === "dark" ? "sun" : "moon"} />
          </button>
        </div>
        <a
          className="sidebar-portrait"
          href="#/about"
          aria-label={t("About me")}
        >
          <img src={portrait} alt={profile.name} width="160" height="160" />
        </a>
        <p className="sidebar-intro">
          {t("sidebarGreeting")}
          {language === "en" && " "}
          <a href="#/about">{profile.name}</a>
          <br />
          {t("Welcome to my digital garden.")}
          <br />
          {t("A place to learn, build, and grow.")} 🌱
        </p>
        <nav aria-label={t("主导航")}>
          {nav.map(([id, icon, label]) => (
            <a
              key={id}
              className={
                page === id ||
                (page === "post" && id === "blog") ||
                (page === "project" && id === "projects")
                  ? "active"
                  : ""
              }
              href={id === "home" ? "#/" : `#/${id}`}
              aria-current={page === id ? "page" : undefined}
            >
              <span>{icon}</span>
              {t(label)}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="social">
            <button
              className="contact-trigger"
              aria-label={t("联系方式")}
              onClick={() => setContactOpen(true)}
            >
              <Icon type="mail" />
            </button>
            <a
              href={profile.github}
              aria-label="GitHub · NormanJiang"
              title="GitHub · NormanJiang"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .75a11.25 11.25 0 0 0-3.558 21.922c.563.104.768-.244.768-.542 0-.267-.01-.975-.015-1.914-3.13.68-3.791-1.508-3.791-1.508-.512-1.3-1.25-1.646-1.25-1.646-1.022-.699.077-.685.077-.685 1.13.08 1.725 1.16 1.725 1.16 1.005 1.723 2.637 1.225 3.28.937.102-.728.393-1.225.715-1.507-2.499-.284-5.126-1.25-5.126-5.563 0-1.229.439-2.233 1.16-3.02-.116-.285-.503-1.43.11-2.98 0 0 .945-.302 3.094 1.154A10.79 10.79 0 0 1 12 6.18c.956.005 1.918.13 2.816.379 2.148-1.456 3.091-1.154 3.091-1.154.615 1.55.228 2.695.112 2.98.722.787 1.158 1.791 1.158 3.02 0 4.325-2.631 5.276-5.138 5.555.404.35.765 1.04.765 2.096 0 1.513-.014 2.733-.014 3.104 0 .3.203.65.774.54A11.252 11.252 0 0 0 12 .75Z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/miraie.819/"
              aria-label="Instagram · miraie.819"
              title="Instagram"
              target="_blank"
              rel="noopener noreferrer"
            >
              <SocialIcon kind="instagram" />
            </a>
            <a
              href={profile.x}
              aria-label="X · @Miraitowa5176"
              title="X · @Miraitowa5176"
              target="_blank"
              rel="noopener noreferrer"
            >
              <SocialIcon kind="x" />
            </a>
            <a
              href={profile.bilibili}
              aria-label={t("Bilibili")}
              title={t("Bilibili")}
              target="_blank"
              rel="noopener noreferrer"
            >
              <SocialIcon kind="bilibili" />
            </a>
          </div>
          <div className="mini-links">
            <a
              href="#/resume"
              aria-current={page === "resume" ? "page" : undefined}
            >
              {t("Resume")}
            </a>
            <span>|</span>
            <a href={profile.source} target="_blank" rel="noopener noreferrer">
              {t("Source")}
            </a>
          </div>
        </div>
      </aside>
      <main id="main" tabIndex="-1">
        {content}
        <footer>
          <div className="mobile-footer-links">
            <a
              href="#/resume"
              aria-current={page === "resume" ? "page" : undefined}
            >
              {t("Resume")}
            </a>
            <span aria-hidden="true">/</span>
            <a href={profile.source} target="_blank" rel="noopener noreferrer">
              {t("Source")}
            </a>
          </div>
          <p lang="en">
            Proudly made <span className="heart">♥</span> by Miraie
          </p>
          <a
            className="back-top"
            href="#main"
            aria-label={t("返回页面顶部")}
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
              document.getElementById("main").focus({ preventScroll: true });
            }}
          >
            ↑
          </a>
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
