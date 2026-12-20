import React, { useState, useEffect, useRef, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  CodeXml,
  Copy,
  Download,
  Grid2x2,
  Layers,
  Film,
  Menu,
  Moon,
  Palette,
  Search,
  Sun,
  Terminal,
  PanelBottom,
  RectangleHorizontal,
  SquareCheck,
  AppWindow,
  TextCursorInput,
  ListFilter,
  PanelsTopLeft,
  GalleryHorizontal,
  Loader,
  CircleDot,
  SlidersHorizontal,
  ToggleRight,
  type LucideIcon,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "./components/ui/dialog";
import { Button } from "./components/ui/button";
import catalog from "./catalog.json";
import { accents, luminance } from "./palette";
import { Start } from "./start";
import "./index.css";

const pages = [
  {
    name: "overview",
    title: "Overview",
    description:
      "Windows Phone components for React, built with UI SDK and shadcn/ui.",
  },
  {
    name: "installation",
    title: "Installation",
    description: "Add Metro UI to a React project with Tailwind CSS v4.",
  },
  {
    name: "theming",
    title: "Theming",
    description:
      "Choose a Windows Phone accent and switch between dark and light themes.",
  },
  {
    name: "components",
    title: "Components",
    description: `Explore all ${catalog.length} components. Open a component for installation, usage, and source code.`,
  },
  ...catalog,
];
const icons: Record<string, LucideIcon> = {
  "live-tile-grid": Grid2x2,
  "tile-flip": PanelsTopLeft,
  "lock-screen": AppWindow,
  "date-time-picker": SlidersHorizontal,
  panorama: GalleryHorizontal,
  "progress-ring": Loader,
  "action-center": PanelBottom,
  "app-switcher": Layers,
  "jump-list": ListFilter,
  "system-tray": PanelBottom,
  toast: RectangleHorizontal,
  "context-menu": ListFilter,
  "photo-viewer": PanelsTopLeft,
  overview: Grid2x2,
  installation: Download,
  theming: Palette,
  components: Layers,
  "app-bar": PanelBottom,
  button: RectangleHorizontal,
  checkbox: SquareCheck,
  dialog: AppWindow,
  input: TextCursorInput,
  "list-picker": ListFilter,
  "live-tile": PanelsTopLeft,
  "metro-transition": Film,
  pivot: GalleryHorizontal,
  progress: Loader,
  "radio-group": CircleDot,
  slider: SlidersHorizontal,
  switch: ToggleRight,
};
const examples = import.meta.glob<{ default: ComponentType }>(
  "./examples/*.tsx",
  { eager: true },
);
const usage = import.meta.glob<string>("./examples/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
});
const sources = import.meta.glob<string>("./components/ui/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
});
function Demo({ name }: { name: string }) {
  const Component = examples["./examples/" + name + ".tsx"].default;
  return <Component />;
}
function Cards({ names }: { names: string[] }) {
  return (
    <div className="cards">
      {names.map((name) => (
        <article className="sample" key={name}>
          <a href={"#" + name}>
            {catalog.find((item) => item.name === name)?.title}
            <ArrowUpRight size={19} />
          </a>
          <div className="demo">
            <Demo name={name} />
          </div>
        </article>
      ))}
    </div>
  );
}
function Code({ text }: { text: string }) {
  const [status, set] = useState("");
  return (
    <div className="code">
      <pre>
        <code>{text.trim()}</code>
      </pre>
      <button
        aria-label="Copy code"
        title="Copy"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text.trim());
            set("Copied");
          } catch {
            const node = document.createElement("textarea");
            node.value = text.trim();
            document.body.appendChild(node);
            node.select();
            set(
              document.execCommand("copy")
                ? "Copied"
                : "Select and copy manually",
            );
            node.remove();
          }
          setTimeout(() => set(""), 1800);
        }}
      >
        {status ? (
          <span role="status" className="text-sm">
            {status}
          </span>
        ) : (
          <Copy size={18} />
        )}
      </button>
    </div>
  );
}
const isPreview = location.hostname.endsWith(".preview.chatgpt.site");
const registryOrigin = isPreview ? "http://localhost:3000" : location.origin;
const install = (item: string) =>
  "npx shadcn@latest add " +
  registryOrigin +
  import.meta.env.BASE_URL +
  "r/" +
  item +
  ".json";
