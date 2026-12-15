const LOCAL_PORTFOLIO_KEY = "osin-portfolio-workspace-v1";
let sessionSnapshot: unknown | null = null;
let hasSessionSnapshot = false;

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === LOCAL_PORTFOLIO_KEY || event.key === null) {
      sessionSnapshot = null;
      hasSessionSnapshot = false;
    }
  });
}

export function readLocalPortfolio(): unknown | null {
  if (typeof window === "undefined") return null;
  if (hasSessionSnapshot) return sessionSnapshot;
  const saved = window.localStorage.getItem(LOCAL_PORTFOLIO_KEY);
  if (!saved) {
    hasSessionSnapshot = true;
    return null;
  }

  try {
    const snapshot: unknown = JSON.parse(saved);
    if (
      snapshot &&
      typeof snapshot === "object" &&
      !Array.isArray(snapshot) &&
      "media" in snapshot &&
      Array.isArray(snapshot.media)
    ) {
      snapshot.media = snapshot.media.filter(
        (asset) => !asset || typeof asset !== "object" || !("local" in asset) || !asset.local,
      );
    }
    sessionSnapshot = snapshot;
    hasSessionSnapshot = true;
    return snapshot;
  } catch (error) {
    console.error("[portfolio] Could not read saved local content:", error);
    return null;
  }
}

export function writeLocalPortfolio(snapshot: object) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_PORTFOLIO_KEY, JSON.stringify(snapshot));
    sessionSnapshot = snapshot;
    hasSessionSnapshot = true;
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? `Could not save local content: ${error.message}`
        : "Could not save local content.",
    );
  }
}
