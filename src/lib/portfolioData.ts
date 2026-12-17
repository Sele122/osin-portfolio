import { useEffect, useState } from "react";
import {
  brandTagline,
  contactEmail,
  experiments as defaultExperiments,
  projects as defaultProjects,
  socials as defaultSocials,
  type Project,
} from "../content";
import { readLocalPortfolio } from "./localPortfolio";
import { isSupabaseConfigured, supabase } from "./supabase";

export const PORTFOLIO_DATA_UPDATED_EVENT = "portfolio-data-updated";

export type PublicLink = { label: string; url: string };
export type PublicMedia = { url: string; name: string; mime: string };

export type PublicProject = Project & {
  featured?: boolean;
  role?: string;
  tools?: string;
  links?: PublicLink[];
  galleryMedia?: PublicMedia[];
};

export type PublicExperiment = {
  id: string;
  name: string;
  field: string;
  status: string;
  description: string;
  note: string;
  tools?: string;
  links?: PublicLink[];
  galleryMedia?: PublicMedia[];
};

export type PublicProfile = {
  name: string;
  introduction: string;
  biography: string;
  photoUrl: string;
  interests: string;
  skills: string;
  email: string;
  socials: { name: string; url: string }[];
};

export type PublicSettings = {
  headline: string;
  intro: string;
  email: string;
  footer: string;
  socials: { name: string; url: string }[];
};

export type PortfolioData = {
  projects: PublicProject[];
  experiments: PublicExperiment[];
  profile: PublicProfile;
  settings: PublicSettings;
  loadedFromCms: boolean;
  loading: boolean;
};

export const defaultPortfolioData: PortfolioData = {
  projects: defaultProjects.map((project, index) => ({
    ...project,
    featured: index < 2,
  })),
  experiments: defaultExperiments.map((item) => ({ ...item })),
  profile: {
    name: "Osin Great",
    introduction: "I work across design, business, community, and technology.",
    biography:
      "I don’t think of creativity, business, community, and technology as separate lanes. A visual idea gets stronger when I understand why someone needs it. A digital tool gets better when I see how it fits into someone’s day.",
    photoUrl: "/images/portrait.webp",
    interests:
      "Creative coding, local-first software, and practical ways to use AI and automation when they can make a task simpler or more accessible.",
    skills: "Design, Business, Technology, Community",
    email: contactEmail,
    socials: defaultSocials,
  },
  settings: {
    headline: "Exploring ideas. Creating possibilities. Building the future.",
    intro:
      "Hi, I’m Osin. I work across design, business, community, and technology, following my curiosity wherever those worlds meet.",
    email: contactEmail,
    footer: brandTagline,
    socials: defaultSocials,
  },
  loadedFromCms: false,
  loading: false,
};

const PUBLIC_CONTENT_CACHE_KEY = "osin-portfolio-public-content-v1";

type CachedPublicContent = Pick<PortfolioData, "profile" | "settings">;

function readCachedPublicContent(): CachedPublicContent | null {
  if (typeof window === "undefined") return null;

  try {
    const saved = window.localStorage.getItem(PUBLIC_CONTENT_CACHE_KEY);
    if (!saved) return null;

    const value: unknown = JSON.parse(saved);
    if (!isRecord(value)) return null;

    const profile = isRecord(value.profile) ? value.profile : {};
    const settings = isRecord(value.settings) ? value.settings : {};
    const socials = (raw: unknown, fallback: { name: string; url: string }[]) =>
      Array.isArray(raw)
        ? raw.flatMap((item) =>
            isRecord(item) && typeof item.name === "string" && typeof item.url === "string"
              ? [{ name: item.name, url: item.url }]
              : [],
          )
        : fallback;

    return {
      profile: {
        name: stringValue(profile.name, defaultPortfolioData.profile.name),
        introduction: stringValue(profile.introduction, defaultPortfolioData.profile.introduction),
        biography: stringValue(profile.biography, defaultPortfolioData.profile.biography),
        photoUrl: stringValue(profile.photoUrl, defaultPortfolioData.profile.photoUrl),
        interests: stringValue(profile.interests, defaultPortfolioData.profile.interests),
        skills: stringValue(profile.skills, defaultPortfolioData.profile.skills),
        email: stringValue(profile.email, defaultPortfolioData.profile.email),
        socials: socials(profile.socials, defaultPortfolioData.profile.socials),
      },
      settings: {
        headline: stringValue(settings.headline, defaultPortfolioData.settings.headline),
        intro: stringValue(settings.intro, defaultPortfolioData.settings.intro),
        email: stringValue(settings.email, defaultPortfolioData.settings.email),
        footer: stringValue(settings.footer, defaultPortfolioData.settings.footer),
        socials: socials(settings.socials, defaultPortfolioData.settings.socials),
      },
    };
  } catch (error) {
    console.error("[portfolio] Could not read cached public content:", error);
    return null;
  }
}

