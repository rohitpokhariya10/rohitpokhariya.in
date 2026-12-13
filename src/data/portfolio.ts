/**
 * Single source of truth for every public fact on the site.
 * Values come from Rohit's résumé (CLAUDE.md §3). Do not add invented
 * clients, metrics, ratings, testimonials or availability claims.
 */

export type LinkStatus = "verified" | "inconclusive" | "unreachable";

export interface ExternalLink {
  url: string;
  /** Result of the last public read-only visit (see docs/seo-audit.md). */
  status: LinkStatus;
  checked: string;
}

export interface Profile {
  brand: string;
  name: string;
  title: string;
  rotatingTitles: readonly string[];
  location: string;
  timezone: string;
  origin: string;
  email: string;
  github: ExternalLink & { username: string };
  linkedin: ExternalLink;
  leetcode: ExternalLink;
  certificate: ExternalLink;
  /** "/resume.pdf" when the approved PDF ships in public/, otherwise the printable "/resume" page. */
  resumePath: string;
  resumeIsPdf: boolean;
  about: readonly string[];
  closingLine: string;
}

export type ProjectCategory = "Frontend" | "Backend" | "Fullstack";

export interface Project {
  slug: string;
  title: string;
  subtitle: string;
  period: string;
  /** ISO year-month used for sorting and schema. */
  dateStart: string;
  dateEnd?: string;
  year: string;
  categories: readonly ProjectCategory[];
  featured: boolean;
  chips: readonly string[];
  stack: readonly string[];
  card: string;
  /** Detail sections rendered on /projects/[slug] and in the modal. */
  problem: string;
  implementation: readonly string[];
  evidence: readonly string[];
  role: string;
  demo: ExternalLink;
  source: ExternalLink & { owner: string };
  image?: { src: string; width: number; height: number; alt: string; kind: "screenshot" };
  seo: { title: string; description: string };
}

export interface Role {
  title: string;
  company: string;
  period: string;
  start: string;
  end?: string;
  location: string;
  bullets: readonly string[];
}

export interface Education {
  school: string;
  degree: string;
  period: string;
  location: string;
}

export interface Achievement {
  text: string;
  link?: { label: string; href: string };
}

export interface SkillGroup {
  name: string;
  icon: "code" | "layout" | "server" | "database" | "cloud" | "flask" | "cpu";
  skills: readonly string[];
}

export interface Experiment {
  slug: string;
  title: string;
  description: string;
  category: "interactive" | "physics" | "typography" | "utility";
  href: string;
}

const CHECKED = "2026-12-13";

export const profile: Profile = {
  brand: "Rohit",
  name: "Rohit Singh Pokhariya",
  title: "Full Stack Developer",
  rotatingTitles: ["Full Stack Developer", "MERN Stack Developer", "Next.js Developer"],
  location: "Noida, India",
  timezone: "Asia/Kolkata",
  origin: "https://rohitpokhariya.in",
  email: "rohit.pokhariya123@gmail.com",
  github: {
    url: "https://github.com/rohitpokhariya10",
    username: "rohitpokhariya10",
    status: "verified",
    checked: CHECKED,
  },
  linkedin: {
    url: "https://www.linkedin.com/in/rohit-singh-pokhariya-24742a220/",
    status: "inconclusive",
    checked: CHECKED,
  },
  leetcode: { url: "https://leetcode.com/u/user8310wM/", status: "inconclusive", checked: CHECKED },
  certificate: {
    url: "https://drive.google.com/file/d/1X5Bne3eD6f1er8G6Xc5UntIx94RdHpq1/view",
    status: "verified",
    checked: CHECKED,
  },
  resumePath: process.env.NEXT_PUBLIC_RESUME_PDF ? "/resume.pdf" : "/resume",
  resumeIsPdf: Boolean(process.env.NEXT_PUBLIC_RESUME_PDF),
  about: [
    "I’m Rohit Singh Pokhariya, a full stack developer in Noida. I build web apps and SaaS products for US and international clients.",
    "I work with React, Next.js, TypeScript and Node.js, from responsive interfaces to REST APIs, authentication and database design.",
    "I graduated in computer science in 2026. My projects include a real-time auction platform and an e-learning platform deployed on AWS.",
  ],
  closingLine: "I build web apps from requirements to launch. Send a short note about what you are working on.",
};

