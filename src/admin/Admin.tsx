import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import type { Session } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { ThemeToggle } from "../lib/theme";
import {
  adminRepository,
  assetUse,
  categoryLabel,
  folders,
  projectCategoryOptions,
  statuses,
  type Asset,
  type Folder,
  type ProjectRecord,
} from "./model";
import {
  Button,
  DeleteDialog,
  Dialog,
  Empty,
  Glyph,
  Heading,
  IconButton,
  LinkButton,
  PageTitle,
  Panel,
  Search,
  SelectField,
  Status,
  TextField,
  Thumb,
  ToastProvider,
  UploadButton,
  dateLabel,
  useToast,
  useWorkspace,
} from "./ui";
import "./admin.css";

export { ExperimentEditor, Profile, ProjectEditor, WebsiteSettings } from "./editors";

const base = "/admin";
const navigation = [
  { label: "Overview", path: base, icon: "overview" },
  { label: "Projects", path: `${base}/projects`, icon: "projects" },
  { label: "Playground", path: `${base}/playground`, icon: "flask" },
  { label: "Media Library", path: `${base}/media`, icon: "media" },
  { label: "Profile", path: `${base}/profile`, icon: "profile" },
  { label: "Website Settings", path: `${base}/settings`, icon: "settings" },
];

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (authError) {
      setError(authError.message);
      setBusy(false);
    }
  }

  return (
    <div className="cms cms--login">
      <ThemeToggle className="theme-toggle cms-login-theme-toggle" />
      <div className="cms-login-content">
        <PageTitle
          index="AUTHENTICATION"
          title="Sign in"
          description="Sign in with your Supabase administrator account to manage portfolio content."
        />
        <Panel title="Studio access">
          <form className="cms-form-fields" onSubmit={(e) => void handleSubmit(e)}>
            <TextField
              label="Email"
              type="email"
              required
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
            />
            <TextField
              label="Password"
              type="password"
              required
              value={password}
              onChange={setPassword}
              placeholder="••••••••"
            />
            {error && (
              <p className="cms-editor-notice" role="alert">
                <Glyph name="info" size={17} />
                <span>{error}</span>
              </p>
            )}
            <div className="cms-editor-actions">
              <Button type="submit" tone="primary" icon="check" disabled={busy}>
                {busy ? "Signing in…" : "Sign in"}
              </Button>
              <a className="cms-button cms-button--ghost" href="/">
                Back to portfolio
              </a>
            </div>
          </form>
        </Panel>
      </div>
    </div>
  );
}

