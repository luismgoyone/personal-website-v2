import Link from "next/link";
import { HomeStage, type StageProject, type StageStep } from "@/components/site/HomeStage";
import { SiteHeader } from "@/components/site/SiteHeader";
import { availability, experiences, projects, socialLinks } from "@/lib/data";
import { formatDate, getPosts } from "@/lib/posts";
import { hasProjectPage, projectSlug } from "@/lib/project-pages";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const HOME_PROJECT_LIMIT = 4;

// Featured projects, in lib/data.ts order; the rest live in the archive.
const featured = projects.filter((p) => p.featured && p.demo).slice(0, HOME_PROJECT_LIMIT);
const linkedIn = socialLinks.find((l) => l.platform === "LinkedIn");
const github = socialLinks.find((l) => l.platform === "GitHub");

const stageProjects: StageProject[] = featured.map((p) => ({
  key: p.demo!,
  name: p.title,
  stack: p.tech.slice(0, 3).join(", "),
}));

// The Chief setup, told in four steps. The fixed half lights each one up.
const steps: (StageStep & { body: string })[] = [
  {
    name: "Scope",
    note: "Questions for the ticket's owner",
    body: "Before any code, a scoping command reads the ticket and its screenshots and asks the owner what's unclear. The answers go back on the ticket as a brief.",
  },
  {
    name: "Build",
    note: "Its own worktree, its own plan",
    body: "A planner, a coder and a tester pick it up in a separate worktree. The coder only builds what the plan says, so I can run a few tickets at once.",
  },
  {
    name: "Check",
    note: "The real app, on video",
    body: "Every UI change gets driven in a real browser with Playwright, and the run is recorded. The video goes on the pull request, so a reviewer can watch it work.",
  },
  {
    name: "Merge",
    note: "I read every diff",
    body: "Nothing merges without me. I read the diff, fix or push back, and merge it myself.",
  },
];

