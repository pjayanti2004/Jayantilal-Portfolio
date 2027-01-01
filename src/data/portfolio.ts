export type ProjectDomain =
  | 'AI & Automation'
  | 'AI & Machine Learning'
  | 'Web & Software Development'
  | 'UI/UX Design';

export type ProjectOrigin =
  | 'Internship — SpeedTech.ai'
  | 'Personal Project'
  | 'Freelance Client Project'
  | 'Academic Project'
  | 'Freelance / Client';

export type ProjectShowcaseCategory = 'Freelance & Client Work';

export type PreviewStyle =
  | 'inspection'
  | 'agents'
  | 'email'
  | 'dubbing'
  | 'store'
  | 'ecommerce'
  | 'design';

export type CategoryFilterId =
  | 'all'
  | 'ai-automation'
  | 'software-fullstack'
  | 'freelance'
  | 'ui-ux-design';

export type CategoryAccent = 'cobalt' | 'teal' | 'amber' | 'violet';

export interface CategoryCardItem {
  id: Exclude<CategoryFilterId, 'all'>;
  index: string;
  title: string;
  shortLabel: string;
  description: string;
  /** Mutually exclusive project IDs assigned to this category filter */
  projectIds: readonly string[];
  accent: CategoryAccent;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  status: string;
}

export interface ExperienceHighlight {
  title: string;
  detail: string;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  location: string;
  period: string;
  type: string;
  summary: string;
  highlights: ExperienceHighlight[];
}

export interface SkillGroup {
  label: string;
  index: string;
  items: string[];
}

export interface ArchitectureStep {
  step: string;
  label: string;
  detail: string;
}

export interface ProjectScreenshot {
  src: string;
  alt: string;
  caption?: string;
  /** Optional sub-group heading for multi-project showcases inside the gallery */
  group?: string;
}

export interface ProjectPrototypeLink {
  label: string;
  href: string;
  group?: string;
}

export interface ProjectDemoVideo {
  type: 'file' | 'embed';
  src: string;
  title: string;
  poster?: string;
  caption?: string;
  duration?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  domain: ProjectDomain;
  origin?: ProjectOrigin;
  /** Optional showcase bucket kept separate from technical domain and origin */
  showcaseCategory?: ProjectShowcaseCategory;
  featured: boolean;
  previewStyle: PreviewStyle;
  summary: string;
  overview: string;
  problemSolved: string;
  roleAndResponsibilities: string[];
  architecture: ArchitectureStep[];
  highlights: string[];
  tags: string[];
  /** Add verified screenshots in /public/projects/<id>/ and list them here */
  screenshots: ProjectScreenshot[];
  /** Add verified local MP4/WebM path or embed URL when ready */
  demoVideo?: ProjectDemoVideo;
  /** When true, omits empty screenshot/video placeholder bands in the modal */
  hideEmptyMedia?: boolean;
  /** Add verified repository URL when ready */
  githubUrl?: string;
  /** Add verified live demo URL when ready */
  liveUrl?: string;
  /** Optional verified external Figma/prototype links */
  prototypeLinks?: ProjectPrototypeLink[];
}

export interface SocialLink {
  label: string;
  handle: string;
  href: string;
  isPlaceholder: boolean;
}

export const CATEGORY_CARDS: readonly CategoryCardItem[] = [
  {
    id: 'ai-automation',
    index: '01',
    title: 'AI & Automation',
    shortLabel: 'Category',
    description:
      'Multi-agent workflows, CV prototypes, and Python AI pipelines.',
    projectIds: ['inspect-ai', 'social-media-automation', 'dubflow-ai'],
    accent: 'cobalt',
  },
  {
    id: 'software-fullstack',
    index: '02',
    title: 'Software & Full-Stack',
    shortLabel: 'Category',
    description:
      'Full-stack React, Node.js, Express, and MySQL web applications.',
    projectIds: ['raiyamail', 'store-rating-platform'],
    accent: 'teal',
  },
  {
    id: 'freelance',
    index: '03',
    title: 'Freelance Projects',
    shortLabel: 'Client Work',
    description:
      'Commercial e-commerce platforms built for freelance clients.',
    projectIds: ['klayers-craft'],
    accent: 'amber',
  },
  {
    id: 'ui-ux-design',
    index: '04',
    title: 'UI/UX Design',
    shortLabel: 'Category',
    description:
      'Figma interface designs, user flows, and interactive prototypes.',
    projectIds: ['ui-ux-design-showcase'],
    accent: 'violet',
  },
] as const;

