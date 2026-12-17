import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  createBrowserRouter,
  Link,
  NavLink,
  Outlet,
  RouterProvider,
  useLocation,
  useParams,
  useSearchParams,
  type RouteObject,
} from "react-router";
import { disciplines, workCategories, type Project } from "./content";
import { defaultPortfolioData, usePortfolioData, type PortfolioData } from "./lib/portfolioData";
import { ThemeToggle } from "./lib/theme";
import { Icon, OrbitStudy, Portrait, ProjectArtwork } from "./visuals";

const PortfolioContext = createContext<PortfolioData>(defaultPortfolioData);
const usePortfolio = () => useContext(PortfolioContext);

const navItems = [
  { to: "/", label: "Home" },
  { to: "/work", label: "Work" },
  { to: "/playground", label: "Playground" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

function Wordmark({ onNavigate }: { onNavigate?: () => void }) {
  const { profile } = usePortfolio();
  return (
    <Link to="/" className="wordmark" aria-label={`${profile.name} — home`} onClick={onNavigate}>
      <Icon name="spark" size={18} />
      <span>
        {profile.name.toUpperCase()}
        <span className="wordmark-period">.</span>
      </span>
    </Link>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (menuOpen && event.key === "Escape") {
          setMenuOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="shell header-inner">
        <Wordmark onNavigate={() => setMenuOpen(false)} />
        <nav
          id="main-navigation"
          aria-label="Main navigation"
          className={`menu${menuOpen ? " menu--open" : ""}`}
        >
          {navItems.map(({ to, label }, index) => (
            <NavLink key={to} to={to} end={to === "/"} onClick={() => setMenuOpen(false)}>
              <span className="mobile-nav-count mono" aria-hidden="true">
                0{index + 1} /
              </span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <button
            className="menu-toggle"
            ref={toggle}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
          <Link className="availability mono" to="/contact">
            <span /> OPEN TO COLLABORATE
          </Link>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const { settings, profile } = usePortfolio();
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div>
          <Wordmark />
          <p className="mono">{settings.footer.toUpperCase()}</p>
        </div>
        <p className="mono footer-credit">
          © {new Date().getFullYear()} {profile.name.toUpperCase()}
        </p>
        <a href="#top" className="back-top mono">
          BACK TO TOP <Icon name="up-right" size={15} />
        </a>
      </div>
    </footer>
  );
}

function Layout() {
  const portfolio = usePortfolioData();
  const { pathname, hash } = useLocation();
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current !== pathname) {
      window.scrollTo({ top: 0, behavior: "instant" });
      main.current?.focus({ preventScroll: true });
      previousPath.current = pathname;
    }
    if (hash) document.getElementById(decodeURI(hash.slice(1)))?.scrollIntoView();
  }, [pathname, hash]);

  useEffect(() => {
    const title = document.querySelector<HTMLElement>("[data-page-title]")?.dataset.pageTitle;
    document.title = title ? `${title} — Osin Great` : "Osin Great — Personal Portfolio";
  }, [pathname]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.replace("reveal-pending", "revealed");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 },
    );
    const elements = main.current?.querySelectorAll<HTMLElement>("[data-reveal]");
    elements?.forEach((element) => {
      if (element.getBoundingClientRect().top > window.innerHeight) {
        element.classList.add("reveal-pending");
        observer.observe(element);
      }
    });
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <PortfolioContext.Provider value={portfolio}>
      <div id="top" className="site">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header key={pathname} />
        <main id="main" ref={main} tabIndex={-1}>
          <div className="page-enter" key={pathname}>
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    </PortfolioContext.Provider>
  );
}

function Label({ number, children }: { number: string; children: ReactNode }) {
  return (
    <p className="section-label mono">
      <span>{number}</span>
      <span className="label-divider">/</span>
      {children}
    </p>
  );
}

function Action({
  to,
  children,
  secondary = false,
  icon = "up-right",
}: {
  to: string;
  children: ReactNode;
  secondary?: boolean;
  icon?: string;
}) {
  return (
    <Link to={to} className={`action${secondary ? " action--secondary" : ""}`}>
      {children}
      <Icon name={icon} size={17} />
    </Link>
  );
}

function TextLink({
  to,
  children,
  icon = "up-right",
}: {
  to: string;
  children: ReactNode;
  icon?: string;
}) {
  return (
    <Link to={to} className="text-link">
      {children}
      <Icon name={icon} size={17} />
    </Link>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const label = workCategories.find(({ category }) => category === project.category)?.label;
  return (
    <Link className="project-card" to={`/work/${project.id}`}>
      <div className="project-image-wrap">
        <ProjectArtwork project={project} />
        <span className="project-arrow">
          <Icon name="up-right" size={22} />
        </span>
      </div>
      <div className="project-caption">
        <div>
          <p className="mono project-category">{label}</p>
          <h3>
            {project.title}
            <span>.</span>
          </h3>
        </div>
        <p>{project.summary}</p>
      </div>
    </Link>
  );
}

function Hero() {
  const { settings, profile, loading } = usePortfolio();
  const hero = useRef<HTMLElement>(null);
  const visual = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = hero.current;
    const portrait = visual.current;
    if (!frame || !portrait) return;
    const motion = window.matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-width: 821px)",
    );
    let animation = 0;
    const move = () => {
      if (animation || !motion.matches || window.scrollY > frame.offsetHeight + frame.offsetTop)
        return;
      animation = window.requestAnimationFrame(() => {
        portrait.style.setProperty(
          "--portrait-offset",
          `${Math.min(window.scrollY * 0.075, 23)}px`,
        );
        animation = 0;
      });
    };
    window.addEventListener("scroll", move, { passive: true });
    return () => {
      window.removeEventListener("scroll", move);
      window.cancelAnimationFrame(animation);
    };
  }, []);

  return (
    <section className="hero" ref={hero}>
      <div className="shell">
        <div className="hero-layout">
          <div className="hero-copy">
            <p className="hero-kicker mono">
              <span /> {settings.footer.toUpperCase()}
            </p>
            <h1 className="hero-title" aria-label={profile.name}>
              <span>{profile.name.trim().split(/\s+/)[0].toUpperCase()}</span>
              <span>
                {profile.name.trim().split(/\s+/).slice(1).join(" ").toUpperCase()}
                <span className="hero-period">.</span>
              </span>
            </h1>
            {settings.headline === defaultPortfolioData.settings.headline ? (
              <p className="hero-statement">
                Exploring ideas. Creating possibilities.
                <br className="hero-break" /> <strong>Building the future.</strong>
              </p>
            ) : (
              <p className="hero-statement">{settings.headline}</p>
            )}
            <p className="hero-intro">{settings.intro}</p>
            <div className="hero-actions">
              <Action to="/work">Explore my work</Action>
              <Action to="/about" secondary icon="right">
                More about me
              </Action>
            </div>
          </div>
          <div className="hero-visual" ref={visual}>
            <Portrait src={profile.photoUrl} loading={loading} />
          </div>
        </div>
        <div className="hero-bottom mono">
          <a href="#introduction" className="scroll-link">
            <Icon name="down" size={15} /> SCROLL TO EXPLORE
          </a>
          <span className="hero-bottom-line" aria-hidden="true" />
          <span className="hero-edition">
            DESIGN <i /> STRATEGY <i /> TECHNOLOGY
          </span>
          <span className="hero-edition-mobile">INDEX / 01</span>
        </div>
      </div>
    </section>
  );
}

