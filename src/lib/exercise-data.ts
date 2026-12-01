import type { Relation } from "./relational-algebra";
import { SAMPLE_TABLES } from "./sample-tables";

export const DATASET_IDS = [
  "company",
  "bookstore",
  "school",
  "store",
  "cinema",
  "sports",
  "travel",
  "music",
  "projects",
  "restaurant",
  "health",
  "tech",
] as const;

export type DatasetId = (typeof DATASET_IDS)[number];

export interface ExerciseDataset {
  label: string;
  tables: Relation[];
}

export const EXERCISE_DATASETS: Record<DatasetId, ExerciseDataset> = {
  company: { label: "Entreprise", tables: SAMPLE_TABLES },
  bookstore: {
    label: "Librairie",
    tables: [
      {
        name: "Books",
        columns: ["book_id", "title", "genre", "year"],
        rows: [
          ["B1", "1984", "Dystopie", "1949"],
          ["B2", "Le Petit Prince", "Conte", "1943"],
          ["B3", "Dune", "Science-fiction", "1965"],
          ["B4", "Fondation", "Science-fiction", "1951"],
        ],
      },
      {
        name: "Reading",
        columns: ["reader", "title"],
        rows: [
          ["Emma", "Dune"],
          ["Emma", "Fondation"],
          ["Emma", "1984"],
          ["Max", "Dune"],
          ["Max", "Fondation"],
          ["Léa", "Dune"],
          ["Léa", "Le Petit Prince"],
          ["Hugo", "1984"],
        ],
      },
    ],
  },
  school: {
    label: "École",
    tables: [
      {
        name: "Students",
        columns: ["student_id", "student_name", "level"],
        rows: [["1", "Nora", "L1"], ["2", "Yanis", "L2"], ["3", "Inès", "L1"], ["4", "Malik", "L3"]],
      },
      {
        name: "Courses",
        columns: ["course_id", "course_name", "teacher"],
        rows: [["C1", "Algèbre", "Martin"], ["C2", "SQL", "Bernard"], ["C3", "Réseaux", "Martin"]],
      },
      {
        name: "Enrollments",
        columns: ["student_id", "course_id"],
        rows: [["1", "C1"], ["1", "C2"], ["2", "C1"], ["3", "C1"], ["3", "C2"], ["3", "C3"], ["4", "C3"]],
      },
    ],
  },
  store: {
    label: "Boutique",
    tables: [
      {
        name: "Customers",
        columns: ["customer_id", "customer_name", "city"],
        rows: [["1", "Lina", "Paris"], ["2", "Adam", "Lyon"], ["3", "Zoé", "Paris"], ["4", "Noah", "Lille"]],
      },
      {
        name: "Orders",
        columns: ["order_id", "customer_id", "total"],
        rows: [["101", "1", "120"], ["102", "1", "45"], ["103", "2", "80"], ["104", "3", "200"]],
      },
      {
        name: "Products",
        columns: ["product_id", "product_name", "price"],
        rows: [["P1", "Clavier", "45"], ["P2", "Écran", "200"], ["P3", "Souris", "25"]],
      },
      {
        name: "OrderItems",
        columns: ["order_id", "product_id"],
        rows: [["101", "P1"], ["101", "P3"], ["102", "P3"], ["103", "P1"], ["104", "P2"], ["104", "P1"]],
      },
    ],
  },
  cinema: {
    label: "Cinéma",
    tables: [
      {
        name: "Films",
        columns: ["film_id", "title", "genre", "duration"],
        rows: [
          ["F1", "Arrival", "Science-fiction", "116"],
          ["F2", "Alien", "Science-fiction", "117"],
          ["F3", "Parasite", "Thriller", "132"],
          ["F4", "Amélie", "Comédie", "122"],
        ],
      },
      {
        name: "Directors",
        columns: ["director_id", "director_name", "country"],
        rows: [["D1", "Villeneuve", "Canada"], ["D2", "Bong", "Corée"], ["D3", "Chazelles", "France"]],
      },
      {
        name: "Directed",
        columns: ["film_id", "director_id"],
        rows: [["F1", "D1"], ["F3", "D2"], ["F4", "D3"]],
      },
      {
        name: "Watchlist",
        columns: ["viewer", "film_id"],
        rows: [["Maya", "F1"], ["Maya", "F2"], ["Maya", "F3"], ["Leo", "F1"], ["Leo", "F2"], ["Nora", "F3"], ["Nora", "F4"]],
      },
    ],
  },
  sports: {
    label: "Sport",
    tables: [
      {
        name: "Teams",
        columns: ["team_id", "team_name", "city"],
        rows: [["10", "Racing", "Paris"], ["20", "Union", "Lyon"], ["30", "Atlético", "Madrid"]],
      },
      {
        name: "Players",
        columns: ["player_id", "player_name", "team_id", "number"],
        rows: [["1", "Malik", "10", "9"], ["2", "Sarah", "10", "11"], ["3", "Theo", "20", "7"], ["4", "Lena", "40", "5"]],
      },
    ],
  },
  travel: {
    label: "Voyages",
    tables: [
      {
        name: "Stations",
        columns: ["station_id", "station_name", "city"],
        rows: [["S1", "Nord", "Paris"], ["S2", "Part-Dieu", "Lyon"], ["S3", "Saint-Charles", "Marseille"]],
      },
      {
        name: "Routes",
        columns: ["route_id", "origin", "destination", "duration"],
        rows: [["R1", "Paris", "Lyon", "120"], ["R2", "Lyon", "Marseille", "110"], ["R3", "Paris", "Marseille", "180"], ["R4", "Lille", "Paris", "60"]],
      },
      {
        name: "Tickets",
        columns: ["passenger", "route_id"],
        rows: [["Alex", "R1"], ["Alex", "R3"], ["Ines", "R1"], ["Ines", "R2"], ["Ines", "R3"], ["Sam", "R4"]],
      },
    ],
  },
  music: {
    label: "Musique",
    tables: [
      {
        name: "Artists",
        columns: ["artist_id", "artist_name", "country"],
        rows: [["A1", "Nuits", "France"], ["A2", "Echoes", "Royaume-Uni"]],
      },
      {
        name: "Albums",
        columns: ["album_id", "album_name", "artist_id", "release_year"],
        rows: [["AL1", "Lueurs", "A1", "2020"], ["AL2", "Orbites", "A1", "2024"], ["AL3", "Signals", "A2", "2018"], ["AL4", "Lost", "A9", "2022"]],
      },
      {
        name: "Tracks",
        columns: ["track_id", "album_id", "genre"],
        rows: [["T1", "AL1", "Électronique"], ["T2", "AL1", "Ambient"], ["T3", "AL2", "Électronique"], ["T4", "AL3", "Rock"]],
      },
      {
        name: "Playlist",
        columns: ["user", "track_id"],
        rows: [["Maya", "T1"], ["Maya", "T2"], ["Maya", "T3"], ["Leo", "T1"], ["Leo", "T3"], ["Zoe", "T4"]],
      },
    ],
  },
  projects: {
    label: "Projets",
    tables: [
      {
        name: "Projects",
        columns: ["project_id", "project_name", "budget"],
        rows: [["P1", "Atlas", "50000"], ["P2", "Nova", "80000"], ["P3", "Iris", "30000"]],
      },
      {
        name: "Tasks",
        columns: ["task_id", "project_id", "status", "hours"],
        rows: [["T1", "P1", "Terminé", "12"], ["T2", "P1", "En cours", "8"], ["T3", "P2", "En cours", "20"], ["T4", "P4", "À faire", "5"]],
      },
    ],
  },
  restaurant: {
    label: "Restaurant",
    tables: [
      {
        name: "Dishes",
        columns: ["dish_id", "dish_name", "category", "price"],
        rows: [["D1", "Soupe", "Entrée", "8"], ["D2", "Pizza", "Plat", "14"], ["D3", "Salade", "Entrée", "10"], ["D4", "Tiramisu", "Dessert", "7"]],
      },
      {
        name: "Ingredients",
        columns: ["dish_id", "ingredient"],
        rows: [["D1", "Tomate"], ["D1", "Oignon"], ["D2", "Tomate"], ["D2", "Fromage"], ["D3", "Laitue"], ["D3", "Tomate"], ["D4", "Café"], ["D4", "Cacao"]],
      },
    ],
  },
  health: {
    label: "Santé",
    tables: [
      {
        name: "Doctors",
        columns: ["doctor_id", "doctor_name", "specialty"],
        rows: [["DR1", "Martin", "Généraliste"], ["DR2", "Bernard", "Dentiste"], ["DR3", "Petit", "Généraliste"]],
      },
      {
        name: "Patients",
        columns: ["patient_id", "patient_name", "city"],
        rows: [["PA1", "Nora", "Paris"], ["PA2", "Yanis", "Lyon"], ["PA3", "Inès", "Paris"]],
      },
      {
        name: "Visits",
        columns: ["visit_id", "doctor_id", "patient_id"],
        rows: [["V1", "DR1", "PA1"], ["V2", "DR2", "PA2"], ["V3", "DR3", "PA3"], ["V4", "DR1", "PA3"]],
      },
    ],
  },
  tech: {
    label: "Services informatiques",
    tables: [
      {
        name: "Services",
        columns: ["service_id", "service_name", "price"],
        rows: [["SV1", "API", "100"], ["SV2", "Web", "80"], ["SV3", "Batch", "40"]],
      },
      {
        name: "Servers",
        columns: ["server_id", "server_name", "region"],
        rows: [["SR1", "Atlas", "eu"], ["SR2", "Nova", "us"], ["SR3", "Iris", "eu"]],
      },
      {
        name: "Deployments",
        columns: ["service_id", "server_id"],
        rows: [["SV1", "SR1"], ["SV1", "SR2"], ["SV2", "SR1"]],
      },
    ],
  },
};

export function getExerciseTables(id: DatasetId): Relation[] {
  return EXERCISE_DATASETS[id].tables.map((table) => ({
    ...table,
    columns: [...table.columns],
    rows: table.rows.map((row) => [...row]),
  }));
}
