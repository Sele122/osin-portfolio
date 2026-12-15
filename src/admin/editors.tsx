import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { isSupabaseConfigured } from "../lib/supabase";
import {
  adminRepository,
  categories,
  projectCategoryOptions,
  slugifyProjectId,
  statuses,
  type ExperimentRecord,
  type ExperimentStatus,
  type ProfileRecord,
  type ProjectRecord,
  type ProjectStatus,
  type SettingsRecord,
} from "./model";
import {
  AssetPicker,
  Button,
  Check,
  DeleteDialog,
  Empty,
  Glyph,
  LinkButton,
  LinksField,
  PageTitle,
  Panel,
  SelectField,
  Status,
  TextField,
  cleanLinks,
  useToast,
  useWorkspace,
} from "./ui";

function useRecord<T extends object>(initial: T) {
  const [record, setRecord] = useState(initial);
  function set<K extends keyof T>(field: K, value: T[K]) {
    setRecord((previous) => ({ ...previous, [field]: value }));
  }
  return { record, set };
}
function issue(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Could not save changes. Check the form and try again.";
}
function EditorBack({ to, children }: { to: string; children: string }) {
  return (
    <Link className="cms-editor-back" to={to}>
      <Glyph name="left" size={16} />
      {children}
    </Link>
  );
}
function PreviewNotice({ children }: { children: string }) {
  return (
    <p className="cms-editor-notice">
      <Glyph name="info" size={17} />
      <span>{children}</span>
    </p>
  );
}

const newProject: ProjectRecord = {
  id: "",
  title: "",
  category: categories[0],
  status: "Draft",
  featured: false,
  sample: false,
  updated: "",
  summary: "",
  background: "",
  objective: "",
  role: "",
  contribution: "",
  process: "",
  outcome: "",
  tools: "",
  links: [],
  cover: "",
  images: [],
};

export function ProjectEditor() {
  const { id } = useParams();
  const { projects } = useWorkspace();
  const project = id ? projects.find((item) => item.id === id) : newProject;
  if (!project)
    return (
      <Empty
        icon="projects"
        title="Project not found"
        description="This project isn’t in the current session."
        action={<LinkButton to="/admin/projects">Back to projects</LinkButton>}
      />
    );
  return <ProjectForm key={id ?? "new-project"} initial={project} />;
}

