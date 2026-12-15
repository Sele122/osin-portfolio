export const disciplines = [
  {
    name: "Creative & Design",
    category: "design",
    label: "Design & branding",
    description:
      "Visual identities, graphic systems, and art direction for ideas that need a distinct voice.",
    icon: "spark",
  },
  {
    name: "Business & Growth",
    category: "business",
    label: "Business & partnerships",
    description:
      "Finding the right opportunities, asking better questions, and shaping mutually useful partnerships.",
    icon: "trend",
  },
  {
    name: "Technology & Development",
    category: "software",
    label: "Software & web",
    description:
      "Designing and building useful digital tools, with an eye on emerging technology and how it fits into real workflows.",
    icon: "code",
  },
  {
    name: "Community & Collaboration",
    category: "community",
    label: "Community & growth",
    description:
      "Helping people find each other, share what they know, and build things they couldn’t build alone.",
    icon: "nodes",
  },
] as const;

export const workCategories = [
  ...disciplines.map(({ category, label }) => ({ category, label })),
  { category: "collaboration", label: "Other collaborations" },
];

export type Project = {
  id: string;
  title: string;
  category: string;
  summary: string;
  image?: string;
  imageAlt?: string;
  artwork: string;
  background: string;
  objective: string;
  contribution: string;
  process: string;
  outcome: string;
};

export const projects: Project[] = [
  {
    id: "form-study",
    title: "Form Study",
    category: "design",
    summary: "A visual identity for an independent culture publication.",
    image: "/images/form-study.webp",
    imageAlt: "Concept magazine covers in citron, black, and off-white on a concrete floor",
    artwork: "form",
    background:
      "An imagined independent publication covering the spaces where design, culture, and everyday life overlap.",
    objective:
      "Create an identity that feels recognisable from issue to issue without locking every cover into the same composition.",
    contribution:
      "The proposed scope covers visual direction, type selection, cover design, and an editorial grid for print and digital layouts.",
    process:
      "Start with one variable motif, test it across three cover compositions, and translate the strongest direction into an interior spread and mobile reading layout.",
    outcome:
      "The example shows a cover direction. A finished publication, production tests, and reader feedback are not part of this concept.",
  },
  {
    id: "signal-desk",
    title: "Signal Desk",
    category: "software",
    summary: "A quieter dashboard for tracking what actually matters.",
    image: "/images/signal-desk.webp",
    imageAlt: "Concept for a dark analytics dashboard with a thin cobalt waveform",
    artwork: "signal",
    background:
      "Useful signals can get lost when a dashboard treats every metric as equally urgent.",
    objective:
      "Explore how a smaller set of signals, with room for context, might make an activity dashboard easier to read.",
    contribution:
      "The proposed scope covers product definition, interface design, and a front-end prototype using sample data.",
    process:
      "Identify the decisions the dashboard should support, group information by frequency of use, and test the hierarchy with a small set of representative charts.",
    outcome:
      "The cover represents the interface direction. No live data, deployed service, or usability findings are claimed.",
  },
  {
    id: "common-hours",
    title: "Common Hours",
    category: "community",
    summary: "A community format for people learning and making in public.",
    artwork: "common",
    background:
      "People working independently often have plenty of places to post finished work but fewer places to talk about what’s still in progress.",
    objective:
      "Design a recurring format that makes it easier for newcomers to participate and share unfinished ideas.",
    contribution:
      "The proposed scope includes the member journey, session structure, and facilitator notes.",
    process:
      "Outline a first session, write an accessible welcome sequence, and define a few feedback questions for an eventual pilot.",
    outcome:
      "A concept for a pilot, not a launched community. Attendance and retention have not been measured.",
  },
  {
    id: "open-bridge",
    title: "Open Bridge",
    category: "business",
    summary: "A partnership model for a small creative programme.",
    artwork: "bridge",
    background:
      "A hypothetical independent programme needs aligned partners without taking on commitments it can’t sustain.",
    objective:
      "Give potential collaborators a clear picture of what they can contribute and what they can expect in return.",
    contribution:
      "The proposed scope includes opportunity mapping, a partner brief, and an outreach plan.",
    process:
      "Identify complementary organisations, compare fit and effort, and write a short brief built around a time-boxed pilot.",
    outcome:
      "The example describes a partnership proposal. It does not represent signed partners, revenue, or a launched programme.",
  },
  {
    id: "field-notes",
    title: "Field Notes",
    category: "collaboration",
    summary: "A shared editorial system for a small research collective.",
    artwork: "field",
    background:
      "A fictional research group wants to turn scattered observations into notes the rest of the team can use.",
    objective:
      "Create a simple structure that respects individual writing styles and still makes the archive easy to browse.",
    contribution:
      "The proposed scope includes editorial structure, reusable note templates, and a lightweight publishing workflow.",
    process:
      "Test a small set of note formats against representative content, agree on shared tags, and outline a review process.",
    outcome:
      "A workflow concept. No live collective, completed engagement, or adoption results are implied.",
  },
];

export const experiments = [
  {
    id: "01",
    name: "Prompt Atlas",
    field: "AI exploration",
    status: "Exploring",
    description: "What changes when the same question is framed three different ways?",
    note: "A proposed small prompt library that makes it easier to compare outputs side by side and record what seems to improve clarity.",
  },
  {
    id: "02",
    name: "Quiet Queue",
    field: "Software project",
    status: "In Progress",
    description: "A local-first scratchpad for links, loose tasks, and ideas worth returning to.",
    note: "The sample prototype explores quick capture and a single review view, without notifications, accounts, or a complicated tagging system.",
  },
  {
    id: "03",
    name: "Inbox to Index",
    field: "Automation",
    status: "Exploring",
    description:
      "An experiment in moving useful notes out of messages and into a searchable index.",
    note: "The idea is to test what a small rules-based workflow can do before introducing AI, with a manual review step for anything ambiguous.",
  },
  {
    id: "04",
    name: "Orbit Study",
    field: "Personal build",
    status: "Completed",
    description: "A tiny, interactive study in repetition, rotation, and SVG geometry.",
    note: "This experiment is live on this page. Move the phase control to see how the same set of ellipses can produce a different composition.",
  },
  {
    id: "05",
    name: "Offline First",
    field: "Technology exploration",
    status: "Exploring",
    description: "An investigation into how useful a web tool can stay when its connection drops.",
    note: "The proposed study compares what can live locally, what needs to sync, and how to make that distinction understandable in the interface.",
  },
] as const;

export const contactEmail = "osingreat@gmail.com";
export const brandTagline = "Curious by nature. Building with purpose.";

export const socials = [
  { name: "LinkedIn", url: "https://www.linkedin.com/" },
  { name: "GitHub", url: "https://github.com/" },
];
