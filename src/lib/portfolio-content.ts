export const person = {
  name: "Apil Thapa",
  role: "Senior Software Engineer",
  employer: "Samsung R&D Bengaluru",
  location: "Bengaluru, India",
  email: "apilthapa.cc@gmail.com",
  github: "https://github.com/SasukeUchiha7",
  linkedin: "https://www.linkedin.com/in/apil-thapa/",
  resume: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/resume.pdf`,
} as const;

const screen2uiPaper = "https://doi.org/10.1145/3774521.3774535";

export const projects = [
  {
    id: "bixby-intent",
    title: "Bixby Intent Classifier",
    description:
      "Built and commercialized Bixby’s intent classifier for Samsung flagship devices. The classifier identifies what users want Bixby to do.",
    result: "95%",
    resultLabel: "accuracy across production workloads",
    stages: ["User request", "Intent classifier", "Predicted intent"],
    stack: ["Bixby", "Intent classification", "Machine learning"],
  },
  {
    id: "pac-glance",
    title: "Personal Agent Core Glance Framework",
    description:
      "Building a framework that discovers and manages persistent, actionable items across chat cards, home-screen widgets, and contextual follow-ups.",
    stages: ["Semantic discovery", "Capability validation", "Scheduling & storage"],
    stack: ["LLMs", "Deterministic validation", "Adaptive scheduling", "SQLite"],
  },
  {
    id: "screen-action-model",
    title: "Screen Action Model",
    description:
      "Built Samsung’s Screen Action Model (SAM) on Florence-2 to power on-device UI automation.",
    stages: ["Screen input", "Florence-2", "UI automation"],
    stack: ["Florence-2", "On-device ML", "UI automation"],
  },
  {
    id: "ui-understanding",
    title: "On-device UI understanding",
    description:
      "Designed layout hierarchy detection and tappability prediction for assistive tools in native and third-party apps. Distilled vision models for UI and infographic understanding.",
    result: "70%",
    resultLabel: "smaller vision models through knowledge distillation",
    paper: { label: "Read the Screen2UI paper", url: screen2uiPaper },
    stages: ["Screen input", "Vision model", "UI actions"],
    stack: ["Android Framework", "Vision Transformers", "Knowledge distillation"],
  },
  {
    id: "live-translation",
    title: "Live Text Translation",
    description:
      "Delivered real-time OCR and translation for Samsung flagship devices worldwide. Optimized the core pipeline to cut latency and reduce its memory footprint.",
    result: "10×",
    resultLabel: "reduction in core pipeline latency",
    stages: ["Text capture", "OCR", "Translation"],
    stack: ["OCR", "On-device ML", "Pipeline optimization"],
  },
  {
    id: "gaming-optimization",
    title: "Mobile gaming optimization",
    description:
      "Built an ML-powered engine to improve frame rates and thermal stability during gameplay, with gains on lower-end hardware.",
    result: "25%",
    resultLabel: "maximum performance gain on lower-end hardware",
    stages: ["Device signals", "ML engine", "Tuning"],
    stack: ["Machine learning", "Mobile performance", "Thermal stability"],
  },
] as const;

/* Hero spot heights: project metrics shown as marked peaks on the opening map. */
export const spotHeights = [
  { id: "bixby-intent", label: "Bixby intent accuracy" },
  { id: "live-translation", label: "lower core pipeline latency" },
  { id: "ui-understanding", label: "smaller vision models" },
] as const;

export const roles = [
  {
    title: person.role,
    dates: "Jul 2022 – Present",
    start: "2022-07",
    end: null,
    description:
      "I have 4+ years of experience building ML features, agentic AI harnesses, and Android framework components for Samsung flagship devices.",
    highlights: [
      "Developed a memory profiling framework for Bixby’s Personal Agent Core AI harness to profile tool calls and track memory usage across user scenarios.",
      "In the Glance Framework, combine LLM-based discovery with deterministic capability validation, cron and event-driven scheduling, manual triggers, and SQLite persistence.",
      "Delivered ML-based popup detection and classification for Samsung Internet, meeting production KPIs and improving interactions for millions of users.",
      "Developed a color detection model with 98% accuracy to improve text clarity and accessibility.",
      "Improved Smart Capture shopping-domain accuracy to 97% and contributed to boarding-pass and coupon extraction across 17 languages in Samsung Suggestion.",
    ],
  },
  {
    title: "Software Engineer Intern",
    dates: "Jan 2022 – Jul 2022",
    start: "2022-01",
    end: "2022-07",
    description:
      "Implemented multi-device video stitching with feature extraction and point-cloud alignment for collaborative viewing.",
    highlights: [
      "Worked with UX, product, and camera vision teams on feature integration and rollout.",
    ],
  },
] as const;

export const skillGroups = [
  {
    id: "languages",
    name: "Languages",
    skills: ["Python", "C/C++", "Kotlin", "Java", "SQL", "Bash"],
  },
  {
    id: "ml",
    name: "ML & vision",
    skills: [
      "PyTorch", "TensorFlow", "Florence-2", "Computer vision", "OCR", "Model optimization",
      "Generative AI", "Agentic AI", "AI harnesses", "LLMs", "RAG",
    ],
  },
  {
    id: "systems",
    name: "Android & systems",
    skills: ["Android Framework", "On-device ML", "UI automation", "Memory profiling", "Mobile performance", "UX-centric AI", "SQLite", "Linux"],
  },
  {
    id: "web",
    name: "Web & tools",
    skills: ["React", "Node.js", "Flask", "Git"],
  },
] as const;

export const research = {
  published: [
    {
      title: "Screen2UI: Pixel-Only On-Device UI Hierarchy Generation",
      venue: "ICVGIP 2025 (ACM)",
      url: screen2uiPaper,
    },
    {
      title: "Prediction of research trends using LDA based topic modeling",
      venue: "Global Transitions Proceedings",
      url: "https://www.sciencedirect.com/science/article/pii/S2666285X22000206",
    },
  ],
} as const;
