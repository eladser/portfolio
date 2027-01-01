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
      "Diff your AI calls locally, see what they really cost, and fail CI when quality or cost regresses. Built it because a prompt tweak can quietly make answers worse and nothing in a stack trace will tell you. Pick two runs and the steps line up side by side, with what changed in the prompt, tool calls, model, tokens and cost, and one line on top that calls it an improvement, a regression or a tradeoff. Cost counts cached and reasoning tokens, and seerlens eval fails the build on a score drop or a cost jump over the baseline. Claude Code, OpenCode and Goose sessions show up too, each prompt with its model calls, tool calls, tokens and cost, and since 1.8 a trace warns you when the agent edited code after its last test or build. Takes OpenTelemetry spans from any language, with SDKs for Python, JS and .NET; the collector itself is ASP.NET Core and SQLite, and uvx seerlens or the Docker image runs it with nothing to install. About 7,800 downloads across its NuGet packages, plus 1,800 a year on npm.",
    tags: ['OpenTelemetry', 'run diff', 'evals', 'LLM cost', 'ASP.NET Core'],
    links: {
      source: 'https://github.com/eladser/seerlens',
      nuget: 'https://www.nuget.org/packages/Seerlens',
    },
    githubRepo: 'eladser/seerlens',
    fallbackStars: 0,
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
      "htop for whatever local model server you're running: Ollama, llama.cpp, LM Studio, vLLM, llama-swap, Lemonade, SGLang. Built it because Ollama is supposed to evict idle models and usually does, but every so often ollama ps shows something that expired ten minutes ago still parked on 8 GB. Shows loaded models and their VRAM, the GPU, and live requests with tok/s in one terminal window; a pass-through proxy reads the per-request numbers off the wire, and -idle-unload 15m clears the stragglers. It also says why a model is slow (spilled to CPU, context full, requests queueing) and how much context still fits on the GPU for each Ollama model, and there's a Grafana dashboard for its metrics. Since 1.9 mtop agent gives a model 14 small coding jobs and tells you what it can handle on your card. mtop --demo runs the whole thing with no model server. 2,076 binaries downloaded direct, plus Homebrew, Scoop and winget installs that GitHub doesn't count.",
    tags: ['Go', 'TUI', 'Ollama', 'local LLMs'],
    links: {
      source: 'https://github.com/eladser/mtop',
    },
    githubRepo: 'eladser/mtop',
    fallbackStars: 0,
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
    fallbackStars: 0,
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
    fallbackStars: 0,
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
    fallbackStars: 0,
    accent: 'emerald',
  },
  {
    id: 'debug-dashboard',
    name: 'Debug Dashboard',
    tagline: 'Telescope-style debug panel for .NET',
    status: { label: 'v2.8', tone: 'purple' },
    description:
      "Started as a way to stop sprinkling Console.WriteLine everywhere. It's a Telescope-style panel for ASP.NET Core now: every request with its SQL (EF Core, and since 2.6 Dapper and plain ADO.NET on SQL Server, Postgres and MySQL), its cache hits and misses since 2.8, and the outgoing HTTP calls it made, plus logs, exceptions and dumped objects, at /_debug. Since 2.5 each request opens on a timeline of its queries, calls and logs, with N+1 and slow queries highlighted, and Replay resends it, edited or not, and compares the two. Stores to a local LiteDB file and the whole UI ships as one offline page inside the package. It's also the hub of a small suite: sibling packages catch outbound mail at /_mailbox, toggle feature flags at /_flags, inspect background jobs at /_jobs and show process vitals at /_vitals, with one sidebar to move between them. The MCP server reads those too, so an agent can see the flags, jobs, vitals and mail, and an Aspire package links it from the Aspire dashboard. 2,261 downloads on NuGet and my most-starred repo.",
    tags: ['C#', '.NET', 'EF Core', 'Dapper', 'LiteDB'],
    links: {
      source: 'https://github.com/eladser/AspNetDebugDashboard',
      nuget: 'https://www.nuget.org/packages/AspNetDebugDashboard',
    },
    githubRepo: 'eladser/AspNetDebugDashboard',
    fallbackStars: 0,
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
    fallbackStars: 0,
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
    fallbackStars: 0,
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
    fallbackStars: 0,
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
    fallbackStars: 0,
    accent: 'purple',
  },
];
