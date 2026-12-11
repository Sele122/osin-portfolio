import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Link } from "react-router";
import { Icon } from "../visuals";
import {
  adminRepository,
  imageUploadAccept,
  videoUploadAccept,
  type Asset,
  type ContentLink,
  type Folder,
} from "./model";

export function Glyph({ name, size = 19 }: { name: string; size?: number }) {
  const shapes: Record<string, ReactNode> = {
    overview: (
      <>
        <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
      </>
    ),
    projects: (
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    ),
    flask: (
      <>
        <path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8V3M7.4 15h9.2" />
        <path d="M12 18h.01" />
      </>
    ),
    media: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="m3 17 5-5 4 3 3-4 6 6" />
        <circle cx="8" cy="8.5" r="1" />
      </>
    ),
    video: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m10 9 5 3-5 3z" />
      </>
    ),
    profile: (
      <>
        <circle cx="12" cy="8" r="3.3" />
        <path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m10 3-.5 2.3-1.8.8-2-.9-2.5 2.5.9 2-.8 1.8L1 12l2.3.5.8 1.8-.9 2 2.5 2.5 2-.9 1.8.8L10 21h4l.5-2.3 1.8-.8 2 .9 2.5-2.5-.9-2 .8-1.8L23 12l-2.3-.5-.8-1.8.9-2-2.5-2.5-2 .9-1.8-.8L14 3z" />
      </>
    ),
    sidebar: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M9 4v16" />
      </>
    ),
    search: (
      <>
        <circle cx="10.6" cy="10.6" r="5.6" />
        <path d="m15 15 4 4" />
      </>
    ),
    chevron: <path d="m9 6 6 6-6 6" />,
    caret: <path d="m7 10 5 5 5-5" />,
    dots: (
      <>
        <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" />
      </>
    ),
    document: <path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6" />,
    check: <path d="m5 12 4 4L19 6" />,
    published: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </>
    ),
    upload: <path d="M12 16V4m-4.5 4.5L12 4l4.5 4.5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />,
    edit: <path d="m5 16-1 4 4-1L19 8l-3-3L5 16zm9-9 3 3" />,
    delete: <path d="M4 6h16m-10 0V4h4v2m4 0-1 14H7L6 6m4 4v6m4-6v6" />,
    copy: (
      <>
        <rect x="8" y="8" width="11" height="12" rx="1.5" />
        <path d="M15 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
      </>
    ),
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2-4.5-4.4 6.2-.9z" />,
    list: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
    info: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 11v5m0-8h.01" />
      </>
    ),
  };
  return shapes[name] ? (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  ) : (
    <Icon name={name} size={size} />
  );
}

