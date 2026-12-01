import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, useEffect } from "react";
import { ChevronRight, Play, Plus, Trash2, X, Info, Check, Menu } from "lucide-react";
import { EXERCISE_DATASETS, getExerciseTables } from "@/lib/exercise-data";
import { EXERCISES, LEVELS, type Exercise, type Level } from "@/lib/exercises";
import { execute, RAError, type Relation } from "@/lib/relational-algebra";
import { SAMPLE_TABLES } from "@/lib/sample-tables";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Algèbre relationnelle — Bac à sable" },
      {
        name: "description",
        content:
          "Écrivez des expressions d'algèbre relationnelle et voyez le résultat instantanément.",
      },
      { property: "og:title", content: "Algèbre relationnelle — Bac à sable" },
      {
        property: "og:description",
        content:
          "Écrivez des expressions d'algèbre relationnelle et voyez le résultat instantanément.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const OPERATOR_GROUPS = [
  {
    label: "Unaires",
    ops: [
      { s: "π", t: "Projection" },
      { s: "σ", t: "Sélection" },
    ],
  },
  {
    label: "Ensemblistes",
    ops: [
      { s: "∪", t: "Union" },
      { s: "∩", t: "Intersection" },
      { s: "−", t: "Différence" },
      { s: "×", t: "Produit cartésien" },
    ],
  },
  {
    label: "Jointures",
    ops: [
      { s: "⋈", t: "Jointure naturelle" },
      { s: "⋉", t: "Semi-jointure" },
      { s: "▷", t: "Anti-jointure" },
      { s: "÷", t: "Division" },
    ],
  },
];

type Mode = "query" | "tables";
type Suggestion = {
  type: "table" | "column" | "operator";
  value: string;
  label: string;
  replaceStart: number;
  replaceEnd: number;
};

