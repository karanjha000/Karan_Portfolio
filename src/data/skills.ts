import type { SkillCategory } from "../types/portfolio";

export const skillsData: Partial<Record<SkillCategory, string[]>> = {
  Languages: ["Java", "JavaScript", "HTML", "CSS"],
  Backend: ["Spring Boot", "Spring Security", "Spring Data JPA", "Hibernate", "JWT", "REST APIs"],
  Database: ["PostgreSQL", "MySQL", "MongoDB", "H2 (Dev)"],
  DevOps: ["Docker", "GitHub Actions"],
  Others: ["Git", "Maven", "Postman", "Swagger"],
};