type Tone = "primary" | "secondary" | "ghost" | "danger";
export function Button({
  tone = "secondary",
  icon,
  children,
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; icon?: string }) {
  return (
    <button type={type} className={`cms-button cms-button--${tone} ${className}`} {...props}>
      {icon && <Glyph name={icon} size={17} />}
      {children}
    </button>
  );
}
export function LinkButton({
  to,
  tone = "secondary",
  icon,
  children,
}: {
  to: string;
  tone?: Tone;
  icon?: string;
  children: ReactNode;
}) {
  return (
    <Link to={to} className={`cms-button cms-button--${tone}`}>
      {icon && <Glyph name={icon} size={17} />}
      {children}
    </Link>
  );
}
export function IconButton({
  icon,
  label,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: string; label: string }) {
  return (
    <Button
      {...props}
      className={`cms-icon-button ${className}`}
      tone="ghost"
      aria-label={label}
      title={label}
    >
      <Glyph name={icon} size={18} />
    </Button>
  );
}
export function Heading({
  level = 2,
  children,
  className,
}: {
  level?: 1 | 2 | 3;
  children: ReactNode;
  className?: string;
}) {
  const Tag = `h${level}` as const;
  return <Tag className={className}>{children}</Tag>;
}
export function PageTitle({
  index,
  title,
  description,
  action,
}: {
  index: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <header className="cms-page-title">
      <div>
        <p className="cms-kicker">
          <span /> CMS / {index}
        </p>
        <Heading level={1}>
          {title}
          <b>.</b>
        </Heading>
        <p>{description}</p>
      </div>
      {action}
    </header>
  );
}
export function Panel({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`cms-panel ${className}`}>
      <div className="cms-panel-heading">
        <div>
          <Heading>{title}</Heading>
          {description && <p>{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
export function Status({ value }: { value: string }) {
  return (
    <span className={`cms-status cms-status--${value.toLowerCase().replace(/ /g, "-")}`}>
      <i />
      {value}
    </span>
  );
}
export function Empty({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description: string;
  icon: string;
  action?: ReactNode;
}) {
  return (
    <div className="cms-empty">
      <span className="cms-tile-icon">
        <Glyph name={icon} size={22} />
      </span>
      <Heading level={3}>{title}</Heading>
      <p>{description}</p>
      {action}
    </div>
  );
}
export function Thumb({ asset, icon = "media" }: { asset?: Asset; icon?: string }) {
  return (
    <span className="cms-thumb">
      {asset ? (
        asset.mime.startsWith("video/") ? (
          <Glyph name="video" size={17} />
        ) : (
          <img src={asset.url} alt="" />
        )
      ) : (
        <Glyph name={icon} size={17} />
      )}
    </span>
  );
}
export function Search({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="cms-search">
      <Glyph name="search" />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
export type SelectOption = string | { value: string; label: string };

export function SelectField({
  label,
  value,
  options,
  onChange,
  compact = false,
}: {
  label: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  compact?: boolean;
}) {
  return (
    <label className={compact ? "cms-select-compact" : "cms-field"}>
      <span className={compact ? "sr-only" : undefined}>{label}</span>
      <span className="cms-select-shell">
        <select value={value} onChange={(event) => onChange(event.target.value)}>
          {options.map((option) => {
            const optionValue = typeof option === "string" ? option : option.value;
            const optionLabel = typeof option === "string" ? option : option.label;
            return (
              <option key={optionValue} value={optionValue}>
                {optionLabel || "None"}
              </option>
            );
          })}
        </select>
        <Glyph name="caret" size={15} />
      </span>
    </label>
  );
}
export function TextField({
  label,
  long,
  value,
  onChange,
  help,
  ...props
}: {
  label: string;
  long?: boolean;
  value: string;
  onChange: (value: string) => void;
  help?: string;
} & Pick<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "required" | "placeholder" | "name" | "maxLength"
>) {
  return (
    <label className="cms-field">
      <span>{label}</span>
      {long ? (
        <textarea
          rows={4}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={props.required}
          maxLength={props.maxLength}
          placeholder={props.placeholder}
        />
      ) : (
        <input value={value} onChange={(event) => onChange(event.target.value)} {...props} />
      )}
      {help && <small>{help}</small>}
    </label>
  );
}
export function Check({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="cms-check">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}
export function LinksField({
  items,
  onChange,
  label = "Add link",
}: {
  items: ContentLink[];
  onChange: (items: ContentLink[]) => void;
  label?: string;
}) {
  function patch(index: number, field: keyof ContentLink, value: string) {
    onChange(
      items.map((item, position) => (position === index ? { ...item, [field]: value } : item)),
    );
  }
  return (
    <div className="cms-link-list">
      {items.map((item, index) => (
        <div className="cms-link-row" key={index}>
          <TextField
            label="Label"
            value={item.label}
            onChange={(value) => patch(index, "label", value)}
            placeholder="e.g. GitHub"
          />
          <TextField
            label="URL"
            type="url"
            value={item.url}
            onChange={(value) => patch(index, "url", value)}
            placeholder="https://…"
          />
          <IconButton
            label={`Remove link ${index + 1}`}
            icon="close"
            onClick={() => onChange(items.filter((_, position) => position !== index))}
          />
        </div>
      ))}
      <Button icon="plus" onClick={() => onChange([...items, { label: "", url: "" }])}>
        {label}
      </Button>
    </div>
  );
}

const ToastContext = createContext<(message: string, error?: boolean) => void>(() => {});
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; error?: boolean } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5200);
    return () => window.clearTimeout(timer);
  }, [toast]);
  return (
    <ToastContext.Provider value={(message, error) => setToast({ message, error })}>
      {children}
      {toast && (
        <div
          className={`cms-toast${toast.error ? " cms-toast--error" : ""}`}
          role={toast.error ? "alert" : "status"}
        >
          <Glyph name={toast.error ? "info" : "check"} />
          <span>{toast.message}</span>
          <IconButton icon="close" label="Dismiss notification" onClick={() => setToast(null)} />
        </div>
      )}
    </ToastContext.Provider>
  );
}
export const useToast = () => useContext(ToastContext);
export const useWorkspace = () =>
  useSyncExternalStore(adminRepository.subscribe, adminRepository.getSnapshot);

export function Dialog({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current;
    node?.showModal();
    return () => {
      if (node?.open) node.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`cms-dialog${wide ? " cms-dialog--wide" : ""}`}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="cms-dialog-heading">
        <Heading>{title}</Heading>
        <IconButton label="Close dialog" icon="close" onClick={onClose} />
      </div>
      {children}
    </dialog>
  );
}
export function DeleteDialog({
  name,
  onConfirm,
  onClose,
}: {
  name: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog title="Confirm deletion" onClose={onClose}>
      <p className="cms-dialog-copy">
        Delete <strong>{name}</strong> from this workspace? This can’t be undone.
      </p>
      <div className="cms-dialog-actions">
        <Button onClick={onClose}>Cancel</Button>
        <Button tone="danger" icon="delete" onClick={onConfirm}>
          Delete
        </Button>
      </div>
    </Dialog>
  );
}

export function UploadButton({
  folder,
  onUpload,
  multiple = true,
  allowVideo = false,
  label,
  tone = "secondary",
}: {
  folder: Folder;
  onUpload?: (assets: Asset[]) => void;
  multiple?: boolean;
  allowVideo?: boolean;
  label?: string;
  tone?: Tone;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const toast = useToast();
  async function upload(files: File[]) {
    setBusy(true);
    setProgress(0);
    const progressByFile = files.map(() => 0);
    const updateProgress = (index: number, value: number) => {
      progressByFile[index] = value;
      setProgress(
        Math.round(progressByFile.reduce((total, current) => total + current, 0) / files.length),
      );
    };
    const results = await Promise.allSettled(
      files.map((file, index) =>
        adminRepository
          .upload(file, folder, (value) => updateProgress(index, value))
          .finally(() => updateProgress(index, 100)),
      ),
    );
    const assets = results.flatMap((result) =>
      result.status === "fulfilled" ? [result.value] : [],
    );
    const failure = results.find((result) => result.status === "rejected");
    if (assets.length) onUpload?.(assets);
    if (failure)
      toast(
        `${assets.length ? `${assets.length} added. ` : ""}${failure.reason instanceof Error ? failure.reason.message : "Could not upload the file."}`,
        true,
      );
    else
      toast(
        assets.length === 1
          ? "File added to the library."
          : `${assets.length} files added to the library.`,
      );
    setBusy(false);
    setProgress(null);
  }
  return (
    <span className="cms-upload">
      <input
        ref={ref}
        type="file"
        accept={allowVideo ? `${imageUploadAccept},${videoUploadAccept}` : imageUploadAccept}
        multiple={multiple}
        hidden
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = "";
          if (files.length) void upload(files);
        }}
      />
      <Button
        icon={busy ? undefined : "upload"}
        tone={tone}
        disabled={busy}
        onClick={() => ref.current?.click()}
      >
        {busy && <span className="cms-spinner" />}
        {busy
          ? progress === null
            ? "Adding…"
            : `Adding… ${progress}%`
          : (label ?? (allowVideo ? "Upload media" : "Upload images"))}
      </Button>
    </span>
  );
}