function Invitation() {
  return (
    <section className="section invitation">
      <div className="shell invitation-inner" data-reveal>
        <div>
          <Label number="06">GET IN TOUCH</Label>
          <h2>
            Let’s make
            <br /> something<span>.</span>
          </h2>
        </div>
        <div className="invitation-copy">
          <p>
            Have a collaboration in mind, a professional opportunity, or just something interesting
            to talk about? I’d like to hear from you.
          </p>
          <Action to="/contact">Get in touch</Action>
        </div>
      </div>
    </section>
  );
}

function Home() {
  const { projects, profile, loading } = usePortfolio();
  const featured = projects.filter((project) => project.featured);
  const selectedProjects = (featured.length > 0 ? featured : projects).slice(0, 2);

  return (
    <>
      <Hero />
      <section id="introduction" className="section intro-section">
        <div className="shell intro-layout" data-reveal>
          <Label number="01">INTRODUCTION</Label>
          <div>
            <h2>
              I’m interested in what happens <span>between disciplines.</span>
            </h2>
            <p>
              I like turning early ideas into things people can see, use, or build on. Sometimes
              that’s a visual system. Sometimes it’s a plan, a small piece of software, or a reason
              for people to come together.
            </p>
          </div>
          <Icon name="spark" size={39} />
        </div>
      </section>
      <section className="section selected-section">
        <div className="shell">
          <div className="section-heading" data-reveal>
            <div>
              <Label number="02">THE PORTFOLIO</Label>
              <h2>
                Selected work<span>.</span>
              </h2>
            </div>
            <TextLink to="/work">View all work</TextLink>
          </div>
          <div className="project-grid selected-grid" data-reveal>
            {selectedProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>
      <section className="section disciplines-section">
        <div className="shell disciplines-layout" data-reveal>
          <div>
            <Label number="03">AREAS OF WORK</Label>
            <h2>
              What I do<span>.</span>
            </h2>
            <p>Four overlapping areas I keep coming back to.</p>
          </div>
          <div className="discipline-list">
            {disciplines.map((discipline, index) => (
              <Link
                className="discipline-row"
                to={`/work?category=${discipline.category}`}
                key={discipline.category}
              >
                <span className="discipline-number mono">0{index + 1}</span>
                <Icon name={discipline.icon} size={22} />
                <div>
                  <h3>{discipline.name}</h3>
                  <p>{discipline.description}</p>
                </div>
                <Icon name="up-right" size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section playground-preview">
        <div className="shell playground-layout" data-reveal>
          <div>
            <Label number="04">THE EXPERIMENTS</Label>
            <h2>
              The Playground<span>.</span>
            </h2>
            <p>
              A space for the things I’m still figuring out: AI experiments, small software builds,
              automations, and ideas I want to test before I know where they’ll lead.
            </p>
            <Action to="/playground" secondary>
              Enter the Playground
            </Action>
          </div>
          <OrbitStudy />
        </div>
      </section>
      <section className="section about-preview">
        <div className="shell about-layout" data-reveal>
          <Portrait variant="about" src={profile.photoUrl} loading={loading} />
          <div>
            <Label number="05">THE PERSON</Label>
            <h2>
              Hi, I’m {profile.name.trim().split(/\s+/)[0]}
              <span>.</span>
            </h2>
            <p>
              I’m a multidisciplinary maker. I’m most at home when a project gives me a reason to
              learn something, make a rough first version, and bring other people into the process.
            </p>
            <TextLink to="/about">A little more about me</TextLink>
          </div>
        </div>
      </section>
      <Invitation />
    </>
  );
}

function PageHeading({
  index,
  label,
  title,
  description,
  pageTitle,
}: {
  index: string;
  label: string;
  title: string;
  description: string;
  pageTitle: string;
}) {
  return (
    <div className="page-heading shell" data-page-title={pageTitle}>
      <Label number={index}>{label}</Label>
      <h1>
        {title}
        <span>.</span>
      </h1>
      <p>{description}</p>
      <span className="page-heading-mark" aria-hidden="true">
        <Icon name="spark" size={56} />
      </span>
    </div>
  );
}

function Work() {
  const { projects } = usePortfolio();
  const [params, setParams] = useSearchParams();
  const category =
    workCategories.find((item) => item.category === params.get("category"))?.category ?? "";
  const shown = category ? projects.filter((project) => project.category === category) : projects;

  return (
    <>
      <PageHeading
        index="02"
        label="THE PORTFOLIO"
        title="Selected work"
        pageTitle="Work"
        description="A collection of concept case studies across design, strategy, community, and software. These are placeholders, not client engagements."
      />
      <section className="shell page-content" aria-label="Project gallery">
        <div className="filter-bar">
          <div className="filters" role="group" aria-label="Filter projects">
            {[{ category: "", label: "All work" }, ...workCategories].map((item) => (
              <button
                className="filter"
                type="button"
                key={item.category}
                aria-pressed={item.category === category}
                onClick={() => setParams(item.category ? { category: item.category } : {})}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="mono filter-count" aria-live="polite">
            {String(shown.length).padStart(2, "0")} / PROJECTS
          </span>
        </div>
        <div className="project-grid">
          {shown.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
    </>
  );
}

function CaseStudy() {
  const { projects } = usePortfolio();
  const { projectId } = useParams();
  const project = projects.find(({ id }) => projectId === id);
  if (!project) return <NotFound />;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const category = workCategories.find((item) => item.category === project.category)?.label;
  const sections = [
    ["Background", project.background],
    ["Objective", project.objective],
    ...(project.role ? [["My role", project.role]] : []),
    ["My contribution", project.contribution],
    ["Process", project.process],
    ["Outcome", project.outcome],
    ...(project.tools ? [["Tools & technologies", project.tools]] : []),
  ].filter(([, text]) => Boolean(text));
  return (
    <article className="shell case-study" data-page-title={project.title}>
      <TextLink to="/work" icon="left">
        All work
      </TextLink>
      <div className="case-heading">
        <Label number="CASE STUDY">{category}</Label>
        <h1>
          {project.title}
          <span>.</span>
        </h1>
        <p>{project.summary}</p>
      </div>
      <ProjectArtwork project={project} />
      {project.galleryMedia && project.galleryMedia.length > 0 && (
        <section className="case-gallery" aria-label="Project media gallery">
          {project.galleryMedia.map((media) =>
            media.mime.startsWith("video/") ? (
              <video
                key={media.url}
                controls
                playsInline
                preload="metadata"
                aria-label={`${project.title}: ${media.name}`}
              >
                <source src={media.url} type={media.mime} />
                <a href={media.url}>Open {media.name}</a>
              </video>
            ) : (
              <img
                key={media.url}
                src={media.url}
                alt={`${project.title}: ${media.name}`}
                loading="lazy"
              />
            ),
          )}
        </section>
      )}
      <div className="case-details">
        {sections.map(([label, text], index) => (
          <section className="case-row" key={label} data-reveal>
            <span className="mono">0{index + 1}</span>
            <h2>{label}</h2>
            <p>{text}</p>
          </section>
        ))}
        {project.links && project.links.length > 0 && (
          <section className="case-row" data-reveal>
            <span className="mono">0{sections.length + 1}</span>
            <h2>Links</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              {project.links.map((item) => (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-link"
                >
                  {item.label || item.url}
                  <Icon name="up-right" size={17} />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
      <div className="next-project">
        <span className="mono">NEXT CASE STUDY</span>
        <TextLink to={`/work/${next.id}`}>{next.title}</TextLink>
      </div>
    </article>
  );
}

function Playground() {
  const { experiments } = usePortfolio();
  const [status, setStatus] = useState("All");
  const shown = experiments.filter(
    (experiment) => status === "All" || experiment.status === status,
  );
  return (
    <>
      <PageHeading
        index="03"
        label="THE EXPERIMENTS"
        title="The Playground"
        pageTitle="Playground"
        description="A place to test ideas without needing them to become finished projects. A few are sketched out below, and one is ready to play with."
      />
      <section className="shell page-content">
        <div className="lab-feature">
          <div>
            <Label number="LIVE">INTERACTIVE STUDY</Label>
            <h2>
              Orbit Study<span>.</span>
            </h2>
            <p>
              One shape, twelve rotations. Move the phase control to change how the geometry
              overlaps.
            </p>
          </div>
          <OrbitStudy interactive />
        </div>
        <div className="filter-bar">
          <div className="filters" role="group" aria-label="Filter experiments by status">
            {["All", "Exploring", "In Progress", "Completed"].map((item) => (
              <button
                key={item}
                className="filter"
                type="button"
                aria-pressed={item === status}
                onClick={() => setStatus(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <span className="mono filter-count" aria-live="polite">
            {String(shown.length).padStart(2, "0")} / EXPERIMENTS
          </span>
        </div>
        <div className="experiment-list">
          {shown.map((experiment, index) => (
            <details key={experiment.id} className="experiment">
              <summary>
                <span className="mono experiment-index">{String(index + 1).padStart(2, "0")}</span>
                <span>
                  <span className="mono experiment-field">{experiment.field}</span>
                  <strong className="experiment-name">{experiment.name}</strong>
                </span>
                <span className="experiment-description">{experiment.description}</span>
                <span
                  className={`status status--${experiment.status.toLowerCase().replace(" ", "-")} mono`}
                >
                  {experiment.status}
                </span>
                <Icon name="plus" size={21} />
              </summary>
              <div className="experiment-note">
                <Label number={String(index + 1).padStart(2, "0")}>
                  {experiment.status === "Completed" ? "BUILD NOTE" : "CONCEPT NOTE"}
                </Label>
                <div>
                  <p>{experiment.note}</p>
                  {experiment.tools && <p>Tools & technologies: {experiment.tools}</p>}
                  {experiment.links && experiment.links.length > 0 && (
                    <div className="experiment-links">
                      {experiment.links.map((item) => (
                        <a key={item.url} href={item.url} target="_blank" rel="noreferrer">
                          {item.label || item.url}
                          <Icon name="up-right" size={17} />
                        </a>
                      ))}
                    </div>
                  )}
                  {experiment.galleryMedia && experiment.galleryMedia.length > 0 && (
                    <div className="case-gallery">
                      {experiment.galleryMedia.map((media) =>
                        media.mime.startsWith("video/") ? (
                          <video
                            key={media.url}
                            controls
                            playsInline
                            preload="metadata"
                            aria-label={`${experiment.name}: ${media.name}`}
                          >
                            <source src={media.url} type={media.mime} />
                            <a href={media.url}>Open {media.name}</a>
                          </video>
                        ) : (
                          <img
                            key={media.url}
                            src={media.url}
                            alt={`${experiment.name}: ${media.name}`}
                            loading="lazy"
                          />
                        ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

function About() {
  const { profile, loading } = usePortfolio();
  return (
    <>
      <section className="shell about-page-hero" data-page-title="About">
        <div>
          <Label number="04">THE PERSON</Label>
          <h1>
            Hi, I’m
            <br />
            {profile.name.trim().split(/\s+/)[0] || "Osin"}
            <span>.</span>
          </h1>
          <p>{profile.introduction}</p>
        </div>
        <Portrait variant="about" src={profile.photoUrl} loading={loading} />
      </section>
      <section className="section about-story">
        <div className="shell story-layout" data-reveal>
          <div>
            <Label number="01">MY STORY</Label>
            <h2>
              Curiosity is the throughline<span>.</span>
            </h2>
          </div>
          <div>
            <p>{profile.biography}</p>
            <p>
              I usually start by asking questions and making something small enough to try. I like
              showing rough work early, listening for what’s confusing or missing, and being willing
              to change direction.
            </p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="shell disciplines-layout" data-reveal>
          <div>
            <Label number="02">DISCIPLINES</Label>
            <h2>
              Where I work<span>.</span>
            </h2>
          </div>
          <div className="discipline-list">
            {disciplines.map((item, index) => (
              <Link
                key={item.name}
                to={`/work?category=${item.category}`}
                className="discipline-row"
              >
                <span className="discipline-number mono">0{index + 1}</span>
                <Icon name={item.icon} size={22} />
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                </div>
                <Icon name="up-right" size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section about-story">
        <div className="shell story-layout" data-reveal>
          <div>
            <Label number="03">EXPERIENCE & LEARNING</Label>
            <h2>
              A work in progress<span>.</span>
            </h2>
          </div>
          <div>
            <h3>Experience and milestones</h3>
            <p>
              A verified timeline of roles, collaborations, and milestones will be added here. In
              the meantime, the Work page uses clearly marked concepts to show the kind of problems
              I’d like to take on.
            </p>
            <h3>What I’m learning now</h3>
            <p>{profile.interests}</p>
            <h3>Skills and disciplines</h3>
            <p>{profile.skills}</p>
            {profile.email && (
              <a className="text-link" href={`mailto:${profile.email}`}>
                {profile.email}
                <Icon name="up-right" size={17} />
              </a>
            )}
            {profile.socials.length > 0 && (
              <div className="social-list">
                {profile.socials.map((social) => (
                  <a key={social.name} href={social.url} target="_blank" rel="noreferrer">
                    {social.name}
                    <Icon name="up-right" size={17} />
                  </a>
                ))}
              </div>
            )}
            <TextLink to="/playground">Explore the learning log</TextLink>
          </div>
        </div>
      </section>
      <Invitation />
    </>
  );
}

function Contact() {
  const { settings, profile } = usePortfolio();
  const contactEmail = settings.email;
  const socials = profile.socials;
  const [draft, setDraft] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  function openDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const subject = `${values.get("topic")} — ${values.get("name")}`;
    const body = `Hi ${profile.name.trim().split(/\s+/)[0]},\n\n${values.get("message")}\n\n${values.get("name")}\n${values.get("email")}`;
    setDraft(`To: ${contactEmail}\nSubject: ${subject}\n\n${body}`);
    setCopyStatus("");
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopyStatus("Draft copied.");
    } catch {
      setCopyStatus("Copy is unavailable. Select the draft text to copy it manually.");
    }
  }
  return (
    <>
      <PageHeading
        index="05"
        label="GET IN TOUCH"
        title="Let’s talk"
        pageTitle="Contact"
        description="I’m open to creative collaborations, professional opportunities, and good conversations. Tell me what you have in mind."
      />
      <div className="shell page-content contact-layout">
        <div className="contact-details">
          <Label number="01">DIRECT CONTACT</Label>
          <a className="contact-email" href={`mailto:${contactEmail}`}>
            {contactEmail}
            <Icon name="up-right" size={20} />
          </a>
          <div className="social-list">
            <Label number="02">ELSEWHERE</Label>
            {socials.map((social) => (
              <a key={social.name} href={social.url} target="_blank" rel="noreferrer">
                {social.name}
                <Icon name="up-right" size={17} />
              </a>
            ))}
          </div>
        </div>
        <form className="contact-form" onSubmit={openDraft}>
          <h2>
            Write a message<span>.</span>
          </h2>
          <div className="form-split">
            <label>
              Your name
              <input name="name" autoComplete="name" placeholder="Jane Smith" required />
            </label>
            <label>
              Your email
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="jane@example.com"
                required
              />
            </label>
          </div>
          <label>
            What’s it about?
            <select name="topic" defaultValue="" required>
              <option value="" disabled>
                Select an enquiry type
              </option>
              <option>Creative collaboration</option>
              <option>Professional opportunity</option>
              <option>Project enquiry</option>
              <option>Just saying hello</option>
            </select>
          </label>
          <label>
            Your message
            <textarea
              name="message"
              placeholder="Tell me a little about what you’re thinking."
              rows={5}
              required
            />
          </label>
          <button className="action" type="submit">
            Open email draft <Icon name="up-right" size={17} />
          </button>
          <p className="form-note">
            Opens your email app with a draft. Nothing is sent or stored by this site.
          </p>
          {draft && (
            <div className="draft-fallback">
              <label>
                Draft to copy
                <textarea value={draft} rows={6} readOnly />
              </label>
              <button className="text-link" type="button" onClick={copyDraft}>
                Copy draft <Icon name="right" size={17} />
              </button>
              <p className="form-note" aria-live="polite">
                {copyStatus || "Replace the placeholder address before sending."}
              </p>
            </div>
          )}
        </form>
      </div>
    </>
  );
}

function NotFound() {
  return (
    <section className="shell missing-page" data-page-title="Page not found">
      <Label number="404">PAGE NOT FOUND</Label>
      <h1>
        Off the map<span>.</span>
      </h1>
      <p>This page isn’t here. Try the homepage or explore the work.</p>
      <Action to="/" secondary icon="left">
        Back to home
      </Action>
    </section>
  );
}

// Admin routes are lazy-loaded so public visitors never download CMS code.
// Access is enforced by Supabase Auth and database Row-Level Security.
const adminRoutes: RouteObject[] = [
  {
    path: "/admin",
    lazy: async () => ({ Component: (await import("./admin/Admin")).AdminShell }),
    HydrateFallback: () => <p role="status">Loading workspace…</p>,
    children: [
      {
        index: true,
        lazy: async () => ({ Component: (await import("./admin/Admin")).Overview }),
      },
      {
        path: "projects",
        lazy: async () => ({ Component: (await import("./admin/Admin")).Projects }),
      },
      {
        path: "projects/new",
        lazy: async () => ({ Component: (await import("./admin/Admin")).ProjectEditor }),
      },
      {
        path: "projects/:id",
        lazy: async () => ({ Component: (await import("./admin/Admin")).ProjectEditor }),
      },
      {
        path: "playground",
        lazy: async () => ({ Component: (await import("./admin/Admin")).Playground }),
      },
      {
        path: "playground/new",
        lazy: async () => ({ Component: (await import("./admin/Admin")).ExperimentEditor }),
      },
      {
        path: "playground/:id",
        lazy: async () => ({ Component: (await import("./admin/Admin")).ExperimentEditor }),
      },
      {
        path: "media",
        lazy: async () => ({ Component: (await import("./admin/Admin")).MediaLibrary }),
      },
      {
        path: "profile",
        lazy: async () => ({ Component: (await import("./admin/Admin")).Profile }),
      },
      {
        path: "settings",
        lazy: async () => ({ Component: (await import("./admin/Admin")).WebsiteSettings }),
      },
      {
        path: "*",
        lazy: async () => ({ Component: (await import("./admin/Admin")).AdminNotFound }),
      },
    ],
  },
];

const router = createBrowserRouter([
  ...adminRoutes,
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "work", Component: Work },
      { path: "work/:projectId", Component: CaseStudy },
      { path: "playground", Component: Playground },
      { path: "about", Component: About },
      { path: "contact", Component: Contact },
      { path: "*", Component: NotFound },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
