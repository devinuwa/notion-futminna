// Curated learning resources and free templates for the Resources tab.
// Every link here was checked by hand against the live web when this
// list was made (December 2026). Keep descriptions plain, and mark
// anything that is not free honestly.

export interface Resource {
  title: string;
  source: string;
  description: string;
  url: string;
  cost: "Free" | "Paid";
}

export interface LearningLevel {
  level: number;
  name: string;
  tagline: string;
  resources: Resource[];
}

export interface TemplateGroup {
  audience: string;
  blurb: string;
  templates: Resource[];
}

const ACADEMY = "https://academy.notion.com/page/all-learning";
const COMMUNITY_PAGE =
  "https://vaulted-leopard-039.notion.site/Notion-FUTMINNA-3c5dc70751b580f0a9a1dd5b664cbb6c";
const TEAM_IN_A_BOX =
  "https://notion.f5nodes.com/templates/collections/your-team-in-a-box-with-notion";
const OUR_DEMOS =
  "https://abalone-occupation-990.notion.site/Connector-Demos-Build-Your-Student-OS-42932019d99481f3b67cde4041f5b740";

export const LEARNING_PATH: LearningLevel[] = [
  {
    level: 1,
    name: "Start from zero",
    tagline: "New to Notion? Begin here. Pages, blocks and your first database.",
    resources: [
      {
        title: "Notion Academy: Essentials Path",
        source: "Notion (official)",
        description:
          "Notion's own free school. Short lessons on pages, blocks, sharing and databases, with a badge at the end.",
        url: ACADEMY,
        cost: "Free",
      },
      {
        title: "Notion Fundamentals",
        source: "Thomas Frank",
        description:
          "A free beginner course that is project based, so you build a real personal dashboard while you learn.",
        url: "https://thomasjfrank.com/fundamentals/",
        cost: "Free",
      },
    ],
  },
  {
    level: 2,
    name: "Build real systems",
    tagline: "Databases properly: views, relations, rollups and linked systems.",
    resources: [
      {
        title: "Notion Databases: Full Course for Beginners",
        source: "Thomas Frank Explains",
        description:
          "Build a task manager step by step while learning views, filters, relations, rollups and formulas.",
        url: "https://www.classcentral.com/course/youtube-notion-databases-full-course-for-beginners-143695",
        cost: "Free",
      },
      {
        title: "Build a Complete Task and Project Manager",
        source: "Thomas Frank Explains",
        description:
          "A full build: linked project and task databases, scheduling views and recurring task automation.",
        url: "https://www.classcentral.com/course/youtube-the-notion-task-manager-you-ll-actually-use-full-build-428387",
        cost: "Free",
      },
      {
        title: "Notion Academy: Workflows Path",
        source: "Notion (official)",
        description:
          "The middle Academy path: connected systems that bring a team's projects and knowledge together.",
        url: ACADEMY,
        cost: "Free",
      },
    ],
  },
  {
    level: 3,
    name: "Automate and use AI",
    tagline: "Formulas, automations and Notion AI, so the workspace works for you.",
    resources: [
      {
        title: "Notion Formulas for Beginners: The Complete Course",
        source: "Thomas Frank Explains",
        description:
          "Six practical formulas taught from scratch: task estimates, habit tracking, progress and more.",
        url: "https://www.classcentral.com/course/youtube-notion-formulas-for-absolute-beginners-263686",
        cost: "Free",
      },
      {
        title: "Notion Academy: Advanced and Notion AI Paths",
        source: "Notion (official)",
        description:
          "Workspace architecture, automation and Notion AI, taught by the people who built Notion.",
        url: ACADEMY,
        cost: "Free",
      },
      {
        title: "Our own automation demos",
        source: "Notion @ FUTMINNA",
        description:
          "The live demos from our Student OS workshop: an applications tracker, a timetable page and a project hub you can copy the ideas from.",
        url: OUR_DEMOS,
        cost: "Free",
      },
    ],
  },
  {
    level: 4,
    name: "Become a hero",
    tagline: "Prove it with official badges, then keep sharpening your setup.",
    resources: [
      {
        title: "Notion badges and certifications",
        source: "Notion (official)",
        description:
          "Earn the free Essentials, Workflows, Advanced and Notion AI badges. The optional Certified Admin exam carries a fee.",
        url: "https://www.notion.com/help/badges-and-certifications",
        cost: "Free",
      },
      {
        title: "Best Notion Courses guide",
        source: "Class Central",
        description:
          "A ranked guide to the strongest Notion courses, free and paid, when you want to go further than this path.",
        url: "https://www.classcentral.com/report/best-notion-courses/",
        cost: "Free",
      },
    ],
  },
];

