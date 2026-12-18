"use client";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
export function Panorama({
  title,
  image,
  sections,
}: {
  title: string;
  image?: string;
  sections: { name: string; content: ReactNode }[];
}) {
  const [index, set] = useState(0),
    [offset, drag] = useState(0),
    origin = useRef({ x: 0, y: 0, t: 0 }),
    root = useRef<HTMLDivElement>(null);
  const count = sections.length;
  const moving = offset !== 0;
  const ratio = Math.min(
    1,
    Math.max(0, (index - offset / 0.9) / Math.max(1, count - 1)),
  );
  const motion = moving
    ? ""
    : "motion-safe:transition-transform motion-safe:duration-[600ms] ease-out";
  const movement = useRef({ direction: 1, offset: 0 });
  const [last, from] = useState(0);
  function step(n: number) {
    movement.current = { direction: n, offset: (offset * 100) / 0.9 };
    from(index);
    drag(0);
    set((index + n + count) % count);
  }
  useLayoutEffect(() => {
    if (
      last === index ||
      moving ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const { direction, offset: shift } = movement.current;
    const nodes = root.current!.querySelectorAll<HTMLElement>("[data-hub]");
    nodes.forEach((el, i) => {
      if (i !== last && i !== index) return;
      const start = (i === last ? 0 : direction * 100) + shift,
        end = i === last ? -direction * 100 : 0;
      el.animate(
        Array.from({ length: 46 }, (_, frame) => ({
          translate:
            end +
            ((start - end) * Math.expm1(6 * (1 - frame / 45))) / Math.expm1(6) +
            "% 0",
        })),
        { duration: 450 },
      );
    });
  }, [index, last]);
  return (
    <div
      ref={root}
      className="relative overflow-hidden w-full touch-pan-y [container-type:inline-size] text-white bg-black"
      role="region"
      aria-label={title}
      data-panorama=""
      onKeyDown={(e) => {
        if (
          (e.target as Element).closest(
            "input,textarea,[role=slider],[role=spinbutton],[role=tab],select",
          )
        )
          return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          step(e.key === "ArrowLeft" ? -1 : 1);
          requestAnimationFrame(() =>
            root.current
              ?.querySelector<HTMLElement>("section:not([inert]) h2")
              ?.focus(),
          );
        }
      }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        origin.current = { x: t.clientX, y: t.clientY, t: performance.now() };
      }}
      onTouchMove={(e) => {
        const t = e.touches[0],
          dx = t.clientX - origin.current.x;
        if (
          Math.abs(dx) > 14 &&
          Math.abs(dx) > Math.abs(t.clientY - origin.current.y)
        )
          drag(dx / e.currentTarget.clientWidth);
      }}
      onTouchCancel={() => drag(0)}
      onTouchEnd={() => {
        const dx = offset * (root.current?.clientWidth || 0);
        if (
          Math.abs(offset) > 0.18 ||
          Math.abs(dx) / (performance.now() - origin.current.t) > 0.45
        )
          step(-Math.sign(offset));
        else drag(0);
      }}
    >
      <div
        data-intro="1040"
        className={
          "absolute inset-y-0 w-[133.333%] bg-cover bg-center " + motion
        }
        style={{
          backgroundImage: image
            ? 'linear-gradient(#0009,#0009),url("' + image + '")'
            : undefined,
          transform: "translateX(" + -ratio * 25 + "%)",
        }}
      />
      <div
        data-intro="1640"
        className={
          "relative w-fit text-[27.78cqw] leading-tight -mt-[4.58cqw] ml-[3cqw] tracking-tighter whitespace-nowrap font-extralight " +
          motion
        }
        style={{ transform: "translateX(" + -ratio * 50 + "%)" }}
      >
        {title}
      </div>
      <div data-intro="1240" className="relative grid grid-cols-[90%]">
        {sections.map((s, i) => {
          let n = (i - index + count) % count;
          if (n === count - 1 && offset > 0) n = -1;
          return (
            <section
              key={s.name}
              data-hub=""
              inert={i !== index}
              className="col-start-1 row-start-1 relative px-[2.5cqw]"
              style={{ translate: 100 * n + (offset * 100) / 0.9 + "% 0" }}
            >
              <h2
                tabIndex={0}
                className="!text-[11.11cqw] !mt-0 !mb-[3.75cqw] font-light outline-offset-[-2px]"
                aria-keyshortcuts="ArrowRight ArrowLeft"
              >
                {s.name}
              </h2>
              {s.content}
            </section>
          );
        })}
      </div>
      <button
        aria-label="Next section"
        className="absolute top-[30cqw] right-0 h-[16cqw] w-[10%]"
        onClick={() => step(1)}
      />
    </div>
  );
}
