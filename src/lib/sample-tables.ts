import type { Relation } from "./relational-algebra";

export const SAMPLE_TABLES: Relation[] = [
  {
    name: "Employees",
    columns: ["id", "name", "salary", "dept_id"],
    rows: [
      ["1", "Alice", "82000", "10"],
      ["2", "Bruno", "64000", "20"],
      ["3", "Chloé", "91000", "10"],
      ["4", "David", "58000", "30"],
      ["5", "Emma", "77000", "40"],
    ],
  },
  {
    name: "Departments",
    columns: ["dept_id", "dept_name"],
    rows: [["10", "Ingénierie"], ["20", "Marketing"], ["30", "Finance"]],
  },
  {
    name: "Assignments",
    columns: ["employee", "skill"],
    rows: [
      ["Alice", "SQL"], ["Alice", "Python"], ["Alice", "Cloud"],
      ["Bruno", "SQL"], ["Bruno", "Python"],
      ["Chloé", "SQL"], ["Chloé", "Python"], ["Chloé", "Cloud"],
    ],
  },
];

export const EXAMPLES: { label: string; query: string }[] = [
  { label: "Projection", query: "π name, salary (Employees)" },
  { label: "Sélection", query: "σ salary > 75000 (Employees)" },
  { label: "Jointure", query: "Employees ⋈ Departments" },
  { label: "Semi-jointure", query: "Employees ⋉ Departments" },
  { label: "Anti-jointure", query: "Employees ▷ Departments" },
  { label: "Division", query: "Assignments ÷ π skill (Assignments)" },
];
