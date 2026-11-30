import fs from "node:fs";
import path from "node:path";
import {
  basePath,
  profile,
  experience,
  projects,
  skills,
  systemNotes,
  certifications,
  education,
} from "@/data/profile";
import HeroScene from "@/components/HeroScene";
import AgentDiagram from "@/components/AgentDiagram";
import CountUp from "@/components/CountUp";
import Motion from "@/components/Motion";
import ProjectList from "@/components/ProjectList";

function SectionHead({ num, title }: { num: string; title: string }) {
  return (
    <div className="section-head" data-reveal>
      <h2>{title}</h2>
      <span className="section-num">{num}</span>
    </div>
  );
}

// Covers are optional: drop public/covers/<slug>.webp in and it shows up.
const coverFor = (slug: string) =>
  fs.existsSync(path.join(process.cwd(), "public", "covers", `${slug}.webp`))
    ? `${basePath}/covers/${slug}.webp`
    : undefined;

export default function Home() {
  const [first, ...rest] = profile.name.split(" ");
  const year = new Date().getFullYear();
  const projectItems = projects.map((p) => ({ ...p, cover: coverFor(p.slug) }));

  return (
    <>
      <Motion />
      <header className="nav">
        <div className="container nav-inner">
          <a href="#top" className="nav-name">{profile.name}</a>
          <nav className="nav-links">
            <a href="#about" className="hide-sm">About</a>
            <a href="#system" className="hide-sm">System</a>
            <a href="#experience" className="hide-sm">Experience</a>
            <a href="#projects">Work</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>

      <main>
        <section id="top" className="hero">
          <HeroScene />
          <div className="container hero-inner">
            <p className="eyebrow rise" style={{ "--d": "100ms" } as React.CSSProperties}>
              {profile.role} · {profile.location}
            </p>
            <h1 className="hero-name">
              <span className="line"><span style={{ "--d": "200ms" } as React.CSSProperties}>{first}</span></span>
              <span className="line"><em style={{ "--d": "320ms" } as React.CSSProperties}>{rest.join(" ")}</em></span>
            </h1>
            <p className="hero-tag rise" style={{ "--d": "520ms" } as React.CSSProperties}>{profile.tagline}</p>
            <div className="actions rise" style={{ "--d": "640ms" } as React.CSSProperties}>
              <a className="link" href={`mailto:${profile.email}`}>Get in touch</a>
              {profile.resumeUrl && (
                <a className="link" href={profile.resumeUrl} target="_blank" rel="noreferrer">Résumé</a>
              )}
              {profile.links.map((l) => (
                <a key={l.label} className="link" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
              ))}
            </div>
          </div>
          <a href="#about" className="scroll-cue rise" style={{ "--d": "900ms" } as React.CSSProperties} aria-label="Scroll to About">
            <span className="scroll-line" />
            Scroll
          </a>
        </section>

        <div className="container">
          <section id="about" className="section about">
            <SectionHead num="01" title="About" />
            {profile.about.map((p, i) => <p key={i} data-reveal>{p}</p>)}
            <dl className="stats" data-reveal>
              {profile.stats.map((s) => (
                <div key={s.label}>
                  <dt><CountUp value={s.value} /></dt>
                  <dd>{s.label}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="system" className="section">
            <SectionHead num="02" title="Inside an agent system" />
            <p className="section-lede" data-reveal>
              A simplified view of the multi-agent learning platform I built at Belsterns: how a request moves from the learner to the models and back.
            </p>
            <AgentDiagram />
            <div className="notes">
              {systemNotes.map((n, i) => (
                <div key={n.title} className="note" data-reveal>
                  <span className="note-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{n.title}</h3>
                  <p>{n.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="experience" className="section">
            <SectionHead num="03" title="Experience" />
            {experience.map((job) => (
              <article key={job.company + job.period} className="entry" data-reveal>
                <div className="entry-meta">{job.period}<br />{job.location}</div>
                <div>
                  <h3>{job.title} <span>· {job.company}</span></h3>
                  <ul>{job.points.map((pt, i) => <li key={i}>{pt}</li>)}</ul>
                  <div className="tags">{job.stack.map((s) => <span key={s}>{s}</span>)}</div>
                </div>
              </article>
            ))}
          </section>

          <section id="projects" className="section">
            <SectionHead num="04" title="Selected Work" />
            <ProjectList items={projectItems} />
          </section>

          <section className="section">
            <SectionHead num="05" title="Skills" />
            <dl className="skills">
              {skills.map((g) => (
                <div key={g.group} className="skill-row" data-reveal>
                  <dt>{g.group}</dt>
                  <dd>{g.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="section">
            <SectionHead num="06" title="Education" />
            {education.map((e) => (
              <article key={e.school} className="entry" data-reveal>
                <div className="entry-meta">{e.period}</div>
                <div>
                  <h3>{e.degree} <span>· {e.school}</span></h3>
                  {e.note && <p>{e.note}</p>}
                </div>
              </article>
            ))}
          </section>

          <section className="section">
            <SectionHead num="07" title="Certifications" />
            {certifications.map((c) => (
              <article key={c.name} className="entry" data-reveal>
                <div className="entry-meta">{c.issuer}</div>
                <div><h3>{c.name}</h3></div>
              </article>
            ))}
          </section>

          <section id="contact" className="contact">
            <p className="eyebrow" data-reveal>Contact</p>
            <h2 data-reveal>Let&rsquo;s build something <em>together.</em></h2>
            <p data-reveal>Open to new opportunities and conversations. The best way to reach me is by email.</p>
            <a className="link mail" href={`mailto:${profile.email}`} data-reveal>{profile.email}</a>
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <span>© {year} {profile.name}</span>
          <span>{profile.location}</span>
        </div>
      </footer>
    </>
  );
}