export function AssetPicker({
  value,
  onChange,
  folder,
  multiple = false,
  allowVideo = false,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  folder: Folder;
  multiple?: boolean;
  allowVideo?: boolean;
}) {
  const { media } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  function attach(ids: string[]) {
    onChange(multiple ? [...new Set([...value, ...ids])] : ids.slice(0, 1));
  }
  const selected = value.flatMap((id) => media.find((asset) => asset.id === id) ?? []);
  const choices = media.filter(
    (asset) =>
      (asset.mime.startsWith("image/") || (allowVideo && asset.mime.startsWith("video/"))) &&
      asset.name.toLowerCase().includes(query.toLowerCase().trim()),
  );
  const selectionKind = allowVideo ? "media" : multiple ? "images" : "image";
  return (
    <div className="cms-asset-picker">
      {selected.length ? (
        <div className="cms-attached">
          {selected.map((asset) => (
            <div key={asset.id}>
              <Thumb asset={asset} />
              <span title={asset.name}>{asset.name}</span>
              <IconButton
                label={`Remove ${asset.name} from this field`}
                icon="close"
                onClick={() => onChange(value.filter((id) => id !== asset.id))}
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="cms-muted">No {selectionKind} selected.</p>
      )}
      <div className="cms-inline">
        <Button
          icon="media"
          onClick={() => {
            setQuery("");
            setOpen(true);
          }}
        >
          Choose from library
        </Button>
        <UploadButton
          folder={folder}
          multiple={multiple}
          allowVideo={allowVideo}
          label={allowVideo ? "Upload media" : multiple ? "Upload images" : "Upload image"}
          onUpload={(assets) => attach(assets.map(({ id }) => id))}
        />
      </div>
      {open && (
        <Dialog
          title={`Choose ${allowVideo ? "media" : "an image"}`}
          wide
          onClose={() => setOpen(false)}
        >
          <Search
            value={query}
            onChange={setQuery}
            placeholder={`Find ${allowVideo ? "media" : "an image"}…`}
          />
          {choices.length ? (
            <div className="cms-chooser-grid">
              {choices.map((asset) => (
                <Button
                  key={asset.id}
                  className="cms-chooser-item"
                  onClick={() => {
                    attach([asset.id]);
                    setOpen(false);
                  }}
                >
                  <Thumb asset={asset} />
                  <span>{asset.name}</span>
                </Button>
              ))}
            </div>
          ) : (
            <Empty
              title={`No matching ${allowVideo ? "media" : "images"}`}
              description={`Try a different filename or upload a new ${allowVideo ? "file" : "image"}.`}
              icon="media"
            />
          )}
        </Dialog>
      )}
    </div>
  );
}

export function dateLabel(date?: string) {
  if (!date) return "Sample";
  const then = new Date(date);
  if (then.toDateString() === new Date().toDateString()) return "Today";
  return then.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
export function cleanLinks(items: ContentLink[]) {
  const links = items
    .map(({ label, url }) => ({ label: label.trim(), url: url.trim() }))
    .filter(({ label, url }) => label || url);
  if (
    links.some(({ url }) => {
      try {
        return !["https:", "http:"].includes(new URL(url).protocol);
      } catch {
        return true;
      }
    })
  )
    throw new Error("Each link must have an HTTP or HTTPS URL.");
  return links;
}