export function AdminShell() {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const main = useRef<HTMLElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const authUserId = useRef<string | null>(null);
  const { profile, loading } = useWorkspace();
  const area =
    navigation.find(
      (item) =>
        item.path !== base && (pathname === item.path || pathname.startsWith(`${item.path}/`)),
    ) ?? navigation[0];
  const editing = pathname.split("/").filter(Boolean).length > 2;
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      authUserId.current = data.session?.user.id ?? null;
      setAuthReady(true);
      if (data.session) void adminRepository.initialize();
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      const previousUserId = authUserId.current;
      authUserId.current = nextSession?.user.id ?? null;
      setSession(nextSession);
      setAuthReady(true);
      if (event === "SIGNED_IN" && nextSession && nextSession.user.id !== previousUserId) {
        void adminRepository.initialize(true);
      }
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    document.title = `${area.label} — Osin CMS`;
    window.scrollTo({ top: 0, behavior: "instant" });
    if (previousPath.current !== pathname) {
      main.current?.focus({ preventScroll: true });
      previousPath.current = pathname;
    }
  }, [pathname, area.label]);

  useEffect(() => {
    if (mobileOpen)
      sidebar.current?.querySelector<HTMLElement>(".cms-nav a[aria-current], .cms-nav a")?.focus();
  }, [mobileOpen]);

  function closeMenu(focus = false) {
    setMobileOpen(false);
    if (focus) menuButton.current?.focus();
  }

  if (!authReady) {
    return (
      <div className="cms" style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <p role="status" className="cms-muted">
          Checking session…
        </p>
      </div>
    );
  }

  if (isSupabaseConfigured && !session) {
    return <AdminLogin />;
  }

  return (
    <ToastProvider>
      <div
        className={`cms${collapsed ? " cms--collapsed" : ""}${mobileOpen ? " cms--menu-open" : ""}`}
        onKeyDown={(event) => {
          if (event.key === "Escape" && mobileOpen) closeMenu(true);
          if (
            event.key === "Tab" &&
            mobileOpen &&
            window.matchMedia("(max-width: 735px)").matches
          ) {
            const links = sidebar.current?.querySelectorAll<HTMLAnchorElement>("a[href]");
            if (!links?.length) return;
            const first = links[0];
            const last = links[links.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <a className="skip-link" href="#cms-content">
          Skip to workspace content
        </a>
        {mobileOpen && (
          <button
            className="cms-overlay"
            aria-label="Close sidebar"
            type="button"
            tabIndex={-1}
            onClick={() => closeMenu(true)}
          />
        )}
        <aside
          ref={sidebar}
          className="cms-sidebar"
          id="cms-sidebar"
          aria-label="Administrative sidebar"
        >
          <div className="cms-sidebar-top">
            <Link
              className="cms-wordmark"
              to={base}
              aria-label="Osin Great — overview"
              onClick={() => closeMenu()}
            >
              <span className="cms-mark">
                <Glyph name="spark" size={24} />
              </span>
              <span className="cms-wordmark-copy">
                <strong>
                  OSIN GREAT<b>.</b>
                </strong>
                <small>CONTENT STUDIO</small>
              </span>
            </Link>
          </div>
          <nav className="cms-nav" aria-label="Workspace navigation">
            <p className="cms-nav-label">WORKSPACE</p>
            {navigation.slice(0, 4).map(({ path, label, icon }) => (
              <NavLink
                end={path === base}
                to={path}
                key={path}
                onClick={() => closeMenu()}
                title={label}
                aria-label={label}
              >
                <Glyph name={icon} />
                <span>{label}</span>
              </NavLink>
            ))}
            <p className="cms-nav-label">PREFERENCES</p>
            {navigation.slice(4).map(({ path, label, icon }) => (
              <NavLink
                to={path}
                key={path}
                onClick={() => closeMenu()}
                title={label}
                aria-label={label}
              >
                <Glyph name={icon} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="cms-sidebar-bottom">
            <div className="cms-sidebar-theme">
              <span className="cms-theme-label mono">APPEARANCE</span>
              <ThemeToggle className="theme-toggle cms-theme-toggle" />
            </div>
            <div className="cms-environment">
              <i />
              <span>{isSupabaseConfigured ? "SUPABASE CONNECTED" : "LOCAL WORKSPACE"}</span>
            </div>
            <Link
              to={`${base}/profile`}
              className="cms-account"
              title="Open profile"
              onClick={() => closeMenu()}
              aria-label="Open workspace profile"
            >
              <span className="cms-avatar">
                {profile.name
                  .trim()
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0].toUpperCase())
                  .join("") || "OG"}
              </span>
              <span className="cms-account-copy">
                <strong>{profile.name}</strong>
                <small>Workspace profile</small>
              </span>
              <Glyph name="chevron" size={16} />
            </Link>
          </div>
        </aside>
        <div className="cms-main-column">
          <header className="cms-topbar">
            <div className="cms-top-left">
              <IconButton
                className="cms-collapse"
                icon="sidebar"
                label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!collapsed}
                aria-controls="cms-sidebar"
                onClick={() => setCollapsed(!collapsed)}
              />
              <button
                ref={menuButton}
                type="button"
                className="cms-button cms-button--ghost cms-icon-button cms-mobile-toggle"
                aria-label={mobileOpen ? "Close sidebar" : "Open sidebar"}
                aria-expanded={mobileOpen}
                aria-controls="cms-sidebar"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                <Glyph name={mobileOpen ? "close" : "menu"} />
              </button>
              <span className="cms-top-divider" />
              <nav className="cms-crumbs" aria-label="Breadcrumb">
                <Link to={base}>Studio</Link>
                <Glyph name="chevron" size={13} />
                {editing ? (
                  <>
                    <Link to={area.path}>{area.label}</Link>
                    <Glyph name="chevron" size={13} />
                    <span>{pathname.endsWith("/new") ? "New" : "Edit"}</span>
                  </>
                ) : (
                  <span>{area.label}</span>
                )}
              </nav>
            </div>
            <div className="cms-top-actions">
              <span className="cms-preview-badge">
                <i /> {isSupabaseConfigured ? "Live CMS" : "Preview mode"}
              </span>
              {isSupabaseConfigured && supabase && (
                <Button
                  tone="ghost"
                  onClick={() => {
                    void supabase?.auth.signOut();
                  }}
                >
                  Sign out
                </Button>
              )}
              <a
                className="cms-button cms-button--secondary cms-live-link"
                href="/"
                target="_blank"
                rel="noreferrer"
              >
                <span>View portfolio</span>
                <Glyph name="up-right" size={16} />
              </a>
            </div>
          </header>
          <main id="cms-content" tabIndex={-1} ref={main} className="cms-content">
            {loading ? (
              <p role="status" className="cms-muted">
                Syncing workspace with Supabase…
              </p>
            ) : (
              <Outlet />
            )}
          </main>
          <footer className="cms-footer">
            <span>OSIN GREAT. / CONTENT STUDIO</span>
            <span>
              {isSupabaseConfigured
                ? "SUPABASE POSTGRES & STORAGE"
                : "SESSION ONLY · NO LIVE PUBLISHING"}
            </span>
          </footer>
        </div>
      </div>
    </ToastProvider>
  );
}

function StudioArt() {
  return (
    <div className="cms-banner-art" aria-hidden="true">
      <svg viewBox="0 0 460 182" fill="none" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="cms-grid" width="23" height="23" patternUnits="userSpaceOnUse">
            <path d="M23 0H0v23" stroke="currentColor" strokeOpacity=".13" />
          </pattern>
        </defs>
        <path fill="url(#cms-grid)" d="M0 0h460v182H0z" />
        <path
          d="M65 140 415 52M251 15v150m-157-74h311"
          stroke="currentColor"
          strokeOpacity=".28"
          strokeDasharray="3 5"
        />
        <g transform="translate(251 91) rotate(-18)">
          {Array.from({ length: 11 }, (_, i) => (
            <ellipse
              key={i}
              rx={i * 4 + 111}
              ry={i * 4 + 8}
              transform={`rotate(${i * 5 - 20})`}
              stroke="currentColor"
              strokeOpacity={0.29 + i * 0.045}
              strokeWidth="1"
            />
          ))}
        </g>
        <circle cx="251" cy="91" r="3" fill="currentColor" />
        <path d="M98 140h10m-5-5v10m301-93h10m-5-5v10m-75 90h8m-4-4v8" stroke="currentColor" />
      </svg>
      <span>FIG / 01 — ORBIT FIELD</span>
    </div>
  );
}

function RecentProjects({ items }: { items: ProjectRecord[] }) {
  const { media } = useWorkspace();
  if (!items.length)
    return (
      <Empty
        icon="projects"
        title="Nothing here yet"
        description="Create a project to start the workspace."
      />
    );
  return (
    <div className="cms-table-scroll">
      <table className="cms-table cms-table--recent">
        <thead>
          <tr>
            <th scope="col">Project</th>
            <th scope="col">Status</th>
            <th scope="col">Updated</th>
            <th scope="col">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((project) => (
            <tr key={project.id}>
              <td>
                <Link className="cms-row-title" to={`${base}/projects/${project.id}`}>
                  <Thumb
                    asset={media.find((asset) => asset.id === project.cover)}
                    icon="projects"
                  />
                  <span>
                    <strong>{project.title}</strong>
                    <small>{categoryLabel(project.category)}</small>
                  </span>
                </Link>
              </td>
              <td>
                <Status value={project.status} />
              </td>
              <td className="cms-date">{dateLabel(project.updated)}</td>
              <td>
                <Link
                  to={`${base}/projects/${project.id}`}
                  className="cms-table-arrow"
                  aria-label={`Edit ${project.title}`}
                >
                  <Glyph name="up-right" size={16} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Overview() {
  const { projects, experiments, media, activity, profile, synced, error } = useWorkspace();
  const [seeding, setSeeding] = useState(false);
  const toast = useToast();
  const published = projects.filter((project) => project.status === "Published").length;
  const recent = [...projects].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 4);
  const metrics = [
    {
      icon: "published",
      label: "Published projects",
      count: published,
      note: "Marked as published",
      path: `${base}/projects?status=Published`,
    },
    {
      icon: "document",
      label: "Draft projects",
      count: projects.length - published,
      note: "Not yet published",
      path: `${base}/projects?status=Draft`,
    },
    {
      icon: "flask",
      label: "Active experiments",
      count: experiments.filter((item) => item.status !== "Completed").length,
      note: "Exploring or in progress",
      path: `${base}/playground?status=Active`,
    },
    {
      icon: "media",
      label: "Media assets",
      count: media.length,
      note: "Files in the library",
      path: `${base}/media`,
    },
  ];
  return (
    <>
      <PageTitle
        index="01 — WORKSPACE"
        title="Overview"
        description="A working view of your portfolio content."
        action={
          <LinkButton to={`${base}/projects/new`} tone="primary" icon="plus">
            New project
          </LinkButton>
        }
      />
      <section className="cms-banner">
        <div className="cms-banner-copy">
          <p className="cms-kicker">
            <Glyph name="spark" size={13} /> THE CONTENT STUDIO
          </p>
          <Heading>
            Welcome, {profile.name.trim().split(/\s+/)[0] || "Osin"}
            <b>.</b>
          </Heading>
          <p>Manage your projects, experiments, and media in one place.</p>
          {isSupabaseConfigured && synced && projects.length === 0 && experiments.length === 0 && (
            <div style={{ marginTop: "14px" }}>
              <Button
                tone="primary"
                icon="plus"
                disabled={seeding}
                onClick={() => {
                  setSeeding(true);
                  void adminRepository
                    .seedSampleData()
                    .then(() => toast("Sample portfolio data seeded to Supabase."))
                    .catch((err) =>
                      toast(err instanceof Error ? err.message : "Could not seed data.", true),
                    )
                    .finally(() => setSeeding(false));
                }}
              >
                {seeding ? "Seeding…" : "Seed initial portfolio data"}
              </Button>
            </div>
          )}
          {error && (
            <p className="cms-editor-notice" role="alert" style={{ marginTop: "12px" }}>
              <Glyph name="info" size={17} />
              <span>{error}</span>
            </p>
          )}
        </div>
        <StudioArt />
      </section>
      <section className="cms-metrics" aria-label="Content at a glance">
        {metrics.map(({ icon, label, count, note, path }) => (
          <Link key={label} to={path} className="cms-metric">
            <div className="cms-metric-top">
              <span className="cms-tile-icon">
                <Glyph name={icon} />
              </span>
              <Glyph name="up-right" size={15} />
            </div>
            <strong>{String(count).padStart(2, "0")}</strong>
            <span>{label}</span>
            <small>{note}</small>
          </Link>
        ))}
      </section>
      <div className="cms-overview-grid">
        <Panel
          title="Recently updated"
          description="The latest changes to your project collection."
          action={
            <LinkButton to={`${base}/projects`} tone="ghost">
              All projects <Glyph name="right" size={15} />
            </LinkButton>
          }
        >
          <RecentProjects items={recent} />
        </Panel>
        <Panel title="Quick actions" description="Start with a common task.">
          <div className="cms-shortcuts">
            <Link to={`${base}/projects/new`}>
              <span className="cms-tile-icon">
                <Glyph name="plus" />
              </span>
              <span>
                <strong>Create a project</strong>
                <small>Start a new case study</small>
              </span>
              <Glyph name="chevron" size={16} />
            </Link>
            <Link to={`${base}/playground/new`}>
              <span className="cms-tile-icon">
                <Glyph name="flask" />
              </span>
              <span>
                <strong>Add an experiment</strong>
                <small>Capture a prototype or idea</small>
              </span>
              <Glyph name="chevron" size={16} />
            </Link>
            <Link to={`${base}/media`}>
              <span className="cms-tile-icon">
                <Glyph name="upload" />
              </span>
              <span>
                <strong>Upload media</strong>
                <small>Add assets to your library</small>
              </span>
              <Glyph name="chevron" size={16} />
            </Link>
          </div>
        </Panel>
      </div>
      <Panel
        className="cms-overview-activity"
        title="Workspace activity"
        description="The latest changes in this session."
      >
        <ul className="cms-activity">
          {activity.slice(0, 5).map((item) => (
            <li key={item.id}>
              <span className="cms-tile-icon">
                <Glyph name={item.icon} size={16} />
              </span>
              <span>
                <strong>{item.title}</strong>
                <small>{item.detail}</small>
              </span>
              <span className="cms-date">{dateLabel(item.date)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

export function Projects() {
  const { projects, media } = useWorkspace();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const requestedStatus = new URLSearchParams(useLocation().search).get("status");
  const [status, setStatus] = useState(
    requestedStatus === "Published" || requestedStatus === "Draft"
      ? requestedStatus
      : "All statuses",
  );
  const [deleting, setDeleting] = useState<ProjectRecord | null>(null);
  const toast = useToast();
  const items = projects
    .filter(
      (item) =>
        `${item.title} ${item.summary} ${item.tools}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()) &&
        (category === "All categories" || item.category === category) &&
        (status === "All statuses" || item.status === status),
    )
    .sort((a, b) => b.updated.localeCompare(a.updated));
  return (
    <>
      <PageTitle
        index="02 — CONTENT"
        title="Projects"
        description="Manage case studies, publication state, and homepage features."
        action={
          <LinkButton to={`${base}/projects/new`} tone="primary" icon="plus">
            New project
          </LinkButton>
        }
      />
      <section className="cms-panel">
        <div className="cms-toolbar">
          <Search value={query} onChange={setQuery} placeholder="Search projects…" />
          <SelectField
            compact
            label="Filter project category"
            value={category}
            options={["All categories", ...projectCategoryOptions]}
            onChange={setCategory}
          />
          <SelectField
            compact
            label="Filter publication status"
            value={status}
            options={["All statuses", "Published", "Draft"]}
            onChange={setStatus}
          />
          <span className="cms-toolbar-count" aria-live="polite">
            {items.length} / {projects.length} PROJECTS
          </span>
        </div>
        {items.length ? (
          <div className="cms-table-scroll">
            <table className="cms-table">
              <thead>
                <tr>
                  <th scope="col">Project</th>
                  <th scope="col">Category</th>
                  <th scope="col">Status</th>
                  <th scope="col">Updated</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link className="cms-row-title" to={`${base}/projects/${item.id}`}>
                        <Thumb asset={media.find(({ id }) => id === item.cover)} icon="projects" />
                        <span>
                          <strong>{item.title}</strong>
                          <small>
                            {[item.sample && "Concept sample", item.featured && "Featured"]
                              .filter(Boolean)
                              .join(" · ") || "Case study"}
                          </small>
                        </span>
                      </Link>
                    </td>
                    <td className="cms-muted">{categoryLabel(item.category)}</td>
                    <td>
                      <Status value={item.status} />
                    </td>
                    <td className="cms-date">{dateLabel(item.updated)}</td>
                    <td>
                      <div className="cms-row-actions">
                        <Link
                          to={`${base}/projects/${item.id}`}
                          className="cms-button cms-button--ghost cms-icon-button"
                          aria-label={`Edit ${item.title}`}
                          title="Edit project"
                        >
                          <Glyph name="edit" size={17} />
                        </Link>
                        <IconButton
                          label={`Delete ${item.title}`}
                          icon="delete"
                          onClick={() => setDeleting(item)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            icon="projects"
            title={projects.length ? "No matching projects" : "No projects yet"}
            description={
              projects.length
                ? "Try adjusting the search or filters."
                : "Create your first case study to get started."
            }
            action={
              projects.length ? (
                <Button
                  onClick={() => {
                    setQuery("");
                    setStatus("All statuses");
                    setCategory("All categories");
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <LinkButton to={`${base}/projects/new`} tone="primary" icon="plus">
                  New project
                </LinkButton>
              )
            }
          />
        )}
      </section>
      {deleting && (
        <DeleteDialog
          name={deleting.title}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            void (async () => {
              try {
                await adminRepository.deleteProject(deleting.id);
                setDeleting(null);
                toast("Project deleted.");
              } catch (err) {
                toast(err instanceof Error ? err.message : "Could not delete project.", true);
              }
            })();
          }}
        />
      )}
    </>
  );
}

export function Playground() {
  const { experiments, media } = useWorkspace();
  const [query, setQuery] = useState("");
  const active = new URLSearchParams(useLocation().search).get("status") === "Active";
  const [status, setStatus] = useState(active ? "Active" : "All statuses");
  const items = experiments
    .filter(
      (item) =>
        `${item.title} ${item.category} ${item.summary} ${item.tools}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()) &&
        (status === "All statuses" ||
          item.status === status ||
          (status === "Active" && item.status !== "Completed")),
    )
    .sort((a, b) => b.updated.localeCompare(a.updated));
  return (
    <>
      <PageTitle
        index="03 — CONTENT"
        title="Playground"
        description="Organise prototypes, technical experiments, and ideas in progress."
        action={
          <LinkButton to={`${base}/playground/new`} tone="primary" icon="plus">
            New experiment
          </LinkButton>
        }
      />
      <section className="cms-panel">
        <div className="cms-toolbar">
          <Search value={query} onChange={setQuery} placeholder="Search experiments…" />
          <SelectField
            compact
            label="Filter experiment status"
            value={status}
            options={["All statuses", "Active", ...statuses]}
            onChange={setStatus}
          />
          <span className="cms-toolbar-count" aria-live="polite">
            {items.length} / {experiments.length} EXPERIMENTS
          </span>
        </div>
        {items.length ? (
          <div className="cms-table-scroll">
            <table className="cms-table">
              <thead>
                <tr>
                  <th scope="col">Experiment</th>
                  <th scope="col">Category</th>
                  <th scope="col">Status</th>
                  <th scope="col">Updated</th>
                  <th scope="col">
                    <span className="sr-only">Edit</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link to={`${base}/playground/${item.id}`} className="cms-row-title">
                        <Thumb asset={media.find(({ id }) => id === item.images[0])} icon="flask" />
                        <span>
                          <strong>{item.title}</strong>
                          <small>{item.sample ? "Sample experiment" : "Experiment"}</small>
                        </span>
                      </Link>
                    </td>
                    <td className="cms-muted">{categoryLabel(item.category)}</td>
                    <td>
                      <Status value={item.status} />
                    </td>
                    <td className="cms-date">{dateLabel(item.updated)}</td>
                    <td>
                      <Link
                        to={`${base}/playground/${item.id}`}
                        className="cms-table-arrow"
                        aria-label={`Edit ${item.title}`}
                      >
                        <Glyph name="up-right" size={17} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            icon="flask"
            title={experiments.length ? "No matching experiments" : "No experiments yet"}
            description={
              experiments.length
                ? "Try a different search or status."
                : "Add an experiment to start tracking ideas."
            }
            action={
              experiments.length ? (
                <Button
                  onClick={() => {
                    setQuery("");
                    setStatus("All statuses");
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <LinkButton to={`${base}/playground/new`} tone="primary" icon="plus">
                  New experiment
                </LinkButton>
              )
            }
          />
        )}
      </section>
    </>
  );
}

function AssetDialog({ asset, onClose }: { asset: Asset; onClose: () => void }) {
  const workspace = useWorkspace();
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const toast = useToast();
  const usedBy = assetUse(workspace, asset.id);
  const mediaRef = asset.local ? `media:${asset.id}` : asset.url;
  async function copy() {
    try {
      await navigator.clipboard.writeText(mediaRef);
      setMessage("Media reference copied.");
    } catch {
      setMessage("Couldn’t copy. Select and copy the reference manually.");
    }
  }
  return deleting ? (
    <DeleteDialog
      name={asset.name}
      onClose={() => setDeleting(false)}
      onConfirm={() => {
        void (async () => {
          try {
            if (await adminRepository.deleteAsset(asset.id)) {
              onClose();
              toast("Media deleted.");
            } else {
              setDeleting(false);
              toast("This media file is still in use.", true);
            }
          } catch (err) {
            setDeleting(false);
            toast(err instanceof Error ? err.message : "Could not delete media.", true);
          }
        })();
      }}
    />
  ) : (
    <Dialog wide title="Media details" onClose={onClose}>
      {asset.mime.startsWith("video/") ? (
        <video className="cms-asset-preview" controls playsInline preload="metadata">
          <source src={asset.url} type={asset.mime} />
          <a href={asset.url}>Open {asset.name}</a>
        </video>
      ) : (
        <img className="cms-asset-preview" src={asset.url} alt={asset.name} />
      )}
      <div className="cms-asset-details">
        <div>
          <strong>{asset.name}</strong>
          <p className="cms-muted">
            {asset.mime.startsWith("video/") ? "Video" : `${asset.width} × ${asset.height} px`} ·{" "}
            {asset.mime.split("/")[1]?.toUpperCase()}
            {asset.bytes
              ? ` · ${Math.max(1, Math.round(asset.bytes / 1024))} KB`
              : " · Sample asset"}
          </p>
        </div>
        <SelectField
          label="Folder"
          value={asset.folder}
          options={folders}
          onChange={(folder) => {
            void adminRepository
              .moveAsset(asset.id, folder as Folder)
              .then(() => setMessage("Media folder updated."))
              .catch((err) =>
                toast(err instanceof Error ? err.message : "Could not move image.", true),
              );
          }}
        />
      </div>
      <div className="cms-reference">
        <span>MEDIA REFERENCE</span>
        <code>{mediaRef}</code>
      </div>
      <p className="cms-muted cms-dialog-copy">
        {usedBy.length
          ? `In use by: ${usedBy.join(", ")}. Remove those references before deleting.`
          : "Not used by any workspace content."}
      </p>
      {message && (
        <p className="cms-dialog-copy" role="status">
          {message}
        </p>
      )}
      <div className="cms-dialog-actions">
        <Button icon="delete" disabled={usedBy.length > 0} onClick={() => setDeleting(true)}>
          Delete media
        </Button>
        <Button icon="copy" tone="primary" onClick={() => void copy()}>
          Copy reference
        </Button>
      </div>
    </Dialog>
  );
}

export function MediaLibrary() {
  const { media } = useWorkspace();
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState("All folders");
  const [current, setCurrent] = useState("");
  const active = media.find(({ id }) => id === current);
  const shown = media.filter(
    (asset) =>
      asset.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (folder === "All folders" || asset.folder === folder),
  );
  return (
    <>
      <PageTitle
        index="04 — ASSETS"
        title="Media Library"
        description="Preview, organise, and reuse images and videos in the workspace."
        action={
          <UploadButton
            tone="primary"
            folder={folder === "All folders" ? "Unsorted" : (folder as Folder)}
            allowVideo
            onUpload={() => setQuery("")}
          />
        }
      />
      <div className="cms-panel cms-media-panel">
        <div className="cms-toolbar">
          <Search value={query} onChange={setQuery} placeholder="Search media…" />
          <SelectField
            compact
            label="Filter media folder"
            value={folder}
            options={["All folders", ...folders]}
            onChange={setFolder}
          />
          <span className="cms-toolbar-count" aria-live="polite">
            {shown.length} / {media.length} FILES
          </span>
        </div>
        {shown.length ? (
          <div className="cms-media-grid">
            {shown.map((asset) => (
              <Button
                key={asset.id}
                className="cms-media-card"
                onClick={() => setCurrent(asset.id)}
              >
                <span className="cms-media-image">
                  {asset.mime.startsWith("video/") ? (
                    <video muted playsInline preload="metadata" aria-label={asset.name}>
                      <source src={asset.url} type={asset.mime} />
                    </video>
                  ) : (
                    <img src={asset.url} alt="" loading="lazy" />
                  )}
                  <span>{asset.folder}</span>
                </span>
                <span className="cms-media-info">
                  <span>
                    <strong>{asset.name}</strong>
                    <small>
                      {asset.mime.startsWith("video/")
                        ? "Video"
                        : `${asset.width} × ${asset.height} px`}
                    </small>
                  </span>
                  <Glyph name="up-right" size={17} />
                </span>
              </Button>
            ))}
          </div>
        ) : (
          <Empty
            icon="media"
            title={media.length ? "No matching files" : "Your library is empty"}
            description={
              media.length
                ? "Try another filename or folder."
                : "Upload an image or video to preview and attach to your content."
            }
            action={
              media.length ? (
                <Button
                  onClick={() => {
                    setQuery("");
                    setFolder("All folders");
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <UploadButton folder="Unsorted" allowVideo />
              )
            }
          />
        )}
      </div>
      {active && <AssetDialog key={active.id} asset={active} onClose={() => setCurrent("")} />}
    </>
  );
}

export function AdminNotFound() {
  return (
    <Empty
      icon="info"
      title="This workspace page doesn’t exist"
      description="Return to the overview to find what you need."
      action={<LinkButton to={base}>Back to overview</LinkButton>}
    />
  );
}
