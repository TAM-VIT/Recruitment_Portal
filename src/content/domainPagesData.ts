import { pageNo } from "@/lib/pages";
import { Domain } from "@/lib/client";

export interface DomainPageData {
  pageNumber: number;
  domainCode: Domain;
  mastheadLabel: string;
  headline: string;
  deck: string;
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
    mastheadLabel: "EDITORIAL & DISPATCHES DESK",
    headline: "THE WRITTEN VOICE OF THE CLUB",
    deck: "From official institutional declarations and circulars to tech blogs, newsletters, micro-copy, and annual reports.",
    image: "/images/editorial-1.png",
    imageWidth: "22cqw",
    caption: "From rough drafts to published ink: Maintaining editorial precision and voice across the entire club",
    skillsBoxHeader: "✦ KEY RESPONSIBILITIES ✦",
    skills: [
      "Official Releases: Circulars, event invites & formal correspondence",
      "Publications: Periodic newsletters, tech blogs & the annual report",
      "Interactive Columns: Weekly tech trivia & thematic literary segments",
      "Micro-Copy: Polishing website text, poster headings & social captions",
      "Editorial Quality: Diligent proofreading, fact-checking & copy-editing",
    ],
    dropcap: "E",
    col1_p1: "very word carries a purpose, and every story leaves an impression. The Editorial Desk is where ideas take shape, perspectives find expression and the happenings of TAM become stories worth telling.",
    col2_p1: "Through thoughtful writing and meticulous editing, we create a lasting record of the people, ideas and initiatives that define our community.",
    quoteStrip: "✦ WORDS SHAPE PERCEPTION: WE SAFEGUARD CLARITY, TONE, AND FACTUAL TRUTH ✦",
    wantedHeadline: "WANTED: EDITORS, COPYWRITERS & CHRONICLERS",
    wantedTagline: "Bring sample essays, articles, or previous editorial drafts. Attention to detail and a passion for clear writing come first.",
    footerCentre: "EDITORIAL & DISPATCHES DESK",
    topLeft: "EDITORIAL & DISPATCHES DESK",
    name: "EDITORIAL",
    p1: "very word carries a purpose, and every story leaves an impression. The Editorial Desk is where ideas take shape, perspectives find expression and the happenings of TAM become stories worth telling.",
    p2: "Through thoughtful writing and meticulous editing, we create a lasting record of the people, ideas and initiatives that define our community.",
  },
  {
    pageNumber: pageNo("design"),
    domainCode: "DESIGN",
    mastheadLabel: "SECTION: DESIGN & VISUAL MEDIA",
    headline: "CRAFTING OUR COMPLETE VISUAL IDENTITY",
    deck: "From digital feeds, posters, and short-form reels to immersive event decor, expo stalls, and official club merchandise.",
    image: "/images/design-2.png",
    imageWidth: "22cqw",
    caption: "From vector boards to spatial setups: Giving shape, texture, and character to everything the club presents.",
    skillsBoxHeader: "✦ WHAT WE SHAPE ✦",
    skills: [
      "Overall Identity: Color palettes, typographic balance & brand standards",
      "Graphic Design: Standout event posters, digital notices & collaterals",
      "Social Media Content: High-engagement carousels, layouts & dynamic reels",
      "Physical & Spatial: Stage backdrops, themed props & room ambiance",
      "Expos & Stalls: Interactive booth setups, banners & exhibition decor",
      "Official Merch: Badges, hoodies, stickers, lanyards & collectibles",
    ],
    dropcap: "E",
    col1_p1: "very visual has a purpose, and every experience begins with an idea. The design domain is responsible for shaping how TAM communicates, connects and presents itself across digital and physical spaces.",
    col1_p2: "From developing visual identities and designing communication materials to crafting immersive event environments, we transform concepts into meaningful visual experiences. We believe design goes beyond aesthetics — it is about problem-solving, storytelling, experimentation and creating visual systems that leave a lasting impression.",
    col2_p1: "Our work extends beyond the screen. Through spatial design, installations, event environments and merchandise, we bring ideas into the physical world. Whether it’s a digital design or an entire event experience, we strive to make every creation purposeful, distinctive and memorable.",
    quoteStrip: "✦ FROM DIGITAL PIXELS TO PHYSICAL STAGES: WE DEFINE HOW THE CAMPUS SEES TAM ✦",
    wantedHeadline: "WANTED: GRAPHIC, MOTION & SPATIAL DESIGNERS",
    wantedTagline: "Bring your posters, UI concepts, reel edits, or physical craft projects. Creativity and attention to detail come first.",
    footerCentre: "DESIGN & CREATIVE STUDIO",
    topLeft: "SECTION: DESIGN & VISUAL MEDIA",
    name: "DESIGN",
    p1: "very visual has a purpose, and every experience begins with an idea. The design domain is responsible for shaping how TAM communicates, connects and presents itself across digital and physical spaces.",
    p2: "Our work extends beyond the screen. Through spatial design, installations, event environments and merchandise, we bring ideas into the physical world. Whether it’s a digital design or an entire event experience, we strive to make every creation purposeful, distinctive and memorable.",
  },
  {
    pageNumber: pageNo("marketing"),
    domainCode: "MARKETING",
    mastheadLabel: "SECTION: MARKETING & OUTREACH",
    headline: "CONNECTING THE CLUB TO CAMPUS",
    deck: "From viral trends, short-form reels, and campaign rollouts to on-ground event coverage and behind-the-scenes stories.",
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
    col2_p1: "From brainstorming fresh ideas and producing engaging reels to managing social media, capturing event highlights and exploring digital trends, the team shapes how TAM is seen and experienced. Working alongside other teams, Marketing & Outreach transforms ideas into compelling content, extends the reach of events beyond the venue and keeps students connected with everything happening at TAM.",
    quoteStrip: "✦ GREAT INITIATIVES DESERVE AN AUDIENCE: WE BRING STORIES TO THE FEED ✦",
    wantedHeadline: "WANTED: CONTENT CREATORS, FILMMAKERS & CAMPAIGN LEADS",
    wantedTagline: "Bring your reel concepts, video edits, social pages, or outreach ideas. A sharp creative instinct matters most.",
    footerCentre: "MEDIA & COMMUNICATIONS DESK",
    topLeft: "SECTION: MARKETING & OUTREACH",
    name: "MARKETING",
    p1: "very club has a story to tell, and Marketing & Outreach plays a key role in how that story reaches its audience. At TAM, the team brings together content creation, visual storytelling, promotional strategy and event coverage to build a strong connection between the club and its campus community.",
    p2: "From brainstorming fresh ideas and producing engaging reels to managing social media, capturing event highlights and exploring digital trends, the team shapes how TAM is seen and experienced. Working alongside other teams, Marketing & Outreach transforms ideas into compelling content, extends the reach of events beyond the venue and keeps students connected with everything happening at TAM.",
  },
  {
    pageNumber: pageNo("research"),
    domainCode: "R_AND_D",
    mastheadLabel: "SECTION: RESEARCH & DEVELOPMENT",
    headline: "DEEP CONCEPTS, PRACTICAL INQUIRY",
    deck: "Bridging core machine intelligence with disciplines across campus—from published papers to weekly open debates.",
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
    col1_p1: "rtificial intelligence is not just a software discipline—it is a foundational method for solving physical, biological, and industrial problems. At TAM’s Research & Development wing, students from Mechanical, ECE, Chemical, Biotech, and Computer Science work side by side to pair domain expertise with machine learning. Whether analyzing medical scans, modeling fluid flows or optimizing chemical processes, we look past surface-level code to understand how models actually learn.",
    col2_p1: "Each year, our research cycle moves members from initial questions to published work. We start with paper discussions, open debates, and mathematical foundations before forming mentored research teams. From literature review and experimental design to manuscript writing, every cohort works toward rigorous papers for conferences and peer-reviewed journals.",
    quoteStrip: "✦ NO DISCIPLINE IS OFF-LIMITS: WE TURN INTELLECTUAL CURIOSITY INTO PEER-REVIEWED FACT ✦",
    wantedHeadline: "WANTED: RESEARCHERS & PROBLEM SOLVERS",
    wantedTagline: "Open to all engineering branches. Bring your curiosity, favorite research questions, or papers you’ve read.",
    footerCentre: "RESEARCH & EXPERIMENTATION LAB",
    topLeft: "LABORATORY OF INQUIRY",
    name: "RESEARCH",
    p1: "rtificial intelligence is not just a software discipline—it is a foundational method for solving physical, biological, and industrial problems. At TAM’s Research & Development wing, students from Mechanical, ECE, Chemical, Biotech, and Computer Science work side by side to pair domain expertise with machine learning. Whether analyzing medical scans, modeling fluid flows or optimizing chemical processes, we look past surface-level code to understand how models actually learn.",
    p2: "Each year, our research cycle moves members from initial questions to published work. We start with paper discussions, open debates, and mathematical foundations before forming mentored research teams. From literature review and experimental design to manuscript writing, every cohort works toward rigorous papers for conferences and peer-reviewed journals.",
  },
  {
    pageNumber: pageNo("management"),
    domainCode: "MANAGEMENT",
    mastheadLabel: "SECTION: MANAGEMENT & OPERATIONS",
    headline: "THE ENGINES OF EXECUTION",
    deck: "Directing campus-scale logistics, orchestrating premier symposia, and maintaining institutional momentum with steadfast composure.",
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
    quoteStrip: "✦ MASTER LOGISTICS, AND AMBITIOUS INVENTIONS TRANSLATE INTO UNSTOPPABLE MOMENTUM ✦",
    wantedHeadline: "WANTED: ORGANISERS & OPERATIONS MANAGERS",
    wantedTagline: "Run campus-scale events, lead teams, and keep the club moving. Composure and structured thinking come first.",
    footerCentre: "OPERATIONS DESK",
    topLeft: "SECTION: MANAGEMENT & OPERATIONS",
    name: "MANAGEMENT",
    p1: "very TAM event starts as an idea in a group chat. Management turns it into a day that actually happens. We book the hall, plan the schedule, track the budget, look after the speakers and make sure every volunteer knows their job.",
    p2: "When the mic dies five minutes before start, we're the ones who fix it. You don't need to code to join us. You need to care that things get done, and done properly.",
  },
  {
    pageNumber: pageNo("tech"),
    domainCode: "TECHNICAL",
    mastheadLabel: "SECTION: TECH & APPLIED PROJECTS",
    headline: "BUILDING, INTEGRATING & DEPLOYING TECH",
    deck: "From collaborative club builds and cross-domain integration to tech expos, external competitions, and open technical debates.",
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
    col1_p1: "ngineering at TAM goes beyond writing code; it's about building practical solutions through collaboration and interdisciplinary innovation. From developing web platforms and interactive applications to creating tools that make AI accessible, the Technical & Projects division transforms ideas into functional products while bringing technology into every domain of the club.",
    col2_p1: "At TAM, we encourage curiosity, critical thinking and hands-on innovation through tech discussions, exploring emerging tools, hackathons and live demonstrations. Whether it's building real-world projects, representing the club at competitions or exploring the future of technology, we provide a space to learn, create and grow together.",
    quoteStrip: "✦ WRITE SOLID CODE. EXPAND EVERY DOMAIN. PROVE IT ON THE EXPO FLOOR. ✦",
    wantedHeadline: "WANTED: SOFTWARE ENGINEERS, TINKERERS & TECH DELEGATES",
    wantedTagline: "Bring your repositories, game builds, web prototypes, or passion for new frameworks. Practical curiosity comes first.",
    footerCentre: "ENGINEERING DIVISION",
    topLeft: "SECTION: TECH & APPLIED PROJECTS",
    name: "TECHNICAL",
    p1: "ngineering at TAM goes beyond writing code; it's about building practical solutions through collaboration and interdisciplinary innovation. From developing web platforms and interactive applications to creating tools that make AI accessible, the Technical & Projects division transforms ideas into functional products while bringing technology into every domain of the club.",
    p2: "At TAM, we encourage curiosity, critical thinking and hands-on innovation through tech discussions, exploring emerging tools, hackathons and live demonstrations. Whether it's building real-world projects, representing the club at competitions or exploring the future of technology, we provide a space to learn, create and grow together.",
  },
];

export const THANK_YOU_DATA = {
  topLeft: "THE TAM TIMES",
  topCenter: "FINAL EDITION NOTICE",
  kicker: "A NOTE FROM THE EDITORS",
  headline: "THANK YOU FOR READING",
  deck: "Whether you are applying today or just browsing the pages, we are glad you stopped by.",
  image: "/images/marketing-2.png",
  caption: "Everyone who reads, asks, builds, or simply shows up makes this club what it is.",
  dropcap: "E",
  p1: "ngineering at TAM goes beyond writing code; it's about building practical solutions through collaboration and interdisciplinary innovation. From developing web platforms and interactive applications to creating tools that make AI accessible, the Technical & Projects division transforms ideas into functional products while bringing technology into every domain of the club.",
  p2: "At TAM, we encourage curiosity, critical thinking and hands-on innovation through tech discussions, exploring emerging tools, hackathons and live demonstrations. Whether it's building real-world projects, representing the club at competitions or exploring the future of technology, we provide a space to learn, create and grow together.",
  signOff: "— The Editors, The AI & ML Club, VIT Vellore",
  quoteStrip: "✦ IT’S A PLACE FOR EVERYONE TO LEARN ✦",
  footerCentre: "THE AI & ML CLUB · VIT VELLORE",
};
