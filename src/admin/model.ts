import {
  brandTagline,
  contactEmail,
  disciplines,
  experiments,
  projects,
  socials,
  workCategories,
} from "../content";
import { Upload } from "tus-js-client";
import {
  cachePublicProfile,
  cachePublicSettings,
  PORTFOLIO_DATA_UPDATED_EVENT,
} from "../lib/portfolioData";
import { readLocalPortfolio, writeLocalPortfolio } from "../lib/localPortfolio";
import { isSupabaseConfigured, supabase, supabaseAnonKey, supabaseUrl } from "../lib/supabase";

export const projectCategoryOptions = workCategories.map(({ category, label }) => ({
  value: category,
  label,
}));

export const categories = disciplines.map(({ category }) => category);
export function categoryLabel(category: string) {
  return (
    workCategories.find((item) => item.category === category)?.label ??
    disciplines.find((item) => item.name === category)?.label ??
    category
  );
}

export const statuses = ["Exploring", "In Progress", "Completed"] as const;
export const folders = ["Projects", "Playground", "Profile", "Unsorted"] as const;

export type Folder = (typeof folders)[number];
export type ExperimentStatus = (typeof statuses)[number];
export type ProjectStatus = "Published" | "Draft";
export type ContentLink = { label: string; url: string };

export type ProjectRecord = {
  id: string;
  title: string;
  category: string;
  status: ProjectStatus;
  featured: boolean;
  sample: boolean;
  summary: string;
  background: string;
  objective: string;
  role: string;
  contribution: string;
  process: string;
  outcome: string;
  tools: string;
  links: ContentLink[];
  cover: string;
  images: string[];
  artwork?: string;
  updated: string;
};

export type ExperimentRecord = {
  id: string;
  title: string;
  category: string;
  status: ExperimentStatus;
  summary: string;
  notes: string;
  tools: string;
  links: ContentLink[];
  images: string[];
  updated: string;
  sample: boolean;
};

export type Asset = {
  id: string;
  name: string;
  url: string;
  storagePath?: string;
  folder: Folder;
  mime: string;
  width: number;
  height: number;
  bytes?: number;
  local?: boolean;
};

export type ProfileRecord = {
  name: string;
  introduction: string;
  biography: string;
  photo: string;
  interests: string;
  skills: string;
  email: string;
  socials: ContentLink[];
};

export type SettingsRecord = {
  headline: string;
  intro: string;
  email: string;
  footer: string;
  socials: ContentLink[];
};

type Activity = { id: string; title: string; detail: string; date?: string; icon: string };
type Workspace = {
  projects: ProjectRecord[];
  experiments: ExperimentRecord[];
  media: Asset[];
  profile: ProfileRecord;
  settings: SettingsRecord;
  activity: Activity[];
  loading: boolean;
  error: string | null;
  synced: boolean;
};

const STORAGE_BUCKET = "portfolio-media";
const IMAGE_MAX_BYTES = 25 * 1024 * 1024;
const VIDEO_MAX_BYTES = 50 * 1024 * 1024;
const RESUMABLE_UPLOAD_THRESHOLD = 6 * 1024 * 1024;

const imageMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/bmp",
  "image/svg+xml",
]);
const videoMimeTypes = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const mimeTypesByExtension: Record<string, string> = {
  avif: "image/avif",
  bmp: "image/bmp",
  gif: "image/gif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  mov: "video/quicktime",
  mp4: "video/mp4",
  png: "image/png",
  svg: "image/svg+xml",
  webm: "video/webm",
  webp: "image/webp",
};

export const imageUploadAccept =
  "image/jpeg,image/png,image/webp,image/avif,image/gif,image/bmp,image/svg+xml,.jpg,.jpeg,.png,.webp,.avif,.gif,.bmp,.svg";
export const videoUploadAccept = "video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov";