export const projects: readonly Project[] = [
  {
    slug: "bidarena",
    title: "BidArena",
    subtitle: "Real-Time Auction Platform",
    period: "Jul 2026",
    dateStart: "2026-07",
    year: "2026",
    categories: ["Fullstack"],
    featured: true,
    chips: ["MERN", "Socket.IO", "Razorpay"],
    stack: ["MongoDB", "Express.js", "React", "Node.js", "Socket.IO", "Razorpay"],
    card: "Bidders see live updates in shared auction rooms. The server checks each bid, keeps the auction clock in sync and verifies Razorpay payments.",
    problem:
      "In a live auction, every bidder in a room has to see the same price, the same countdown and the same winner, even when connections drop or two bids land at once.",
    implementation: [
      "The MERN stack carries the product. Socket.IO gives each auction its own room, so a bid is broadcast only to the people watching that lot.",
      "The server is the authority. It validates every incoming bid against the current price and the auction state stored in MongoDB before anyone sees it.",
      "The auction clock runs on the server. Clients render the synced timer, and the lifecycle flows (timers, reconnects and winner selection) close each auction once.",
      "Reconnect recovery lets a bidder who drops out rejoin the room and receive the current state instead of a stale screen.",
      "Winner checkout goes through Razorpay, and the payment signature is verified on the server before a payment is treated as complete.",
    ],
    evidence: [
      "Résumé: real-time auction engine with Socket.IO and MongoDB, server-authoritative rooms, bid validation and live state sync.",
      "Résumé: fault-tolerant lifecycle and recovery flows (timers, reconnects, winner selection) with Razorpay server-side signature verification.",
      "Public demo and repository linked below.",
    ],
    role: "Rohit contributed to BidArena as a participant in the project. The repository belongs to Subham3008, so this page describes the engineering work rather than claiming sole ownership.",
    demo: { url: "https://bidarena-indol.vercel.app/", status: "verified", checked: CHECKED },
    source: {
      url: "https://github.com/Subham3008/bidarena",
      owner: "Subham3008",
      status: "verified",
      checked: CHECKED,
    },
    image: {
      src: "/images/projects/bidarena.webp",
      width: 1200,
      height: 750,
      alt: "BidArena public landing page with the headline “Bid with confidence as every auction unfolds.”",
      kind: "screenshot",
    },
    seo: {
      title: "BidArena real-time auction engineering",
      description:
        "How BidArena keeps live auctions in sync: Socket.IO rooms, server-side bid validation, MongoDB state, reconnect recovery and Razorpay signature checks.",
    },
  },
  {
    slug: "studynotion",
    title: "StudyNotion",
    subtitle: "E-Learning Platform",
    period: "Mar 2025 – Aug 2025",
    dateStart: "2025-03",
    dateEnd: "2025-08",
    year: "2025",
    categories: ["Fullstack"],
    featured: true,
    chips: ["MERN", "Docker", "AWS"],
    stack: ["MongoDB", "Express.js", "React", "Node.js", "JWT", "Docker", "AWS ECS Fargate", "GitHub Actions"],
    card: "Students enrol in courses, instructors manage content and admins manage access. JWT and role checks protect each workflow.",
    problem:
      "An e-learning platform serves three kinds of users with different rights, and it has to stay fast as the course catalogue grows and safe once it is running in the cloud.",
    implementation: [
      "A three-role RBAC system (Student, Instructor, Admin) sits behind JWT authentication, with role-protected REST APIs for courses, enrolment and learning access.",
      "The MongoDB data layer uses 12 models and 50 indexes, with cursor-based pagination to keep catalogue queries quick.",
      "The app ships as Docker images pushed to Amazon ECR and runs on AWS ECS Fargate over HTTPS, with IAM roles and AWS Secrets Manager for configuration.",
      "A GitHub Actions CI/CD pipeline runs 18 automated tests covering the authentication and course workflows.",
    ],
    evidence: [
      "Résumé: 3-role RBAC with JWT authentication and role-protected REST APIs.",
      "Résumé: 12 models, 50 indexes and cursor-based pagination.",
      "Résumé: AWS ECS Fargate and ECR with Docker, HTTPS, IAM and Secrets Manager; 18 automated tests in GitHub Actions.",
    ],
    role: "Rohit built StudyNotion; the source lives on his GitHub account.",
    demo: {
      url: "https://st-307db269c2004a69be327bee52c92e1f.ecs.ap-south-1.on.aws/",
      status: "unreachable",
      checked: CHECKED,
    },
    source: {
      url: "https://github.com/rohitpokhariya10/StudyNotion",
      owner: "rohitpokhariya10",
      status: "verified",
      checked: CHECKED,
    },
    seo: {
      title: "StudyNotion AWS e-learning platform",
      description:
        "StudyNotion is a MERN e-learning platform with role-based access, 12 MongoDB models and 50 indexes, deployed on AWS ECS Fargate with 18 CI tests.",
    },
  },
];

