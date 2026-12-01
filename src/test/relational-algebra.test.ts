import { describe, expect, it } from "vitest";
import { DATASET_IDS, getExerciseTables } from "@/lib/exercise-data";
import { EXERCISES, LEVELS } from "@/lib/exercises";
import { execute, type Relation } from "@/lib/relational-algebra";
import { SAMPLE_TABLES } from "@/lib/sample-tables";

const run = (q: string) => execute(q, SAMPLE_TABLES);

const table = (name: string, columns: string[], rows: string[][]): Relation => ({ name, columns, rows });

describe("relational algebra", () => {
  it("keeps only the sample tables the workbench ships with", () => {
    expect(SAMPLE_TABLES.map((t) => t.name)).toEqual(["Employees", "Departments", "Assignments"]);
  });

  it("projection keeps chosen columns", () => {
    expect(run("π name, salary (Employees)").columns).toEqual(["name", "salary"]);
  });

  it("selection filters numerically", () => {
    expect(run("σ salary > 75000 (Employees)").rows.map((r) => r[1])).toEqual(["Alice", "Chloé", "Emma"]);
  });

  it("joins", () => {
    expect(run("Employees ⋈ Departments").columns).toEqual(["id", "name", "salary", "dept_id", "dept_name"]);
    expect(run("Employees ⋈ Departments").rows).toHaveLength(4);
    expect(run("Employees ⋉ Departments").rows).toHaveLength(4);
    expect(run("Employees ▷ Departments").rows.map((r) => r[1])).toEqual(["Emma"]);
  });

  it("nested expressions", () => {
    expect(run("π name (σ dept_id = 10 (Employees))").rows).toEqual([["Alice"], ["Chloé"]]);
  });

  it("union, intersection, difference on user-made tables", () => {
    const A = table("A", ["x"], [["1"], ["2"], ["3"]]);
    const B = table("B", ["x"], [["3"], ["4"]]);
    expect(execute("A ∪ B", [A, B]).rows).toEqual([["1"], ["2"], ["3"], ["4"]]);
    expect(execute("A ∩ B", [A, B]).rows).toEqual([["3"]]);
    expect(execute("A − B", [A, B]).rows).toEqual([["1"], ["2"]]);
  });

  it("division is universal quantification", () => {
    const Needed = table("Needed", ["skill"], [["SQL"], ["Python"]]);
    expect(execute("Assignments ÷ Needed", [...SAMPLE_TABLES, Needed]).rows).toEqual([
      ["Alice"],
      ["Bruno"],
      ["Chloé"],
    ]);
    expect(run("Assignments ÷ π skill (Assignments)").rows).toEqual([["Alice"], ["Chloé"]]);
  });
});

describe("exercise library", () => {
  const runExercise = (id: string) => {
    const exercise = EXERCISES.find((item) => item.id === id)!;
    return execute(exercise.solution, getExerciseTables(exercise.dataset));
  };

  it.each(EXERCISES)("$id has a valid solution for its own dataset", (exercise) => {
    expect(runExercise(exercise.id).columns.length).toBeGreaterThan(0);
  });

  it("covers every operator at every difficulty", () => {
    for (const operator of ["π", "σ", "∪", "∩", "−", "⋈", "⋉", "▷", "÷", "×"]) {
      expect(EXERCISES.some((exercise) => exercise.solution.includes(operator)), operator).toBe(true);
    }
    for (const level of LEVELS) {
      expect(EXERCISES.some((exercise) => exercise.level === level), level).toBe(true);
    }
  });

  it("uses unique identifiers and all twelve datasets", () => {
    expect(new Set(EXERCISES.map((exercise) => exercise.id)).size).toBe(EXERCISES.length);
    expect(new Set(EXERCISES.map((exercise) => exercise.dataset)).size).toBe(DATASET_IDS.length);
  });

  it("loads independent copies of exercise tables", () => {
    const tables = getExerciseTables("school");
    tables[0]!.rows = [];
    expect(getExerciseTables("school")[0]!.rows.length).toBeGreaterThan(0);
  });

  it("gives correct answers to the combined challenges", () => {
    expect(runExercise("S01").rows).toEqual([["3"]]);
    expect(runExercise("S04").rows).toEqual([["Bruno"]]);
    expect(runExercise("S07").rows).toEqual([["Alice"], ["Chloé"]]);
    expect(runExercise("S08").rows).toEqual([["Max"]]);
    expect(runExercise("S09").rows).toEqual([["Leo"]]);
    expect(runExercise("S10").rows).toEqual([["Bruno"]]);
    expect(runExercise("S11").rows).toEqual([["Lina"]]);
    expect(runExercise("S12").rows).toEqual([["Inès"]]);
  });
});