const initialAssets: Asset[] = [
  {
    id: "form-cover",
    name: "form-study.webp",
    url: "/images/form-study.webp",
    folder: "Projects",
    mime: "image/webp",
    width: 1120,
    height: 840,
  },
  {
    id: "signal-cover",
    name: "signal-desk.webp",
    url: "/images/signal-desk.webp",
    folder: "Projects",
    mime: "image/webp",
    width: 1120,
    height: 840,
  },
  {
    id: "portrait",
    name: "portrait.webp",
    url: "/images/portrait.webp",
    folder: "Profile",
    mime: "image/webp",
    width: 960,
    height: 1200,
  },
];

const demoDate = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const sampleSocials = socials.map(({ name, url }) => ({ label: name, url }));

const defaultSeed: Omit<Workspace, "loading" | "error" | "synced"> = {
  projects: projects.map(({ image, imageAlt, artwork, ...project }, index) => ({
    ...project,
    status: index < 2 ? "Published" : "Draft",
    featured: index < 2,
    sample: true,
    role: "",
    tools: "",
    links: [],
    cover: initialAssets.find((asset) => asset.url === image)?.id ?? "",
    images: [],
    artwork,
    updated: demoDate(index),
  })),
  experiments: experiments.map((experiment, index) => ({
    id: experiment.id,
    title: experiment.name,
    category: experiment.field,
    status: experiment.status,
    summary: experiment.description,
    notes: experiment.note,
    tools: "",
    links: [],
    images: [],
    updated: demoDate(index),
    sample: true,
  })),
  media: initialAssets,
  profile: {
    name: "Osin Great",
    introduction: "I work across design, business, community, and technology.",
    biography:
      "I don’t think of creativity, business, community, and technology as separate lanes. A visual idea gets stronger when I understand why someone needs it. A digital tool gets better when I see how it fits into someone’s day.",
    photo: "portrait",
    interests: "Creative coding, local-first software, AI and automation",
    skills: disciplines.map((d) => d.name).join(", "),
    email: contactEmail,
    socials: sampleSocials,
  },
  settings: {
    headline: "Exploring ideas. Creating possibilities. Building the future.",
    intro:
      "Hi, I’m Osin. I work across design, business, community, and technology, following my curiosity wherever those worlds meet.",
    email: contactEmail,
    footer: brandTagline,
    socials: sampleSocials,
  },
  activity: [
    {
      id: "sample-project",
      title: "Sample projects loaded",
      detail: "Concept case studies from the portfolio",
      icon: "projects",
    },
    {
      id: "sample-media",
      title: "Sample assets available",
      detail: "Portfolio covers and portrait placeholder",
      icon: "media",
    },
  ],
};

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function restoreLocalWorkspace(): Workspace {
  const saved = readLocalPortfolio();
  if (
    !isObject(saved) ||
    !Array.isArray(saved.projects) ||
    !Array.isArray(saved.experiments) ||
    !Array.isArray(saved.media) ||
    !isObject(saved.profile) ||
    !isObject(saved.settings)
  ) {
    return { ...defaultSeed, loading: false, error: null, synced: false };
  }

  return {
    ...defaultSeed,
    ...(saved as Pick<Workspace, "projects" | "experiments" | "media" | "profile" | "settings">),
    media: (saved.media as Asset[]).filter((asset) => !asset.local),
    loading: false,
    error: null,
    synced: false,
  };
}

let workspace: Workspace = isSupabaseConfigured
  ? { ...defaultSeed, loading: false, error: null, synced: false }
  : restoreLocalWorkspace();

const listeners = new Set<() => void>();
function emit(changes: Partial<Workspace>) {
  workspace = { ...workspace, ...changes };
  listeners.forEach((listener) => listener());
}

function update(changes: Partial<Workspace>, event: Omit<Activity, "id" | "date">) {
  const next = {
    ...workspace,
    ...changes,
    activity: [
      { ...event, id: crypto.randomUUID(), date: new Date().toISOString() },
      ...workspace.activity,
    ].slice(0, 30),
  };
  if (!supabase) {
    writeLocalPortfolio({
      projects: next.projects,
      experiments: next.experiments,
      media: next.media,
      profile: next.profile,
      settings: next.settings,
    });
  }
  workspace = next;
  listeners.forEach((listener) => listener());

  // Keep the public portfolio in sync whenever admin content changes.
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PORTFOLIO_DATA_UPDATED_EVENT));
  }
}

