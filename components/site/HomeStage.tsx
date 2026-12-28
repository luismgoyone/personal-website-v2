"use client";

import { useEffect, useRef, useState } from "react";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export type StageProject = { key: string; name: string; stack: string };
export type StageStep = { name: string; note: string };

// The home page's two halves. The left half stays put and shows whatever the
// section crossing the middle of the screen is about: the portrait, a
// project's recording with two stills, or the pipeline's steps. The right half
// is the server-rendered page, passed in as children; it marks its sections
// with data-stage, its project links with data-key and its steps with
// data-step. On phones the left half is just the portrait at the top.
export function HomeStage({
  projects,
  steps,
  header,
  children,
}: {
  projects: StageProject[];
  steps: StageStep[];
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const videos = useRef<Record<string, HTMLVideoElement | null>>({});
  const [active, setActive] = useState("me");
  const [step, setStep] = useState(0);

  // Sections and steps drive the stage as they cross the middle of the screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const middle = { rootMargin: "-50% 0px -50% 0px" };
    const sections = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const key = (e.target as HTMLElement).dataset.stage!;
        if (key === "work") {
          const current = el.querySelector<HTMLElement>('[data-key][aria-current="true"]');
          setActive(current?.dataset.key ?? projects[0].key);
        } else setActive(key);
      }
    }, middle);
    el.querySelectorAll("[data-stage]").forEach((s) => sections.observe(s));

    const stepper = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
    }, middle);
    el.querySelectorAll("[data-step]").forEach((s) => stepper.observe(s));

    // Hovering or focusing a project shows its recording.
    const links = [...el.querySelectorAll<HTMLElement>("[data-key]")];
    const pick = (e: Event) => setActive((e.currentTarget as HTMLElement).dataset.key!);
    links.forEach((l) => {
      l.addEventListener("mouseenter", pick);
      l.addEventListener("focus", pick);
    });

    // Entrances for the parts of each section below the fold.
    const rises = [...el.querySelectorAll<HTMLElement>("[data-rise]")].filter(
      (r) => r.getBoundingClientRect().top > window.innerHeight,
    );
    rises.forEach((r) => r.classList.add("rise-wait"));
    const riser = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.replace("rise-wait", "rise-in");
          riser.unobserve(e.target);
        }
      },
      { threshold: 0.15 },
    );
    rises.forEach((r) => riser.observe(r));

    return () => {
      sections.disconnect();
      stepper.disconnect();
      riser.disconnect();
      links.forEach((l) => {
        l.removeEventListener("mouseenter", pick);
        l.removeEventListener("focus", pick);
      });
    };
  }, [projects]);

  // The project list marks the one on stage; only that recording plays.
  useEffect(() => {
    const el = root.current;
    el?.querySelectorAll<HTMLElement>("[data-key]").forEach((l) => {
      if (projects.some((p) => p.key === active)) l.setAttribute("aria-current", String(l.dataset.key === active));
    });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const [key, v] of Object.entries(videos.current)) {
      if (!v) continue;
      if (key === active && !still) v.play().catch(() => {});
      else v.pause();
    }
  }, [active, projects]);

  return (
    <div
      ref={root}
      className="grid [grid-template-areas:'head'_'stage'_'body'] md:grid-cols-[47vw_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:[grid-template-areas:'stage_head'_'stage_body']"
    >
      <div className="px-5 pt-5 pb-3 [grid-area:head] md:pt-7 md:pr-8 md:pb-0 md:pl-[clamp(32px,5vw,88px)]">{header}</div>
      <aside
        aria-label="Pictures"
        className="relative h-[46svh] px-3 [grid-area:stage] md:sticky md:top-0 md:h-svh md:self-start md:p-5 md:pr-0"
      >
        <div className="relative h-full w-full overflow-hidden bg-stage text-stage-ink">
          <div className="stage-layer" data-on={active === "me"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${basePath}/portrait.jpg`}
              alt="Luis Goyone in sunglasses and a black puffer vest, leaning on a riverside railing with the Shanghai skyline behind"
              className="drift h-full w-full object-cover object-[50%_94%]"
            />
          </div>

          <div className="stage-layer hidden md:block" data-on={active === "place"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${basePath}/place.jpg`}
              alt="Luis giving two thumbs up in front of the castle at Shanghai Disneyland"
              loading="lazy"
              className="drift h-full w-full object-cover object-[50%_78%]"
            />
          </div>

          {projects.map((p) => (
            <div key={p.key} className="stage-layer hidden md:block" data-on={active === p.key}>
              <div className="flex h-full flex-col gap-3 p-5">
                <video
                  ref={(v) => {
                    videos.current[p.key] = v;
                  }}
                  src={`${basePath}/demos/${p.key}.mp4`}
                  poster={`${basePath}/demos/${p.key}.jpg`}
                  width={1280}
                  height={800}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-label={`${p.name}, a recorded run through the app`}
                  className="block aspect-[16/10] h-auto w-full object-cover"
                />
                <div className="grid grid-cols-2 gap-3">
                  {(["a", "b"] as const).map((s) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={s}
                      src={`${basePath}/demos/${p.key}-${s}.jpg`}
                      alt=""
                      loading="lazy"
                      className="block aspect-[16/10] w-full object-cover object-left-top"
                    />
                  ))}
                </div>
                <p className="mt-auto flex justify-between gap-4 text-[15px]">
                  <span className="font-medium">{p.name}</span>
                  <span className="opacity-75">{p.stack}</span>
                </p>
              </div>
            </div>
          ))}

          <div className="stage-layer hidden md:block" data-on={active === "pipe"} data-ui>
            <ol className="flex h-full flex-col justify-center gap-6 px-[10%]">
              {steps.map((s, i) => (
                <li
                  key={s.name}
                  className={`transition-[opacity,transform] duration-300 ${i === step ? "translate-x-3 opacity-100" : "opacity-35"}`}
                >
                  <span className="block text-[clamp(32px,3.6vw,56px)] leading-none font-medium tracking-[-0.03em]">
                    {s.name}
                  </span>
                  <span className="mt-2 block text-[16px] opacity-80">{s.note}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </aside>

      <div className="min-w-0 px-5 [grid-area:body] md:pr-8 md:pl-[clamp(32px,5vw,88px)]">{children}</div>
    </div>
  );
}