function ProjectForm({ initial }: { initial: ProjectRecord }) {
  const { projects } = useWorkspace();
  const { record, set } = useRecord(initial);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const editing = Boolean(initial.id);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const status: ProjectStatus =
      button?.value === "publish"
        ? "Published"
        : button?.value === "draft"
          ? "Draft"
          : record.status;
    setSaving(true);
    try {
      const title = record.title.trim();
      if (!title) throw new Error("Enter a project title.");
      const id =
        record.id ||
        slugifyProjectId(
          title,
          projects.map((item) => item.id),
        );
      await adminRepository.saveProject({
        ...record,
        title,
        id,
        status,
        links: cleanLinks(record.links),
      });
      toast(
        status === "Published"
          ? isSupabaseConfigured
            ? "Project published to the live portfolio."
            : "Project marked as published in this preview."
          : "Project saved as a draft.",
      );
      void navigate("/admin/projects");
    } catch (error) {
      toast(issue(error), true);
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <EditorBack to="/admin/projects">Back to projects</EditorBack>
      <PageTitle
        index="02 — PROJECT EDITOR"
        title={editing ? "Edit project" : "New project"}
        description={editing ? initial.title : "Add the details and assets for a new case study."}
      />
      <form className="cms-editor-grid" onSubmit={save}>
        <div className="cms-editor-stack">
          <Panel
            title="Project details"
            description="The essential information for this case study."
          >
            <div className="cms-form-fields">
              <TextField
                label="Project title"
                required
                maxLength={120}
                value={record.title}
                onChange={(value) => set("title", value)}
                placeholder="e.g. Form Study"
              />
              <SelectField
                label="Category"
                value={record.category}
                options={projectCategoryOptions}
                onChange={(value) => set("category", value)}
              />
              <TextField
                label="Short description"
                long
                value={record.summary}
                onChange={(value) => set("summary", value)}
                placeholder="A sentence or two about the project."
              />
            </div>
          </Panel>
          <Panel
            title="Case study"
            description="Describe the work without overstating its results."
          >
            <div className="cms-form-fields">
              <TextField
                label="Background"
                long
                value={record.background}
                onChange={(value) => set("background", value)}
              />
              <TextField
                label="Objective"
                long
                value={record.objective}
                onChange={(value) => set("objective", value)}
              />
              <TextField
                label="Your role"
                value={record.role}
                onChange={(value) => set("role", value)}
              />
              <TextField
                label="Contributions"
                long
                value={record.contribution}
                onChange={(value) => set("contribution", value)}
              />
              <TextField
                label="Process"
                long
                value={record.process}
                onChange={(value) => set("process", value)}
              />
              <TextField
                label="Outcome"
                long
                value={record.outcome}
                onChange={(value) => set("outcome", value)}
              />
              <TextField
                label="Tools and technologies"
                value={record.tools}
                onChange={(value) => set("tools", value)}
                help="Separate technologies with commas."
              />
            </div>
          </Panel>
          <Panel
            title="Project links"
            description="Add a demo, repository, or other supporting link."
          >
            <div className="cms-form-fields">
              <LinksField items={record.links} onChange={(value) => set("links", value)} />
            </div>
          </Panel>
        </div>
        <div className="cms-editor-stack">
          <Panel title="Publication" action={<Status value={record.status} />}>
            <div className="cms-form-fields">
              {record.sample && (
                <PreviewNotice>This is a concept sample, not a client achievement.</PreviewNotice>
              )}
              <Check
                label="Feature on the homepage when published"
                checked={record.featured}
                onChange={(value) => set("featured", value)}
              />
              {!isSupabaseConfigured && (
                <PreviewNotice>
                  These controls affect this preview only. Connect Supabase to publish live.
                </PreviewNotice>
              )}
              <div className="cms-editor-actions">
                <Button
                  type="submit"
                  tone="primary"
                  value="publish"
                  disabled={saving}
                  icon={record.status === "Published" ? "check" : "published"}
                >
                  {saving
                    ? "Saving…"
                    : record.status === "Published"
                      ? "Save changes"
                      : isSupabaseConfigured
                        ? "Publish"
                        : "Publish in preview"}
                </Button>
                <Button type="submit" value="draft" icon="document" disabled={saving}>
                  {record.status === "Published" ? "Unpublish to draft" : "Save as draft"}
                </Button>
              </div>
            </div>
          </Panel>
          <Panel title="Cover image">
            <div className="cms-form-fields">
              <AssetPicker
                folder="Projects"
                value={record.cover ? [record.cover] : []}
                onChange={(value) => set("cover", value[0] ?? "")}
              />
            </div>
          </Panel>
          <Panel title="Project gallery">
            <div className="cms-form-fields">
              <AssetPicker
                folder="Projects"
                multiple
                allowVideo
                value={record.images}
                onChange={(value) => set("images", value)}
              />
            </div>
          </Panel>
          {editing && (
            <div className="cms-editor-actions">
              <Button tone="ghost" icon="delete" onClick={() => setDeleting(true)}>
                Delete project
              </Button>
            </div>
          )}
        </div>
      </form>
      {deleting && (
        <DeleteDialog
          name={initial.title}
          onClose={() => setDeleting(false)}
          onConfirm={() => {
            void (async () => {
              try {
                await adminRepository.deleteProject(initial.id);
                toast("Project deleted.");
                void navigate("/admin/projects");
              } catch (error) {
                toast(issue(error), true);
              }
            })();
          }}
        />
      )}
    </>
  );
}

const newExperiment: ExperimentRecord = {
  id: "",
  title: "",
  status: "Exploring",
  category: "Personal build",
  summary: "",
  notes: "",
  links: [],
  tools: "",
  images: [],
  updated: "",
  sample: false,
};
const experimentCategories = [
  "AI exploration",
  "Software project",
  "Automation",
  "Technology exploration",
  "Personal build",
];

export function ExperimentEditor() {
  const { id } = useParams();
  const { experiments } = useWorkspace();
  const experiment = id ? experiments.find((item) => item.id === id) : newExperiment;
  if (!experiment)
    return (
      <Empty
        icon="flask"
        title="Experiment not found"
        description="This experiment isn’t in the current session."
        action={<LinkButton to="/admin/playground">Back to Playground</LinkButton>}
      />
    );
  return <ExperimentForm key={id ?? "new-experiment"} initial={experiment} />;
}

