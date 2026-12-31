import React, { useEffect, useRef, useState } from "react";
import { albums, photoPath, photoWidths } from "../content/albums";
import "./albums.css";

function Photo({ album, id, alt = "", sizes, eager }) {
  return (
    <img
      src={photoPath(album, id, 660)}
      srcSet={photoWidths.map((width) => `${photoPath(album, id, width)} ${width}w`).join(", ")}
      sizes={eager ? sizes : `auto, ${sizes}`}
      width="660"
      height="440"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      alt={alt}
    />
  );
}

export function AlbumIndex({ language, t }) {
  return (
    <section className="page album-index">
      <h1>{t("Albums")}</h1>
      {albums.map((album, index) => (
        <a className="album-link" key={album.id} href={`#/albums/${album.id}`}>
          <div className="album-cover">
            {album.cover.map((id, i) => (
              <Photo
                key={id}
                album={album}
                id={id}
                eager={index === 0}
                sizes={
                  i === 0
                    ? "(max-width: 560px) calc(100vw - 44px), (max-width: 1000px) 62vw, 660px"
                    : "(max-width: 560px) 44vw, (max-width: 1000px) 30vw, 330px"
                }
              />
            ))}
          </div>
          <div className="album-heading">
            <h2>{album.title[language]}</h2>
            <span>{t("Photo count", { count: album.rows.flat().length })}</span>
            <span className="album-arrow" aria-hidden="true">→</span>
          </div>
        </a>
      ))}
    </section>
  );
}

const photoSizes = {
  1: "982px",
  2: "(max-width: 1000px) 46vw, 480px",
  3: "(max-width: 1000px) 30vw, 315px",
};

export function AlbumPage({ album, language, t }) {
  const [current, setCurrent] = useState(null);
  const photos = album.rows.flat();
  return (
    <section className="page album-page">
      <a className="breadcrumb return-link" href="#/albums">
        ← {t("All albums")}
      </a>
      <div className="album-heading">
        <h1>{album.title[language]}</h1>
        <span>{t("Photo count", { count: photos.length })}</span>
      </div>
      <div className="photo-grid">
        {album.rows.map((row, i) => (
          <div className="photo-row" key={row[0].id}>
            {row.map((photo) => (
              <figure key={photo.id}>
                <button
                  type="button"
                  aria-label={`${t("View photo")} · ${photo[language]}`}
                  aria-haspopup="dialog"
                  onClick={() => setCurrent(photos.indexOf(photo))}
                >
                  <Photo
                    album={album}
                    id={photo.id}
                    sizes={`(max-width: 700px) calc(100vw - 44px), ${photoSizes[row.length]}`}
                    eager={i === 0}
                    alt={photo[language]}
                  />
                </button>
                <figcaption>{photo[language]}</figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
      {current !== null && (
        <PhotoViewer
          album={album}
          photos={photos}
          current={current}
          setCurrent={setCurrent}
          language={language}
          t={t}
        />
      )}
    </section>
  );
}

function PhotoViewer({ album, photos, current, setCurrent, language, t }) {
  const dialog = useRef(null);
  const touch = useRef(null);
  const photo = photos[current];
  const close = () => setCurrent(null);
  const move = (step) => setCurrent((i) => (i + step + photos.length) % photos.length);

  useEffect(() => {
    const node = dialog.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.showModal();
    return () => {
      node.close();
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, []);

  function onSwipe(event) {
    const start = touch.current;
    touch.current = null;
    if (!start || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5)
      move(dx < 0 ? 1 : -1);
  }

  return (
    <dialog
      ref={dialog}
      className="photo-viewer"
      aria-label={album.title[language]}
      onCancel={close}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onTouchStart={(e) => { touch.current = e.touches.length === 1 ? e.touches[0] : null; }}
      onTouchEnd={onSwipe}
    >
      <span className="photo-counter">{current + 1} / {photos.length}</span>
      <button className="photo-close" onClick={close} aria-label={t("Close viewer")}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" /></svg>
      </button>
      <button className="photo-prev" onClick={() => move(-1)} aria-label={t("Previous photo")}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
      </button>
      <figure aria-live="polite" aria-atomic="true">
        <img
          key={photo.id}
          src={photoPath(album, photo.id, 2160)}
          width="2160"
          height="1440"
          alt={photo[language]}
        />
        <figcaption>{photo[language]}</figcaption>
      </figure>
      <button className="photo-next" onClick={() => move(1)} aria-label={t("Next photo")}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
      </button>
    </dialog>
  );
}
