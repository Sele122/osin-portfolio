import { useEffect, useState } from "react";
import {
  brandTagline,
  contactEmail,
  experiments as defaultExperiments,
  projects as defaultProjects,
  socials as defaultSocials,
  type Project,
} from "../content";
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

export async function fetchPortfolioData(): Promise<PortfolioData> {
  if (!supabase) return defaultPortfolioData;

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

    const projects: PublicProject[] =
      projectsRes.data && projectsRes.data.length > 0
        ? projectsRes.data.map((row) => {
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
              summary: row.summary || "",
              image: cover && !cover.mime.startsWith("video/") ? cover.url : undefined,
              imageAlt:
                cover && !cover.mime.startsWith("video/")
                  ? `${row.title} — ${cover.name}`
                  : undefined,
              artwork: row.artwork || "form",
              background: row.background || "",
              objective: row.objective || "",
              contribution: row.contribution || "",
              process: row.process || "",
              outcome: row.outcome || "",
              featured: Boolean(row.featured),
              role: row.role || "",
              tools: row.tools || "",
              links: parseLinks(row.links),
              galleryMedia,
            };
          })
        : defaultPortfolioData.projects;

    const experiments: PublicExperiment[] =
      experimentsRes.data && experimentsRes.data.length > 0
        ? experimentsRes.data.map((row, index) => ({
            id: String(index + 1).padStart(2, "0"),
            name: row.title,
            field: row.category,
            status: row.status,
            description: row.summary || "",
            note: row.notes || "",
            tools: row.tools || "",
            links: parseLinks(row.links),
          }))
        : defaultPortfolioData.experiments;

    const profileRow = profileRes.data;
    const profilePhoto = profileRow?.photo_asset_id
      ? assetMap.get(profileRow.photo_asset_id)?.url
      : undefined;

    const profile: PublicProfile = profileRow
      ? {
          name: profileRow.name || defaultPortfolioData.profile.name,
          introduction: profileRow.introduction || defaultPortfolioData.profile.introduction,
          biography: profileRow.biography || defaultPortfolioData.profile.biography,
          photoUrl: profilePhoto || defaultPortfolioData.profile.photoUrl,
          interests: profileRow.interests || defaultPortfolioData.profile.interests,
          skills: profileRow.skills || defaultPortfolioData.profile.skills,
          email: profileRow.email || defaultPortfolioData.profile.email,
          socials:
            parseLinks(profileRow.socials).length > 0
              ? parseLinks(profileRow.socials).map(({ label, url }) => ({ name: label, url }))
              : defaultPortfolioData.profile.socials,
        }
      : defaultPortfolioData.profile;

    const settingsRow = settingsRes.data;
    const settings: PublicSettings = settingsRow
      ? {
          headline: settingsRow.headline || defaultPortfolioData.settings.headline,
          intro: settingsRow.intro || defaultPortfolioData.settings.intro,
          email: settingsRow.email || defaultPortfolioData.settings.email,
          footer:
            !settingsRow.footer || settingsRow.footer === "INDEPENDENT PERSONAL PORTFOLIO"
              ? defaultPortfolioData.settings.footer
              : settingsRow.footer,
          socials:
            parseLinks(settingsRow.socials).length > 0
              ? parseLinks(settingsRow.socials).map(({ label, url }) => ({ name: label, url }))
              : defaultPortfolioData.settings.socials,
        }
      : defaultPortfolioData.settings;

    return {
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
  } catch (error) {
    // Keep the site usable with fallback content, but expose the failure in the console
    // so a broken Supabase connection or RLS policy is not mistaken for a successful sync.
    console.error("[portfolio] Could not load live content from Supabase:", error);
    return defaultPortfolioData;
  }
}

export function usePortfolioData(): PortfolioData {
  const [data, setData] = useState<PortfolioData>(() =>
    isSupabaseConfigured ? { ...defaultPortfolioData, loading: true } : defaultPortfolioData,
  );

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    let requestId = 0;
    const refresh = (hidePortrait: boolean) => {
      const currentRequestId = ++requestId;
      if (hidePortrait) setData((current) => ({ ...current, loading: true }));
      void fetchPortfolioData().then((next) => {
        if (active && currentRequestId === requestId) setData({ ...next, loading: false });
      });
    };
    const refreshVisibleData = () => refresh(false);
    const refreshAfterEdit = () => refresh(true);

    window.addEventListener("focus", refreshVisibleData);
    window.addEventListener(PORTFOLIO_DATA_UPDATED_EVENT, refreshAfterEdit);
    refresh(false);

    return () => {
      active = false;
      window.removeEventListener("focus", refreshVisibleData);
      window.removeEventListener(PORTFOLIO_DATA_UPDATED_EVENT, refreshAfterEdit);
    };
  }, []);

  return data;
}