const sites: Record<string, string> = Object.fromEntries(
  featured.map((p) => [p.demo!, p.url!.replace(/^https?:\/\//, "")]),
);

export default function HomePage() {
  const posts = getPosts();
  const pipelinePost = posts.find((p) => p.slug === "agent-pipeline");

  return (
    <HomeStage projects={stageProjects} steps={steps} header={<SiteHeader />}>
      <section data-stage="me" className="flex flex-col pt-8 pb-8 md:min-h-[calc(100svh-84px)] md:pb-16">
        <div className="md:my-auto" data-rise>
          <h1 className="max-w-[12ch] text-[clamp(42px,5.6vw,92px)] leading-[0.95] font-semibold tracking-[-0.04em]">
            I build and ship web apps.
          </h1>
          <p className="mt-5 max-w-[44ch] text-[18px] leading-relaxed md:mt-8 md:text-[19px]">
            Software engineer in the Philippines, working remotely. Mostly React and TypeScript, and Go since this year.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-6 md:mt-9">
            {linkedIn && (
              <a href={linkedIn.href} target="_blank" rel="noopener noreferrer" className="btn">
                Message me
              </a>
            )}
            <a
              href={`${basePath}/Luis_Goyone_Resume.pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="link text-[17px] font-medium"
            >
              Resume (PDF)
            </a>
          </div>
        </div>
      </section>

      <main>
        <section id="work" data-stage="work" className="pt-24 md:pt-40">
          <h2 className="text-[clamp(30px,2.6vw,40px)] leading-tight font-semibold tracking-[-0.03em]" data-rise>
            <span>Built this year, all live</span>
          </h2>
          <ul className="mt-10 flex flex-col gap-12 md:gap-6" data-rise>
            {featured.map((p) => {
              const page = hasProjectPage(p) ? `/projects/${projectSlug(p)}` : undefined;
              return (
                <li key={p.title}>
                  {/* Phones have no fixed half, so each project brings its own picture. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${basePath}/demos/${p.demo}.jpg`}
                    alt={`${p.title}, a screen from the app`}
                    loading="lazy"
                    className="mb-4 block aspect-[16/10] w-full object-cover object-left-top md:hidden"
                  />
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-key={p.demo}
                    aria-current={p === featured[0]}
                    className="group block py-1 text-[clamp(26px,2.9vw,46px)] leading-[1.05] font-semibold tracking-[-0.035em] break-words transition-colors md:text-foreground/35 md:aria-[current=true]:text-foreground md:hover:text-foreground"
                  >
                    {sites[p.demo!]}
                  </a>
                  <p className="mt-2 max-w-[52ch] text-[17px] leading-relaxed">
                    {p.summary ?? p.description}{" "}
                    {page && (
                      <Link href={page} className="link font-medium whitespace-nowrap">
                        How I built it
                      </Link>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
          <p className="mt-12 text-[17px]">
            <Link href="/archive" className="link font-medium">
              Older projects and experiments
            </Link>
          </p>
        </section>

        <section id="how" data-stage="pipe" className="pt-32 md:pt-48">
          <div data-rise>
            <h2 className="text-[clamp(30px,2.6vw,40px)] leading-tight font-semibold tracking-[-0.03em]">
              How a ticket shipped at Chief
            </h2>
            <p className="mt-6 max-w-[56ch] text-[19px] leading-relaxed">
              Chief was part-time, and the codebase was wide: a web app, a desktop app, shared TypeScript and a Go
              backend. So I wrote a set of Claude Code commands and agents that took a Linear ticket to a pull
              request. In my first three months I merged 149 of them, about a quarter of the team&apos;s
              human-authored merges and the second-most on the team.
            </p>
          </div>
          <ol className="mt-16 flex flex-col gap-16 md:mt-[24vh] md:gap-[28vh] md:pb-[20vh]">
            {steps.map((s, i) => (
              <li key={s.name} data-step={i} data-rise className="max-w-[44ch]">
                <h3 className="text-[26px] leading-tight font-semibold tracking-[-0.02em]">{s.name}</h3>
                <p className="mt-3 text-[18px] leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
          {pipelinePost && (
            <p className="mt-12 text-[17px] md:mt-0">
              <Link href={`/writing/${pipelinePost.slug}`} className="link font-medium">
                The longer story, with everything that broke along the way
              </Link>
            </p>
          )}
        </section>

        <section id="about" data-stage="place" className="pt-32 md:pt-48">
          <div data-rise>
            <h2 className="text-[clamp(30px,2.6vw,40px)] leading-tight font-semibold tracking-[-0.03em]">
              Where I&apos;ve worked
            </h2>
            {/* Phones have no fixed half; the second photo sits in the section instead. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${basePath}/place.jpg`}
              alt="Luis giving two thumbs up in front of the castle at Shanghai Disneyland"
              loading="lazy"
              className="mt-6 block aspect-[4/5] w-full object-cover object-[50%_78%] md:hidden"
            />
            <p className="mt-6 max-w-[56ch] text-[19px] leading-relaxed">
              I spent two and a half years at Booky building the React web app and React Native mobile app for a food and
              lifestyle deals platform in the Philippines. Now I&apos;m full-time at 24metrics, an ad fraud platform. I hand-coded its React
              front end for my first months there, learned Go this year, and now ship both halves of a feature together.
              I write the specs and docs for what I build. The role is AI Growth, so I also built the skills that draft
              blog posts and marketing videos, and I run SEO and analytics for the Integr8 site. From June to December 2026 I was also part-time at Chief, where I built the iOS
              and Android apps.
            </p>
          </div>
          <ul className="mt-12 grid gap-x-8 gap-y-6 sm:grid-cols-2" data-rise>
            {experiences.map((e) => (
              <li key={e.company}>
                <span className="block text-[19px] font-semibold">{e.company.replace(/ \(.*\)$/, "")}</span>
                <span className="block text-[16px] text-muted">
                  {e.role}, {e.period}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {posts.length > 0 && (
          <section id="writing" data-stage="place" className="pt-32 md:pt-48">
            <h2 className="text-[clamp(30px,2.6vw,40px)] leading-tight font-semibold tracking-[-0.03em]" data-rise>
              <span>Writing</span>
            </h2>
            <ul className="mt-8 flex flex-col gap-5" data-rise>
              {posts.map((post) => (
                <li key={post.slug}>
                  <Link href={`/writing/${post.slug}`} className="group block">
                    <span className="block text-[21px] leading-snug font-semibold tracking-[-0.015em] group-hover:text-accent">
                      {post.title}
                      {post.draft && " (draft)"}
                    </span>
                    <span className="block text-[16px] text-muted">{formatDate(post.date)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="contact" data-stage="place" className="pt-32 pb-24 md:pt-48 md:pb-32">
          <div data-rise>
            <h2 className="max-w-[16ch] text-[clamp(36px,3.8vw,60px)] leading-[1] font-semibold tracking-[-0.04em]">
              Need something built?
            </h2>
            <p className="mt-6 max-w-[52ch] text-[19px] leading-relaxed">
              {availability.intro} AI automations for small businesses, front ends built from Figma, and internal
              dashboards. LinkedIn is the fastest way to reach me.
            </p>
            {linkedIn && (
              <a href={linkedIn.href} target="_blank" rel="noopener noreferrer" className="btn mt-9">
                Message me on LinkedIn
              </a>
            )}
          </div>
        </section>
      </main>

      <footer className="flex flex-wrap justify-between gap-4 pb-8 text-[15px] text-muted">
        <span>Luis Goyone, {new Date().getFullYear()}</span>
        <span className="flex flex-wrap gap-5">
          {github && (
            <a href={github.href} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
              GitHub
            </a>
          )}
          {linkedIn && (
            <a href={linkedIn.href} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
              LinkedIn
            </a>
          )}
          {posts.length > 0 && (
            <a href={`${basePath}/feed.xml`} className="hover:text-foreground">
              RSS
            </a>
          )}
          <a href={`${basePath}/llms.txt`} className="hover:text-foreground">
            llms.txt
          </a>
        </span>
      </footer>
    </HomeStage>
  );
}