function ExperimentForm({ initial }: { initial: ExperimentRecord }) {
  const { record, set } = useRecord(initial);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const title = record.title.trim();
      if (!title) throw new Error("Enter an experiment title.");
      await adminRepository.saveExperiment({
        ...record,
        title,
        id: record.id || crypto.randomUUID(),
        links: cleanLinks(record.links),
      });
      toast("Experiment saved.");
      void navigate("/admin/playground");
    } catch (error) {
      toast(issue(error), true);
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <EditorBack to="/admin/playground">Back to Playground</EditorBack>
      <PageTitle
        index="03 — EXPERIMENT EDITOR"
        title={initial.id ? "Edit experiment" : "New experiment"}
        description={initial.id ? initial.title : "Give a new idea or prototype a place to grow."}
      />
      <form className="cms-editor-grid" onSubmit={save}>
        <div className="cms-editor-stack">
          <Panel title="Experiment details">
            <div className="cms-form-fields">
              <TextField
                label="Experiment title"
                required
                maxLength={120}
                value={record.title}
                onChange={(value) => set("title", value)}
              />
              <SelectField
                label="Category"
                value={record.category}
                options={experimentCategories}
                onChange={(value) => set("category", value)}
              />
              <TextField
                label="Description"
                long
                value={record.summary}
                onChange={(value) => set("summary", value)}
              />
              <TextField
                label="Build notes"
                long
                value={record.notes}
                onChange={(value) => set("notes", value)}
              />
              <TextField
                label="Technologies"
                value={record.tools}
                onChange={(value) => set("tools", value)}
                help="Separate technologies with commas."
              />
            </div>
          </Panel>
          <Panel title="External links">
            <div className="cms-form-fields">
              <LinksField items={record.links} onChange={(value) => set("links", value)} />
            </div>
          </Panel>
        </div>
        <div className="cms-editor-stack">
          <Panel title="Progress" action={<Status value={record.status} />}>
            <div className="cms-form-fields">
              <SelectField
                label="Experiment status"
                value={record.status}
                options={statuses}
                onChange={(value) => set("status", value as ExperimentStatus)}
              />
              <div className="cms-editor-actions">
                <Button type="submit" tone="primary" icon="check" disabled={saving}>
                  {saving ? "Saving…" : "Save experiment"}
                </Button>
              </div>
            </div>
          </Panel>
          <Panel title="Screenshots & images">
            <div className="cms-form-fields">
              <AssetPicker
                folder="Playground"
                multiple
                value={record.images}
                onChange={(value) => set("images", value)}
              />
            </div>
          </Panel>
          {initial.id && (
            <div className="cms-editor-actions">
              <Button tone="ghost" icon="delete" onClick={() => setDeleting(true)}>
                Delete experiment
              </Button>
            </div>
          )}
        </div>
      </form>
      {deleting && (
        <DeleteDialog
          name={initial.title}
          onClose={() => setDeleting(false)}
          onConfirm={() => {
            void (async () => {
              try {
                await adminRepository.deleteExperiment(initial.id);
                toast("Experiment deleted.");
                void navigate("/admin/playground");
              } catch (error) {
                toast(issue(error), true);
              }
            })();
          }}
        />
      )}
    </>
  );
}

export function Profile() {
  const { profile } = useWorkspace();
  const { record, set } = useRecord<ProfileRecord>(profile);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const name = record.name.trim();
      if (!name) throw new Error("Enter your full name.");
      await adminRepository.saveProfile({ ...record, name, socials: cleanLinks(record.socials) });
      toast(isSupabaseConfigured ? "Profile saved." : "Profile saved in this workspace.");
    } catch (error) {
      toast(issue(error), true);
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <PageTitle
        index="05 — PREFERENCES"
        title="Profile"
        description="Maintain the name, biography, and links associated with your portfolio."
        action={
          <Button
            type="submit"
            form="cms-profile-form"
            tone="primary"
            icon="check"
            disabled={saving}
          >
            {saving ? "Saving…" : "Save profile"}
          </Button>
        }
      />
      <form id="cms-profile-form" className="cms-editor-grid" onSubmit={save}>
        <div className="cms-editor-stack">
          <Panel title="Personal details">
            <div className="cms-form-fields">
              <TextField
                label="Full name"
                required
                value={record.name}
                onChange={(value) => set("name", value)}
              />
              <TextField
                label="Short introduction"
                long
                value={record.introduction}
                onChange={(value) => set("introduction", value)}
              />
              <TextField
                label="Professional biography"
                long
                value={record.biography}
                onChange={(value) => set("biography", value)}
              />
              <TextField
                label="Professional interests"
                long
                value={record.interests}
                onChange={(value) => set("interests", value)}
              />
              <TextField
                label="Skills and disciplines"
                long
                value={record.skills}
                onChange={(value) => set("skills", value)}
              />
            </div>
          </Panel>
        </div>
        <div className="cms-editor-stack">
          <Panel title="Profile photograph">
            <div className="cms-form-fields">
              <AssetPicker
                folder="Profile"
                value={record.photo ? [record.photo] : []}
                onChange={(value) => set("photo", value[0] ?? "")}
              />
            </div>
          </Panel>
          <Panel title="Contact & social">
            <div className="cms-form-fields">
              <TextField
                type="email"
                label="Contact email"
                value={record.email}
                onChange={(value) => set("email", value)}
              />
              <LinksField
                items={record.socials}
                onChange={(value) => set("socials", value)}
                label="Add social link"
              />
              {!isSupabaseConfigured && (
                <PreviewNotice>
                  Saved profile changes appear on this browser’s main-site preview. Connect Supabase
                  to publish them for visitors.
                </PreviewNotice>
              )}
            </div>
          </Panel>
        </div>
      </form>
    </>
  );
}