function writeCachedPublicContent(content: Partial<CachedPublicContent>) {
  if (typeof window === "undefined") return;

  try {
    const cached = readCachedPublicContent();
    window.localStorage.setItem(
      PUBLIC_CONTENT_CACHE_KEY,
      JSON.stringify({
        profile: content.profile ?? cached?.profile ?? defaultPortfolioData.profile,
        settings: content.settings ?? cached?.settings ?? defaultPortfolioData.settings,
      }),
    );
  } catch (error) {
    console.error("[portfolio] Could not cache public content:", error);
  }
}

export function cachePublicProfile(profile: PublicProfile) {
  writeCachedPublicContent({ profile });
}

export function cachePublicSettings(settings: PublicSettings) {
  writeCachedPublicContent({ settings });
}

function parseLinks(raw: unknown): PublicLink[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is PublicLink =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as PublicLink).label === "string" &&
      typeof (item as PublicLink).url === "string",
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function stringValue(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function localPortfolioData(snapshot: unknown): PortfolioData {
  if (
    !isRecord(snapshot) ||
    !Array.isArray(snapshot.projects) ||
    !Array.isArray(snapshot.experiments) ||
    !isRecord(snapshot.profile) ||
    !isRecord(snapshot.settings)
  ) {
    return defaultPortfolioData;
  }

  const assetMap = new Map<string, PublicMedia>();
  if (Array.isArray(snapshot.media)) {
    snapshot.media.forEach((value) => {
      if (!isRecord(value) || typeof value.id !== "string" || typeof value.url !== "string") return;
      assetMap.set(value.id, {
        url: value.url,
        name: stringValue(value.name),
        mime: stringValue(value.mime),
      });
    });
  }

  const projects: PublicProject[] = snapshot.projects.flatMap((value) => {
    if (!isRecord(value) || value.status !== "Published") return [];
    const cover = typeof value.cover === "string" ? assetMap.get(value.cover) : undefined;
    const galleryMedia = Array.isArray(value.images)
      ? value.images.flatMap((id) => {
          const asset = typeof id === "string" ? assetMap.get(id) : undefined;
          return asset ? [asset] : [];
        })
      : [];
    const title = stringValue(value.title);
    return [
      {
        id: stringValue(value.id),
        title,
        category: stringValue(value.category),
        summary: stringValue(value.summary),
        image: cover && !cover.mime.startsWith("video/") ? cover.url : undefined,
        imageAlt:
          cover && !cover.mime.startsWith("video/") ? `${title} — ${cover.name}` : undefined,
        artwork: stringValue(value.artwork, "form"),
        background: stringValue(value.background),
        objective: stringValue(value.objective),
        contribution: stringValue(value.contribution),
        process: stringValue(value.process),
        outcome: stringValue(value.outcome),
        featured: Boolean(value.featured),
        role: stringValue(value.role),
        tools: stringValue(value.tools),
        links: parseLinks(value.links),
        galleryMedia,
      },
    ];
  });

  const experiments: PublicExperiment[] = snapshot.experiments.flatMap((value) => {
    if (!isRecord(value)) return [];
    const galleryMedia = Array.isArray(value.images)
      ? value.images.flatMap((id) => {
          const asset = typeof id === "string" ? assetMap.get(id) : undefined;
          return asset ? [asset] : [];
        })
      : [];
    return [
      {
        id: stringValue(value.id),
        name: stringValue(value.title),
        field: stringValue(value.category),
        status: stringValue(value.status),
        description: stringValue(value.summary),
        note: stringValue(value.notes),
        tools: stringValue(value.tools),
        links: parseLinks(value.links),
        galleryMedia,
      },
    ];
  });

  const profile = snapshot.profile;
  const profilePhoto = typeof profile.photo === "string" ? assetMap.get(profile.photo) : undefined;
  const socialsFor = (value: unknown) =>
    Array.isArray(value)
      ? parseLinks(value).map(({ label, url }) => ({ name: label, url }))
      : defaultPortfolioData.profile.socials;

  return {
    projects,
    experiments,
    profile: {
      name: stringValue(profile.name, defaultPortfolioData.profile.name),
      introduction: stringValue(profile.introduction, defaultPortfolioData.profile.introduction),
      biography: stringValue(profile.biography, defaultPortfolioData.profile.biography),
      photoUrl: profilePhoto?.url ?? "",
      interests: stringValue(profile.interests, defaultPortfolioData.profile.interests),
      skills: stringValue(profile.skills, defaultPortfolioData.profile.skills),
      email: stringValue(profile.email, defaultPortfolioData.profile.email),
      socials: socialsFor(profile.socials),
    },
    settings: {
      headline: stringValue(snapshot.settings.headline, defaultPortfolioData.settings.headline),
      intro: stringValue(snapshot.settings.intro, defaultPortfolioData.settings.intro),
      email: stringValue(snapshot.settings.email, defaultPortfolioData.settings.email),
      footer: stringValue(snapshot.settings.footer, defaultPortfolioData.settings.footer),
      socials: Array.isArray(snapshot.settings.socials)
        ? parseLinks(snapshot.settings.socials).map(({ label, url }) => ({ name: label, url }))
        : defaultPortfolioData.settings.socials,
    },
    loadedFromCms: true,
    loading: false,
  };
}

export async function fetchPortfolioData(): Promise<PortfolioData> {
  if (!supabase) {
    const local = readLocalPortfolio();
    return local ? localPortfolioData(local) : defaultPortfolioData;
  }

  try {
    const [projectsRes, experimentsRes, mediaRes, profileRes, settingsRes] = await Promise.all([
      supabase
        .from("projects")
        .select("*")
        .eq("status", "Published")
        .order("sort_order", { ascending: true })
        .order("updated_at", { ascending: false }),
      supabase.from("experiments").select("*").order("created_at", { ascending: true }),
      supabase.from("media_assets").select("id, url, name, mime"),
      supabase.from("site_profile").select("*").eq("id", "default").maybeSingle(),
      supabase.from("site_settings").select("*").eq("id", "default").maybeSingle(),
    ]);

    const queryError =
      projectsRes.error ||
      experimentsRes.error ||
      mediaRes.error ||
      profileRes.error ||
      settingsRes.error;
    if (queryError) throw new Error(queryError.message);

    const assetMap = new Map<string, PublicMedia>();
    if (mediaRes.data) {
      for (const asset of mediaRes.data) {
        assetMap.set(asset.id, { url: asset.url, name: asset.name, mime: asset.mime });
      }
    }

    const projects: PublicProject[] = (projectsRes.data ?? []).map((row) => {
      const cover = row.cover_asset_id ? assetMap.get(row.cover_asset_id) : undefined;
      const galleryIds = Array.isArray(row.gallery_asset_ids) ? row.gallery_asset_ids : [];
      const galleryMedia = galleryIds.flatMap((id: unknown) => {
        const asset = typeof id === "string" ? assetMap.get(id) : undefined;
        return asset ? [asset] : [];
      });

      return {
        id: row.id,
        title: row.title,
        category: row.category,
        summary: row.summary ?? "",
        image: cover && !cover.mime.startsWith("video/") ? cover.url : undefined,
        imageAlt:
          cover && !cover.mime.startsWith("video/") ? `${row.title} — ${cover.name}` : undefined,
        artwork: row.artwork ?? "form",
        background: row.background ?? "",
        objective: row.objective ?? "",
        contribution: row.contribution ?? "",
        process: row.process ?? "",
        outcome: row.outcome ?? "",
        featured: Boolean(row.featured),
        role: row.role ?? "",
        tools: row.tools ?? "",
        links: parseLinks(row.links),
        galleryMedia,
      };
    });

    const experiments: PublicExperiment[] = (experimentsRes.data ?? []).map((row, index) => {
      const imageIds = Array.isArray(row.image_asset_ids) ? row.image_asset_ids : [];
      const galleryMedia = imageIds.flatMap((id: unknown) => {
        const asset = typeof id === "string" ? assetMap.get(id) : undefined;
        return asset ? [asset] : [];
      });
      return {
        id: row.id,
        name: row.title,
        field: row.category,
        status: row.status,
        description: row.summary ?? "",
        note: row.notes ?? "",
        tools: row.tools ?? "",
        links: parseLinks(row.links),
        galleryMedia,
      };
    });

    const profileRow = profileRes.data;
    const profilePhoto = profileRow?.photo_asset_id
      ? assetMap.get(profileRow.photo_asset_id)
      : undefined;

    const profile: PublicProfile = profileRow
      ? {
          name: profileRow.name ?? defaultPortfolioData.profile.name,
          introduction: profileRow.introduction ?? "",
          biography: profileRow.biography ?? "",
          photoUrl: profilePhoto?.url ?? "",
          interests: profileRow.interests ?? "",
          skills: profileRow.skills ?? "",
          email: profileRow.email ?? "",
          socials: Array.isArray(profileRow.socials)
            ? parseLinks(profileRow.socials).map(({ label, url }) => ({ name: label, url }))
            : defaultPortfolioData.profile.socials,
        }
      : defaultPortfolioData.profile;

    const settingsRow = settingsRes.data;
    const settings: PublicSettings = settingsRow
      ? {
          headline: settingsRow.headline ?? "",
          intro: settingsRow.intro ?? "",
          email: settingsRow.email ?? "",
          footer: settingsRow.footer ?? "",
          socials: Array.isArray(settingsRow.socials)
            ? parseLinks(settingsRow.socials).map(({ label, url }) => ({ name: label, url }))
            : defaultPortfolioData.settings.socials,
        }
      : defaultPortfolioData.settings;

    const result = {
      projects,
      experiments,
      profile,
      settings,
      loadedFromCms: Boolean(
        (projectsRes.data && projectsRes.data.length > 0) ||
        (experimentsRes.data && experimentsRes.data.length > 0) ||
        profileRow ||
        settingsRow,
      ),
      loading: false,
    };
    writeCachedPublicContent({ profile, settings });
    return result;
  } catch (error) {
    // Keep the site usable with fallback content, but expose the failure in the console
    // so a broken Supabase connection or RLS policy is not mistaken for a successful sync.
    console.error("[portfolio] Could not load live content from Supabase:", error);
    const cached = readCachedPublicContent();
    return {
      ...defaultPortfolioData,
      ...cached,
      loadedFromCms: Boolean(cached),
      loading: false,
    };
  }
}

export function usePortfolioData(): PortfolioData {
  const [data, setData] = useState<PortfolioData>(() => {
    const cached = isSupabaseConfigured ? readCachedPublicContent() : null;
    return {
      ...defaultPortfolioData,
      ...cached,
      loadedFromCms: Boolean(cached),
      loading: isSupabaseConfigured && !cached,
    };
  });

  useEffect(() => {
    let active = true;
    let requestId = 0;
    const refreshCachedContent = () => {
      if (!isSupabaseConfigured) return;
      const cached = readCachedPublicContent();
      if (cached) {
        setData((current) => ({ ...current, ...cached, loadedFromCms: true }));
      }
    };
    const refresh = (hidePortrait: boolean) => {
      const currentRequestId = ++requestId;
      if (hidePortrait) setData((current) => ({ ...current, loading: true }));
      void fetchPortfolioData().then((next) => {
        if (active && currentRequestId === requestId) setData({ ...next, loading: false });
      });
    };
    const refreshVisibleData = () => refresh(false);
    const refreshAfterEdit = () => {
      refreshCachedContent();
      refresh(false);
    };

    window.addEventListener("focus", refreshVisibleData);
    window.addEventListener(PORTFOLIO_DATA_UPDATED_EVENT, refreshAfterEdit);
    window.addEventListener("storage", refreshCachedContent);
    refresh(false);

    return () => {
      active = false;
      window.removeEventListener("focus", refreshVisibleData);
      window.removeEventListener(PORTFOLIO_DATA_UPDATED_EVENT, refreshAfterEdit);
      window.removeEventListener("storage", refreshCachedContent);
    };
  }, []);

  return data;
}
