import type { CodeZoneConfig, ContactMethod, NavItem, PanelType, TileConfig } from "../types/portfolio";

export const SITE_META = {
  title: "Karan Jha | Java Backend Developer",
  description:
    "Karan Jha — Java Backend Developer building scalable backend applications with Java, Spring Boot, REST APIs and SQL.",
  githubProfileUrl: "https://github.com/karanjha000",
};

export const BRAND = {
  first: "Karan",
  last: "Jha",
};

export const RESUME_CONFIG = {
  url: "/resume.pdf",
  downloadLabel: "Download Resume",
  viewerTitle: "Karan Jha Resume",
};

export const HERO_DATA = {
  eyebrow: "// PROFILE",
  name: "Karan Jha",
  role: "Java Backend Developer",
  tagline: "Building scalable backend solutions",
  about:
    "Backend-focused CSE graduate building secure, scalable REST APIs with Java and Spring Boot — JWT auth, RBAC, and transaction management across production-ready projects. Available immediately for a Backend Developer role.",
  primaryCta: { label: "View Projects", panel: "projects" as PanelType },
  secondaryCta: { label: "View Resume", panel: "resumeview" as PanelType },
  quickStack: ["Java", "Spring Boot", "Spring Security", "PostgreSQL", "Docker"],
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Skills", panel: "skills" },
  { label: "Experience", panel: "experience" },
  { label: "Projects", panel: "projects" },
  { label: "Education", panel: "education" },
  { label: "Contact", panel: "contact" },
];

export const DASHBOARD_TILES: TileConfig[] = [
  { id: "skills", eyebrow: "01 · SKILLS", title: "Skills", defaultPreview: "Backend · DB · DevOps · Frontend" },
  { id: "experience", eyebrow: "02 · EXPERIENCE", title: "Experience", defaultPreview: "Simplifying Skills — Jul 2025–Jan 2026" },
  { id: "projects", eyebrow: "03 · PROJECTS", title: "Projects", defaultPreview: "Live from GitHub" },
  { id: "education", eyebrow: "04 · EDUCATION", title: "Education", defaultPreview: "B.Tech CSE · 2022–2026" },
  { id: "github", eyebrow: "05 · GITHUB", title: "GitHub Activity", defaultPreview: "Live data…" },
  { id: "getintouch", eyebrow: "06 · GET IN TOUCH", title: "Get in Touch", defaultPreview: "Send a message directly" },
];

export const PANEL_EYEBROWS: Record<PanelType, string> = {
  skills: "01 / SKILLS",
  experience: "02 / EXPERIENCE",
  projects: "03 / PROJECTS",
  education: "04 / EDUCATION",
  github: "05 / GITHUB",
  contact: "06 / CONTACT",
  getintouch: "06 / GET IN TOUCH",
  resumeview: "// RESUME",
};

export const CONTACT_METHODS: ContactMethod[] = [
  { label: "Email", value: "karanjhax12@gmail.com", href: "mailto:karanjhax12@gmail.com" },
  { label: "Phone", value: "+91 89598 63919", href: "tel:+918959863919" },
  { label: "LinkedIn", value: "linkedin.com/in/karanjha000", href: "https://www.linkedin.com/in/karanjha000/", external: true },
  { label: "GitHub", value: "github.com/karanjha000", href: "https://github.com/karanjha000", external: true },
];

export const PIPELINE_PATHS = [
  "M 8% 92% L 25% 92%",
  "M 25% 92% L 42% 92%",
  "M 42% 92% L 59% 92%",
  "M 59% 92% L 76% 92%",
  "M 76% 92% L 93% 92%",
];

export const CODE_ZONES: CodeZoneConfig[] = [
  {
    id: "frontend",
    className: "zone-frontend",
    label: "// frontend / App.jsx",
    snippets: [
      ["function ProjectList() {", "  const [data, setData] =", "    useState([]);", "  useEffect(() => {", "    api.get('/projects')", "      .then(setData);", "  }, []);"],
      ["<form onSubmit={handleSubmit}>", "  <input", "    value={email}", "    onChange={onChange} />", "  <button type=\"submit\">", "    Save", "  </button>", "</form>"],
    ],
  },
  {
    id: "backend",
    className: "zone-backend",
    label: "// backend / OrderController.java",
    snippets: [
      ["@RestController", "@RequestMapping(\"/api/orders\")", "public class OrderController {", "  @Autowired", "  private OrderService service;", "", "  @PostMapping", "  public Order create(", "    @Valid @RequestBody", "    OrderDto dto) {"],
      ["@Service", "public class OrderService {", "  public Order place(Dto dto) {", "    validate(dto);", "    Order o = repo.save(", "      map(dto));", "    return o;", "  }", "}"],
    ],
  },
  {
    id: "database",
    className: "zone-database",
    label: "-- database / query.sql",
    snippets: [
      ["SELECT id, name, status", "FROM users", "WHERE active = true", "ORDER BY created_at DESC;"],
      ["CREATE INDEX idx_orders_user", "  ON orders(user_id);", "", "UPDATE orders", "SET status = 'PAID'", "WHERE id = ?;"],
    ],
  },
  {
    id: "testing",
    className: "zone-testing",
    label: "// test / OrderServiceTest.java",
    snippets: [
      ["@SpringBootTest", "@AutoConfigureMockMvc", "class OrderApiTest {", "  @Test", "  void createsOrder() {", "    mockMvc.perform(post(", "      \"/api/orders\"))", "      .andExpect(status()", "        .isCreated());", "  }", "}"],
      ["@Test", "void rejectsInvalidDto() {", "  when(repo.save(any()))", "    .thenThrow(", "      new ValidationEx());", "  assertThrows(", "    ValidationEx.class,", "    () -> service.place(dto));", "}"],
    ],
  },
  {
    id: "devops",
    className: "zone-devops",
    label: "$ devops / pipeline",
    snippets: [
      ["$ git push origin main", "$ mvn test", "$ mvn package -DskipTests", "$ docker build -t app .", "$ docker push app:latest"],
      ["Running CI pipeline…", "✓ checkout", "✓ build (mvn package)", "✓ unit tests (42 passed)", "✓ docker image built", "→ triggering deploy"],
    ],
  },
  {
    id: "deployment",
    className: "zone-deployment",
    label: "$ deploy / status",
    snippets: [
      ["$ docker run -d \\", "  -p 8080:8080 \\", "  --env-file .env \\", "  app:latest", "Container started ✓", "GET /actuator/health", "200 OK — status: UP"],
      ["Deploying to production…", "✓ container healthy", "✓ db connection pool ok", "✓ ssl certificate valid", "Service is live ✓"],
    ],
  },
];