function Index() {
  const [tables, setTables] = useState<Relation[]>(SAMPLE_TABLES);
  const [mode, setMode] = useState<Mode>("query");
  const [selected, setSelected] = useState<string>(SAMPLE_TABLES[0]!.name);
  const [query, setQuery] = useState("σ salary > 75000 (Employees)");
  const [result, setResult] = useState<Relation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [showFloatingBanner, setShowFloatingBanner] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Track completed exercises
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  // Autocomplete state
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [suggestIndex, setSuggestIndex] = useState(0);

  const editorRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const run = (q = query, source = tables) => {
    try {
      setResult(execute(q, source));
      setError(null);
    } catch (e) {
      setResult(null);
      setError(e instanceof RAError ? e.message : "Expression invalide");
    }
  };

  const toggleCompleted = (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const loadExercise = (exercise: Exercise, withSolution = false) => {
    const exerciseTables = getExerciseTables(exercise.dataset);
    setTables(exerciseTables);
    setSelected(exerciseTables[0]?.name ?? "");
    setMode("query");
    setActiveExercise(exercise);
    setShowFloatingBanner(true);
    setQuery(withSolution ? exercise.solution : "");
    setResult(null);
    setError(null);
    if (withSolution) run(exercise.solution, exerciseTables);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setIsMobileMenuOpen(false); // Close menu on mobile if open
  };

  const insert = (text: string) => {
    const el = editorRef.current;
    if (!el) return setQuery((q) => q + text);
    const { selectionStart: a, selectionEnd: b } = el;
    const next = query.slice(0, a) + text + query.slice(b);
    setQuery(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + text.length, a + text.length);
    });
  };

  // Autocomplete logic
  const updateSuggestions = (text: string, cursorPos: number) => {
    const beforeCursor = text.slice(0, cursorPos);
    const match = beforeCursor.match(/([a-zA-ZÀ-ÿ0-9_πσ∪∩−⋈⋉▷÷×]+)$/);

    if (!match) {
      setSuggestions([]);
      return;
    }

    const word = match[1];
    const start = cursorPos - word.length;
    const lowerWord = word.toLowerCase();

    const newSuggestions: Suggestion[] = [];

    // Add tables
    tables.forEach((t) => {
      if (t.name.toLowerCase().startsWith(lowerWord)) {
        newSuggestions.push({
          type: "table",
          value: t.name,
          label: `Table: ${t.name}`,
          replaceStart: start,
          replaceEnd: cursorPos,
        });
      }
    });

    // Add columns
    const allColumns = new Set<string>();
    tables.forEach((t) => t.columns.forEach((c) => allColumns.add(c)));
    allColumns.forEach((c) => {
      if (c.toLowerCase().startsWith(lowerWord)) {
        newSuggestions.push({
          type: "column",
          value: c,
          label: `Colonne: ${c}`,
          replaceStart: start,
          replaceEnd: cursorPos,
        });
      }
    });

    // Add operators
    OPERATOR_GROUPS.flatMap((g) => g.ops).forEach((o) => {
      if (o.s.startsWith(lowerWord) || o.t.toLowerCase().startsWith(lowerWord)) {
        newSuggestions.push({
          type: "operator",
          value: o.s,
          label: `Op: ${o.t} (${o.s})`,
          replaceStart: start,
          replaceEnd: cursorPos,
        });
      }
    });

    // Sort: exact matches first, then tables, then columns, then ops
    newSuggestions.sort((a, b) => {
      const aExact = a.value.toLowerCase() === lowerWord ? 1 : 0;
      const bExact = b.value.toLowerCase() === lowerWord ? 1 : 0;
      if (aExact !== bExact) return bExact - aExact;
      if (a.type !== b.type) return a.type === "table" ? -1 : b.type === "table" ? 1 : 0;
      return a.value.localeCompare(b.value);
    });

    setSuggestions(newSuggestions.slice(0, 8));
    setSuggestIndex(0);
  };

  const applySuggestion = (s: Suggestion) => {
    const next = query.slice(0, s.replaceStart) + s.value + query.slice(s.replaceEnd);
    setQuery(next);
    setSuggestions([]);

    const newPos = s.replaceStart + s.value.length;
    requestAnimationFrame(() => {
      const el = editorRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(newPos, newPos);
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      run();
      return;
    }
    if (suggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSuggestIndex((i) => (i + 1) % suggestions.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSuggestIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        applySuggestion(suggestions[suggestIndex]);
      } else if (e.key === "Escape") {
        setSuggestions([]);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setQuery(val);
    updateSuggestions(val, e.target.selectionStart);
  };

  // Hide suggestions when clicking outside the editor and dropdown
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        editorRef.current?.contains(e.target as Node) ||
        dropdownRef.current?.contains(e.target as Node)
      ) {
        return;
      }
      setSuggestions([]);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const updateTable = (name: string, fn: (t: Relation) => Relation) =>
    setTables((ts) => ts.map((t) => (t.name === name ? fn(t) : t)));

  const createTable = () => {
    let n = 1;
    while (tables.some((t) => t.name === `Table${n}`)) n++;
    const name = `Table${n}`;
    setTables((ts) => [...ts, { name, columns: ["id"], rows: [] }]);
    setSelected(name);
    setMode("tables");
    setIsMobileMenuOpen(false);
  };

  const current = tables.find((t) => t.name === selected) ?? tables[0];

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans">
      {/* ── Mobile Sidebar Overlay ───────────────────────────────── */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-border bg-card transition-transform duration-300 md:static md:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-7 place-items-center rounded-md bg-primary font-mono text-sm text-primary-foreground">
              π
            </span>
            <span className="text-sm font-semibold tracking-tight">Algèbre relationnelle</span>
          </div>
          <button
            className="md:hidden p-2 text-muted-foreground hover:bg-muted rounded-md"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Tables
          </span>
          <button
            onClick={createTable}
            aria-label="Nouvelle table"
            className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <nav className="flex flex-col gap-0.5 px-3 overflow-y-auto flex-1">
          {tables.map((t) => {
            const active = mode === "tables" && current?.name === t.name;
            return (
              <button
                key={t.name}
                onClick={() => {
                  if (mode === "query") insert(t.name);
                  else setSelected(t.name);
                  setIsMobileMenuOpen(false);
                }}
                title={mode === "query" ? "Insérer dans la requête" : "Modifier"}
                className={`group flex items-center justify-between rounded-lg px-3 py-3 md:py-2.5 text-left transition-colors ${
                  active
                    ? "bg-muted font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                <span className="truncate font-mono text-sm">{t.name}</span>
                <span className="text-xs tabular-nums text-muted-foreground/70">
                  {t.rows.length}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-border/60 px-6 py-5">
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Sémantique ensembliste ·{" "}
            <kbd className="font-mono bg-muted px-1.5 py-0.5 rounded text-[10px]">⌘↵</kbd>
          </p>
        </div>
      </aside>

      {/* ── Main ────────────────────────────────────────────────── */}
      <main className="min-w-0 flex-1 relative flex flex-col">
        {/* Mobile Header */}
        <div className="flex h-14 items-center justify-between border-b border-border/60 bg-card px-4 md:hidden">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 -ml-2 text-muted-foreground hover:bg-muted rounded-md"
          >
            <Menu className="size-5" />
          </button>
          <span className="font-semibold text-sm">Algèbre relationnelle</span>
          <div className="w-8" /> {/* Spacer for centering */}
        </div>

        <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10 pb-32 w-full flex-1">
          {/* Header Toggle - Hidden on mobile since it's in the mobile header */}
          <div className="hidden md:flex items-center justify-between">
            <div className="inline-flex rounded-lg bg-muted p-1 shadow-sm border border-border/50">
              {(["query", "tables"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`rounded-md px-6 py-2 text-sm transition-all duration-200 ${
                    mode === m
                      ? "bg-background font-medium text-foreground shadow-sm ring-1 ring-border/50"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m === "query" ? "Requête" : "Tables"}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Mode Toggle (since the main one is hidden) */}
          <div className="md:hidden flex items-center justify-center mb-4">
            <div className="inline-flex w-full rounded-lg bg-muted p-1 shadow-sm border border-border/50">
              {(["query", "tables"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 rounded-md px-4 py-2 text-sm transition-all duration-200 ${
                    mode === m
                      ? "bg-background font-medium text-foreground shadow-sm ring-1 ring-border/50"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m === "query" ? "Requête" : "Tables"}
                </button>
              ))}
            </div>
          </div>

          {mode === "query" ? (
            <>
              {/* ── Terminal Editor ──────────────────────────────── */}
              <div className="relative mt-2 md:mt-8 overflow-visible rounded-xl border border-border bg-white shadow-sm">
                {/* Operator Palette - Wraps on mobile */}
                <div className="flex flex-wrap items-center gap-1 rounded-t-xl border-b border-border/60 bg-zinc-50/50 px-2 py-1.5 md:px-4 md:py-2">
                  {OPERATOR_GROUPS.map((group, gi) => (
                    <div key={group.label} className="flex items-center gap-1 flex-wrap">
                      {gi > 0 && (
                        <span
                          className="mx-1 md:mx-2 h-4 w-px bg-border/80 hidden sm:block"
                          aria-hidden
                        />
                      )}
                      {group.ops.map((o) => (
                        <button
                          key={o.s}
                          title={o.t}
                          onClick={() => insert(` ${o.s} `.replace(/^ ([πσ]) $/, "$1 "))}
                          className="grid size-8 md:size-9 place-items-center rounded-md font-mono text-[16px] md:text-[18px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          {o.s}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>

                {/* Editor Area */}
                <div className="relative flex bg-white rounded-b-xl">
                  <div className="flex items-start pt-4 md:pt-5 pl-4 md:pl-5 pr-2 font-mono text-[16px] md:text-[18px] font-bold text-primary/60 select-none">
                    &gt;_
                  </div>
                  <textarea
                    ref={editorRef}
                    value={query}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    onClick={(e) => {
                      e.stopPropagation();
                      updateSuggestions(query, e.currentTarget.selectionStart);
                    }}
                    spellCheck={false}
                    rows={3}
                    aria-label="Expression"
                    className="block w-full resize-none bg-transparent py-3 md:py-4 pr-28 md:pr-32 font-mono text-[15px] md:text-[16px] leading-relaxed text-foreground outline-hidden placeholder:text-muted-foreground/40"
                    placeholder="π name (σ salary > 75000 (Employees))"
                  />

                  {/* Autocomplete Dropdown */}
                  {suggestions.length > 0 && (
                    <div
                      ref={dropdownRef}
                      className="absolute left-4 md:left-10 top-full z-50 mt-2 w-[calc(100%-2rem)] md:w-72 overflow-hidden rounded-lg border border-border bg-white shadow-xl"
                      onMouseDown={(e) => e.preventDefault()}
                    >
                      <div className="max-h-60 overflow-y-auto p-1">
                        {suggestions.map((s, i) => (
                          <button
                            key={i}
                            onClick={() => applySuggestion(s)}
                            className={`flex w-full items-center justify-between rounded px-2 py-2 md:py-1.5 text-left text-sm transition-colors ${
                              i === suggestIndex
                                ? "bg-primary/10 text-primary"
                                : "text-foreground hover:bg-muted"
                            }`}
                          >
                            <span className="font-mono">{s.value}</span>
                            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                              {s.type}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => run()}
                    className="absolute bottom-3 md:bottom-4 right-3 md:right-4 inline-flex items-center gap-1.5 md:gap-2 rounded-md bg-primary px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
                  >
                    <Play className="size-3 md:size-4 fill-current" />
                    Exécuter
                  </button>
                </div>
              </div>

              {/* ── Result ───────────────────────────────────────── */}
              <section className="mt-6 md:mt-8">
                {error ? (
                  <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 font-mono text-sm text-destructive break-words">
                    {error}
                  </div>
                ) : result ? (
                  <>
                    <div className="mb-4 flex items-baseline justify-between">
                      <h2 className="text-sm font-medium">Résultat</h2>
                      <span className="text-[11px] tabular-nums text-muted-foreground">
                        {result.rows.length} tuple{result.rows.length > 1 ? "s" : ""} ·{" "}
                        {result.columns.length} attribut
                        {result.columns.length > 1 ? "s" : ""}
                      </span>
                    </div>
                    <DataTable relation={result} />
                  </>
                ) : (
                  <div className="flex h-20 md:h-24 items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/10">
                    <p className="text-sm text-muted-foreground/60">Le résultat s'affichera ici.</p>
                  </div>
                )}
              </section>

              <ExerciseLibrary
                activeId={activeExercise?.id ?? null}
                completed={completed}
                onToggleCompleted={toggleCompleted}
                onSelect={(exercise) => loadExercise(exercise)}
                onRun={(exercise) => loadExercise(exercise, true)}
              />
            </>
          ) : current ? (
            <TableEditor
              key={current.name}
              table={current}
              names={tables.map((t) => t.name)}
              onChange={(fn) => updateTable(current.name, fn)}
              onRename={(name) => {
                updateTable(current.name, (t) => ({ ...t, name }));
                setSelected(name);
              }}
              onDelete={() => {
                const rest = tables.filter((t) => t.name !== current.name);
                setTables(rest);
                setSelected(rest[0]?.name ?? "");
              }}
            />
          ) : (
            <p className="mt-8 text-sm text-muted-foreground">
              Aucune table. Créez-en une avec « + ».
            </p>
          )}
        </div>

        {/* ── Floating Exercise Banner ─────────────────────────── */}
        {showFloatingBanner && activeExercise && mode === "query" && (
          <div className="fixed bottom-4 md:bottom-6 left-1/2 z-40 w-[calc(100%-1.5rem)] md:w-[calc(100%-4rem)] max-w-3xl -translate-x-1/2 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center justify-between gap-3 md:gap-4 rounded-xl border border-border bg-white/95 px-4 md:px-5 py-3 md:py-4 shadow-xl backdrop-blur supports-[backdrop-filter]:bg-white/80 ring-1 ring-black/5">
              <div className="flex min-w-0 items-start gap-2.5 md:gap-3">
                <div
                  className={`mt-0.5 grid size-5 md:size-6 shrink-0 place-items-center rounded-full transition-colors ${
                    completed.has(activeExercise.id)
                      ? "bg-emerald-100 text-emerald-600"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  {completed.has(activeExercise.id) ? (
                    <Check className="size-3 md:size-3.5" />
                  ) : (
                    <Info className="size-3 md:size-3.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Exercice {activeExercise.id}
                    </span>
                    <span className="text-[10px] text-muted-foreground/60 uppercase tracking-wider border-l border-border pl-2">
                      {activeExercise.level}
                    </span>
                    {completed.has(activeExercise.id) && (
                      <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 uppercase tracking-wider">
                        Terminé
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs md:text-sm font-medium leading-relaxed transition-all line-clamp-2 md:line-clamp-none ${
                      completed.has(activeExercise.id)
                        ? "text-muted-foreground line-through decoration-emerald-500/50"
                        : "text-foreground"
                    }`}
                  >
                    {activeExercise.prompt}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowFloatingBanner(false)}
                className="shrink-0 rounded-full p-1.5 md:p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground self-start -mr-1 -mt-1 md:-mr-2 md:-mt-2"
                aria-label="Masquer l'exercice"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

/* ── Exercise library ─────────────────────────────────────────── */

function ExerciseLibrary({
  activeId,
  completed,
  onToggleCompleted,
  onSelect,
  onRun,
}: {
  activeId: string | null;
  completed: Set<string>;
  onToggleCompleted: (id: string, e?: React.MouseEvent) => void;
  onSelect: (exercise: Exercise) => void;
  onRun: (exercise: Exercise) => void;
}) {
  const [level, setLevel] = useState<Level | "Tous">("Tous");

  return (
    <section
      className="mt-12 md:mt-16 border-t border-border/60 pt-8 md:pt-10"
      aria-labelledby="exercises-title"
    >
      <div className="flex flex-col justify-between gap-3 md:gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 id="exercises-title" className="text-base md:text-lg font-semibold tracking-tight">
            Exercices
          </h2>
          <p className="mt-1 max-w-xl text-xs md:text-sm leading-relaxed text-muted-foreground">
            Chargez les tables d'un exercice, puis construisez la requête. Les solutions restent
            masquées.
          </p>
        </div>
        <span className="shrink-0 text-[10px] md:text-[11px] tabular-nums text-muted-foreground">
          {completed.size} / {EXERCISES.length} complétés
        </span>
      </div>

      {/* Pill filters */}
      <div
        className="mt-4 md:mt-6 flex flex-wrap gap-1.5 md:gap-2"
        role="group"
        aria-label="Filtrer par niveau"
      >
        {(["Tous", ...LEVELS] as const).map((item) => {
          const active = level === item;
          const count =
            item === "Tous"
              ? EXERCISES.length
              : EXERCISES.filter((exercise) => exercise.level === item).length;
          return (
            <button
              key={item}
              onClick={() => setLevel(item)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1 md:gap-1.5 rounded-full px-2.5 md:px-3.5 py-1 md:py-1.5 text-[11px] md:text-[12px] transition-colors ${
                active
                  ? "bg-foreground text-background font-medium shadow-sm"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {item}
              <span
                className={`text-[9px] md:text-[10px] tabular-nums ${active ? "text-background/60" : "text-muted-foreground/60"}`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {LEVELS.filter((item) => level === "Tous" || level === item).map((group) => (
        <section key={group} className="mt-6 md:mt-8" aria-labelledby={`level-${group}`}>
          <h3
            id={`level-${group}`}
            className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
          >
            {group}
          </h3>
          <div className="mt-2">
            {EXERCISES.filter((exercise) => exercise.level === group).map((exercise) => {
              const isCompleted = completed.has(exercise.id);
              return (
                <article
                  key={exercise.id}
                  className="grid gap-2 md:gap-3 border-t border-border/50 py-4 md:py-5 last:border-b sm:grid-cols-[5rem_1fr] sm:gap-4"
                >
                  <div className="flex items-start gap-2.5">
                    {/* Mobile-friendly Checkbox */}
                    <button
                      onClick={(e) => onToggleCompleted(exercise.id, e)}
                      aria-label={
                        isCompleted ? "Marquer comme non terminé" : "Marquer comme terminé"
                      }
                      className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border transition-all ${
                        isCompleted
                          ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
                          : "border-zinc-400 bg-zinc-50 text-transparent hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-500/50"
                      }`}
                    >
                      <Check className="size-3.5 stroke-[3]" />
                    </button>
                    <span
                      className={`pt-0.5 font-mono text-[11px] md:text-[12px] tabular-nums ${
                        activeId === exercise.id
                          ? "font-medium text-foreground"
                          : "text-muted-foreground/60"
                      }`}
                    >
                      {exercise.id}
                    </span>
                  </div>
                  <div className="min-w-0 pl-7 sm:pl-0">
                    <button
                      onClick={() => onSelect(exercise)}
                      title="Charger les tables de cet exercice"
                      className="group/exercise block w-full text-left"
                    >
                      <div className="flex flex-wrap items-center gap-x-2 font-mono text-[10px] md:text-[11px] text-muted-foreground/70">
                        <span className="font-sans">
                          {EXERCISE_DATASETS[exercise.dataset].label}
                        </span>
                      </div>
                      <h4
                        className={`mt-1 max-w-3xl text-[13px] md:text-sm font-medium leading-relaxed transition-all group-hover/exercise:text-muted-foreground ${
                          activeId === exercise.id
                            ? "underline decoration-border underline-offset-4"
                            : ""
                        } ${
                          isCompleted
                            ? "text-muted-foreground line-through decoration-emerald-500/30"
                            : ""
                        }`}
                      >
                        {exercise.prompt}
                      </h4>
                    </button>
                    <details className="group mt-2 md:mt-3">
                      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-[10px] md:text-[11px] font-medium text-muted-foreground transition-colors select-none hover:text-foreground [&::-webkit-details-marker]:hidden py-1">
                        <ChevronRight className="size-3 transition-transform group-open:rotate-90" />
                        <span className="group-open:hidden">Voir la solution</span>
                        <span className="hidden group-open:inline">Masquer</span>
                      </summary>
                      <div className="mt-2 md:mt-3 max-w-3xl border-l-2 border-border/80 pl-3 md:pl-4">
                        <p className="text-[10px] md:text-[11px] text-muted-foreground/70">
                          Une solution possible
                        </p>
                        <pre className="mt-1.5 overflow-x-auto py-0.5 font-mono text-[11px] md:text-[12px] leading-6 whitespace-pre-wrap">
                          {exercise.solution}
                        </pre>
                        <button
                          onClick={() => onRun(exercise)}
                          className="mt-2 inline-flex items-center gap-1.5 text-[10px] md:text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground py-1"
                        >
                          <Play className="size-2.5" />
                          Exécuter la solution
                        </button>
                      </div>
                    </details>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </section>
  );
}

/* ── Data table ───────────────────────────────────────────────── */

function DataTable({ relation }: { relation: Relation }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
      <table className="w-full text-xs md:text-sm">
        <thead>
          <tr className="border-b border-border/80 bg-muted/30">
            {relation.columns.map((c, i) => (
              <th
                key={i}
                className="px-3 md:px-5 py-2 md:py-3 text-left font-mono text-[10px] md:text-[11px] font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {relation.rows.length === 0 ? (
            <tr>
              <td
                colSpan={relation.columns.length}
                className="px-3 md:px-5 py-8 md:py-12 text-center text-xs md:text-sm text-muted-foreground"
              >
                Relation vide
              </td>
            </tr>
          ) : (
            relation.rows.map((r, i) => (
              <tr
                key={i}
                className="border-b border-border/40 last:border-0 hover:bg-muted/10 transition-colors"
              >
                {r.map((v, j) => (
                  <td
                    key={j}
                    className="px-3 md:px-5 py-2 md:py-3 tabular-nums text-foreground/90 whitespace-nowrap"
                  >
                    {v}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ── Table editor ─────────────────────────────────────────────── */

const cellInput =
  "w-full min-w-20 md:min-w-24 rounded bg-transparent px-2 py-1.5 outline-hidden transition-colors hover:bg-muted/60 focus:bg-muted text-sm";

function TableEditor({
  table,
  names,
  onChange,
  onRename,
  onDelete,
}: {
  table: Relation;
  names: string[];
  onChange: (fn: (t: Relation) => Relation) => void;
  onRename: (name: string) => void;
  onDelete: () => void;
}) {
  const [name, setName] = useState(table.name);
  const commitName = () => {
    const n = name.trim().replace(/\s+/g, "_");
    if (n && n !== table.name && !names.includes(n) && /^[\p{L}_][\p{L}\p{N}_]*$/u.test(n))
      onRename(n);
    else setName(table.name);
  };

  return (
    <>
      <div className="mt-2 md:mt-8 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            aria-label="Nom de la table"
            className="-ml-2 w-full max-w-[200px] md:max-w-none rounded bg-transparent px-2 py-0.5 font-mono text-xl md:text-2xl font-semibold tracking-tight outline-hidden hover:bg-muted/60 focus:bg-muted"
          />
          <p className="mt-1 text-xs md:text-sm text-muted-foreground">
            Cliquez sur une cellule pour la modifier.
          </p>
        </div>
        <button
          onClick={onDelete}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-md px-2 md:px-3 py-1.5 text-xs md:text-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="size-3.5 md:size-4" />
          <span className="hidden sm:inline">Supprimer</span>
        </button>
      </div>

      <div className="mt-4 md:mt-6 overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full text-xs md:text-sm">
          <thead>
            <tr className="border-b border-border/80 bg-muted/30">
              {table.columns.map((c, ci) => (
                <th key={ci} className="group px-2 md:px-3 py-2 text-left">
                  <div className="flex items-center">
                    <input
                      value={c}
                      onChange={(e) =>
                        onChange((t) => ({
                          ...t,
                          columns: t.columns.map((x, i) =>
                            i === ci ? e.target.value.replace(/\s/g, "_") : x,
                          ),
                        }))
                      }
                      aria-label={`Colonne ${ci + 1}`}
                      className={`${cellInput} font-mono text-[10px] md:text-[11px] font-semibold uppercase tracking-wider text-muted-foreground`}
                    />
                    {table.columns.length > 1 && (
                      <button
                        onClick={() =>
                          onChange((t) => ({
                            ...t,
                            columns: t.columns.filter((_, i) => i !== ci),
                            rows: t.rows.map((r) => r.filter((_, i) => i !== ci)),
                          }))
                        }
                        aria-label={`Supprimer la colonne ${c}`}
                        className="shrink-0 rounded p-1 text-muted-foreground opacity-30 transition-opacity hover:text-destructive group-hover:opacity-100 md:opacity-0"
                      >
                        <X className="size-3.5" />
                      </button>
                    )}
                  </div>
                </th>
              ))}
              <th className="w-10 md:w-12 px-2 md:px-3">
                <button
                  onClick={() =>
                    onChange((t) => ({
                      ...t,
                      columns: [...t.columns, `col${t.columns.length + 1}`],
                      rows: t.rows.map((r) => [...r, ""]),
                    }))
                  }
                  aria-label="Ajouter une colonne"
                  title="Ajouter une colonne"
                  className="grid size-7 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <Plus className="size-4" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r, ri) => (
              <tr
                key={ri}
                className="group border-b border-border/40 last:border-0 hover:bg-muted/10 transition-colors"
              >
                {table.columns.map((_, ci) => (
                  <td key={ci} className="px-2 md:px-3 py-1">
                    <input
                      value={r[ci] ?? ""}
                      onChange={(e) =>
                        onChange((t) => ({
                          ...t,
                          rows: t.rows.map((row, i) =>
                            i === ri ? row.map((v, j) => (j === ci ? e.target.value : v)) : row,
                          ),
                        }))
                      }
                      aria-label={`Ligne ${ri + 1}, ${table.columns[ci]}`}
                      className={`${cellInput} tabular-nums text-foreground/90`}
                    />
                  </td>
                ))}
                <td className="px-2 md:px-3">
                  <button
                    onClick={() =>
                      onChange((t) => ({ ...t, rows: t.rows.filter((_, i) => i !== ri) }))
                    }
                    aria-label={`Supprimer la ligne ${ri + 1}`}
                    className="grid size-7 place-items-center rounded text-muted-foreground opacity-30 transition-opacity hover:text-destructive group-hover:opacity-100 md:opacity-0"
                  >
                    <Trash2 className="size-3.5 md:size-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          onClick={() => onChange((t) => ({ ...t, rows: [...t.rows, t.columns.map(() => "")] }))}
          className="flex w-full items-center gap-2 border-t border-border/60 px-4 md:px-5 py-3 text-xs md:text-sm text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
        >
          <Plus className="size-4" />
          Ajouter une ligne
        </button>
      </div>
    </>
  );
}
