export type Span = "full" | "wide" | "half" | "third";

export interface Repo {
  rank: number;
  name: string;
  url: string;
  /** Stars, in thousands */
  stars: number;
  blurb: string;
  role: string;
  span: Span;
}

export interface Chapter {
  id: string;
  number: string;
  nav: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  accent: string;
  repos: Repo[];
}

export const ownerOf = (url: string) => url.split("/")[3];
export const slugOf = (url: string) => url.split("/").slice(3, 5).join("/");
export const formatStars = (k: number) => `${k.toFixed(1)}K`;

export const CHAPTERS: Chapter[] = [
  {
    id: "core",
    number: "01",
    nav: "The core",
    eyebrow: "Chapter 01 · The core",
    title: "Claude Code, fully armed.",
    subtitle: "The agent, its skill packs and the protocol that wires it into everything else.",
    accent: "#2997ff",
    repos: [
      {
        rank: 1,
        name: "Claude Code",
        url: "https://github.com/anthropics/claude-code",
        stars: 160.5,
        blurb: "Anthropic's official coding agent. Runs Opus 5.6 and builds full games autonomously.",
        role: "Agent",
        span: "full",
      },
      {
        rank: 2,
        name: "Anthropic Skills",
        url: "https://github.com/anthropics/skills",
        stars: 212.3,
        blurb: "Official reusable skill packs for 3D workflows, assets and game loops.",
        role: "Skills",
        span: "half",
      },
      {
        rank: 3,
        name: "MCP Servers",
        url: "https://github.com/modelcontextprotocol/servers",
        stars: 93.2,
        blurb: "The official Model Context Protocol catalog connecting Claude to local tools and pipelines.",
        role: "Protocol",
        span: "half",
      },
    ],
  },
  {
    id: "engines",
    number: "02",
    nav: "3D & engines",
    eyebrow: "Chapter 02 · 3D worlds & game engines",
    title: "Build the world.",
    subtitle: "From a single HTML file to native releases — pick your engine and let the agent run.",
    accent: "#bf5af2",
    repos: [
      {
        rank: 4,
        name: "three.js",
        url: "https://github.com/mrdoob/three.js",
        stars: 122.7,
        blurb: "3D worlds, lighting, wet reflections and 60fps browser games — in a single HTML file.",
        role: "WebGL",
        span: "wide",
      },
      {
        rank: 5,
        name: "React Three Fiber",
        url: "https://github.com/pmndrs/react-three-fiber",
        stars: 34.7,
        blurb: "Build interactive 3D games and HUDs straight inside React.",
        role: "React",
        span: "third",
      },
      {
        rank: 6,
        name: "Drei",
        url: "https://github.com/pmndrs/drei",
        stars: 10.3,
        blurb: "Ready-made 3D cameras, skyboxes, shadows and player controls.",
        role: "Helpers",
        span: "third",
      },
      {
        rank: 7,
        name: "PlayCanvas",
        url: "https://github.com/playcanvas/engine",
        stars: 17.6,
        blurb: "A fast WebGL and WebGPU 3D engine built for smooth browser FPS.",
        role: "Engine",
        span: "third",
      },
      {
        rank: 8,
        name: "Babylon.js",
        url: "https://github.com/BabylonJS/Babylon.js",
        stars: 26.8,
        blurb: "A full 3D game engine with PBR materials, physics and spatial audio.",
        role: "Engine",
        span: "third",
      },
      {
        rank: 9,
        name: "Godot",
        url: "https://github.com/godotengine/godot",
        stars: 122.8,
        blurb: "Open-source 2D and 3D engine for when you want to ship full native games.",
        role: "Native",
        span: "third",
      },
      {
        rank: 10,
        name: "Bevy",
        url: "https://github.com/bevyengine/bevy",
        stars: 50.9,
        blurb: "A fast, data-driven 3D game engine built in Rust — made for heavy scenes.",
        role: "Rust",
        span: "wide",
      },
    ],
  },
  {
    id: "pipeline",
    number: "03",
    nav: "Bridges & assets",
    eyebrow: "Chapter 03 · Engine MCP bridges, physics & 3D assets",
    title: "Connect the pipeline.",
    subtitle: "Engine bridges for Claude, real physics, and AI-generated 3D assets that rig themselves.",
    accent: "#30d158",
    repos: [
      {
        rank: 11,
        name: "Blender MCP",
        url: "https://github.com/ahujasid/mcp-for-blender",
        stars: 41.4,
        blurb: "Lets Opus 5.6 model, light and export custom 3D levels directly inside Blender.",
        role: "MCP · Blender",
        span: "wide",
      },
      {
        rank: 12,
        name: "Unity MCP",
        url: "https://github.com/CoplayDev/unity-mcp",
        stars: 17.0,
        blurb: "Bridges Claude Code straight into your live Unity Editor scenes and scripts.",
        role: "MCP · Unity",
        span: "third",
      },
      {
        rank: 13,
        name: "Godot MCP",
        url: "https://github.com/Coding-Solo/godot-mcp",
        stars: 7.3,
        blurb: "Launches Godot projects, builds scenes and debugs nodes straight from Claude.",
        role: "MCP · Godot",
        span: "third",
      },
      {
        rank: 14,
        name: "Rapier",
        url: "https://github.com/dimforge/rapier",
        stars: 6.5,
        blurb: "Fast Rust/WASM 3D physics engine for vehicles, ragdolls and 60fps collisions.",
        role: "Physics",
        span: "wide",
      },
      {
        rank: 15,
        name: "Hunyuan3D-2",
        url: "https://github.com/Tencent-Hunyuan/Hunyuan3D-2",
        stars: 16.1,
        blurb: "Generates high-res textured 3D characters and props from text or images.",
        role: "AI assets",
        span: "wide",
      },
      {
        rank: 16,
        name: "UniRig",
        url: "https://github.com/VAST-AI-Research/UniRig",
        stars: 2.9,
        blurb: "Automatically rigs animation skeletons onto any 3D character mesh.",
        role: "Rigging",
        span: "third",
      },
    ],
  },
  {
    id: "polish",
    number: "04",
    nav: "VFX & testing",
    eyebrow: "Chapter 04 · VFX, shaders, audio & auto-playtest",
    title: "Make it feel alive.",
    subtitle: "Light, particles and sound — then let the agent playtest the whole thing for you.",
    accent: "#ff9f0a",
    repos: [
      {
        rank: 17,
        name: "Postprocessing",
        url: "https://github.com/pmndrs/postprocessing",
        stars: 3.2,
        blurb: "Volumetric fog, selective bloom, soft shadows and ACES filmic lighting.",
        role: "Post-FX",
        span: "half",
      },
      {
        rank: 18,
        name: "three.quarks",
        url: "https://github.com/Alchemist0823/three.quarks",
        stars: 1.6,
        blurb: "GPU particle engine for explosions, magic spells, sparks and trails.",
        role: "Particles",
        span: "half",
      },
      {
        rank: 19,
        name: "Tone.js",
        url: "https://github.com/Tonejs/Tone.js",
        stars: 15.2,
        blurb: "Code-generated synth soundtracks, engine sound and adaptive game music.",
        role: "Audio",
        span: "half",
      },
      {
        rank: 20,
        name: "Playwright",
        url: "https://github.com/microsoft/playwright",
        stars: 103.5,
        blurb: "Auto-playtest your 3D game in Chrome so Opus 5.6 inspects frames and fixes bugs itself.",
        role: "Auto-playtest",
        span: "half",
      },
    ],
  },
];

export const ALL_REPOS: Repo[] = CHAPTERS.flatMap((c) => c.repos);
export const TOTAL_STARS_K = ALL_REPOS.reduce((sum, r) => sum + r.stars, 0);

export function buildLinksText(): string {
  return ALL_REPOS.map((r) => `${r.rank}. ${r.name} — ${r.url}`).join("\n");
}

export function buildClaudePrompt(): string {
  const list = ALL_REPOS.map((r) => `${r.rank}. ${r.name} (${r.url}) — ${r.blurb}`).join("\n");
  return [
    "You are my autonomous game-dev agent. Before writing any code, study these 20 repos and use them as your default stack:",
    "",
    list,
    "",
    "Rules: prefer three.js + React Three Fiber for browser games, wire engines through their MCP bridges, add physics with Rapier, polish with postprocessing, particles and Tone.js audio, and finish by auto-playtesting in Chrome with Playwright. Fix every bug you find yourself.",
  ].join("\n");
}