function Docs({ name }: { name: string }) {
  const [source, show] = useState(false);
  return (
    <div className="docs">
      <div className="stage">
        <div>
          <Demo name={name} />
        </div>
      </div>
      {name === "metro-transition" && (
        <>
          <h2>motion</h2>
          <p>
            Change <code>viewKey</code> to trigger a turn. Mark each row or tile
            with <code>data-metro-item</code> to stagger it. Without markers,
            the whole page turns. Use <code>direction="back"</code> to return.
          </p>
          <p>
            On Start, tiles turn away from the bottom right. The selected tile
            waits another 150 ms. In an app, rows turn in from the top. Reduced
            motion skips both stages.
          </p>
          <p>
            <a href={import.meta.env.BASE_URL + "phone/"}>Try the phone demo</a>{" "}
            or read the{" "}
            <a href="https://wp8.vercel.app/design/motion">
              WP8 motion reference
            </a>
            .
          </p>
        </>
      )}
      <h2>
        <Terminal />
        installation
      </h2>
      <p>
        Run in a project <a href="#installation">configured for shadcn/ui</a>.
      </p>
      <Code text={install(name)} />
      {name === "dialog" && (
        <p>
          The example also uses the <a href="#button">Button</a> component.
        </p>
      )}
      <h2>
        <CodeXml />
        code
      </h2>
      <div className="flex gap-6 mb-3">
        {["Usage", "Source"].map((t, i) => (
          <button
            key={t}
            aria-pressed={source === !!i}
            className="opacity-60 aria-pressed:opacity-100 aria-pressed:underline underline-offset-4"
            onClick={() => show(!!i)}
          >
            {t}
          </button>
        ))}
      </div>
      <Code
        text={
          source
            ? sources["./components/ui/" + name + ".tsx"]
            : usage["./examples/" + name + ".tsx"]
        }
      />
      <a href="#components" className="link mt-9">
        All components <ArrowRight size={18} />
      </a>
    </div>
  );
}
function Install() {
  return (
    <div className="docs">
      <h2>1. set up shadcn/ui</h2>
      <p>
        In a React 19 project with Tailwind v4, initialize shadcn if you haven't
        already. The registry installs UI SDK React and Core for the controls
        that use them.
      </p>
      <Code text="npx shadcn@latest init" />
      <h2>2. add Metro UI</h2>
      <p>
        Install all {catalog.length} components and the theme. Check for
        existing components with the same names before accepting replacements.
      </p>
      <Code text={install("metro")} />
      <p>
        Or install one component at a time. Each{" "}
        <a href="#components">component page</a> includes its command.
      </p>
      <Code text={install("button")} />
      <h2>3. try a component</h2>
      <Code text={usage["./examples/button.tsx"]} />
      <p>
        Use the <a href="#theming">theme builder</a> to customize the accent and
        contrast.
      </p>
    </div>
  );
}
function Sidebar({
  current,
  close,
  search,
}: {
  current: string;
  close: () => void;
  search: () => void;
}) {
  function link({ name, title }: (typeof pages)[number]) {
    const Icon = icons[name];
    return (
      <a
        href={"#" + name}
        key={name}
        aria-current={current === name ? "page" : undefined}
        onClick={close}
      >
        <Icon size={18} strokeWidth={1.65} />
        {title}
      </a>
    );
  }
  return (
    <>
      <a className="brand" href="#overview" onClick={close}>
        <span className="mark" />
        Metro UI
      </a>
      <button className="search" onClick={search}>
        <Search size={17} />
        Search...
        <kbd>{navigator.platform.includes("Mac") ? "⌘ K" : "Ctrl K"}</kbd>
      </button>
      <nav aria-label="Documentation">
        <h3>Getting started</h3>
        {pages.slice(0, 3).map(link)}
        <h3>
          <a href="#components" onClick={close}>
            Components
          </a>
        </h3>
        {catalog.map(link)}
      </nav>
    </>
  );
}
function App() {
  const [hash, route] = useState(location.hash.slice(1));
  const page = pages.find((p) => p.name === hash) ?? pages[0];
  const [mobile, menu] = useState(false);
  const [finding, search] = useState(false);
  const [query, filter] = useState("");
  const [picker, toggle] = useState(false);
  const [accent, choose] = useState(() => {
    const last = localStorage.getItem("accent");
    return last && Object.hasOwn(accents, last) ? last : "Cyan";
  });
  const [dark, switchMode] = useState(
    localStorage.getItem("scheme") !== "light",
  );
  const color = accents[accent];
  const ink = luminance(color) > 0.179 ? "#000000" : "#ffffff";
  const pickerRef = useRef<HTMLDivElement>(null);
  const details = catalog.some((c) => c.name === page.name);
  const otherPages = pages.filter((p) =>
    p.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function openSearch() {
    menu(false);
    filter("");
    search(true);
  }
  useEffect(() => {
    const change = () => {
      route(location.hash.slice(1));
      window.scrollTo(0, 0);
      menu(false);
      search(false);
      toggle(false);
    };
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
    };
    const outside = (e: Event) => {
      if (!pickerRef.current?.contains(e.target as Node)) toggle(false);
    };
    window.addEventListener("hashchange", change);
    document.addEventListener("keydown", keys);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      window.removeEventListener("hashchange", change);
      document.removeEventListener("keydown", keys);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);
  React.useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.style.setProperty("--metro-accent", color);
    root.style.setProperty("--metro-on-accent", ink);
    root.style.setProperty(
      "--highlight",
      luminance(color) < 0.16 && dark
        ? "color-mix(in srgb," + color + ",white 40%)"
        : luminance(color) > 0.18 && !dark
          ? "color-mix(in srgb," + color + ",black 35%)"
          : color,
    );
    localStorage.setItem("scheme", dark ? "dark" : "light");
    localStorage.setItem("accent", accent);
  }, [dark, accent, color, ink]);
  useEffect(() => {
    document.title = page.title + " — Metro UI";
  }, [page]);
  const palette = (
    <div className="palette">
      {Object.entries(accents).map(([name, hex]) => (
        <button
          aria-label={name}
          title={name}
          aria-pressed={accent === name}
          key={name}
          style={{ backgroundColor: hex }}
          onClick={() => {
            choose(name);
            toggle(false);
          }}
        >
          {accent === name && <Check style={{ color: ink }} />}
        </button>
      ))}
    </div>
  );
  const sidebar = (
    <Sidebar
      current={page.name}
      close={() => menu(false)}
      search={openSearch}
    />
  );
  return (
    <>
      <aside>{sidebar}</aside>
      <Dialog open={mobile} onOpenChange={menu}>
        <DialogContent className="drawer" aria-describedby={undefined}>
          <DialogTitle className="sr-only">Menu</DialogTitle>
          {sidebar}
        </DialogContent>
      </Dialog>
      <Dialog open={finding} onOpenChange={search}>
        <DialogContent className="search-dialog" aria-describedby={undefined}>
          <DialogTitle className="sr-only">Search components</DialogTitle>
          <div className="flex gap-3 items-center mr-7 pb-4">
            <Search size={20} />
            <input
              autoFocus
              value={query}
              onKeyDown={(e) => {
                if (e.key === "Enter" && otherPages.length) {
                  location.hash = otherPages[0].name;
                  search(false);
                }
              }}
              onChange={(e) => filter(e.target.value)}
              placeholder="Find a component..."
              aria-label="Search"
              className="w-full outline-none text-xl"
            />
          </div>
          <div className="max-h-[55vh] overflow-y-auto">
            {otherPages.map(({ name, title }) => {
              const Icon = icons[name];
              return (
                <a
                  className="flex gap-3 items-center p-3 hover:bg-current/10"
                  key={name}
                  href={"#" + name}
                  onClick={() => search(false)}
                >
                  <Icon size={18} />
                  {title}
                </a>
              );
            })}
            {!otherPages.length && <p>No components found.</p>}
          </div>
        </DialogContent>
      </Dialog>
      <main>
        <div className="wrap">
          <header>
            <button
              className="hamburger"
              aria-label="Open navigation"
              onClick={() => menu(true)}
            >
              <Menu size={24} />
            </button>
            <span className="eyebrow">
              {details ? (
                <a href="#components">Components</a>
              ) : page.name === "components" ? (
                "Library"
              ) : (
                "Getting started"
              )}
            </span>
            <div className="tools">
              <div ref={pickerRef} className="relative">
                <button
                  aria-label="Accent color"
                  className="accent-button"
                  onClick={() => toggle(!picker)}
                  aria-expanded={picker}
                >
                  <i />
                  {accent}
                  <ChevronDown size={16} />
                </button>
                {picker && (
                  <div className="pop">
                    <h3>Accent color</h3>
                    {palette}
                  </div>
                )}
              </div>
              <button
                aria-label={dark ? "Light mode" : "Dark mode"}
                title={dark ? "Light mode" : "Dark mode"}
                onClick={() => switchMode(!dark)}
              >
                {dark ? <Sun size={21} /> : <Moon size={21} />}
              </button>
            </div>
          </header>
          <div key={page.name} className="page">
            <h1>{page.title.toLowerCase()}</h1>
            <p className="subtitle">{page.description}</p>
            {isPreview &&
              page.name !== "overview" &&
              page.name !== "components" && (
                <p className="mb-6 text-sm text-[var(--muted)]">
                  For local installation, run <code>npm ci</code> and{" "}
                  <code>npm run dev</code> in the Metro UI repo first. Keep that
                  server running on port 3000.
                </p>
              )}
            {page.name === "overview" ? (
              <>
                <Start />
                <a
                  className="link mt-5 w-fit"
                  href={import.meta.env.BASE_URL + "phone/"}
                >
                  Try the phone demo <ArrowRight size={18} />
                </a>
                <div className="section-title">
                  <h2>components</h2>
                  <a className="link" href="#components">
                    View all <ArrowRight size={18} />
                  </a>
                </div>
                <Cards
                  names={[
                    "button",
                    "switch",
                    "slider",
                    "input",
                    "checkbox",
                    "list-picker",
                  ]}
                />
              </>
            ) : page.name === "components" ? (
              <Cards names={catalog.map((item) => item.name)} />
            ) : page.name === "installation" ? (
              <Install />
            ) : page.name === "theming" ? (
              <div className="docs">
                <div className="grid gap-9 md:grid-cols-2">
                  <div>{palette}</div>
                  <div>
                    <p>
                      {accent} · {color}
                    </p>
                    <Button onClick={() => switchMode(!dark)}>
                      {dark ? "light" : "dark"} mode
                    </Button>
                  </div>
                </div>
                <h2>preview</h2>
                <Cards names={["button", "switch", "slider"]} />
                <h2>theme variables</h2>
                <p>
                  Install the theme, then put these variables after your
                  existing theme rules. Toggle the dark class on the HTML
                  element to change mode.
                </p>
                <Code text={install("metro-theme")} />
                <Code
                  text={
                    ":root {\n  --metro-accent: " +
                    color +
                    ";\n  --metro-on-accent: " +
                    ink +
                    ";\n}"
                  }
                />
              </div>
            ) : (
              <Docs name={page.name} />
            )}
          </div>
        </div>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
