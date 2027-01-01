// Project list — real repos, real URLs, real descriptions. Don't invent.
//
// Download/star counts below were pulled from the NuGet, npm and GitHub APIs.
// Re-check them before quoting; they only go up, so a stale number understates.
// Where a project has no public metric (browser apps, the hosted tracker) it says
// nothing rather than reaching for a proxy.

export const PROJECTS = [
  {
    id: 'seerlens',
    name: 'Seerlens',
    tagline: 'local devtools for AI calls',
    status: { label: 'v1.8', tone: 'teal' },
    featured: true,
    description:
      "Diff your AI calls locally, see what they really cost, and fail CI when quality or cost regresses. Pick two runs and the steps line up side by side, with one line on top that calls it an improvement, a regression or a tradeoff. Claude Code, OpenCode and Goose sessions show up too. About 7,800 downloads across its NuGet packages.",
    tags: ['OpenTelemetry', 'run diff', 'evals', 'LLM cost', 'ASP.NET Core'],
    links: {
      source: 'https://github.com/eladser/seerlens',
      nuget: 'https://www.nuget.org/packages/Seerlens',
    },
    githubRepo: 'eladser/seerlens',
    // Was a still of the evals tab with nothing in it ("No runs yet for this set"), then
    // a still of the trace view. A waterfall's whole point is what happened when, which a
    // still can't show — so it replays instead.
    media: { type: 'trace', caption: 'one real trace, replayed at its actual timings' },
    accent: 'teal',
  },
  {
    id: 'mtop',
    name: 'mtop',
    tagline: 'htop for your local AI',
    status: { label: 'On Homebrew', tone: 'emerald' },
    featured: true,
    description:
      "htop for whatever local model server you're running: Ollama, llama.cpp, LM Studio, vLLM and a few more. Loaded models, VRAM, the GPU and live requests with tok/s in one terminal window, and it tells you why a model is slow. Since 1.9, mtop agent gives a model 14 small coding jobs and says what it can handle on your card.",
    tags: ['Go', 'TUI', 'Ollama', 'local LLMs'],
    links: {
      source: 'https://github.com/eladser/mtop',
    },
    githubRepo: 'eladser/mtop',
    media: { type: 'replay', caption: 'a session from my machine, replayed. not a video' },
    accent: 'emerald',
  },
  {
    id: 'onegig',
    name: 'onegig',
    tagline: 'open a 1 GB JSON file in a browser tab',
    status: { label: 'Live', tone: 'teal' },
    description:
      "Opens JSON files of a gigabyte and more in a browser tab, in 0.8 to 1.8 seconds on my PC. It starts with a map of which fields take up the space, then you can browse the records as tables, search the whole file and copy any value or its path. The file is read inside the tab and stays on your computer. The reader is written in Blood and compiled to an 8 KB WebAssembly module; the rest is plain JavaScript.",
    tags: ['Blood', 'WebAssembly', 'SIMD', 'JavaScript'],
    links: {
      live: 'https://onegig.eladser.dev',
      source: 'https://github.com/eladser/onegig',
    },
    githubRepo: 'eladser/onegig',
    accent: 'teal',
  },
  {
    id: 'aerolens',
    name: 'AeroLens',
    tagline: 'real-time flight tracking',
    status: { label: 'Live', tone: 'sky' },
    description:
      "Real-time flight tracker with AI delay predictions. It pulls in live aircraft positions and weather data, and lets you save trips you want to keep an eye on. React 19 frontend, ASP.NET Core 8 + SignalR backend. The AI calls fall back between Groq, Mistral, and Gemini.",
    tags: ['React 19', 'ASP.NET Core 8', 'SignalR', 'AI/ML'],
    links: {
      live: 'https://aerolens.eladser.dev',
      source: 'https://github.com/eladser/AeroLens',
    },
    githubRepo: 'eladser/AeroLens',
    accent: 'sky',
  },
  {
    id: 'y2k',
    name: 'Halcyon Airways',
    tagline: 'one homepage, eight eras of the web',
    status: { label: 'Live', tone: 'emerald' },
    description:
      "A made-up airline's homepage, built eight times: 1996, 1999, 2001, 2004, 2007, 2012, 2020 and 2026, each with that year's tools inside that year's Windows and browser. The 1999 one makes you dial in first. 2001 is a full Flash site rebuilt without Flash, 2012 runs the real Bootstrap 2, and 2026 answers questions with Gemini Nano in your browser. Every version works, and an X-ray panel shows how each one was built, with the code from that year.",
    tags: ['HTML', 'CSS', 'JavaScript', 'Web Audio'],
    links: {
      live: 'https://y2k.eladser.dev',
      source: 'https://github.com/eladser/y2k',
    },
    githubRepo: 'eladser/y2k',
    accent: 'emerald',
  },
  {
    id: 'debug-dashboard',
    name: 'Debug Dashboard',
    tagline: 'Telescope-style debug panel for .NET',
    status: { label: 'v2.8', tone: 'purple' },
    description:
      "Every request in your ASP.NET Core app at /_debug, with its SQL, cache hits, outgoing HTTP calls, logs and exceptions. Each one opens on a timeline with N+1 and slow queries highlighted, and Replay resends it and compares the two. 2,261 downloads on NuGet and my most-starred repo.",
    tags: ['C#', '.NET', 'EF Core', 'Dapper', 'LiteDB'],
    links: {
      source: 'https://github.com/eladser/AspNetDebugDashboard',
      nuget: 'https://www.nuget.org/packages/AspNetDebugDashboard',
    },
    githubRepo: 'eladser/AspNetDebugDashboard',
    accent: 'purple',
  },
  {
    id: 'spillway',
    name: 'spillway',
    tagline: 'dig a path for the lava',
    status: { label: 'Live', tone: 'sky' },
    description:
      "A volcano in a browser tab. Drag on the slope to dig and the lava goes where you dug; lead it past a dead tree and the tree catches fire. The rock, smoke, sky and sound are all made in code, so the whole thing is one 89 KB HTML file written in raw WebGPU, with no libraries, models or textures. It picks a quality level for your graphics card, and browsers without WebGPU play a recording.",
    tags: ['WebGPU', 'WGSL', 'simulation', 'Web Audio'],
    links: {
      live: 'https://spillway.eladser.dev',
      source: 'https://github.com/eladser/spillway',
    },
    githubRepo: 'eladser/spillway',
    accent: 'sky',
  },
  {
    id: 'simpleconfigdiff',
    name: 'SimpleConfigDiff',
    tagline: 'diff configs by structure, not lines',
    status: { label: 'Live', tone: 'teal' },
    description:
      "Diffs config files by structure instead of by line, so a reordered YAML key or \"true\" vs true doesn't show up as noise. Ten formats and cross-format diffs, runs in the browser, installs as a PWA, and there's a CLI for CI that exits non-zero when something changed. Nothing leaves your machine. 546 npm downloads over the past year.",
    tags: ['React 19', 'TypeScript', 'PWA', 'CLI'],
    links: {
      live: 'https://eladser.github.io/SimpleConfigDiff/',
      source: 'https://github.com/eladser/SimpleConfigDiff',
    },
    githubRepo: 'eladser/SimpleConfigDiff',
    accent: 'teal',
  },
  {
    id: 'dotnet-tools',
    name: '.NET Tools',
    tagline: '25 browser tools for .NET work',
    status: { label: 'Live', tone: 'emerald' },
    description:
      "Twenty-five small browser tools for the stuff that comes up in .NET work: JSON to C# classes (with [JsonPropertyName], date and GUID detection), GUID v4/v7, a cron builder, JWT decoder, connection strings for six databases, a TFM reference table, plus the usual encoders and hashes. All client-side, nothing you paste leaves the page. Started as things I kept rewriting; now it's the tab I leave open.",
    tags: ['React 19', 'TypeScript', 'PWA'],
    links: {
      live: 'https://eladser.github.io/.net-tools/',
      source: 'https://github.com/eladser/.net-tools',
    },
    githubRepo: 'eladser/.net-tools',
    accent: 'emerald',
  },
  {
    id: 'wow-tools',
    name: 'WoW Tools',
    tagline: 'M+ / raid / PvP tools for WoW',
    status: { label: 'Live', tone: 'purple' },
    description:
      "A side thing for World of Warcraft. A Mythic+ score planner that reads your raider.io runs and picks the cheapest keys toward a target, a Great Vault planner, character compare, title cutoff, affix schedule, raid buff matrix. Live character data comes from raider.io; everything else is computed in the browser.",
    tags: ['React 19', 'TypeScript', 'raider.io'],
    links: {
      live: 'https://eladser.github.io/wow-tools/',
      source: 'https://github.com/eladser/wow-tools',
    },
    githubRepo: 'eladser/wow-tools',
    accent: 'purple',
  },
];