export const SITE_DATA = {
  name: 'Jayantilal',
  monogram: 'J.',
  role: 'MCA Student · AI & Data Science',
  headline: 'AI automation, ML & software engineering.',
  heroSubtitle:
    'I build multi-agent automation workflows, Python AI pipelines, and full-stack software — turning complex ideas into reliable, maintainable systems.',
  /**
   * Drop your final portrait image into /public/images/ (e.g. portrait.jpg)
   * and set `src: '/images/portrait.jpg'` here — no layout changes required.
   */
  portrait: {
    src: '/images/jayantilal-portrait.webp',
    alt: 'Portrait of Jayantilal wearing a light grey blazer and black t-shirt with a navy patterned pocket square',
    slotLabel: 'Portrait · 4:5',
    caption: 'Jayantilal · 2025–2027',
    subcaption: '2025 – 2027 · Poornima University',
  },
  heroVisual: {
    src: '/images/hero-editorial.jpg',
    alt: 'Minimalist sunlit desk with a laptop corner, open grid notebook, navy pen, and warm terracotta accent',
    caption: 'Selected Engineering Work · 2025–2026',
  },
  about: {
    lead: 'After completing my BCA at Jai Narain Vyas University, I pursued an MCA in AI & Data Science at Poornima University to combine core software engineering with applied AI.',
    body: 'My work bridges practical software development and intelligent systems — from designing API-driven automation workflows and Python media pipelines to building full-stack applications and exploring machine learning detection problems. I care most about clean architecture, reliable execution, and software that solves concrete operational problems.',
  },
  education: [
    {
      degree: 'Master of Computer Applications (MCA) — AI & Data Science',
      institution: 'Poornima University',
      period: '2025 – 2027',
      status: 'In Progress',
    },
    {
      degree: 'Bachelor of Computer Applications (BCA)',
      institution: 'Jai Narain Vyas University',
      period: 'Completed',
      status: 'Completed',
    },
  ] satisfies EducationItem[],
  skills: [
    {
      index: '01',
      label: 'AI & Automation',
      items: [
        'n8n',
        'Multi-Agent Workflows',
        'LLM APIs',
        'Prompt Engineering',
        'REST APIs',
        'Webhooks',
      ],
    },
    {
      index: '02',
      label: 'Programming',
      items: ['Python', 'JavaScript', 'TypeScript', 'SQL'],
    },
    {
      index: '03',
      label: 'Web Development',
      items: ['React', 'Node.js', 'Express', 'MySQL'],
    },
    {
      index: '04',
      label: 'Tools & Testing',
      items: ['Git', 'GitHub', 'Postman', 'Pytest'],
    },
  ] satisfies SkillGroup[],
  experience: [
    {
      role: 'Voice & Agentic AI Intern',
      organization: 'SpeedTech.ai',
      location: 'Pune',
      period: '13 May – 13 August 2026',
      type: 'Internship',
      summary:
        'Designed multi-agent automation workflows, third-party API integrations, and full-stack software across the internship.',
      highlights: [
        {
          title: 'Social Media Automation',
          detail:
            'Designed automated Instagram and Facebook publishing workflows for Posts, Reels and Stories using n8n, integrating Google Sheets and Meta APIs.',
        },
        {
          title: 'Multi-Agent Monitoring',
          detail:
            'Built Team Lead and Head Agent workflows for execution monitoring, consolidated reporting and operational alerts.',
        },
        {
          title: 'Workflow Reliability',
          detail:
            'Conducted workflow testing, execution monitoring, error handling and troubleshooting to maintain reliable automation runs.',
        },
        {
          title: 'RaiyaMail Development',
          detail:
            'Built RaiyaMail, a full-stack email outreach platform supporting campaigns, multi-step sequences, lead management, inbox handling and analytics.',
        },
      ],
    },
  ] satisfies ExperienceItem[],
  projects: [
    {
      id: 'inspect-ai',
      title: 'InspectAI',
      domain: 'AI & Machine Learning',
      featured: true,
      previewStyle: 'inspection',
      summary:
        'Hybrid computer vision and Gemini 2.5 Flash-Lite property inspection platform — an in-progress engineering prototype.',
      overview:
        'InspectAI — Hybrid Computer Vision & Gemini Vision Property Inspection Platform is an in-progress engineering prototype (not production-deployed). It pairs Gemini 2.5 Flash-Lite vision inference with classical OpenCV defect heuristics and deterministic rule-based scoring inside a Streamlit interface to generate structured inspection summaries and PDF reports.',
      problemSolved:
        'Reduces the manual effort of reviewing property photographs by organizing preprocessing, vision analysis, multi-image finding fusion, deterministic risk scoring, and report generation into one structured workflow.',
      roleAndResponsibilities: [
        'Built the Python and Streamlit prototype combining image validation and preprocessing, Gemini 2.5 Flash-Lite analysis, and classical OpenCV defect heuristics (no custom-trained ML/DL models).',
        'Implemented multi-image finding fusion, deterministic health and risk scoring, repair planning logic, and downloadable PDF reporting.',
        'Added SQLite storage utilities, Docker packaging, and a Pytest suite (ongoing prototype — OpenCV end-to-end integration has a pending fix and SQLite persistence is not yet wired into the active UI).',
      ],
      architecture: [
        {
          step: '01',
          label: 'Image Preprocessing',
          detail: 'Validation, EXIF handling, normalization, and resizing.',
        },
        {
          step: '02',
          label: 'Hybrid Analysis',
          detail: 'Gemini 2.5 Flash-Lite plus classical OpenCV heuristics.',
        },
        {
          step: '03',
          label: 'Scoring & Fusion',
          detail: 'Multi-image fusion, deterministic health, risk, and repair rules.',
        },
        {
          step: '04',
          label: 'PDF Reporting',
          detail: 'Structured summaries, severity ratings, and downloadable PDFs.',
        },
      ],
      highlights: [
        'Hybrid AI & Computer Vision — Gemini 2.5 Flash-Lite vision analysis paired with classical OpenCV defect detection and geometric heuristics (in-progress; OpenCV end-to-end flow has a known bug pending fix).',
        'Image Processing Pipeline — image validation, EXIF orientation handling, normalization, resizing, and preprocessing before analysis.',
        'Inspection Intelligence — multi-image finding fusion, deterministic health scoring, risk assessment, and repair planning via rule-based engines.',
        'Structured Reporting — inspection summaries, severity assessments, and downloadable PDF report generation (prototype; SQLite persistence is not yet wired into the active UI).',
      ],
      tags: [
        'Python',
        'Streamlit',
        'Google Gemini API',
        'OpenCV',
        'NumPy',
        'SQLite',
        'Pytest',
        'Docker',
      ],
      screenshots: [],
      hideEmptyMedia: true,
      githubUrl:
        'https://github.com/pjayanti2004/InspectAI-AI-Property-Inspection-Platform',
    },
    {
      id: 'social-media-automation',
      title: 'Social Media Automation System',
      domain: 'AI & Automation',
      origin: 'Internship — SpeedTech.ai',
      featured: true,
      previewStyle: 'agents',
      summary:
        'A three-agent n8n system connecting Google Sheets content management and Meta Graph APIs for automated publishing, logging, and reporting.',
      overview:
        'Built during the SpeedTech.ai internship, this three-agent n8n system separates content publishing, execution tracking, and consolidated reporting into coordinated workflows backed by Google Sheets, Google Drive, Cloudinary, PostgreSQL, and email notifications.',
      problemSolved:
        'Replaces manual daily publishing, media preparation, and fragmented status tracking across Instagram and Facebook by organizing content queues, Graph API calls, error logging, and reporting inside one structured workflow pipeline.',
      roleAndResponsibilities: [
        'Designed and built the three n8n workflows covering scheduled publishing, posting-history tracking, and consolidated reporting.',
        'Connected Google Sheets queues, PostgreSQL token lookups, Google Drive media assets, Cloudinary URL conversion, and Meta Graph API endpoints.',
        'Added conditional video/image routing, processing wait steps, and separate success and failure status updates with history logging.',
        'Performed workflow testing, execution monitoring, and troubleshooting across publishing and reporting runs.',
      ],
      architecture: [
        {
          step: '01',
          label: 'Google Sheets CMS',
          detail:
            'Daily and repeated content queues feed scheduled runs.',
        },
        {
          step: '02',
          label: 'Brand Agent (n8n)',
          detail:
            'Fetches tokens and Drive media, publishes via Meta Graph API.',
        },
        {
          step: '03',
          label: 'Team Lead Agent',
          detail:
            'Reads posting history, logs row updates, emails status reports.',
        },
        {
          step: '04',
          label: 'Head Agent',
          detail:
            'Aggregates sheet rows into email reports and history logs.',
        },
      ],
      highlights: [
        'Brand Agent — runs scheduled Posts/Reels (Instagram & Facebook) and Stories (Instagram) pipelines with Drive media retrieval, Cloudinary URL conversion, PostgreSQL token lookup, Graph API wait steps, and success/failure sheet logging.',
        'Team Lead Agent — reads posting history from Google Sheets, formats entries with JavaScript, loops to append row-level logs, and emails status reports.',
        'Social Media Head Agent — reads logged sheet records, generates consolidated reports in JavaScript, sends summary email alerts, and appends report logs to Google Sheets.',
      ],
      tags: [
        'n8n',
        'Multi-Agent Workflows',
        'Meta API',
        'Google Sheets',
        'PostgreSQL',
        'Google Drive',
        'Cloudinary',
        'JavaScript',
      ],
      screenshots: [
        {
          src: '/projects/social-media-automation-system/brand-agent-overview.png',
          alt: 'Brand Agent n8n workflow overview showing Instagram and Facebook Posts, Reels, and Stories publishing pipelines',
          caption:
            'Brand Agent (Jayantilal-BrandAgent_SpeedTechAI) — Posts/Reels (top) and Stories (bottom) publishing pipelines.',
        },
        {
          src: '/projects/social-media-automation-system/tl-agent-workflow.png',
          alt: 'Team Lead Agent n8n workflow showing posting history retrieval, loop processing, JavaScript formatting, email reporting, and sheet logging',
          caption:
            'Team Lead Agent (Jayantilal-Insta_Fb_TL_Agent) — execution history monitoring, loop processing, and status reporting.',
        },
        {
          src: '/projects/social-media-automation-system/head-agent-workflow.png',
          alt: 'Social Media Head Agent n8n workflow showing schedule trigger, sheet reading, report generation, email sending, and history logging',
          caption:
            'Social Media Head Agent (Jayantilal - SocialMedia_Head_Agent) — consolidated report generation, email alerts, and logging.',
        },
      ],
      demoVideo: {
        type: 'file',
        src: '/projects/social-media-automation-system/demo-workflow-execution.mp4',
        title: 'Social Media Automation System — Workflow Execution Demo',
        poster:
          '/projects/social-media-automation-system/brand-agent-overview.png',
        caption:
          'Recorded execution showing the Stories and Team Lead Agent workflows alongside a partial Head Agent execution (does not depict a complete run of all three agents).',
        duration: '1:11',
      },
      githubUrl: 'https://github.com/pjayanti2004/Social-Media-Automation-n8n',
    },
    {
      id: 'raiyamail',
      title: 'RaiyaMail',
      domain: 'Web & Software Development',
      origin: 'Internship — SpeedTech.ai',
      featured: true,
      previewStyle: 'email',
      summary:
        'A full-stack email outreach platform built during the SpeedTech.ai internship to organize campaigns, sequences, leads, inbox views, and outreach tracking.',
      overview:
        'RaiyaMail is a full-stack email outreach platform built during the SpeedTech.ai internship (source repository is private). It is now available as a publicly accessible, read-only demo deployment using synthetic sample data, with real email sending and production account operations disabled. It brings campaign setup, multi-step follow-up sequences, lead management, inbox handling, and analytics views into one structured workspace.',
      problemSolved:
        'Replaces scattered outreach tracking and manual follow-ups by organizing campaigns, multi-step sequences, lead records, and reply handling in one web application.',
      roleAndResponsibilities: [
        'Built RaiyaMail during the Voice & Agentic AI internship at SpeedTech.ai, Pune, with mentor guidance.',
        'Handled full-stack development across the React interface, Node.js/Express API, MySQL database, and SMTP email delivery.',
        'Developed core outreach workflows covering campaigns, multi-step sequences, lead management, inbox views, and analytics.',
      ],
      architecture: [
        {
          step: '01',
          label: 'React Workspace',
          detail: 'Vite and Tailwind CSS interface for outreach modules.',
        },
        {
          step: '02',
          label: 'Express API Server',
          detail: 'Node.js backend serving campaign, lead, and inbox routes.',
        },
        {
          step: '03',
          label: 'MySQL Database',
          detail: 'Stores campaigns, sequences, leads, and outreach records.',
        },
        {
          step: '04',
          label: 'SMTP Delivery',
          detail: 'Sends campaign and follow-up emails through SMTP.',
        },
      ],
      highlights: [
        'AI-Powered Email Intelligence — integrates OpenAI-compatible generation for outreach copy alongside Gemini-based reply intent classification with fallback heuristics.',
        'Email Delivery & Inbox Processing — handles SMTP sending, IMAP sync, and email parsing with reply threading, bounce detection, and suppression handling.',
        'Campaign Automation — coordinates multi-step sequences with scheduling, follow-up delays, campaign status controls, and lead workflow integration.',
        'Analytics & Tracking — tracks email opens, clicks, replies, and bounce statuses across campaigns (public read-only demo uses synthetic sample data; real email sending and production account operations are disabled).',
      ],
      tags: [
        'React',
        'TypeScript',
        'Node.js',
        'Express.js',
        'MySQL',
        'OpenAI API',
        'Google Gemini API',
        'LLM Integration',
        'Nodemailer',
        'IMAPFlow',
        'Mailparser',
        'Python',
      ],
      screenshots: [
        {
          src: '/projects/raiyamail/dashboard.png',
          alt: 'RaiyaMail email campaigns dashboard showing KPI summary cards, AI Campaign Copilot, navigation sidebar, and filterable campaign table',
          caption:
            'Email Campaigns overview — workspace navigation, outreach KPI summary, AI Campaign Copilot, and filterable campaign management table (synthetic test account).',
        },
        {
          src: '/projects/raiyamail/campaign-management.png',
          alt: 'RaiyaMail five-step campaign creation wizard on Step 1 Select Data with campaign summary sidebar and lead selector',
          caption:
            'Campaign creation wizard — 5-step guided flow (Select Data, Template & Sequence, Schedule, Test, Launch) with live summary sidebar and existing-lead or CSV selection (synthetic test data).',
        },
        {
          src: '/projects/raiyamail/sequence-builder.png',
          alt: 'RaiyaMail multi-step sequence builder displaying five conditional steps, reorder controls, and campaign configuration tabs',
          caption:
            'Multi-step sequence builder — 5-step outreach flow with conditional delays (if no reply), step reordering, SubSequences tab, and AI Campaign Optimizer controls (synthetic test campaign).',
        },
        {
          src: '/projects/raiyamail/lead-management.png',
          alt: 'RaiyaMail master lead management view showing summary KPI cards, saved filter chips, search controls, and lead records table',
          caption:
            'Lead management — master lead list with saved filter views, search, status/industry filters, lead scoring badges, and campaign-ready records (synthetic test data).',
        },
        {
          src: '/projects/raiyamail/unified-inbox.png',
          alt: 'RaiyaMail three-pane unified inbox showing thread list, automated reply classification, message conversation, reply composer, and lead panel',
          caption:
            'Unified inbox — 3-pane conversation workspace with status filtering, automated reply classification bar, AI-assisted reply composer, and lead context panel (synthetic test data).',
        },
      ],
      hideEmptyMedia: true,
      liveUrl: 'https://cc306f05.raiyamail.pages.dev/',
    },
    {
      id: 'dubflow-ai',
      title: 'DubFlow AI',
      domain: 'AI & Automation',
      origin: 'Personal Project',
      featured: true,
      previewStyle: 'dubbing',
      summary:
        'A Python-based automated video dubbing pipeline covering acquisition, transcription, English translation, voice synthesis, and synchronized export.',
      overview:
        'DubFlow AI is a Python-based automated video dubbing pipeline (not production-deployed) connecting YouTube video acquisition, Faster-Whisper transcription, English translation, Edge TTS neural voice generation, and synchronized FFmpeg export with segment caching and checkpoint recovery.',
      problemSolved:
        'Replaces disconnected manual dubbing steps by coordinating acquisition, transcription, translation, voice generation, caching, recovery, and final video export in one repeatable pipeline.',
      roleAndResponsibilities: [
        'Built the end-to-end Python dubbing pipeline integrating yt-dlp acquisition, Faster-Whisper transcription, English translation, Edge TTS synthesis, and FFmpeg assembly.',
        'Implemented segment caching, checkpoint recovery, and error handling to resume interrupted processing runs reliably.',
        'Validated pipeline behavior with 308 passing offline automated Pytest tests (distinct from live end-to-end validation).',
      ],
      architecture: [
        {
          step: '01',
          label: 'Video Acquisition',
          detail: 'Downloads source videos via yt-dlp with checkpoint tracking.',
        },
        {
          step: '02',
          label: 'Speech Processing',
          detail: 'Transcribes via Faster-Whisper and translates into English.',
        },
        {
          step: '03',
          label: 'Voice Generation',
          detail: 'Edge TTS neural speech with reusable segment caching.',
        },
        {
          step: '04',
          label: 'Media Assembly',
          detail: 'Synchronizes dubbed audio and exports final FFmpeg video.',
        },
      ],
      highlights: [
        'Automated Speech Pipeline — handles YouTube video acquisition and speech transcription with Faster-Whisper.',
        'Translation & Voice Synthesis — translates speech into English and generates neural voice tracks with Edge TTS.',
        'Reliable Processing — adds segment caching, checkpoint recovery, and error handling across pipeline stages.',
        'Audio/Video Assembly — synchronizes dubbed speech with source video and exports the final output via FFmpeg.',
      ],
      tags: [
        'Python',
        'Faster-Whisper',
        'Edge TTS',
        'FFmpeg',
        'yt-dlp',
        'Pytest',
      ],
      screenshots: [],
      hideEmptyMedia: true,
      githubUrl: 'https://github.com/pjayanti2004/DubFlow-AI',
    },
    {
      id: 'store-rating-platform',
      title: 'Store Rating Platform',
      domain: 'Web & Software Development',
      origin: 'Personal Project',
      featured: true,
      previewStyle: 'store',
      summary:
        'A role-based full-stack store directory and rating platform with transactional updates and searchable, sortable, paginated data.',
      overview:
        'A role-based full-stack store directory and rating platform built with React, Express, and MySQL (locally developed; not publicly deployed). It provides separate workflows for administrators, users, and store owners, with transactional rating updates and searchable, sortable, paginated data.',
      problemSolved:
        'Store discovery and rating management require controlled access, consistent rating records, and reliable administration across different user roles.',
      roleAndResponsibilities: [
        'Full-stack development covering database schema design, REST API development, JWT authentication, and server-side role-based authorization.',
        'Implemented parameterized SQL queries, role-specific React dashboards, and frontend/backend integration.',
        'Locally developed project — frontend production build and backend syntax checks pass (no automated unit or integration test suite exists).',
      ],
      architecture: [
        {
          step: '01',
          label: 'React Application',
          detail: 'React 19, Router 7, and Axios for role-based dashboards.',
        },
        {
          step: '02',
          label: 'Express REST API',
          detail: 'Express 4 auth, authorization, validation, and role endpoints.',
        },
        {
          step: '03',
          label: 'Service & Data Layer',
          detail: 'Parameterized MySQL queries, pagination, and transactional upserts.',
        },
        {
          step: '04',
          label: 'MySQL Database',
          detail: 'Users, stores, and ratings tables with constraints and validation.',
        },
      ],
      highlights: [
        'Three-Role Access Control — separate ADMIN, USER, and STORE_OWNER workflows with JWT-based authentication and server-side role authorization.',
        'Transactional Rating Management — users can submit or update ratings from 1–5, with a unique user-store constraint and transactional upsert logic.',
        'Search & Data Management — server-side filtering, allowlisted sorting, and pagination across user, store, and rating data.',
        'Role-Specific Dashboards — administrative management, user store discovery, and store-owner rating summaries with customer rating logs.',
      ],
      tags: [
        'React',
        'JavaScript',
        'Vite',
        'React Router',
        'Node.js',
        'Express.js',
        'MySQL',
        'Axios',
        'JWT',
        'bcrypt',
        'REST APIs',
      ],
      screenshots: [],
      hideEmptyMedia: true,
      githubUrl: 'https://github.com/pjayanti2004/store-rating-platform',
    },
    {
      id: 'klayers-craft',
      title: 'Klayers Craft',
      domain: 'Web & Software Development',
      origin: 'Freelance Client Project',
      showcaseCategory: 'Freelance & Client Work',
      featured: true,
      previewStyle: 'ecommerce',
      summary:
        'Full-stack 3D printing e-commerce platform developed for a client — storefront, custom orders, checkout, and admin operations.',
      overview:
        'A modern ecommerce platform designed for a 3D-printing products business, bringing product discovery, custom order enquiries, secure checkout, and order management into one streamlined experience. Completed as a freelance development project and currently being finalized locally ahead of deployment.',
      problemSolved:
        'The client needed a dedicated online storefront to showcase 3D-printed products, simplify customer ordering, support custom product enquiries, and manage ecommerce operations through a centralized platform.',
      roleAndResponsibilities: [
        'Full-Stack Developer — handled end-to-end design and development of the storefront experience, backend APIs, database integration, payment workflow, and administrative functionality.',
        'Implemented responsive catalogue browsing, variants, cart, wishlist, custom order enquiries, server-validated checkout, Razorpay integration, GST calculations, and return/refund workflows.',
        'Completed freelance ecommerce development; currently being finalized locally with deployment planned shortly (not yet publicly live).',
      ],
      architecture: [
        {
          step: '01',
          label: 'Storefront & Experience',
          detail:
            'Next.js, React catalogue, details, variants, cart, wishlist, and custom enquiries.',
        },
        {
          step: '02',
          label: 'Backend & Data Layer',
          detail:
            'Next.js server APIs, Supabase auth, PostgreSQL, and server business logic.',
        },
        {
          step: '03',
          label: 'Checkout & Payments',
          detail:
            'Server-validated checkout, Razorpay payments, orders, GST, and payment verification.',
        },
        {
          step: '04',
          label: 'Admin & Order Operations',
          detail:
            'Products, image uploads, orders, customers, returns, and refund workflows.',
        },
      ],
      highlights: [
        'Complete Ecommerce Experience — product discovery, variants, wishlist, cart, and custom order enquiries.',
        'Secure Checkout Workflow — server-side price validation, order creation, payment verification, and idempotency safeguards.',
        'Payment & Refund Handling — Razorpay integration, payment reconciliation, refund records, and audit safeguards.',
        'Centralized Admin Operations — product, order, customer, and return/refund management.',
      ],
      tags: [
        'Next.js',
        'React',
        'TypeScript',
        'Tailwind CSS',
        'Supabase',
        'PostgreSQL',
        'Razorpay',
        'Shiprocket',
        'Resend',
        'Framer Motion',
        'Playwright',
      ],
      screenshots: [],
      hideEmptyMedia: true,
    },
    {
      id: 'ui-ux-design-showcase',
      title: 'UI/UX Design Showcase',
      domain: 'UI/UX Design',
      origin: 'Personal Project',
      featured: true,
      previewStyle: 'design',
      summary:
        'A Figma showcase featuring Klayers Craft e-commerce screens and the QueueLess clinic queue-management concept with interactive prototypes.',
      overview:
        'A collection of UI/UX design work focused on clear, intuitive, and visually consistent digital experiences. The showcase presents two Figma projects: Klayers Craft (an e-commerce storefront design for a 3D-printed products business, pre-launch) and QueueLess (a Figma-only clinic queue and token-booking concept with illustrative placeholder data).',
      problemSolved:
        'Digital products need interfaces that make important tasks easy to understand and complete. This work explores how structured layouts, clear navigation, visual hierarchy, and multi-screen user flows simplify both online shopping and clinic waiting-room journeys.',
      roleAndResponsibilities: [
        'UI/UX Designer — created screen layouts, navigation structure, user flows, and visual hierarchy across both Figma projects.',
        'Established distinct color palettes, typography pairings, and reusable UI elements (cards, pills, steppers, status badges, modals, and toasts).',
        'Connected screens into interactive Figma prototypes to demonstrate key user journeys and refined spacing and visual consistency.',
      ],
      architecture: [
        {
          step: '01',
          label: 'User Flow & Structure',
          detail: 'Navigation, page hierarchy, and multi-screen user journeys.',
        },
        {
          step: '02',
          label: 'Interface Design',
          detail: 'Layouts, typography, color palettes, and reusable UI in Figma.',
        },
        {
          step: '03',
          label: 'Interactive Prototyping',
          detail: 'Connected Figma prototypes demonstrating core user flows.',
        },
        {
          step: '04',
          label: 'Design Refinement',
          detail: 'Consistency, spacing, responsive layout, and visual clarity checks.',
        },
      ],
      highlights: [
        'Ecommerce Experience Design — Klayers Craft storefront design covering homepage, catalog, product details, cart, checkout, category, and interaction states.',
        'Queue Management Experience — QueueLess Figma-only concept with homepage, token booking, live queue tracking, and reception dashboard.',
        'Consistent Visual Language — documented color palettes, typography pairings, and reusable UI elements tailored to each product context.',
        'Interactive Figma Prototypes — verified clickable Figma prototype flows linked directly for both Klayers Craft and QueueLess.',
      ],
      tags: [
        'Figma',
        'UI/UX Design',
        'Wireframing',
        'Prototyping',
        'Visual Design',
        'Design Systems',
      ],
      screenshots: [
        {
          src: '/projects/ui-ux-design-showcase/klayers-craft/01-homepage.png',
          alt: 'Klayers Craft Figma homepage design showing hero section, category cards, featured product grid, custom commission banner, and footer',
          caption:
            'Klayers Craft · Homepage — hero, category discovery, featured grid, and custom-order banner (pre-launch placeholders).',
          group: 'Klayers Craft — E-Commerce Storefront (8 screens)',
        },
        {
          src: '/projects/ui-ux-design-showcase/klayers-craft/02-shop.png',
          alt: 'Klayers Craft shop catalog screen with horizontal category filter pills, sort menu, and four-column product grid',
          caption:
            'Klayers Craft · Shop — horizontal category filter pills, sort control, and 4-column catalog grid.',
          group: 'Klayers Craft — E-Commerce Storefront (8 screens)',
        },
        {
          src: '/projects/ui-ux-design-showcase/klayers-craft/04-product-details.png',
          alt: 'Klayers Craft product details page with image gallery, quantity stepper, Add to cart and Buy now buttons, policy notes, and related products',
          caption:
            'Klayers Craft · Product Details — gallery thumbnails, quantity stepper, Add to cart / Buy now CTAs, and cross-sell row.',
          group: 'Klayers Craft — E-Commerce Storefront (8 screens)',
        },
        {
          src: '/projects/ui-ux-design-showcase/klayers-craft/05-cart.png',
          alt: 'Klayers Craft shopping cart screen with line items, quantity steppers, coupon input, and order summary panel',
          caption:
            'Klayers Craft · Cart — line items, inline quantity steppers, coupon input, and order summary panel.',
          group: 'Klayers Craft — E-Commerce Storefront (8 screens)',
        },
        {
          src: '/projects/ui-ux-design-showcase/klayers-craft/06-checkout.png',
          alt: 'Klayers Craft checkout screen with Contact, Shipping address, Razorpay and COD payment cards, and dark Order summary panel',
          caption:
            'Klayers Craft · Checkout — grouped Contact, Shipping, and Payment panels (Razorpay / COD) with dark summary card.',
          group: 'Klayers Craft — E-Commerce Storefront (8 screens)',
        },
        {
          src: '/projects/ui-ux-design-showcase/klayers-craft/03-category-lamps.png',
          alt: 'Klayers Craft Lamps category screen with header banner, left filter sidebar, and three-column product grid',
          caption:
            'Klayers Craft · Category (Lamps) — header banner, left filter sidebar, and 3-column grid.',
          group: 'Klayers Craft — E-Commerce Storefront (8 screens)',
        },
        {
          src: '/projects/ui-ux-design-showcase/klayers-craft/07-about-contact.png',
          alt: 'Klayers Craft About and Contact screen with studio image frame, brand pillars, message form, and WhatsApp card',
          caption:
            'Klayers Craft · About & Contact — brand pillars, message form, and WhatsApp inquiry card.',
          group: 'Klayers Craft — E-Commerce Storefront (8 screens)',
        },
        {
          src: '/projects/ui-ux-design-showcase/klayers-craft/08-ui-interactions.png',
          alt: 'Klayers Craft UI interaction states showing sort dropdown menu, Added to cart modal, and dark toast notification',
          caption:
            'Klayers Craft · UI Interaction States — sort dropdown menu, cart confirmation modal, and dark toast.',
          group: 'Klayers Craft — E-Commerce Storefront (8 screens)',
        },
        {
          src: '/projects/ui-ux-design-showcase/queueless/01-homepage.png',
          alt: 'QueueLess clinic queue concept homepage showing value proposition, Book my token CTA, Now Serving A-14 card, and smart alert preview',
          caption:
            'QueueLess · Homepage — value proposition, live Now Serving A-14 preview, and smart alert callout (concept UI).',
          group: 'QueueLess — Clinic Queue Concept (4 screens)',
        },
        {
          src: '/projects/ui-ux-design-showcase/queueless/02-book-token.png',
          alt: 'QueueLess book token screen with three-step indicator, doctor cards with wait counts, time slot pills, and booking summary',
          caption:
            'QueueLess · Book Token — 3-step doctor selection, time-slot pills, and booking summary (illustrative data).',
          group: 'QueueLess — Clinic Queue Concept (4 screens)',
        },
        {
          src: '/projects/ui-ux-design-showcase/queueless/03-live-queue.png',
          alt: 'QueueLess live queue tracking screen with token A-19 card, estimated turn time, progress bar, shift token control, and queue timeline',
          caption:
            'QueueLess · Live Queue — token A-19 progress, estimated turn time, shift option, and status timeline.',
          group: 'QueueLess — Clinic Queue Concept (4 screens)',
        },
        {
          src: '/projects/ui-ux-design-showcase/queueless/04-reception-dashboard.png',
          alt: 'QueueLess reception dashboard with daily summary cards, queue table, Now serving A-14 panel, and staff action buttons',
          caption:
            'QueueLess · Reception Dashboard — summary strip, queue table, Now Serving A-14 panel, and staff controls.',
          group: 'QueueLess — Clinic Queue Concept (4 screens)',
        },
      ],
      prototypeLinks: [
        {
          label: 'Klayers Craft Figma Prototype',
          href: 'https://www.figma.com/proto/OzpLCm5YxqVEDRF80aGnG0/Klayers-Craft-%E2%80%93-UI-UX-Design?node-id=1-65&t=yOmJtL3HoFj2Ii6e-1',
          group: 'Klayers Craft — E-Commerce Storefront (8 screens)',
        },
        {
          label: 'QueueLess Figma Prototype',
          href: 'https://www.figma.com/proto/TT9MK1XpYeWolgnBjxcCe4/QueueLess-%E2%80%93-Live-Clinic-Queue?node-id=3-226&starting-point-node-id=3%3A195&t=uuVSUEAAeVcFpYl6-1',
          group: 'QueueLess — Clinic Queue Concept (4 screens)',
        },
      ],
      hideEmptyMedia: true,
      githubUrl: 'https://github.com/pjayanti2004/UI-UX-Design-Showcase',
    },
  ] satisfies ProjectItem[],
  contact: {
    heading: "Let's connect.",
    description:
      'Open to opportunities and collaborations in AI automation, AI/ML, Python, and software development.',
    email: {
      value: 'pjayanti2004@gmail.com',
      isPlaceholder: false,
    },
    /** Place resume PDF in /public/resume.pdf and set path here when ready */
    resumeUrl: '' as string,
    socials: [
      {
        label: 'GitHub',
        handle: 'github.com/pjayanti2004',
        href: 'https://github.com/pjayanti2004',
        isPlaceholder: false,
      },
      {
        label: 'LinkedIn',
        handle: 'linkedin.com/in/jayantilal-221393290',
        href: 'https://linkedin.com/in/jayantilal-221393290',
        isPlaceholder: false,
      },
    ] satisfies SocialLink[],
  },
  navLinks: [
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Experience', href: '#experience' },
    { label: 'Projects', href: '#projects' },
    { label: 'Contact', href: '#contact' },
  ],
} as const;