function put<T extends { id: string }>(records: T[], record: T): T[] {
  return records.some(({ id }) => id === record.id)
    ? records.map((item) => (item.id === record.id ? record : item))
    : [record, ...records];
}

export function slugifyProjectId(title: string, existingIds: string[]): string {
  const base =
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "project";
  if (!existingIds.includes(base)) return base;
  let counter = 2;
  while (existingIds.includes(`${base}-${counter}`)) counter += 1;
  return `${base}-${counter}`;
}

export function assetUse(state: Workspace, id: string) {
  return [
    ...state.projects
      .filter((record) => record.cover === id || record.images.includes(id))
      .map(({ title }) => title),
    ...state.experiments.filter((record) => record.images.includes(id)).map(({ title }) => title),
    ...(state.profile.photo === id ? ["Profile photograph"] : []),
  ];
}

function getImageSize(url: string) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => reject(new Error("The file could not be read as an image."));
    image.src = url;
  });
}

function getUploadMime(file: File) {
  const declaredMime = file.type.toLowerCase();
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const inferredMime = mimeTypesByExtension[extension];
  if (declaredMime === "image/x-png") return "image/png";
  if (imageMimeTypes.has(declaredMime) || videoMimeTypes.has(declaredMime)) return declaredMime;
  if (!declaredMime || declaredMime === "application/octet-stream") return inferredMime;
  return undefined;
}

async function uploadResumable(
  file: File,
  storagePath: string,
  mime: string,
  endpoint: string,
  accessToken: string,
  apiKey: string,
  onProgress?: (percentage: number) => void,
) {
  const { Upload } = await import("tus-js-client");
  return new Promise<void>((resolve, reject) => {
    const upload = new Upload(file, {
      endpoint,
      headers: {
        authorization: `Bearer ${accessToken}`,
        apikey: apiKey,
      },
      metadata: {
        bucketName: STORAGE_BUCKET,
        objectName: storagePath,
        contentType: mime,
        cacheControl: "3600",
      },
      uploadDataDuringCreation: true,
      chunkSize: RESUMABLE_UPLOAD_THRESHOLD,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      removeFingerprintOnSuccess: true,
      fingerprint: async (uploadedFile) =>
        `${uploadedFile.name}-${uploadedFile.size}-${uploadedFile.lastModified}-${storagePath}`,
      onProgress: (uploaded, total) => onProgress?.(Math.round((uploaded / total) * 100)),
      onError: reject,
      onSuccess: () => resolve(),
    });

    void upload
      .findPreviousUploads()
      .then((previousUploads) => {
        if (previousUploads.length > 0) upload.resumeFromPreviousUpload(previousUploads[0]);
        upload.start();
      })
      .catch(reject);
  });
}

function parseLinks(raw: unknown): ContentLink[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is ContentLink =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as ContentLink).label === "string" &&
      typeof (item as ContentLink).url === "string",
  );
}