export const roles: readonly Role[] = [
  {
    title: "VA – Website Developer (Full Stack)",
    company: "Head Field Solutions Pvt. Ltd.",
    period: "Nov 2026 – Present",
    start: "2026-11",
    location: "Noida, Uttar Pradesh",
    bullets: [
      "Build web apps, SaaS products and business software for US and international clients using React, Next.js and Node.js.",
      "Translate client workflows into responsive interfaces, REST APIs and database models.",
      "Test, debug and deploy releases from requirements through launch.",
    ],
  },
  {
    title: "Full Stack Developer Intern",
    company: "FreshFolks Private Limited",
    period: "Sep 2026 – Nov 2026",
    start: "2026-09",
    end: "2026-11",
    location: "India",
    bullets: [
      "Delivered an internal creative workflow platform for a fintech enterprise with the co-founder and client team.",
      "Built the interface, REST APIs and database modules for creating and managing digital creatives.",
      "Tested APIs and libraries through prototypes before integrating them into production.",
    ],
  },
];

export const education: Education = {
  school: "Graphic Era Hill University",
  degree: "B.Tech in Computer Science and Engineering",
  period: "Aug 2022 – Jun 2026",
  location: "Dehradun, Uttarakhand",
};

export const achievements: readonly Achievement[] = [
  {
    text: "Solved 120+ data structures and algorithms problems on LeetCode.",
    link: { label: "LeetCode profile", href: "https://leetcode.com/u/user8310wM/" },
  },
  { text: "Taught coding and web development fundamentals to 100+ students worldwide at BrightChamps." },
  {
    text: "Completed Build with Codex by OpenAI & GeeksforGeeks and built a project with OpenAI Codex.",
    link: {
      label: "View certificate",
      href: "https://drive.google.com/file/d/1X5Bne3eD6f1er8G6Xc5UntIx94RdHpq1/view",
    },
  },
];

export const skillGroups: readonly SkillGroup[] = [
  { name: "Languages", icon: "code", skills: ["JavaScript (ES6+)", "TypeScript", "SQL", "C++", "HTML5", "CSS3"] },
  {
    name: "Frontend",
    icon: "layout",
    skills: ["React.js", "Next.js", "Redux Toolkit", "Tailwind CSS", "SCSS", "Responsive Design"],
  },
  {
    name: "Backend",
    icon: "server",
    skills: ["Node.js", "Express.js", "REST APIs", "JWT", "OAuth 2.0", "RBAC", "WebSockets", "Socket.IO", "Razorpay"],
  },
  { name: "Databases", icon: "database", skills: ["MongoDB", "Mongoose", "PostgreSQL", "Prisma ORM", "Redis"] },
  {
    name: "DevOps & Cloud",
    icon: "cloud",
    skills: ["AWS (ECS Fargate, ECR, IAM, Secrets Manager)", "Docker", "CI/CD", "GitHub Actions", "Vercel"],
  },
  { name: "Testing & Tools", icon: "flask", skills: ["Jest", "Vitest", "Postman", "Git", "GitHub", "npm"] },
  {
    name: "Core CS",
    icon: "cpu",
    skills: ["Data Structures & Algorithms", "DBMS", "OOP", "Operating Systems", "Computer Networks"],
  },
];

export const experiments: readonly Experiment[] = [
  {
    slug: "memory-box",
    title: "Memory Box",
    description: "Project milestones swinging on a string",
    category: "interactive",
    href: "/experiments/memory-box",
  },
  {
    slug: "vending-machine",
    title: "Vending Machine",
    description: "Pick a skill and dispense a tile",
    category: "interactive",
    href: "/experiments/vending-machine",
  },
  { slug: "404", title: "404", description: "A sign you can drag around", category: "physics", href: "/experiments/404" },
  {
    slug: "rohit-type-motion",
    title: "Rohit Type Motion",
    description: "A name that reacts to you",
    category: "typography",
    href: "/experiments/rohit-type-motion",
  },
  {
    slug: "crowd",
    title: "The Crowd",
    description: "Hundreds of walkers form faces and words",
    category: "interactive",
    href: "/experiments/crowd",
  },
  {
    slug: "year-complete",
    title: "Year Complete",
    description: "How much of the year is already done",
    category: "utility",
    href: "/experiments/year-complete",
  },
];

export const homeSections = [
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "github", label: "GitHub" },
] as const;

export const navLinks = [
  { label: "Projects", href: "/projects" },
  { label: "Experiments", href: "/experiments" },
  { label: "Experience", href: "/experience" },
  { label: "Contact", href: "/contact" },
] as const;

export const projectTabs = ["All", "Frontend", "Backend", "Fullstack"] as const;
export type ProjectTab = (typeof projectTabs)[number];
