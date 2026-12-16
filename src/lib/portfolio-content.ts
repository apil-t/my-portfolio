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

export const projects = [
  {
    id: "ui-understanding",
    title: "On-device UI understanding",
    description:
      "Built layout hierarchy detection and tappability prediction for assistive UI tools. Led ML-based WebView popup classification so Android can respond to popups automatically.",
    result: "70%",
    resultLabel: "smaller vision models through knowledge distillation",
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
    result: "Up to 25%",
    resultLabel: "performance gain on lower-end hardware",
    stages: ["Device signals", "ML engine", "Tuning"],
    stack: ["Machine learning", "Mobile performance", "Thermal stability"],
  },
] as const;

export const roles = [
  {
    title: person.role,
    dates: "Jul 2022 – Present",
    description:
      "Develop ML features and Android framework components for Samsung flagship devices, with a focus on UI understanding, real-time vision, and mobile performance.",
    highlights: [
      "Developed a color detection model with 98% accuracy to improve text clarity and accessibility.",
      "Improved Smart Capture shopping-domain accuracy to 97% and contributed to boarding-pass and coupon extraction across 17 languages in Samsung Suggestion.",
    ],
  },
  {
    title: "Software Engineer Intern",
    dates: "Jan 2022 – Jul 2022",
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
      "PyTorch", "TensorFlow", "Computer vision", "OCR", "Model optimization",
      "Generative AI", "Agentic AI", "LLMs", "RAG",
    ],
  },
  {
    id: "systems",
    name: "Android & systems",
    skills: ["Android Framework", "On-device ML", "Mobile performance", "Linux"],
  },
  {
    id: "web",
    name: "Web & tools",
    skills: ["React", "Node.js", "Flask", "Git"],
  },
] as const;

export const research = {
  published: {
    title: "Prediction of research trends using LDA based topic modeling",
    venue: "Global Transitions Proceedings",
    url: "https://www.sciencedirect.com/science/article/pii/S2666285X22000206",
  },
  submissions: [
    { title: "GLAIR: GUI Layout for Android Interaction Representation", venue: "ICASSP 2026" },
    { title: "Screen2UI: Pixel-only On-device UI Hierarchy Generation", venue: "ICVGIP 2026" },
  ],
} as const;
