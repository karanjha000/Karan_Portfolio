import type { SkillCategory } from "../types/portfolio";

export const GITHUB_USER = "karanjha000";

export const PRIORITY_MATCHERS = [
  "skillconnect", "equinox", "chronoclass", "purelane", "shopify",
  "bookpilot", "book_pilot", "book-pilot", "manjari",
];

export const EXCLUDE_SUBSTRINGS = ["portfolio"];

export const KNOWN_IMAGES: Record<string, string[]> = {
  "SkillConnect---Learn-Together-Solve-Together": [
    "/images/projects/skillconnect/img1.png",
    "/images/projects/skillconnect/img2.png",
    "/images/projects/skillconnect/img3.png",
    "/images/projects/skillconnect/img4.png",
    "/images/projects/skillconnect/img5.png",
  ],
  Book_Pilot_Manager: [
    "/images/projects/bookpilot/img1.png",
    "/images/projects/bookpilot/img2.png",
    "/images/projects/bookpilot/img3.png",
  ],
  Chat_App: ["/images/projects/chatapp/img1.png"],
};

export const RESUME_VERIFIED_TAGS: Record<string, string[]> = {
  equinox: ["java", "spring-boot", "spring-security", "spring-data-jpa", "jwt", "react", "postgresql", "docker"],
  skillconnect: ["react", "socket.io", "rest-api"],
  bookpilot: ["java", "mysql", "java-swing", "jdbc"],
};

export const SKILL_DETAILS: Record<string, string[]> = {
  java: ["Core Java", "Advanced Java", "OOP", "Collections", "Multithreading", "Exception Handling"],
};

export const CATEGORY_ORDER: SkillCategory[] = ["Languages", "Backend", "Database", "DevOps", "Others", "Frontend"];
export const JS_STACK_TAGS = ["JavaScript", "TypeScript", "React", "Vue", "Node.js", "Vite"];

export interface TechSpec {
  name: string;
  category: SkillCategory;
}

const RAW_TECH_GROUPS: Record<SkillCategory, [string, ...string[]][]> = {
  Languages: [
    ["Java", "java", "java8", "java11", "java17", "java21"],
    ["JavaScript", "javascript", "js"],
    ["TypeScript", "typescript", "ts"],
    ["Python", "python"],
    ["C", "c"],
    ["C++", "c++", "cpp"],
    ["HTML", "html", "html5"],
    ["CSS", "css", "css3"],
  ],
  Frontend: [
    ["React", "react", "react-dom", "reactjs"],
    ["React Router", "react-router-dom", "react-router"],
    ["React Icons", "react-icons"],
    ["React Hook Form", "react-hook-form"],
    ["React Toastify", "react-toastify"],
    ["React Hot Toast", "react-hot-toast"],
    ["Formik", "formik"],
    ["Vue", "vue"],
    ["Vue Router", "vue-router"],
    ["Vuex", "vuex"],
    ["Pinia", "pinia"],
    ["Angular", "angular"],
    ["Next.js", "next", "next.js"],
    ["Tailwind CSS", "tailwindcss", "tailwind"],
    ["Bootstrap", "bootstrap", "react-bootstrap"],
    ["Styled Components", "styled-components"],
    ["Sass", "sass", "scss"],
    ["Less", "less"],
    ["Redux", "redux", "react-redux"],
    ["Redux Toolkit", "redux-toolkit", "@reduxjs/toolkit"],
    ["Zustand", "zustand"],
    ["React Query", "@tanstack/react-query", "react-query"],
    ["Recharts", "recharts"],
    ["Chart.js", "chart.js", "react-chartjs-2"],
    ["Framer Motion", "framer-motion"],
    ["Socket.IO", "socket.io-client"],
    ["Axios", "axios"],
  ],
  Backend: [
    ["Spring Boot", "spring-boot", "spring-boot-starter-web", "spring-boot-starter", "springboot", "spring-boot-starter-validation", "spring-boot-starter-mail"],
    ["Spring Security", "spring-security", "spring-boot-starter-security"],
    ["Spring Data JPA", "spring-data-jpa", "spring-boot-starter-data-jpa"],
    ["WebSockets", "spring-boot-starter-websocket", "websocket", "websockets"],
    ["Hibernate", "hibernate"],
    ["Node.js", "node", "nodejs", "node.js"],
    ["Express.js", "express", "express.js"],
    ["Koa", "koa"],
    ["Fastify", "fastify"],
    ["Django", "django"],
    ["Django REST Framework", "djangorestframework", "djangorestframework-simplejwt"],
    ["Flask", "flask"],
    ["FastAPI", "fastapi"],
    ["Socket.IO", "socket.io", "socketio"],
    ["JWT", "jwt", "jsonwebtoken", "jjwt", "jjwt-api", "jjwt-impl", "jjwt-jackson"],
    ["Passport.js", "passport", "passport-jwt", "passport-local"],
    ["bcrypt", "bcrypt", "bcryptjs"],
    ["REST APIs", "rest-api", "restapi"],
    ["JDBC", "jdbc"],
    ["Nodemailer", "nodemailer"],
    ["Multer", "multer"],
    ["CORS", "cors"],
    ["Helmet", "helmet"],
    ["Morgan", "morgan"],
    ["Cookie Parser", "cookie-parser"],
    ["Body Parser", "body-parser"],
    ["Celery", "celery"],
  ],
  Database: [
    ["PostgreSQL", "postgresql", "postgres", "pg", "psycopg2", "psycopg2-binary"],
    ["MySQL", "mysql", "mysql2", "mysql-connector-java", "mysql-connector-j"],
    ["MongoDB", "mongodb", "mongo", "mongoose", "pymongo"],
    ["H2 (Dev)", "h2"],
    ["SQLite", "sqlite", "sqlite3"],
    ["Redis", "redis", "ioredis"],
    ["Sequelize", "sequelize"],
    ["SQLAlchemy", "sqlalchemy"],
    ["Prisma", "prisma", "@prisma/client"],
    ["TypeORM", "typeorm"],
  ],
  DevOps: [
    ["Docker", "docker", "docker-compose"],
    ["GitHub Actions", "github-actions"],
    ["Vercel", "vercel"],
    ["Render", "render"],
    ["AWS", "aws"],
    ["Netlify", "netlify"],
    ["Heroku", "heroku"],
    ["Nginx", "nginx"],
    ["Jenkins", "jenkins"],
    ["Kubernetes", "kubernetes"],
  ],
  Others: [
    ["Git", "git"],
    ["Postman", "postman"],
    ["Swagger", "swagger", "springdoc", "springdoc-openapi", "openapi"],
    ["Maven", "maven"],
    ["Gradle", "gradle"],
    ["JUnit", "junit"],
    ["Lombok", "lombok"],
    ["Vite", "vite"],
    ["Webpack", "webpack"],
    ["ESLint", "eslint"],
    ["Prettier", "prettier"],
    ["Jest", "jest"],
    ["Mocha", "mocha"],
    ["Chai", "chai"],
    ["Cypress", "cypress"],
    ["Java Swing", "swing", "java-swing"],
    ["dotenv", "dotenv"],
    ["Joi", "joi"],
    ["Zod", "zod"],
    ["Yup", "yup"],
  ],
};

// Expands grouped definitions into a single O(1) normalized lookup dictionary.
export const TECH_INFO: Record<string, TechSpec> = Object.fromEntries(
  (Object.entries(RAW_TECH_GROUPS) as [SkillCategory, [string, ...string[]][]][]).flatMap(
    ([category, entries]) =>
      entries.flatMap(([name, ...aliases]) => aliases.map((alias) => [alias, { name, category }])),
  ),
);