export const TEMPLATE_GROUPS: TemplateGroup[] = [
  {
    audience: "Students",
    blurb: "Plan your courses, track assignments and keep your grades in view.",
    templates: [
      {
        title: "Student Planner",
        source: "Notion",
        description: "One home for your classes, tasks and deadlines.",
        url: "https://www.notion.com/templates/student-planner",
        cost: "Free",
      },
      {
        title: "Assignment Tracker",
        source: "Notion Marketplace",
        description: "Every assignment with its course and due date in one list.",
        url: "https://www.notion.com/templates/assignment-tracker",
        cost: "Free",
      },
      {
        title: "Class Notes Organizer",
        source: "Notion Marketplace",
        description: "Keep notes from every class tidy and easy to find again.",
        url: "https://www.notion.com/templates/class-notes-organizer",
        cost: "Free",
      },
      {
        title: "Grade Tracker",
        source: "Notion Marketplace",
        description: "Record your scores and watch your performance across classes.",
        url: "https://www.notion.com/templates/grade-tracker",
        cost: "Free",
      },
      {
        title: "Study Schedule",
        source: "Notion Marketplace",
        description: "Plan study time before exams, not the night before.",
        url: "https://www.notion.com/templates/study-schedule",
        cost: "Free",
      },
      {
        title: "Our own Template Library",
        source: "Notion @ FUTMINNA",
        description:
          "Six templates our community made for FUTMINNA students, including a Student OS dashboard and an exam revision planner.",
        url: COMMUNITY_PAGE,
        cost: "Free",
      },
    ],
  },
  {
    audience: "Developers",
    blurb: "Track issues, write tech specs and run engineering projects.",
    templates: [
      {
        title: "Engineering task templates",
        source: "Notion Marketplace collection",
        description:
          "A picked set of ten engineering task templates, from issue tracking to product development.",
        url: "https://www.notion.com/templates/collections/best-10-engineering-tasks-templates-for-mechanical-engineers",
        cost: "Free",
      },
      {
        title: "Engineering tech spec templates",
        source: "Notion Marketplace collection",
        description:
          "Tech specs, API references, sprint management and engineering docs, ready to duplicate.",
        url: "https://www.notion.com/templates/collections/top-10-engineering-tech-spec-templates-in-notion",
        cost: "Free",
      },
      {
        title: "Engineering Team in-a-Box",
        source: "Notion",
        description:
          "A full engineering team setup: tasks, stories, epics, sprints and meetings in one workspace.",
        url: TEAM_IN_A_BOX,
        cost: "Free",
      },
    ],
  },
  {
    audience: "Community managers",
    blurb: "Run a community with clear operations and steady content.",
    templates: [
      {
        title: "Team in-a-Box collection",
        source: "Notion",
        description:
          "All-in-one setups for operations and marketing teams: the same pattern we use to run this community.",
        url: TEAM_IN_A_BOX,
        cost: "Free",
      },
      {
        title: "See how we run Notion @ FUTMINNA",
        source: "Notion @ FUTMINNA",
        description:
          "Our public community page: member registration, collaboration requests, events and wins, all in Notion.",
        url: COMMUNITY_PAGE,
        cost: "Free",
      },
    ],
  },
  {
    audience: "Product managers",
    blurb: "Roadmaps, product requirements and decisions, kept where the team can see them.",
    templates: [
      {
        title: "Product manager templates",
        source: "Notioninja collection",
        description:
          "A checked set that includes a free product requirements doc, a decision log, a product vision and a launch checklist.",
        url: "https://www.notioninja.com/product-managers-notion-templates",
        cost: "Free",
      },
      {
        title: "Product Team in-a-Box",
        source: "Notion",
        description:
          "Notion's own product team setup, covering the full run of product development work.",
        url: TEAM_IN_A_BOX,
        cost: "Free",
      },
    ],
  },
  {
    audience: "Designers",
    blurb: "Manage design projects and present your work well.",
    templates: [
      {
        title: "Design Team in-a-Box",
        source: "Notion",
        description:
          "A central home for design projects, from brief to delivery.",
        url: TEAM_IN_A_BOX,
        cost: "Free",
      },
      {
        title: "Thomas Frank's template library",
        source: "Thomas Frank",
        description:
          "Clean, well made free templates for tasks, notes, habits and content work.",
        url: "https://thomasjfrank.com/templates/",
        cost: "Free",
      },
    ],
  },
  {
    audience: "Automation",
    blurb: "Templates and lessons that put your workspace on autopilot.",
    templates: [
      {
        title: "Notion Academy: Advanced Path",
        source: "Notion (official)",
        description:
          "The Academy path that covers automating work and workspace architecture.",
        url: ACADEMY,
        cost: "Free",
      },
      {
        title: "Notion Fundamentals: automation lessons",
        source: "Thomas Frank",
        description:
          "The later lessons cover recurring tasks, buttons and the Notion API in plain steps.",
        url: "https://thomasjfrank.com/fundamentals/",
        cost: "Free",
      },
      {
        title: "Our own automation demos",
        source: "Notion @ FUTMINNA",
        description:
          "Working examples from our workshop: trackers and hubs that update themselves.",
        url: OUR_DEMOS,
        cost: "Free",
      },
    ],
  },
];