export const adminRepository = {
  getSnapshot: () => workspace,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  async initialize(force = false) {
    if (!isSupabaseConfigured || !supabase) {
      emit({ loading: false, synced: false, error: null });
      return;
    }
    if (workspace.synced && !force) return;

    emit({ loading: true, error: null });
    try {
      const [projectsRes, experimentsRes, mediaRes, profileRes, settingsRes] = await Promise.all([
        supabase.from("projects").select("*").order("updated_at", { ascending: false }),
        supabase.from("experiments").select("*").order("created_at", { ascending: true }),
        supabase.from("media_assets").select("*").order("created_at", { ascending: false }),
        supabase.from("site_profile").select("*").eq("id", "default").maybeSingle(),
        supabase.from("site_settings").select("*").eq("id", "default").maybeSingle(),
      ]);

      const firstError =
        projectsRes.error ||
        experimentsRes.error ||
        mediaRes.error ||
        profileRes.error ||
        settingsRes.error;
      if (firstError) throw new Error(firstError.message);

      const loadedProjects: ProjectRecord[] = (projectsRes.data ?? []).map((row) => ({
        id: row.id,
        title: row.title,
        category: row.category,
        status: row.status === "Published" ? "Published" : "Draft",
        featured: Boolean(row.featured),
        sample: Boolean(row.sample),
        summary: row.summary ?? "",
        background: row.background ?? "",
        objective: row.objective ?? "",
        role: row.role ?? "",
        contribution: row.contribution ?? "",
        process: row.process ?? "",
        outcome: row.outcome ?? "",
        tools: row.tools ?? "",
        links: parseLinks(row.links),
        cover: row.cover_asset_id ?? "",
        images: Array.isArray(row.gallery_asset_ids) ? row.gallery_asset_ids : [],
        artwork: row.artwork ?? "form",
        updated: row.updated_at ?? new Date().toISOString(),
      }));

      const loadedExperiments: ExperimentRecord[] = (experimentsRes.data ?? []).map((row) => ({
        id: row.id,
        title: row.title,
        category: row.category,
        status: statuses.includes(row.status) ? row.status : "Exploring",
        summary: row.summary ?? "",
        notes: row.notes ?? "",
        tools: row.tools ?? "",
        links: parseLinks(row.links),
        images: Array.isArray(row.image_asset_ids) ? row.image_asset_ids : [],
        updated: row.updated_at ?? new Date().toISOString(),
        sample: Boolean(row.sample),
      }));

      const loadedMedia: Asset[] = (mediaRes.data ?? []).map((row) => ({
        id: row.id,
        name: row.name,
        url: row.url,
        storagePath: row.storage_path ?? undefined,
        folder: folders.includes(row.folder) ? row.folder : "Unsorted",
        mime: row.mime,
        width: row.width ?? 0,
        height: row.height ?? 0,
        bytes: row.bytes ?? undefined,
      }));

      const loadedProfile: ProfileRecord = profileRes.data
        ? {
            name: profileRes.data.name ?? defaultSeed.profile.name,
            introduction: profileRes.data.introduction ?? "",
            biography: profileRes.data.biography ?? "",
            photo: profileRes.data.photo_asset_id ?? "",
            interests: profileRes.data.interests ?? "",
            skills: profileRes.data.skills ?? "",
            email: profileRes.data.email ?? "",
            socials: parseLinks(profileRes.data.socials),
          }
        : defaultSeed.profile;

      const loadedSettings: SettingsRecord = settingsRes.data
        ? {
            headline: settingsRes.data.headline ?? "",
            intro: settingsRes.data.intro ?? "",
            email: settingsRes.data.email ?? "",
            footer:
              settingsRes.data.footer === "INDEPENDENT PERSONAL PORTFOLIO"
                ? defaultSeed.settings.footer
                : (settingsRes.data.footer ?? ""),
            socials: parseLinks(settingsRes.data.socials),
          }
        : defaultSeed.settings;

      update(
        {
          projects: loadedProjects,
          experiments: loadedExperiments,
          media: loadedMedia,
          profile: loadedProfile,
          settings: loadedSettings,
          loading: false,
          error: null,
          synced: true,
        },
        {
          icon: "published",
          title: "Connected to Supabase",
          detail: `${loadedProjects.length} projects · ${loadedMedia.length} assets`,
        },
      );
    } catch (error) {
      emit({
        loading: false,
        error: error instanceof Error ? error.message : "Could not load Supabase workspace.",
      });
    }
  },

  async seedSampleData() {
    if (!supabase) return;
    emit({ loading: true, error: null });
    try {
      const { error: mediaErr } = await supabase.from("media_assets").upsert(
        defaultSeed.media.map((asset) => ({
          id: asset.id,
          name: asset.name,
          url: asset.url,
          storage_path: null,
          folder: asset.folder,
          mime: asset.mime,
          width: asset.width,
          height: asset.height,
          bytes: asset.bytes ?? null,
        })),
      );
      if (mediaErr) throw new Error(mediaErr.message);

      const { error: projErr } = await supabase.from("projects").upsert(
        defaultSeed.projects.map((p, index) => ({
          id: p.id,
          title: p.title,
          category: p.category,
          status: p.status,
          featured: p.featured,
          sample: p.sample,
          summary: p.summary,
          background: p.background,
          objective: p.objective,
          role: p.role,
          contribution: p.contribution,
          process: p.process,
          outcome: p.outcome,
          tools: p.tools,
          links: p.links,
          cover_asset_id: p.cover || null,
          gallery_asset_ids: p.images,
          artwork: p.artwork ?? "form",
          sort_order: index,
        })),
      );
      if (projErr) throw new Error(projErr.message);

      const { error: expErr } = await supabase.from("experiments").upsert(
        defaultSeed.experiments.map((e) => ({
          id: e.id,
          title: e.title,
          category: e.category,
          status: e.status,
          summary: e.summary,
          notes: e.notes,
          tools: e.tools,
          links: e.links,
          image_asset_ids: e.images,
          sample: e.sample,
        })),
      );
      if (expErr) throw new Error(expErr.message);

      const { error: profErr } = await supabase.from("site_profile").upsert({
        id: "default",
        name: defaultSeed.profile.name,
        introduction: defaultSeed.profile.introduction,
        biography: defaultSeed.profile.biography,
        photo_asset_id: defaultSeed.profile.photo || null,
        interests: defaultSeed.profile.interests,
        skills: defaultSeed.profile.skills,
        email: defaultSeed.profile.email,
        socials: defaultSeed.profile.socials,
      });
      if (profErr) throw new Error(profErr.message);

      const { error: setErr } = await supabase.from("site_settings").upsert({
        id: "default",
        headline: defaultSeed.settings.headline,
        intro: defaultSeed.settings.intro,
        email: defaultSeed.settings.email,
        footer: defaultSeed.settings.footer,
        socials: defaultSeed.settings.socials,
      });
      if (setErr) throw new Error(setErr.message);

      await this.initialize(true);
    } catch (error) {
      emit({
        loading: false,
        error: error instanceof Error ? error.message : "Could not seed sample data.",
      });
      throw error;
    }
  },

  async saveProject(project: ProjectRecord) {
    const next: ProjectRecord = {
      ...project,
      featured: project.status === "Published" && project.featured,
      updated: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase.from("projects").upsert({
        id: next.id,
        title: next.title,
        category: next.category,
        status: next.status,
        featured: next.featured,
        sample: next.sample,
        summary: next.summary,
        background: next.background,
        objective: next.objective,
        role: next.role,
        contribution: next.contribution,
        process: next.process,
        outcome: next.outcome,
        tools: next.tools,
        links: next.links,
        cover_asset_id: next.cover || null,
        gallery_asset_ids: next.images,
        artwork: next.artwork ?? "form",
        updated_at: next.updated,
      });
      if (error) throw new Error(error.message);
    }

    update(
      { projects: put(workspace.projects, next) },
      {
        icon: "projects",
        title: `${next.title} ${next.status === "Published" ? "saved as published" : "saved as draft"}`,
        detail: "Projects",
      },
    );
  },

  async deleteProject(id: string) {
    const record = workspace.projects.find((item) => item.id === id);
    if (!record) return;

    if (supabase) {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw new Error(error.message);
    }

    update(
      { projects: workspace.projects.filter((item) => item.id !== id) },
      { icon: "projects", title: `${record.title} removed`, detail: "Projects" },
    );
  },

  async saveExperiment(record: ExperimentRecord) {
    const next = { ...record, updated: new Date().toISOString() };

    if (supabase) {
      const { error } = await supabase.from("experiments").upsert({
        id: next.id,
        title: next.title,
        category: next.category,
        status: next.status,
        summary: next.summary,
        notes: next.notes,
        tools: next.tools,
        links: next.links,
        image_asset_ids: next.images,
        sample: next.sample,
        updated_at: next.updated,
      });
      if (error) throw new Error(error.message);
    }

    update(
      { experiments: put(workspace.experiments, next) },
      { icon: "flask", title: `${next.title} saved`, detail: next.status },
    );
  },

  async deleteExperiment(id: string) {
    const record = workspace.experiments.find((item) => item.id === id);
    if (!record) return;

    if (supabase) {
      const { error } = await supabase.from("experiments").delete().eq("id", id);
      if (error) throw new Error(error.message);
    }

    update(
      { experiments: workspace.experiments.filter((item) => item.id !== id) },
      { icon: "flask", title: `${record.title} removed`, detail: "Playground" },
    );
  },

  async upload(file: File, folder: Folder, onProgress?: (percentage: number) => void) {
    const mime = getUploadMime(file);
    if (!mime) {
      throw new Error("Supported files: JPG, PNG, WebP, AVIF, GIF, BMP, SVG, MP4, WebM and MOV.");
    }

    const isVideo = videoMimeTypes.has(mime);
    const maxBytes = isVideo ? VIDEO_MAX_BYTES : IMAGE_MAX_BYTES;
    if (file.size > maxBytes) {
      throw new Error(
        isVideo ? "Videos must be 50 MB or smaller." : "Images must be 25 MB or smaller.",
      );
    }

    let accessToken = "";
    if (supabase) {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw new Error(error.message);
      if (!data.session) throw new Error("Sign in before uploading media.");
      if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error("Supabase upload settings are missing.");
      }
      accessToken = data.session.access_token;
    }

    const previewUrl = URL.createObjectURL(file);
    let size = { width: 0, height: 0 };
    if (!isVideo) {
      try {
        size = await getImageSize(previewUrl);
      } catch (error) {
        URL.revokeObjectURL(previewUrl);
        throw error;
      }
    }

    const id = crypto.randomUUID();

    if (supabase) {
      URL.revokeObjectURL(previewUrl);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const storagePath = `${folder.toLowerCase()}/${id}-${safeName}`;

      if (file.size > RESUMABLE_UPLOAD_THRESHOLD) {
        const storageUrl = new URL(supabaseUrl);
        if (storageUrl.hostname.endsWith(".supabase.co")) {
          storageUrl.hostname = storageUrl.hostname.replace(
            /\.supabase\.co$/,
            ".storage.supabase.co",
          );
        }
        await uploadResumable(
          file,
          storagePath,
          mime,
          `${storageUrl.origin}/storage/v1/upload/resumable`,
          accessToken,
          supabaseAnonKey,
          onProgress,
        );
      } else {
        const { error: uploadErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(storagePath, file, { contentType: mime, upsert: false });
        if (uploadErr) throw new Error(uploadErr.message);
      }

      const { data: urlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);
      const publicUrl = urlData.publicUrl;

      const { error: dbErr } = await supabase.from("media_assets").insert({
        id,
        name: file.name,
        url: publicUrl,
        storage_path: storagePath,
        folder,
        mime,
        width: size.width,
        height: size.height,
        bytes: file.size,
      });
      if (dbErr) {
        await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
        throw new Error(dbErr.message);
      }

      const asset: Asset = {
        id,
        name: file.name,
        url: publicUrl,
        storagePath,
        folder,
        mime,
        bytes: file.size,
        ...size,
      };
      update(
        { media: [asset, ...workspace.media] },
        { icon: "media", title: `${file.name} uploaded`, detail: folder },
      );
      return asset;
    }

    const asset: Asset = {
      id,
      name: file.name,
      url: previewUrl,
      folder,
      mime,
      bytes: file.size,
      local: true,
      ...size,
    };
    update(
      { media: [asset, ...workspace.media] },
      { icon: "media", title: `${file.name} added`, detail: folder },
    );
    return asset;
  },

  async moveAsset(id: string, folder: Folder) {
    const current = workspace.media.find((item) => item.id === id);
    if (!current || current.folder === folder) return;

    if (supabase) {
      const { error } = await supabase.from("media_assets").update({ folder }).eq("id", id);
      if (error) throw new Error(error.message);
    }

    update(
      { media: put(workspace.media, { ...current, folder }) },
      { icon: "media", title: `${current.name} moved`, detail: folder },
    );
  },

  async deleteAsset(id: string) {
    const asset = workspace.media.find((item) => item.id === id);
    if (!asset || assetUse(workspace, id).length) return false;

    if (supabase) {
      if (asset.storagePath) {
        const { error: storageErr } = await supabase.storage
          .from(STORAGE_BUCKET)
          .remove([asset.storagePath]);
        if (storageErr) throw new Error(storageErr.message);
      }
      const { error: dbErr } = await supabase.from("media_assets").delete().eq("id", id);
      if (dbErr) throw new Error(dbErr.message);
    } else if (asset.local) {
      URL.revokeObjectURL(asset.url);
    }

    update(
      { media: workspace.media.filter((item) => item.id !== id) },
      { icon: "media", title: `${asset.name} removed`, detail: "Media library" },
    );
    return true;
  },

  async saveProfile(profile: ProfileRecord) {
    if (supabase) {
      const { error } = await supabase.from("site_profile").upsert({
        id: "default",
        name: profile.name,
        introduction: profile.introduction,
        biography: profile.biography,
        photo_asset_id: profile.photo || null,
        interests: profile.interests,
        skills: profile.skills,
        email: profile.email,
        socials: profile.socials,
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error(error.message);

      const photo = workspace.media.find((asset) => asset.id === profile.photo);
      cachePublicProfile({
        name: profile.name,
        introduction: profile.introduction,
        biography: profile.biography,
        photoUrl: photo?.url ?? "",
        interests: profile.interests,
        skills: profile.skills,
        email: profile.email,
        socials: profile.socials.map(({ label, url }) => ({ name: label, url })),
      });
    }

    update({ profile }, { icon: "profile", title: "Profile updated", detail: "Profile" });
    if (supabase && typeof window !== "undefined") {
      window.dispatchEvent(new Event(PORTFOLIO_DATA_UPDATED_EVENT));
    }
  },

  async saveSettings(settings: SettingsRecord, featured: string[]) {
    const now = new Date().toISOString();
    const nextProjects = workspace.projects.map((project) => {
      const feature = project.status === "Published" && featured.includes(project.id);
      return feature !== project.featured
        ? { ...project, featured: feature, updated: now }
        : project;
    });

    if (supabase) {
      const client = supabase;
      const { error: settingsErr } = await client.from("site_settings").upsert({
        id: "default",
        headline: settings.headline,
        intro: settings.intro,
        email: settings.email,
        footer: settings.footer,
        socials: settings.socials,
        updated_at: now,
      });
      if (settingsErr) throw new Error(settingsErr.message);

      const changed = nextProjects.filter(
        (project, index) => project !== workspace.projects[index],
      );
      await Promise.all(
        changed.map(async (project) => {
          const { error } = await client
            .from("projects")
            .update({ featured: project.featured, updated_at: now })
            .eq("id", project.id);
          if (error) throw new Error(error.message);
        }),
      );
    }

    if (supabase) {
      cachePublicSettings({
        headline: settings.headline,
        intro: settings.intro,
        email: settings.email,
        footer: settings.footer,
        socials: settings.socials.map(({ label, url }) => ({ name: label, url })),
      });
    }

    update(
      { settings, projects: nextProjects },
      {
        icon: "settings",
        title: "Website settings updated",
        detail: isSupabaseConfigured ? "Live site" : "Preview only",
      },
    );
  },
};
