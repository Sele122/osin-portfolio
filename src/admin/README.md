# OSIN CMS

Open `/admin` on the running site. The portfolio does not link to the dashboard.

Without Supabase configuration, content edits are saved in this browser and appear on its main-site preview. They are not published for other visitors. Local file uploads are temporary previews and do not survive a reload.

With Supabase configured, the dashboard requires an administrator session and saves projects, experiments, profile, settings, and media to the database and Storage. Published projects and experiments, profile data, and website settings are read by the public site. Draft projects remain private.

Preloaded projects and experiments can be deleted from their respective editors. Empty database results are treated as empty content rather than restoring the bundled examples.

For production, configure Supabase and apply `supabase/schema.sql`. Disable public signups and use row-level security to restrict writes to administrators.
