"use client";
/* eslint-disable @next/next/no-img-element -- static export: covers are pre-compressed WebP, next/image cannot optimise them */

import { useEffect, useRef, useState } from "react";

export type ProjectItem = {
  name: string;
  year: string;
  description: string;
  stack: string[];
  href?: string;
  cover?: string;
};

/**
 * Project rows. On hover-capable devices, a cover image follows the cursor;
 * on touch devices covers show inline. Covers load only when needed.
 */
export default function ProjectList({ items }: { items: ProjectItem[] }) {
  const listRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [primed, setPrimed] = useState(false);
  const hasCovers = items.some((p) => p.cover);

  useEffect(() => {
    const list = listRef.current;
    const preview = previewRef.current;
    if (!hasCovers || !list || !preview) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let x = 0;
    let y = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    const place = () => {
      preview.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    };
    const tick = () => {
      cx += (x - cx) * 0.16;
      cy += (y - cy) * 0.16;
      place();
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const onEnter = (e: MouseEvent) => {
      setPrimed(true);
      x = cx = e.clientX;
      y = cy = e.clientY;
      place();
    };
    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    list.addEventListener("mouseenter", onEnter);
    list.addEventListener("mousemove", onMove);
    return () => {
      list.removeEventListener("mouseenter", onEnter);
      list.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [hasCovers]);

  return (
    <div className="projects" ref={listRef} onMouseLeave={() => setActive(null)}>
      {items.map((p, i) => {
        const body = (
          <>
            <div className="entry-meta">{p.year}</div>
            <div>
              {p.cover && (
                <img className="entry-cover" src={p.cover} alt="" loading="lazy" decoding="async" width={1536} height={1024} />
              )}
              <h3>
                {p.name} {p.href && <span className="arrow">↗</span>}
              </h3>
              <p>{p.description}</p>
              <div className="tags">
                {p.stack.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </div>
          </>
        );
        const props = {
          className: "entry",
          "data-reveal": true,
          onMouseEnter: () => setActive(i),
        };
        return p.href ? (
          <a key={p.name} {...props} href={p.href} target="_blank" rel="noreferrer">
            {body}
          </a>
        ) : (
          <article key={p.name} {...props}>
            {body}
          </article>
        );
      })}

      {hasCovers && (
        <div className={`cover-preview${active !== null && items[active].cover ? " is-on" : ""}`} ref={previewRef} aria-hidden="true">
          <div className="cover-frame">
            {primed &&
              items.map((p, i) =>
                p.cover ? (
                  <img key={p.name} src={p.cover} alt="" decoding="async" className={i === active ? "is-active" : ""} />
                ) : null,
              )}
          </div>
        </div>
      )}
    </div>
  );
}
