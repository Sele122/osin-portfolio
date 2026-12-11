# OSIN CMS prototype

Open `/admin` on the project’s running Make development preview. The portfolio does not link to the dashboard. The Vite serve command enables this route; builds omit both its routes and assets. A shared development preview is not an authenticated workspace.

The editor and media library use an in-memory repository. Changes survive navigation in the same app instance, but reloads reset the sample data. Files stay in the browser. Publication and featured states are simulated; nothing updates the public portfolio.

## Connecting Supabase later

- Replace the in-memory repository behind the screens with authenticated data operations for projects, experiments, media, profile, and settings.
- Require a real administrator session and enforce write permissions through row-level security and private Storage policies. The absence of a public navigation link is not an access control.
- Store asset IDs and object paths in place of preview-only `media:` references. Keep deletion checks and publication/feature consistency in the backend.
- Connect the public app to published content and explicitly public assets only. Keep drafts and workspace settings private until they are published.