export function WebsiteSettings() {
  const { settings, projects } = useWorkspace();
  const { record, set } = useRecord<SettingsRecord>(settings);
  const [featured, setFeatured] = useState(() =>
    projects.filter((item) => item.featured).map(({ id }) => id),
  );
  const [saving, setSaving] = useState(false);
  const published = projects.filter((item) => item.status === "Published");
  const toast = useToast();
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      await adminRepository.saveSettings(
        { ...record, socials: cleanLinks(record.socials) },
        featured,
      );
      toast(
        isSupabaseConfigured
          ? "Website settings published."
          : "Website settings saved in this workspace.",
      );
    } catch (error) {
      toast(issue(error), true);
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <PageTitle
        index="06 — PREFERENCES"
        title="Website Settings"
        description={
          isSupabaseConfigured
            ? "Manage homepage, featured projects, and contact details on the live site."
            : "Edit homepage and contact content for this browser’s main-site preview."
        }
        action={
          <Button
            type="submit"
            form="cms-settings-form"
            tone="primary"
            icon="check"
            disabled={saving}
          >
            {saving ? "Saving…" : "Save settings"}
          </Button>
        }
      />
      <form id="cms-settings-form" className="cms-editor-grid" onSubmit={save}>
        <div className="cms-editor-stack">
          <Panel
            title="Homepage"
            description="Edit the first message visitors will see after CMS integration."
          >
            <div className="cms-form-fields">
              <TextField
                label="Homepage headline"
                value={record.headline}
                onChange={(value) => set("headline", value)}
              />
              <TextField
                label="Homepage introduction"
                long
                value={record.intro}
                onChange={(value) => set("intro", value)}
              />
            </div>
          </Panel>
          <Panel
            title="Featured projects"
            description="Choose from projects marked as published in this workspace."
          >
            <div className="cms-form-fields">
              {published.length ? (
                published.map((item) => (
                  <Check
                    key={item.id}
                    label={item.title}
                    checked={featured.includes(item.id)}
                    onChange={(value) =>
                      setFeatured((previous) =>
                        value ? [...previous, item.id] : previous.filter((id) => id !== item.id),
                      )
                    }
                  />
                ))
              ) : (
                <p className="cms-muted">No published projects to feature yet.</p>
              )}
            </div>
          </Panel>
        </div>
        <div className="cms-editor-stack">
          <Panel title="Contact details">
            <div className="cms-form-fields">
              <TextField
                label="Public contact email"
                type="email"
                value={record.email}
                onChange={(value) => set("email", value)}
              />
              <p className="cms-muted">
                Social links are shared across the site. Manage them in{" "}
                <Link to="/admin/profile">Profile</Link>.
              </p>
            </div>
          </Panel>
          <Panel title="Footer">
            <div className="cms-form-fields">
              <TextField
                label="Footer text"
                long
                value={record.footer}
                onChange={(value) => set("footer", value)}
              />
              {!isSupabaseConfigured && (
                <PreviewNotice>
                  Saved settings appear on this browser’s main-site preview. Connect Supabase to
                  publish them for visitors.
                </PreviewNotice>
              )}
            </div>
          </Panel>
        </div>
      </form>
    </>
  );
}
