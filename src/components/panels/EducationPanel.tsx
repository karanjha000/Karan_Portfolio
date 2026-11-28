import { educationFacts } from "../../data/education";

export function EducationPanel() {
  return (
    <>
      {educationFacts.map((fact) => (
        <div key={fact.label} className="edu-row">
          <span className="edu-label">{fact.label}</span>
          <span className="edu-value">{fact.value}</span>
        </div>
      ))}
    </>
  );
}
