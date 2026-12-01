import type { DatasetId } from "./exercise-data";

export const LEVELS = ["Facile", "Intermédiaire", "Difficile", "Super difficile"] as const;
export type Level = (typeof LEVELS)[number];

export interface Exercise {
  id: string;
  level: Level;
  dataset: DatasetId;
  operators: string[];
  prompt: string;
  solution: string;
}

export const EXERCISES: Exercise[] = [
  // Facile — projections, sélections et premières compositions.
  { id: "F01", level: "Facile", dataset: "company", operators: ["π"], prompt: "Afficher uniquement le nom de tous les employés.", solution: "π name (Employees)" },
  { id: "F02", level: "Facile", dataset: "bookstore", operators: ["π"], prompt: "Afficher le titre et l’année de publication de chaque livre.", solution: "π title, year (Books)" },
  { id: "F03", level: "Facile", dataset: "school", operators: ["σ", "="], prompt: "Trouver tous les étudiants de niveau L1.", solution: "σ level = 'L1' (Students)" },
  { id: "F04", level: "Facile", dataset: "store", operators: ["σ", ">"], prompt: "Trouver les commandes dont le total est strictement supérieur à 100.", solution: "σ total > 100 (Orders)" },
  { id: "F05", level: "Facile", dataset: "cinema", operators: ["π"], prompt: "Lister les genres de films présents dans la base, sans doublon.", solution: "π genre (Films)" },
  { id: "F06", level: "Facile", dataset: "sports", operators: ["σ", "="], prompt: "Afficher toutes les informations des joueurs de l’équipe 10.", solution: "σ team_id = 10 (Players)" },
  { id: "F07", level: "Facile", dataset: "travel", operators: ["π"], prompt: "Afficher uniquement les destinations des trajets.", solution: "π destination (Routes)" },
  { id: "F08", level: "Facile", dataset: "music", operators: ["π", "σ", ">"], prompt: "Afficher le nom des albums sortis après 2020.", solution: "π album_name (σ release_year > 2020 (Albums))" },
  { id: "F09", level: "Facile", dataset: "projects", operators: ["π"], prompt: "Afficher le nom et le budget de chaque projet.", solution: "π project_name, budget (Projects)" },
  { id: "F10", level: "Facile", dataset: "restaurant", operators: ["σ", "<"], prompt: "Trouver les plats qui coûtent moins de 10.", solution: "σ price < 10 (Dishes)" },
  { id: "F11", level: "Facile", dataset: "health", operators: ["π"], prompt: "Lister les spécialités médicales présentes, sans doublon.", solution: "π specialty (Doctors)" },
  { id: "F12", level: "Facile", dataset: "tech", operators: ["π"], prompt: "Afficher uniquement le nom des services informatiques.", solution: "π service_name (Services)" },
  { id: "F13", level: "Facile", dataset: "bookstore", operators: ["π", "σ", "="], prompt: "Afficher le titre des livres de science-fiction.", solution: "π title (σ genre = 'Science-fiction' (Books))" },
  { id: "F14", level: "Facile", dataset: "store", operators: ["π", "σ", "="], prompt: "Afficher le nom des clients qui habitent à Paris.", solution: "π customer_name (σ city = 'Paris' (Customers))" },
  { id: "F15", level: "Facile", dataset: "school", operators: ["π", "σ", "="], prompt: "Afficher le nom des cours enseignés par Martin.", solution: "π course_name (σ teacher = 'Martin' (Courses))" },
  { id: "F16", level: "Facile", dataset: "cinema", operators: ["π", "σ", ">"], prompt: "Afficher le titre des films qui durent plus de 120 minutes.", solution: "π title (σ duration > 120 (Films))" },

  // Intermédiaire — conditions composées, jointures et opérations ensemblistes.
  { id: "I01", level: "Intermédiaire", dataset: "company", operators: ["σ", "∧", "≥"], prompt: "Trouver les employés du département 10 gagnant au moins 77 000.", solution: "σ salary ≥ 77000 ∧ dept_id = 10 (Employees)" },
  { id: "I02", level: "Intermédiaire", dataset: "bookstore", operators: ["σ", "∨"], prompt: "Trouver les livres publiés avant 1950 ou appartenant au genre science-fiction.", solution: "σ year < 1950 ∨ genre = 'Science-fiction' (Books)" },
  { id: "I03", level: "Intermédiaire", dataset: "company", operators: ["π", "σ", "∧", "≤", "≥"], prompt: "Afficher le nom des employés dont le salaire est compris entre 58 000 et 77 000, bornes incluses.", solution: "π name (σ salary ≥ 58000 ∧ salary ≤ 77000 (Employees))" },
  { id: "I04", level: "Intermédiaire", dataset: "store", operators: ["π", "⋈"], prompt: "Afficher le nom du client et le total de chacune de ses commandes.", solution: "π customer_name, total (Orders ⋈ Customers)" },
  { id: "I05", level: "Intermédiaire", dataset: "sports", operators: ["⋉"], prompt: "Garder les joueurs dont l’équipe existe dans Teams, sans ajouter de colonne.", solution: "Players ⋉ Teams" },
  { id: "I06", level: "Intermédiaire", dataset: "music", operators: ["▷"], prompt: "Trouver les albums dont l’artiste n’existe pas dans Artists.", solution: "Albums ▷ Artists" },
  { id: "I07", level: "Intermédiaire", dataset: "company", operators: ["π", "σ", "∪"], prompt: "Créer la liste des noms des employés gagnant plus de 80 000 ou moins de 65 000 avec une union.", solution: "π name (σ salary > 80000 (Employees)) ∪ π name (σ salary < 65000 (Employees))" },
  { id: "I08", level: "Intermédiaire", dataset: "bookstore", operators: ["π", "σ", "∩"], prompt: "Avec une intersection, trouver les titres des livres publiés depuis 1950 qui sont de science-fiction.", solution: "π title (σ year ≥ 1950 (Books)) ∩ π title (σ genre = 'Science-fiction' (Books))" },
  { id: "I09", level: "Intermédiaire", dataset: "store", operators: ["π", "−"], prompt: "Avec une différence, trouver les identifiants des clients qui n’ont passé aucune commande.", solution: "π customer_id (Customers) − π customer_id (Orders)" },
  { id: "I10", level: "Intermédiaire", dataset: "restaurant", operators: ["σ", "¬"], prompt: "Trouver les plats qui ne sont pas des entrées en utilisant la négation.", solution: "σ ¬ category = 'Entrée' (Dishes)" },
  { id: "I11", level: "Intermédiaire", dataset: "cinema", operators: ["π", "⋈"], prompt: "Afficher le titre de chaque film et le nom de son réalisateur.", solution: "π title, director_name (Films ⋈ Directed ⋈ Directors)" },
  { id: "I12", level: "Intermédiaire", dataset: "travel", operators: ["⋉"], prompt: "Garder uniquement les trajets pour lesquels au moins un billet existe.", solution: "Routes ⋉ Tickets" },
  { id: "I13", level: "Intermédiaire", dataset: "tech", operators: ["▷"], prompt: "Trouver les services qui ne sont déployés sur aucun serveur.", solution: "Services ▷ Deployments" },
  { id: "I14", level: "Intermédiaire", dataset: "projects", operators: ["π", "σ", "∪"], prompt: "Réunir les noms des projets dont le budget dépasse 40 000 et ceux dont le budget est inférieur à 40 000.", solution: "π project_name (σ budget > 40000 (Projects)) ∪ π project_name (σ budget < 40000 (Projects))" },
  { id: "I15", level: "Intermédiaire", dataset: "health", operators: ["π", "σ", "∩"], prompt: "Avec une intersection, trouver les patients parisiens dont l’identifiant n’est pas PA1.", solution: "π patient_name (σ city = 'Paris' (Patients)) ∩ π patient_name (σ patient_id != 'PA1' (Patients))" },
  { id: "I16", level: "Intermédiaire", dataset: "store", operators: ["σ", "⋈", "∧"], prompt: "Trouver les commandes d’au moins 80 passées par un client de Paris.", solution: "σ total ≥ 80 ∧ city = 'Paris' (Orders ⋈ Customers)" },

  // Difficile — compositions imbriquées, jointures multiples et division.
  { id: "D01", level: "Difficile", dataset: "company", operators: ["π", "σ", "⋈"], prompt: "Afficher le nom des employés du département Ingénierie.", solution: "π name (σ dept_name = 'Ingénierie' (Employees ⋈ Departments))" },
  { id: "D02", level: "Difficile", dataset: "bookstore", operators: ["π", "σ", "⋈"], prompt: "Afficher les lecteurs qui ont lu un livre de science-fiction, sans doublon.", solution: "π reader (σ genre = 'Science-fiction' (Books ⋈ Reading))" },
  { id: "D03", level: "Difficile", dataset: "school", operators: ["π", "⋉"], prompt: "Afficher les noms des étudiants inscrits à au moins un cours.", solution: "π student_name (Students ⋉ Enrollments)" },
  { id: "D04", level: "Difficile", dataset: "store", operators: ["π", "▷"], prompt: "Afficher les noms des produits qui n’apparaissent dans aucune commande.", solution: "π product_name (Products ▷ OrderItems)" },
  { id: "D05", level: "Difficile", dataset: "cinema", operators: ["π", "σ", "⋈"], prompt: "Afficher les spectateurs qui ont un film de science-fiction dans leur liste.", solution: "π viewer (σ genre = 'Science-fiction' (Films ⋈ Watchlist))" },
  { id: "D06", level: "Difficile", dataset: "sports", operators: ["π", "σ", "∪"], prompt: "Réunir les noms des joueurs des équipes 10 et 20 avec une union.", solution: "π player_name (σ team_id = 10 (Players)) ∪ π player_name (σ team_id = 20 (Players))" },
  { id: "D07", level: "Difficile", dataset: "music", operators: ["π", "σ", "∩"], prompt: "Trouver les identifiants des morceaux présents à la fois dans les playlists de Maya et Leo.", solution: "π track_id (σ user = 'Maya' (Playlist)) ∩ π track_id (σ user = 'Leo' (Playlist))" },
  { id: "D08", level: "Difficile", dataset: "restaurant", operators: ["π", "σ", "−"], prompt: "Trouver les ingrédients de la Soupe qui ne sont pas dans la Pizza.", solution: "π ingredient (σ dish_id = 'D1' (Ingredients)) − π ingredient (σ dish_id = 'D2' (Ingredients))" },
  { id: "D09", level: "Difficile", dataset: "travel", operators: ["π", "σ", "×"], prompt: "Associer chaque nom de gare à chaque trajet réservé par Alex avec un produit cartésien.", solution: "π station_name (Stations) × π route_id (σ passenger = 'Alex' (Tickets))" },
  { id: "D10", level: "Difficile", dataset: "school", operators: ["÷", "π", "σ"], prompt: "Trouver les étudiants inscrits à tous les cours enseignés par Martin.", solution: "Enrollments ÷ π course_id (σ teacher = 'Martin' (Courses))" },
  { id: "D11", level: "Difficile", dataset: "store", operators: ["÷", "π", "σ"], prompt: "Trouver les commandes qui contiennent tous les produits coûtant moins de 100.", solution: "OrderItems ÷ π product_id (σ price < 100 (Products))" },
  { id: "D12", level: "Difficile", dataset: "projects", operators: ["π", "σ", "⋈"], prompt: "Afficher le nom du projet et l’identifiant de ses tâches en cours.", solution: "π project_name, task_id (σ status = 'En cours' (Tasks ⋈ Projects))" },
  { id: "D13", level: "Difficile", dataset: "tech", operators: ["π", "σ", "⋈"], prompt: "Afficher les noms des services déployés sur au moins un serveur de la région eu.", solution: "π service_name (σ region = 'eu' (Services ⋈ Deployments ⋈ Servers))" },
  { id: "D14", level: "Difficile", dataset: "health", operators: ["π", "σ", "⋈"], prompt: "Afficher les noms des médecins qui ont reçu au moins un patient de Paris.", solution: "π doctor_name (σ city = 'Paris' (Visits ⋈ Patients ⋈ Doctors))" },
  { id: "D15", level: "Difficile", dataset: "music", operators: ["π", "σ", "⋈"], prompt: "Afficher les noms des albums qui contiennent au moins un morceau électronique.", solution: "π album_name (σ genre = 'Électronique' (Albums ⋈ Tracks))" },
  { id: "D16", level: "Difficile", dataset: "company", operators: ["÷", "π", "σ"], prompt: "Trouver les employés qui possèdent toutes les compétences de Bruno.", solution: "Assignments ÷ π skill (σ employee = 'Bruno' (Assignments))" },

  // Super difficile — quantification universelle et expressions combinées.
  { id: "S01", level: "Super difficile", dataset: "school", operators: ["÷", "π"], prompt: "Trouver les étudiants inscrits à tous les cours de la base.", solution: "Enrollments ÷ π course_id (Courses)" },
  { id: "S02", level: "Super difficile", dataset: "music", operators: ["π", "σ", "−"], prompt: "Trouver les utilisateurs dont la playlist contient T1 mais pas T2.", solution: "π user (σ track_id = 'T1' (Playlist)) − π user (σ track_id = 'T2' (Playlist))" },
  { id: "S03", level: "Super difficile", dataset: "store", operators: ["π", "−", "⋈"], prompt: "Afficher les noms des clients qui n’ont passé aucune commande.", solution: "π customer_name ((π customer_id (Customers) − π customer_id (Orders)) ⋈ Customers)" },
  { id: "S04", level: "Super difficile", dataset: "company", operators: ["÷", "π", "σ", "−"], prompt: "Trouver les employés qui ont toutes les compétences de Bruno, mais qui ne connaissent pas Cloud.", solution: "(Assignments ÷ π skill (σ employee = 'Bruno' (Assignments))) − π employee (σ skill = 'Cloud' (Assignments))" },
  { id: "S05", level: "Super difficile", dataset: "company", operators: ["×", "σ", "π", "="], prompt: "En reliant name et employee après un produit cartésien, afficher le nom et les compétences de chaque employé affecté.", solution: "π name, skill (σ name = employee (Employees × Assignments))" },
  { id: "S06", level: "Super difficile", dataset: "company", operators: ["×", "σ", "π", "∧"], prompt: "Trouver les noms des employés gagnant plus de 75 000 qui possèdent Python.", solution: "π name (σ name = employee ∧ skill = 'Python' ∧ salary > 75000 (Employees × Assignments))" },
  { id: "S07", level: "Super difficile", dataset: "company", operators: ["×", "⋈", "σ", "π", "∧"], prompt: "Trouver les noms des employés d’Ingénierie qui possèdent Cloud.", solution: "π name (σ name = employee ∧ skill = 'Cloud' ∧ dept_name = 'Ingénierie' ((Employees × Assignments) ⋈ Departments))" },
  { id: "S08", level: "Super difficile", dataset: "bookstore", operators: ["÷", "π", "σ", "−"], prompt: "Trouver les lecteurs qui ont lu tous les livres de science-fiction mais n’ont pas lu 1984.", solution: "(Reading ÷ π title (σ genre = 'Science-fiction' (Books))) − π reader (σ title = '1984' (Reading))" },
  { id: "S09", level: "Super difficile", dataset: "cinema", operators: ["÷", "π", "σ", "−"], prompt: "Trouver les spectateurs qui ont tous les films de science-fiction dans leur liste, mais pas Parasite.", solution: "(Watchlist ÷ π film_id (σ genre = 'Science-fiction' (Films))) − π viewer (σ film_id = 'F3' (Watchlist))" },
  { id: "S10", level: "Super difficile", dataset: "company", operators: ["π", "σ", "∪", "∩", "−"], prompt: "Trouver les employés qui connaissent SQL ou Cloud, mais pas les deux.", solution: "(π employee (σ skill = 'SQL' (Assignments)) ∪ π employee (σ skill = 'Cloud' (Assignments))) − (π employee (σ skill = 'SQL' (Assignments)) ∩ π employee (σ skill = 'Cloud' (Assignments)))" },
  { id: "S11", level: "Super difficile", dataset: "store", operators: ["÷", "⋈", "π", "σ"], prompt: "Afficher le nom des clients ayant passé une commande contenant tous les produits de moins de 100.", solution: "π customer_name ((OrderItems ÷ π product_id (σ price < 100 (Products))) ⋈ Orders ⋈ Customers)" },
  { id: "S12", level: "Super difficile", dataset: "school", operators: ["÷", "⋈", "σ", "π"], prompt: "Afficher les noms des étudiants de L1 inscrits à tous les cours.", solution: "π student_name (σ level = 'L1' ((Enrollments ÷ π course_id (Courses)) ⋈ Students))" },
];
