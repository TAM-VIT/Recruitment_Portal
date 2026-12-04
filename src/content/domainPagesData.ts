import { pageNo } from "@/lib/pages";
import { Domain } from "@/lib/client";

export interface DomainPageData {
  pageNumber: number;
  domainCode: Domain;
  mastheadLabel: string;
  headline: string;
  image: string;
  imageWidth: string;
  caption: string;
  skillsBoxHeader: string;
  skills: string[];
  dropcap: string;
  col1_p1: string;
  col1_p2?: string;
  col2_p1: string;
  col2_p2?: string;
  quoteStrip: string;
  wantedHeadline: string;
  wantedTagline: string;
  footerCentre: string;
  // Compatibility fields
  topLeft?: string;
  name?: string;
  p1?: string;
  p2?: string;
  posterHeadline?: string;
  posterBlurb?: string;
}

export const DOMAIN_PAGES_DATA: DomainPageData[] = [
  {
    pageNumber: pageNo("editorial"),
    domainCode: "EDITORIAL",
    mastheadLabel: "EDITORIAL ENCLAVE",
    headline: "EDITORIAL",
    image: "/images/editorial-1.png",
    imageWidth: "22cqw",
    caption: "From rough drafts to published ink: Maintaining editorial precision and voice across the entire club",
    skillsBoxHeader: "✦ KEY RESPONSIBILITIES ✦",
    skills: [
      "Official Releases: Circulars, event invites & formal correspondence",
      "Publications: Newsletters, creative write-ups, tech blogs and annual reports",
      "Content Curation: Exploring emerging trends, relevant topics and stories for publication",
      "Interactive Columns: Regular tech trivia, opinion pieces, thematic features and creative segments",
      "Member Contributions: Collecting, reviewing and refining submissions from the TAM community",
      "Editorial Quality: Proofreading, fact-checking and copy-editing to maintain clarity, consistency and accuracy",
    ],
    dropcap: "E",
    col1_p1: "very word carries a purpose, and every story leaves an impression. The Editorial Desk is where ideas take shape, perspectives find expression and the happenings of TAM become stories worth telling.",
    col2_p1: "Through thoughtful writing and meticulous editing, we create a lasting record of the people, ideas and initiatives that define our community.",
    quoteStrip: "✦ WORDS SHAPE PERCEPTION: WE SAFEGUARD CLARITY, TONE, AND FACTUAL TRUTH ✦",
    wantedHeadline: "WANTED: WRITERS, THINKERS & STORYTELLERS",
    wantedTagline: "Bring your ideas, perspectives and creativity. A passion for words matters more than perfect prose.",
    footerCentre: "EDITORIAL & DISPATCHES DESK",
    topLeft: "EDITORIAL & DISPATCHES DESK",
    name: "EDITORIAL",
    p1: "very word carries a purpose, and every story leaves an impression. The Editorial Desk is where ideas take shape, perspectives find expression and the happenings of TAM become stories worth telling.",
    p2: "Through thoughtful writing and meticulous editing, we create a lasting record of the people, ideas and initiatives that define our community.",
  },
  {
    pageNumber: pageNo("design"),
    domainCode: "DESIGN",
    mastheadLabel: "CRAFTING OUR COMPLETE VISUAL IDENTITY",
    headline: "DESIGN",
    image: "/images/design-2.png",
    imageWidth: "22cqw",
    caption: "From graphic design to video editing and spatial experiences, we’re looking for people who think creatively, experiment fearlessly and turn ideas into visuals.",
    skillsBoxHeader: "✦ WHAT WE SHAPE ✦",
    skills: [
      "Graphic Design: Posters, promotional creatives, & digital publications",
      "Social Media Design: Engaging carousels, Instagram layouts, stories & campaign creatives",
      "Video and Motion: Promotional reels, event teasers, recap videos & cinematic edits",
      "Event and Spatial Design: Themed props, expo and exhibition installations & immersive event setups",
      "Merchandise: Custom apparel, badges & club collectibles",
    ],
    dropcap: "E",
    col1_p1: "very visual has a purpose, and every experience begins with an idea. The design domain is responsible for shaping how TAM communicates, connects and presents itself across digital and physical spaces.",
    col2_p1: "From developing visual identities and designing communication materials to crafting immersive event environments, we transform concepts into meaningful visual experiences. ",
    quoteStrip: "✦ FROM DIGITAL PIXELS TO PHYSICAL STAGES: WE DEFINE HOW THE CAMPUS SEES TAM ✦",
    wantedHeadline: "WANTED: VISUAL THINKERS, CREATIVE MINDS & DESIGNERS ",
    wantedTagline: "Your creativity and willingness to learn matters more than the tools you know. Bring your curiosity, concepts and willingness to create.",
    footerCentre: "DESIGN & CREATIVE STUDIO",
    topLeft: "DESIGN & CREATIVITY",
    name: "DESIGN",
    p1: "very visual has a purpose, and every experience begins with an idea. The design domain is responsible for shaping how TAM communicates, connects and presents itself across digital and physical spaces.",
    p2: "From developing visual identities and designing communication materials to crafting immersive event environments, we transform concepts into meaningful visual experiences.",
  },
  {
    pageNumber: pageNo("marketing"),
    domainCode: "MARKETING",
    mastheadLabel: "CONNECTING THE CLUB TO CAMPUS",
    headline: "MARKETING",
    image: "/images/marketing-1.png",
    imageWidth: "22cqw",
    caption: "Behind the lens and on the feed: Planning campaigns, capturing event energy, and keeping the campus hooked.",
    skillsBoxHeader: "✦ WHAT WE EXECUTE ✦",
    skills: [
      "Social Channels: Engaging feed posts, interactive stories & announcements",
      "Video Production: Filming, directing & editing dynamic reels",
      "Campaign Strategy: Rollouts for hackathons, workshops & recruitments",
      "Event Coverage: Photography, live updates & behind-the-scenes footage",
      "Trend Adaptation: Tapping campus culture & digital trends for tech",
      "Creative Synergy: Teaming with Design & Editorial for cohesive rollouts",
    ],
    dropcap: "E",
    col1_p1: "very club has a story to tell, and Marketing & Outreach plays a key role in how that story reaches its audience. At TAM, the team brings together content creation, visual storytelling, promotional strategy and event coverage to build a strong connection between the club and its campus community.",
    col2_p1: "From brainstorming fresh ideas and producing engaging reels to managing social media, capturing event highlights and exploring digital trends, the team shapes how TAM is seen and experienced. ",
    quoteStrip: "✦ GREAT INITIATIVES DESERVE AN AUDIENCE: WE BRING STORIES TO THE FEED ✦",
    wantedHeadline: "WANTED: SOCIAL MEDIA, VIDEO & MARKETING CONTRIBUTORS",
    wantedTagline: "Bring your reel concepts, video edits, social pages, or outreach ideas. A sharp creative instinct matters most.",
    footerCentre: "MEDIA & COMMUNICATIONS DESK",
    topLeft: "MARKETING & OUTREACH",
    name: "MARKETING",
    p1: "very club has a story to tell, and Marketing & Outreach plays a key role in how that story reaches its audience. At TAM, the team brings together content creation, visual storytelling, promotional strategy and event coverage to build a strong connection between the club and its campus community.",
    p2: "From brainstorming fresh ideas and producing engaging reels to managing social media, capturing event highlights and exploring digital trends, the team shapes how TAM is seen and experienced.",
  },
  {
    pageNumber: pageNo("research"),
    domainCode: "R_AND_D",
    mastheadLabel: "AI BEYOND COMPUTER SCIENCE",
    headline: "RESEARCH & DEVELOPMENT",
    image: "/images/research-4.png",
    imageWidth: "22cqw",
    caption: "Beyond the surface: Dissecting new model breakthroughs, paper drafts, and interdisciplinary data.",
    skillsBoxHeader: "✦ WHAT WE PURSUE ✦",
    skills: [
      "Interdisciplinary ML: Applying AI across CSE, ECE, Mech & beyond",
      "The Publication Cycle: Literature review, methodology & journal writing",
      "Trend Tracking: Monitoring cutting-edge models, repos & papers",
      "Weekly Circles: Paper discussions, video breakdowns & open debates",
      "Mathematical Foundations: Architectures, loss curves & benchmarks",
    ],
    dropcap: "A",
    col1_p1: "rtificial intelligence is not just a software discipline—it is a foundational method for solving physical, biological, and industrial problems. At TAM’s Research & Development wing, students from Mechanical, ECE, Chemical, Biotech, and Computer Science work side by side to pair domain expertise with machine learning. ",
    col2_p1: "From literature review and experimental design to manuscript writing, every cohort works toward rigorous papers for conferences and peer-reviewed journals.",
    quoteStrip: "✦ NO DISCIPLINE IS OFF-LIMITS: WE TURN INTELLECTUAL CURIOSITY INTO PEER-REVIEWED FACT ✦",
    wantedHeadline: "WANTED: RESEARCHERS & PROBLEM SOLVERS",
    wantedTagline: "Open to all engineering branches. Bring your curiosity, favorite research questions, or papers you’ve read.",
    footerCentre: "RESEARCH & EXPERIMENTATION LAB",
    topLeft: "LABORATORY OF INQUIRY",
    name: "RESEARCH",
    p1: "rtificial intelligence is not just a software discipline—it is a foundational method for solving physical, biological, and industrial problems. At TAM’s Research & Development wing, students from Mechanical, ECE, Chemical, Biotech, and Computer Science work side by side to pair domain expertise with machine learning.",
    p2: "From literature review and experimental design to manuscript writing, every cohort works toward rigorous papers for conferences and peer-reviewed journals.",
  },
  {
    pageNumber: pageNo("management"),
    domainCode: "MANAGEMENT",
    mastheadLabel: "RUNNING THE SHOW",
    headline: "MANAGEMENT",
    image: "/images/management-2.png",
    imageWidth: "22cqw",
    caption: "Executive operations: precision planning, venue coordination, and steadfast timelines.",
    skillsBoxHeader: "✦ WHAT WE ORCHESTRATE ✦",
    skills: [
      "Event Production: Campus-scale hackathons, symposia & tech summits",
      "Venue Logistics: Space coordination, AV staging & crowd navigation",
      "Financial Stewardship: Budget tracking, procurement & sponsor grants",
      "Timeline Discipline: Milestone schedules & strict ground execution",
      "Crisis Management: Rapid problem-solving & calm triage under pressure",
      "Cross-Cadre Synergy: Aligning technical, design & outreach teams",
    ],
    dropcap: "E",
    col1_p1: "very TAM event starts as an idea in a group chat. Management turns it into a day that actually happens. We book the hall, plan the schedule, track the budget, look after the speakers and make sure every volunteer knows their job.",
    col2_p1: "When the mic dies five minutes before start, we're the ones who fix it. You don't need to code to join us. You need to care that things get done, and done properly.",
    quoteStrip: "✦ BIG IDEAS NEED A PLAN: WE MAKE SURE THEY HAPPEN ✦",
    wantedHeadline: "WANTED: ORGANISERS & OPERATIONS MANAGERS",
    wantedTagline: "Run campus-scale events, lead teams, and keep the club moving. Composure and structured thinking come first.",
    footerCentre: "OPERATIONS DESK",
    topLeft: "MANAGEMENT & OPERATIONS",
    name: "MANAGEMENT",
    p1: "very TAM event starts as an idea in a group chat. Management turns it into a day that actually happens. We book the hall, plan the schedule, track the budget, look after the speakers and make sure every volunteer knows their job.",
    p2: "When the mic dies five minutes before start, we're the ones who fix it. You don't need to code to join us. You need to care that things get done, and done properly.",
  },
  {
    pageNumber: pageNo("tech"),
    domainCode: "TECHNICAL",
    mastheadLabel: "BUILDING, INTEGRATING & DEPLOYING TECH",
    headline: "TECHNICAL",
    image: "/images/tech-3.png",
    imageWidth: "22cqw",
    caption: "From local terminals to live show floors: Engineering tools, sharing ideas, and representing the club's code in public.",
    skillsBoxHeader: "✦ WHAT WE PURSUE ✦",
    skills: [
      "Collaborative Builds: Shipping flagship web apps, tools & internal systems",
      "Cross-Domain Integration: Embedding tech into design, editorial & management",
      "External Representation: Competitive hackathons, tech summits & symposiums",
      "Expos & Showcases: Live interactive booths, demos & hardware-software setups",
      "Modern Stacks & AI: Web dev, game engines, daily-use tools & accessible AI",
      "Open Technical Forums: Debating new architectures, emerging stacks & trends",
    ],
    dropcap: "E",
    col1_p1: "ngineering at TAM goes beyond writing code; it's about building practical solutions through collaboration and interdisciplinary innovation. From developing web platforms and interactive applications to creating tools that make AI accessible, the Technical domain transforms ideas into functional products.",
    col2_p1: "At TAM, we encourage curiosity, critical thinking and hands-on innovation through tech discussions, exploring emerging tools, hackathons and live demonstrations.",
    col2_p2: "THE PROJECT CYCLE is an initiative designed to help teams learn fundamental concepts and explore the latest advancements in AI, while providing them with an opportunity to apply their knowledge through hands-on project development.",

    quoteStrip: "✦ THINK BIG. BUILD BOLD. MAKE AN IMPACT. ✦",
    wantedHeadline: "WANTED: INNOVATORS, CREATORS & PROBLEM SOLVERS",
    wantedTagline: "Bring your ideas, curiosity and skills to the table. Explore new possibilities, collaborate and build something meaningful with TAM.",
    footerCentre: "ENGINEERING DIVISION",
    topLeft: "TECH & APPLIED PROJECTS",
    name: "TECHNICAL",
    p1: "ngineering at TAM goes beyond writing code; it's about building practical solutions through collaboration and interdisciplinary innovation. From developing web platforms and interactive applications to creating tools that make AI accessible, the Technical domain transforms ideas into functional products.",
    p2: "At TAM, we encourage curiosity, critical thinking and hands-on innovation through tech discussions, exploring emerging tools, hackathons and live demonstrations.",
  },
];

export const THANK_YOU_DATA = {
  topLeft: "THE TAM TIMES",
  topCenter: "FINAL EDITION NOTICE",
  kicker: "A NOTE FROM THE EDITORS",
  headline: "THANK YOU FOR READING",
  image: "/images/marketing-2.png",
  caption: "Everyone who reads, asks, builds, or simply shows up makes this club what it is.",
  dropcap: "E",
  p1: "ngineering at TAM goes beyond writing code; it's about building practical solutions through collaboration and interdisciplinary innovation. From developing web platforms and interactive applications to creating tools that make AI accessible, the Technical & Projects division transforms ideas into functional products while bringing technology into every domain of the club.",
  p2: "At TAM, we encourage curiosity, critical thinking and hands-on innovation through tech discussions, exploring emerging tools, hackathons and live demonstrations. Whether it's building real-world projects, representing the club at competitions or exploring the future of technology, we provide a space to learn, create and grow together.",
  signOff: "— The Editors, The AI & ML Club, VIT Vellore",
  quoteStrip: "✦ IT’S A PLACE FOR EVERYONE TO LEARN ✦",
  footerCentre: "THE AI & ML CLUB · VIT VELLORE",
};
