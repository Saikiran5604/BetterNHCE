export const SEMESTERS = [
  { id: 1, name: "Semester 1" },
  { id: 2, name: "Semester 2" },
  { id: 3, name: "Semester 3" },
  { id: 4, name: "Semester 4" },
];

export const CONTENT_TYPES = [
  "Notes",
  "Slides",
  "Textbooks",
  "Question Papers",
  "Question Banks",
  "Syllabus",
] as const;

export type ContentType = (typeof CONTENT_TYPES)[number];

export interface Subject {
  code: string;
  name: string;
  semester: number;
  credits?: number;
}

export const SUBJECTS: Subject[] = [
  // Semester 1
  { code: "24SCS11", name: "Mathematics for Computational Thinking", semester: 1, credits: 3 },
  { code: "24SCS12", name: "Advanced Algorithms", semester: 1, credits: 3 },
  { code: "24SCS13", name: "Concurrent Programming", semester: 1, credits: 3 },
  { code: "24SCS14", name: "UX/UI Design Principles", semester: 1, credits: 3 },
  { code: "24SCS15", name: "Research Methodology and IPR", semester: 1, credits: 3 },
  { code: "24SCL16", name: "Advanced Algorithms Lab", semester: 1, credits: 2 },
  { code: "24SCL17", name: "UX/UI Design Principles Lab", semester: 1, credits: 2 },

  // Semester 2
  { code: "24SCS21", name: "Cloud Computing & Virtualization", semester: 2, credits: 3 },
  { code: "24SCS22", name: "Devops", semester: 2, credits: 3 },
  { code: "24SCS23", name: "Artificial Intelligence", semester: 2, credits: 3 },
  { code: "24SCS24X", name: "Professional Elective - 1", semester: 2, credits: 3 },
  { code: "24SCS25X", name: "Professional Elective - 2", semester: 2, credits: 3 },
  { code: "24SCL26", name: "Cloud Computing & Virtualization Lab", semester: 2, credits: 2 },
  { code: "24SCL27", name: "Devops Lab", semester: 2, credits: 2 },

  // Semester 3
  { code: "24SCS31X", name: "Elective - II", semester: 3, credits: 4 },
  { code: "24SCS32X", name: "Elective - III", semester: 3, credits: 4 },
  { code: "24SCL33", name: "Seminar", semester: 3, credits: 2 },
  { code: "24SCS34", name: "Dissertation Phase - I", semester: 3, credits: 12 },

  // Semester 4
  { code: "24SCS41", name: "Dissertation Phase - II", semester: 4, credits: 20 },
];

export interface SyllabusLink {
  year: string;
  links: { label: string; url: string }[];
}

const BASE = "https://department-of-computer-science-engineering.newhorizoncollegeofengineering.in/wp-content/uploads";

export const SYLLABUS_LINKS: SyllabusLink[] = [
  {
    year: "2025-26",
    links: [
      { label: "1st Year Syllabus", url: `${BASE}/2025/11/M.Tech-CSE-1st-Year-Syllabus-2025-2026.pdf` },
      { label: "2nd Year Syllabus", url: `${BASE}/2025/11/M.Tech-CSE-2nd-Year-Syllabus-2025-2026.pdf` },
    ],
  },
  {
    year: "2024-25",
    links: [
      { label: "1st Year Syllabus", url: `${BASE}/2025/05/M.Tech-CSE-1st-Year-Syllabus.pdf.pdf` },
      { label: "2nd Year Syllabus", url: `${BASE}/2026/02/2nd-Year-Syllabus.pdf` },
    ],
  },
  {
    year: "2023-24",
    links: [
      { label: "1st & 2nd Semester Syllabus", url: `${BASE}/2024/03/MTech-CSE-1st-and-2nd-Semester-Syllabus.pdf` },
      { label: "3rd & 4th Semester Syllabus", url: `${BASE}/2024/03/MTech-CSE-3rd-and-4th-Semester-Syllabus.pdf` },
    ],
  },
  {
    year: "2022-23",
    links: [
      { label: "1st Year Syllabus", url: `${BASE}/2022/12/M.Tech-CSE-Sem-1-2-2022-80Credits.pdf` },
      { label: "2nd Year Syllabus", url: `${BASE}/2022/08/MTECH_2nd-Year_2021-2023.pdf` },
    ],
  },
  {
    year: "2021-22",
    links: [
      { label: "1st Year Syllabus", url: `${BASE}/2021/09/MTECH_1st-Year_2021-2023-1.pdf` },
      { label: "2nd Year Syllabus", url: `${BASE}/2021/09/MTECH_2nd-Year_2020-2022-1.pdf` },
    ],
  },
];
