// Fills the database with one demo student and their courses. Run with: npx prisma db seed
// Numbers match the design PDF where it shows them. Dates are relative to today.
import bcrypt from "bcryptjs";
import { createPrismaClient } from "../src/server/prisma-client";
import { seedQuizQuestions } from "./quiz-questions";
import { seedRegistrationCatalog } from "./registration-catalog";

const db = createPrismaClient();

const DAY = 24 * 60 * 60 * 1000;
const MALAYSIA = 8 * 60 * 60 * 1000; // UTC+8, no daylight saving

// `minutes` ago, for replies that should say "1h" or "40m".
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);

// `days` from today at hour:minute Malaysia time, whatever timezone this computer is in.
function fromNow(days: number, hour = 23, minute = 59) {
  const my = new Date(Date.now() + MALAYSIA + days * DAY); // read the UTC fields as Malaysian ones
  return new Date(
    Date.UTC(
      my.getUTCFullYear(),
      my.getUTCMonth(),
      my.getUTCDate(),
      hour,
      minute,
    ) - MALAYSIA,
  );
}

// Today is in teaching week 8, as in the designs ("Week 8 of 14" on Home, Lab 7 due tomorrow,
// Quiz 3 on forms and validation open today). So week 1 started on the Monday 7 weeks before this one.
const WEEK = 8;
const SEMESTER_START = (() => {
  const sinceMonday = (new Date(Date.now() + MALAYSIA).getUTCDay() + 6) % 7;
  return fromNow(-(sinceMonday + (WEEK - 1) * 7), 0, 0);
})();

function weekStart(week: number) {
  return new Date(SEMESTER_START.getTime() + (week - 1) * 7 * DAY);
}

// A time in teaching week `week`: `day` days after its Monday, at hour:minute Malaysia time.
// Never later than a few minutes ago, so this week's files are never in the future.
function inWeek(week: number, day: number, hour: number, minute = 0) {
  const at = new Date(
    weekStart(week).getTime() + day * DAY + (hour * 60 + minute) * 60_000,
  );
  return new Date(Math.min(at.getTime(), Date.now() - 5 * 60_000));
}

// Web Development's weekly topics. Week 8's recording is the one with a real video (public/videos).
const WEB_TOPICS = [
  "Introduction to the web",
  "HTML basics",
  "CSS basics",
  "Box model",
  "Responsive layout",
  "JavaScript basics",
  "DOM events",
  "Forms and validation",
  "Fetch and JSON",
  "Server-side basics",
  "Databases on the web",
  "Sessions and security",
  "Deployment",
  "Revision",
];

// Web Development files, by week, as on screen 10: slides, lab files and a recording for every week
// so far, a few extras, and the past papers ("week 0"). Files other than the Lecture 8 recording
// link to "#".
const WEB_MATERIALS = [
  ...WEB_TOPICS.slice(0, WEEK).flatMap((topic, i) => {
    const week = i + 1;
    const realVideo = week === 8;
    return [
      {
        title: `Lecture ${week} slides`,
        kind: "pdf",
        url: "#",
        week,
        topic,
        sizeBytes: 2_400_000,
        createdAt: inWeek(week, 2, 13, 40),
      },
      {
        title: `Lab ${week} starter files`,
        kind: "zip",
        url: "#",
        week,
        topic,
        sizeBytes: 380_000,
        createdAt: inWeek(week, 0, 16),
      },
      {
        title: `Lecture ${week} recording`,
        kind: "video",
        url: realVideo ? "/videos/lecture-8.mp4" : "#",
        week,
        topic,
        sizeBytes: realVideo ? 210_000_000 : 190_000_000,
        durationMin: realVideo ? 48 : 45,
        captions: "English",
        captionsUrl: realVideo ? "/videos/lecture-8.vtt" : null,
        createdAt: inWeek(week, 0, 15),
      },
    ];
  }),
  {
    title: "Course outline",
    kind: "pdf",
    url: "#",
    week: 1,
    topic: WEB_TOPICS[0],
    sizeBytes: 412_000,
    createdAt: inWeek(1, 0, 9),
  },
  // extras
  ...[
    { title: "Flexbox cheat sheet", kind: "pdf", week: 5, sizeBytes: 140_000 },
    {
      title: "CSS grid reading",
      kind: "link",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Grids",
      week: 5,
    },
    {
      title: "DOM events cheat sheet",
      kind: "pdf",
      week: 7,
      sizeBytes: 160_000,
    },
  ].map((f) => ({
    url: "#",
    ...f,
    topic: WEB_TOPICS[f.week - 1],
    createdAt: inWeek(f.week, 2, 14),
  })),
  ...[2023, 2024, 2025].map((year) => ({
    title: `Final exam ${year}`,
    kind: "pdf",
    url: "#",
    week: 0,
    topic: "Past papers",
    sizeBytes: 520_000,
    createdAt: fromNow(-120),
  })),
];

// The other courses: the course outline, then slides and a tutorial for every week so far.
function otherMaterials() {
  return [
    {
      title: "Course outline",
      kind: "pdf",
      url: "#",
      week: 1,
      sizeBytes: 412_000,
      createdAt: inWeek(1, 0, 9),
    },
    ...Array.from({ length: WEEK }, (_, i) => i + 1).flatMap((week) => [
      {
        title: `Lecture ${week} slides`,
        kind: "slides",
        url: "#",
        week,
        sizeBytes: 2_400_000,
        createdAt: inWeek(week, 0, 11),
      },
      {
        title: `Tutorial ${week}`,
        kind: "pdf",
        url: "#",
        week,
        sizeBytes: 220_000,
        createdAt: inWeek(week, 1, 16),
      },
    ]),
  ];
}

// Ali is in Year 2 Sem 1 (2026/2027), registering now, so the courses he is still taking and has
// not been graded for belong to his last semester. Registration for Sem 1 2026/2027 starts empty.
const CURRENT = "Sem 2 · 2025/2026";

// This semester. The first five match the designs.
const CURRENT_COURSES = [
  {
    code: "BIC21203",
    scanCode: "21203", // numeric-only 5-digit scan code for manual entry
    shortName: "WEB",
    name: "Pembangunan Web",
    credits: 3,
    section: 2,
    lecturer: "Ahmad Tajudin bin Baharin",
    room: "Bilik 2-14, Blok A, FSKTM",
    schedule: "Thu 10:00 AM, I-B8-T1-GS",
    exam: fromNow(46, 9, 0),
    venue: "DSI",
    markedItems: 0,
    percent: 0,
  },
  {
    code: "BIC20903",
    scanCode: "20903",
    shortName: "OOP",
    name: "Pengaturcaraan Berorientasikan Objek",
    credits: 3,
    section: 1,
    lecturer: "Norfaradilla binti Wahid",
    room: "Bilik 2-08, Blok A, FSKTM",
    schedule: "Wed 2:00 PM, I-PERP-BT9-GS",
    exam: fromNow(49, 9, 0),
    venue: "DSI",
    markedItems: 6,
    percent: 0.77,
  },
  {
    code: "BIE20103",
    scanCode: "20103",
    shortName: "KK",
    name: "Kejuruteraan Keperluan",
    credits: 3,
    section: 1,
    lecturer: "Ruhaya binti Ab.aziz",
    room: "Bilik 3-11, Blok B, FSKTM",
    schedule: "Mon 2:00 PM, I-BT4",
    exam: fromNow(52, 14, 30),
    venue: "DK1",
    markedItems: 5,
    percent: 0.73,
  },
  {
    code: "BIE20203",
    shortName: "RBP",
    name: "Reka Bentuk Perisian",
    credits: 3,
    section: 1,
    lecturer: "Nur Liyana binti Sulaiman",
    room: "Bilik 3-05, Blok B, FSKTM",
    schedule: "Wed 10:00 AM, I-PERP-BT8-GS",
    exam: fromNow(57, 9, 0),
    venue: "DSI",
    markedItems: 5,
    percent: 0.69,
  },
  {
    code: "UQU10103",
    shortName: "KEN",
    name: "Kenegaraan",
    credits: 3,
    section: 1,
    lecturer: "Shahidah binti Hamzah",
    room: "Bilik 1-02, Pusat Pengajian Umum",
    schedule: "Thu 11:00 AM, Q-DUMMY-DK1 INDUK",
    exam: fromNow(50, 9, 0),
    venue: "BT3",
    markedItems: 6,
    percent: 0.84,
  },
  {
    code: "BIC21102",
    shortName: "EPK",
    name: "Etika Profesional dan Keselamatan Pekerjaan",
    credits: 2,
    section: 3,
    lecturer: "Nur Ziadah binti Harun",
    room: "Bilik 2-21, Blok A, FSKTM",
    schedule: "Wed 8:00 AM, I-B8-T2-GS",
    exam: fromNow(53, 9, 0),
    venue: "DK2",
    markedItems: 4,
    percent: 0.81,
  },
];

// The Lecturer tab (screen 12). Web Development has the design's details; the rest are made up
// in the same style so every course's tab is filled in.
const walkIn = "walk-in";
const emailFirst = "email";
const LECTURER_DETAILS: Record<
  string,
  {
    position: string;
    phone: string;
    hours: { day: number; start: number; end: number; booking: string }[];
  }
> = {
  BIC21203: {
    position: "Senior Lecturer · Software Engineering, FSKTM",
    phone: "07-453 3721",
    hours: [
      { day: 1, start: 10 * 60, end: 12 * 60, booking: walkIn },
      { day: 3, start: 14 * 60, end: 16 * 60, booking: emailFirst },
    ],
  },
  BIC20903: {
    position: "Senior Lecturer · Software Engineering, FSKTM",
    phone: "07-453 3654",
    hours: [
      { day: 0, start: 9 * 60, end: 11 * 60, booking: walkIn },
      { day: 3, start: 15 * 60, end: 17 * 60, booking: emailFirst },
    ],
  },
  BIE20103: {
    position: "Lecturer · Software Engineering, FSKTM",
    phone: "07-453 3689",
    hours: [
      { day: 1, start: 14 * 60, end: 16 * 60, booking: walkIn },
      { day: 4, start: 9 * 60, end: 10 * 60, booking: emailFirst },
    ],
  },
  BIE20203: {
    position: "Lecturer · Software Engineering, FSKTM",
    phone: "07-453 3702",
    hours: [
      { day: 0, start: 14 * 60, end: 16 * 60, booking: emailFirst },
      { day: 2, start: 10 * 60, end: 12 * 60, booking: walkIn },
    ],
  },
  UQU10103: {
    position: "Lecturer · Centre for General Studies",
    phone: "07-453 3910",
    hours: [{ day: 2, start: 9 * 60, end: 11 * 60, booking: walkIn }],
  },
  BIC21102: {
    position: "Senior Lecturer · Information Security, FSKTM",
    phone: "07-453 3745",
    hours: [
      { day: 1, start: 9 * 60, end: 11 * 60, booking: emailFirst },
      { day: 3, start: 10 * 60, end: 12 * 60, booking: walkIn },
    ],
  },
};

// Past semesters, already graded.
const PAST_COURSES = [
  {
    session: "Sem 1 · 2025/2026",
    code: "BIC10203",
    shortName: "AP",
    name: "Algoritma dan Pengaturcaraan",
    credits: 3,
    grade: "A-",
  },
  {
    session: "Sem 1 · 2025/2026",
    code: "BIC10003",
    shortName: "MK",
    name: "Fundamental Mathematics for Computer Science",
    credits: 3,
    grade: "B+",
  },
  {
    session: "Sem 1 · 2025/2026",
    code: "BIE10103",
    shortName: "PKP",
    name: "Prinsip Kejuruteraan Perisian",
    credits: 3,
    grade: "A",
  },
  {
    session: "Sem 1 · 2025/2026",
    code: "BIC10503",
    shortName: "SK",
    name: "Senibina Komputer",
    credits: 3,
    grade: "B+",
  },
  {
    session: "Sem 1 · 2025/2026",
    code: "UQI10102",
    shortName: "PI",
    name: "Pengajian Islam",
    credits: 2,
    grade: "A",
  },
  {
    session: "Sem 1 · 2025/2026",
    code: "UQU10303",
    shortName: "PKM",
    name: "Pengajian dan Kebudayaan Malaysia",
    credits: 3,
    grade: "A",
  },
  {
    session: "Sem 2 · 2025/2026",
    code: "BIC10403",
    shortName: "SD",
    name: "Data Structure",
    credits: 3,
    grade: "A",
  },
  {
    session: "Sem 2 · 2025/2026",
    code: "BIC21003",
    shortName: "SAD",
    name: "System Analysis and Design",
    credits: 3,
    grade: "A-",
  },
  {
    session: "Sem 2 · 2025/2026",
    code: "BIC31502",
    shortName: "CI",
    name: "Creativity and Innovation",
    credits: 2,
    grade: "A+",
  },
  {
    session: "Sem 2 · 2025/2026",
    code: "BIW20303",
    shortName: "WD",
    name: "Web Design",
    credits: 3,
    grade: "A+",
  },
  {
    session: "Sem 2 · 2025/2026",
    code: "BIW20503",
    shortName: "DNP",
    name: ".NET Programming",
    credits: 3,
    grade: "B+",
  },
  {
    session: "Sem 2 · 2025/2026",
    code: "UHB10802",
    shortName: "JC1",
    name: "Japanese Communication 1",
    credits: 2,
    grade: "A+",
  },
  {
    session: "Sem 2 · 2025/2026",
    code: "UQI11202",
    shortName: "PCI",
    name: "Philosophy and Current Issues",
    credits: 2,
    grade: "A+",
  },
];

// Web Development marks, exactly as on screen 14 (24.6 of 28 marked, class average 74%).
const WEB_MARKS = [
  {
    category: "Labs",
    title: "Lab 1 to Lab 6",
    score: 15.3,
    outOf: 17,
    classAverage: 13.1,
  },
  {
    category: "Labs",
    title: "Lab 7 report",
    score: null,
    outOf: 3,
    dueAt: fromNow(1),
  },
  {
    category: "Quizzes",
    title: "Quiz 1 · HTML and CSS",
    score: 2.7,
    outOf: 3,
    classAverage: 2.2,
  },
  {
    category: "Quizzes",
    title: "Quiz 2 · JavaScript basics",
    score: 2.6,
    outOf: 3,
    classAverage: 2.1,
  },
  {
    category: "Quizzes",
    title: "Quiz 3 · Forms and validation",
    score: null,
    outOf: 4,
    dueAt: fromNow(0, 15, 30),
  },
  {
    category: "Project",
    title: "Project proposal",
    score: 4.0,
    outOf: 5,
    classAverage: 3.3,
  },
  {
    category: "Project",
    title: "Project 2026",
    score: null,
    outOf: 5,
    dueAt: fromNow(22),
  },
];

// The same coursework layout for every other course (40% total).
const STANDARD_ITEMS = [
  { category: "Labs", title: "Lab 1", outOf: 5 },
  { category: "Labs", title: "Lab 2", outOf: 5 },
  { category: "Labs", title: "Lab 3", outOf: 5 },
  { category: "Labs", title: "Lab 4", outOf: 5 },
  { category: "Quizzes", title: "Quiz 1", outOf: 5 },
  { category: "Quizzes", title: "Quiz 2", outOf: 5 },
  { category: "Project", title: "Proposal", outOf: 4 },
  { category: "Project", title: "Final report", outOf: 6 },
];

// What each course's sample quiz, assignment and group project are about, so the Activities list
// (screen 20) doesn't show the same title once per course. Web Development uses the designs' own.
const TOPICS: Record<
  string,
  { quiz: string; assignment: string; project: string }
> = {
  BIC21203: {
    quiz: "Forms and validation",
    assignment: "Lab 7 report",
    project: "Project 2026",
  },
  BIC20903: {
    quiz: "Classes and objects",
    assignment: "Inheritance exercise",
    project: "Library system",
  },
  BIE20103: {
    quiz: "Requirements elicitation",
    assignment: "Use case diagrams",
    project: "Software requirements spec",
  },
  BIE20203: {
    quiz: "UML class diagrams",
    assignment: "Design patterns",
    project: "System design document",
  },
  UQU10103: {
    quiz: "Federal constitution",
    assignment: "Essay draft",
    project: "Group presentation",
  },
  BIC21102: {
    quiz: "Professional codes of conduct",
    assignment: "Case study",
    project: "Safety awareness poster",
  },
};

// Quizzes (screens 25 and 26). Quiz 3 is open today 2:00 to 3:30 PM, as in the designs.
const quiz3 = (code: string) => ({
  title: `Quiz 3: ${TOPICS[code]?.quiz ?? "Review"}`,
  opensAt: fromNow(0, 14, 0),
  closesAt: fromNow(0, 15, 30),
  durationMin: 20,
  totalMarks: 15,
});

function quizzesFor(code: string) {
  switch (code) {
    // Every state: two marked past quizzes (titles match WEB_MARKS), Quiz 3, one upcoming
    case "BIC21203":
      return [
        {
          title: "Quiz 1: HTML and CSS",
          opensAt: fromNow(-28, 14, 0),
          closesAt: fromNow(-28, 15, 30),
          durationMin: 20,
          totalMarks: 15,
        },
        {
          title: "Quiz 2: JavaScript basics",
          opensAt: fromNow(-14, 14, 0),
          closesAt: fromNow(-14, 15, 30),
          durationMin: 20,
          totalMarks: 15,
        },
        quiz3(code),
        {
          title: "Quiz 4: Fetch and APIs",
          opensAt: fromNow(7, 14, 0),
          closesAt: fromNow(7, 15, 30),
          durationMin: 30,
          totalMarks: 20,
        },
      ];
    // Open for a week from seeding, so the open state can be checked at any time of day
    case "BIC21102":
      return [
        quiz3(code),
        {
          title: "Practice quiz",
          opensAt: fromNow(-1, 8, 0),
          closesAt: fromNow(6),
          durationMin: 15,
          totalMarks: 10,
        },
      ];
    default:
      return [quiz3(code)];
  }
}

// Attendance so far as [attended, out of]. Matches the percentages on screen 06 (Courses).
const ATTENDANCE: Record<string, [number, number]> = {
  BIC21203: [13, 14],
  BIC21303: [19, 20],
  BIC21404: [7, 8],
  BIE20203: [11, 14],
  UHB20102: [7, 7],
  BIC21102: [13, 14],
  UQB20102: [7, 7],
};

// Web Development classmates, one list per group of "Project 2026" (screen 23).
// Ali joins Group 4 with Hakim, Mei Ling and Jun Teck (screen 24).
const PROJECT_GROUPS = [
  ["Aiman Farhan", "Daniel Lee", "Irfan Zaki", "Farah Rahim"],
  ["Nur Hidayah", "Wong Kai", "Siti Yasmin", "Faris Azman"],
  ["Rina Zulaikha", "Chloe Lim"],
  ["Hakim Zulkifli", "Tan Mei Ling", "Lee Jun Teck"],
  ["Amir Mahmud", "Tan Siew", "Lim Yi", "Kavitha Raj"],
  ["Zul Ariff"],
  ["Nurul Aqilah", "Sanjay Rao"],
  ["Badrul Hisham", "Yap Tze", "Gan Sook", "Eddie Mok"],
  ["Khoo Wei"],
];
// The matric numbers shown on screen 24; everyone else gets the next free number.
const MATRIC_NOS: Record<string, string> = {
  "Hakim Zulkifli": "AI250118",
  "Tan Mei Ling": "AI250203",
  "Lee Jun Teck": "AI250177",
};

async function main() {
  // Start from an empty database so the seed can be run again.
  await db.course.deleteMany();
  await db.student.deleteMany();
  await db.semester.deleteMany();

  await db.semester.create({
    data: { session: CURRENT, startsOn: SEMESTER_START, weeks: 14 },
  });

  const ali = await db.student.create({
    data: {
      matricNo: "AI230145",
      name: "Ali bin Abu",
      email: "ai230145@student.uthm.edu.my",
      passwordHash: bcrypt.hashSync("password123", 10),
      programme: "Bachelor of Computer Science (Web Technology)",
      faculty: "Faculty of Computer Science and Information Technology",
      year: 2,
      semester: 1,
      phone: "012-345 6789",
      personalEmail: "ali.abu@gmail.com",
    },
  });

  // Classmates. They can sign in too, with the same password.
  const classmates = PROJECT_GROUPS.flat();
  for (const [n, name] of classmates.entries()) {
    const matricNo =
      MATRIC_NOS[name] ?? `AI2501${String(n + 20).padStart(2, "0")}`;
    await db.student.create({
      data: {
        matricNo,
        name,
        email: `${matricNo.toLowerCase()}@student.uthm.edu.my`,
        passwordHash: ali.passwordHash,
        programme: ali.programme,
        faculty: ali.faculty,
        year: 2,
        semester: 1,
      },
    });
  }
  const byName = async (name: string) =>
    (await db.student.findFirstOrThrow({ where: { name } })).id;
  const hakim = await byName("Hakim Zulkifli");

  for (const [i, c] of CURRENT_COURSES.entries()) {
    const course = await db.course.create({
      data: {
        code: c.code,
        scanCode: c.scanCode ?? null,
        shortName: c.shortName,
        name: c.name,
        credits: c.credits,
        // UQU courses are run for the whole university, not by a faculty
        faculty: c.code.startsWith("UQU") ? null : "FSKTM",
        sections: {
          create: {
            number: c.section,
            lecturerName: c.lecturer,
            lecturerEmail: `${c.code.toLowerCase()}@uthm.edu.my`,
            lecturerRoom: c.room,
            lecturerPosition: LECTURER_DETAILS[c.code]?.position ?? null,
            lecturerPhone: LECTURER_DETAILS[c.code]?.phone ?? null,
            consultationHours: {
              create: (LECTURER_DETAILS[c.code]?.hours ?? []).map((h) => ({
                day: h.day,
                startMin: h.start,
                endMin: h.end,
                booking: h.booking,
              })),
            },
            schedule: c.schedule,
            finalExamAt: c.exam,
            finalExamVenue: c.venue,
          },
        },
        // Sample content for the other tabs (posts, materials, activities, quizzes)
        posts: {
          create: [
            {
              author: c.lecturer,
              title: "Welcome",
              body: `Welcome to ${c.name}. The course outline is in Materials.`,
              pinned: true,
              createdAt: fromNow(-21, 9, 0),
            },
            {
              author: c.lecturer,
              title: "Room change",
              body: "Labs move to Makmal 3 from Week 9. Bring your laptop charger, the room has limited sockets.\n\nThe Week 9 lab is on form validation, so finish Lecture 8 before you come.",
              createdAt: i < 3 ? fromNow(-1, 13, 40) : fromNow(-10, 9, 0),
              attachmentName: "Makmal 3 floor plan.pdf",
              attachmentUrl: "#",
              attachmentSizeBytes: 180_000,
              replies: {
                create: [
                  {
                    author: "Nurul Aqilah",
                    body: "Is the Wednesday lab also moving?",
                    createdAt: minutesAgo(60),
                  },
                  {
                    author: c.lecturer,
                    byLecturer: true,
                    body: "Yes, both sections. Same time.",
                    createdAt: minutesAgo(58),
                  },
                  {
                    author: "Jun Teck",
                    body: "Noted, thank you Dr.",
                    createdAt: minutesAgo(40),
                  },
                ],
              },
            },
          ],
        },
        materials: {
          create: c.code === "BIC21203" ? WEB_MATERIALS : otherMaterials(),
        },
        // Web Development has the activities from the designs (screens 20 to 24); the other
        // courses get a plain assignment and group project, so the lists don't repeat one title.
        activities: {
          create:
            c.code === "BIC21203"
              ? [
                  {
                    title: "Lab 7 report",
                    description:
                      "Build the event-driven to-do list from Lab 7 and write a two-page report on how you handled event delegation and form validation. Submit one PDF.",
                    kind: "lab",
                    outOf: 3,
                    dueAt: fromNow(i + 1),
                    briefName: "Lab 7 brief.pdf",
                    briefUrl: "#",
                    briefSizeBytes: 220_000,
                  },
                  {
                    title: "Project 2026",
                    description:
                      "Build a small web app in groups of four. One submission per group.",
                    kind: "project",
                    isGroup: true,
                    outOf: 10,
                    dueAt: fromNow(i + 18),
                    joinBy: fromNow(1, 17, 0),
                  },
                ]
              : [
                  {
                    title: TOPICS[c.code]?.assignment ?? "Assignment 2",
                    description: `Answer the questions in the ${c.name} assignment brief. Submit one PDF.`,
                    kind: "assignment",
                    outOf: 5,
                    dueAt: fromNow(i + 1),
                  },
                  {
                    title: TOPICS[c.code]?.project ?? "Group project",
                    description:
                      "Work in groups of four. One submission per group.",
                    kind: "project",
                    isGroup: true,
                    outOf: 10,
                    dueAt: fromNow(i + 22),
                  },
                ],
        },
        quizzes: { create: quizzesFor(c.code) },
      },
      include: { sections: true, activities: true },
    });
    const section = course.sections[0]!;

    // Attendance: spread the classes over the last 7 weeks, missing the last few they didn't attend
    const [attended, total] = ATTENDANCE[c.code] ?? [0, 0];
    await db.attendance.createMany({
      data: Array.from({ length: total }, (_, n) => ({
        studentId: ali.id,
        sectionId: section.id,
        date: fromNow(-Math.round(((total - n) * 49) / total), 10, 0),
        status:
          n >= attended
            ? "absent"
            : n === 2 && c.code === "BIC21203"
              ? "late"
              : "present",
      })),
    });

    if (c.code === "BIC21203") {
      // Marked labs for the "Closed" list on screen 21
      for (const [title, score, daysAgo] of [
        ["Lab 4: CSS grid", 2.6, 22],
        ["Lab 5: Responsive layout", 2.8, 15],
        ["Lab 6 report", 2.7, 7],
      ] as const) {
        await db.activity.create({
          data: {
            courseId: course.id,
            title,
            description: "Weekly lab.",
            kind: "lab",
            outOf: 3,
            dueAt: fromNow(-daysAgo + 1),
            submissions: {
              create: {
                studentId: ali.id,
                score,
                submittedAt: fromNow(-daysAgo, 22, 14),
                files: {
                  create: {
                    studentId: ali.id,
                    fileUrl: "#",
                    fileName: `lab${title.replace(/\D/g, "")}_report_ali.pdf`,
                    sizeBytes: 1_200_000,
                    uploadedAt: fromNow(-daysAgo, 22, 14),
                  },
                },
              },
            },
          },
        });
      }

      // Project 2026 groups (screen 23). Ali is in Group 4; Hakim has uploaded a file (screen 24).
      const project = course.activities.find(
        (a) => a.title === "Project 2026",
      )!;
      for (const [n, members] of PROJECT_GROUPS.entries()) {
        const ids = await Promise.all(members.map(byName));
        if (n === 3) ids.unshift(ali.id);
        const group = await db.group.create({
          data: {
            activityId: project.id,
            name: `Group ${n + 1}`,
            leaderId: ids[0], // Ali leads Group 4 (screen 24)
            members: { connect: ids.map((id) => ({ id })) },
          },
        });
        if (n === 3) {
          await db.submission.create({
            data: {
              activityId: project.id,
              studentId: hakim,
              groupId: group.id,
              submittedAt: fromNow(-4, 16, 20),
              files: {
                create: {
                  studentId: hakim,
                  fileUrl: "#",
                  fileName: "proposal_v2.pdf",
                  sizeBytes: 840_000,
                  uploadedAt: fromNow(-4, 16, 20),
                },
              },
            },
          });
          // A few chat messages, one of them a pinned task
          await db.groupMessage.createMany({
            data: [
              {
                groupId: group.id,
                authorId: hakim,
                body: "Uploaded proposal_v2. Can someone check the references section?",
                createdAt: fromNow(-4, 16, 25),
              },
              {
                groupId: group.id,
                authorId: ali.id,
                body: "Draw the wireframes for the booking page",
                isTask: true,
                assigneeId: ids[2], // Tan Mei Ling
                pinned: true,
                createdAt: fromNow(-3, 10, 5),
              },
            ],
          });
        }
      }
    }

    if (c.code === "BIC20903") {
      // A group task due Friday with one file from the group (screen 20)
      const draft = await db.activity.create({
        data: {
          courseId: course.id,
          title: "Group proposal draft",
          description: "Submit one draft per group.",
          kind: "assignment",
          isGroup: true,
          outOf: 5,
          dueAt: fromNow(4, 17, 0),
          groups: {
            create: {
              name: "Group 2",
              leaderId: hakim,
              members: { connect: [{ id: ali.id }, { id: hakim }] },
            },
          },
        },
        include: { groups: true },
      });
      await db.submission.create({
        data: {
          activityId: draft.id,
          studentId: hakim,
          groupId: draft.groups[0]!.id,
          files: {
            create: {
              studentId: hakim,
              fileUrl: "#",
              fileName: "draft_v1.docx",
              sizeBytes: 312_000,
            },
          },
        },
      });
    }

    const marks =
      c.code === "BIC21203"
        ? WEB_MARKS
        : STANDARD_ITEMS.map((item, n) => {
            const marked = n < c.markedItems;
            return {
              ...item,
              score: marked
                ? Math.round(
                    item.outOf * (c.percent + ((n % 3) - 1) * 0.03) * 10,
                  ) / 10
                : null,
              classAverage: marked
                ? Math.round(item.outOf * 0.72 * 10) / 10
                : null,
              dueAt: marked ? null : fromNow(7 * (n - c.markedItems + 1)),
            };
          });

    await db.enrollment.create({
      data: {
        studentId: ali.id,
        sectionId: section.id,
        session: CURRENT,
        marks: { create: marks },
      },
    });
  }

  await seedRegistrationCatalog(db);

  for (const c of PAST_COURSES) {
    const course = await db.course.create({
      data: {
        code: c.code,
        shortName: c.shortName,
        name: c.name,
        credits: c.credits,
        sections: {
          create: {
            number: 1,
            lecturerName: "-",
            lecturerEmail: "-",
            lecturerRoom: "-",
            schedule: "-",
          },
        },
      },
      include: { sections: true },
    });
    await db.enrollment.create({
      data: {
        studentId: ali.id,
        sectionId: course.sections[0]!.id,
        session: c.session,
        grade: c.grade,
      },
    });
  }

  // Campus sample data (Chen Yan): screen 30. A badminton game going on right now, volleyball soon after.
  // Courts open Monday to Thursday (src/shared/data/campus.ts), so the volleyball day skips Fri to Sun.
  const thisHour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kuala_Lumpur",
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date()),
  );
  await db.booking.create({
    data: {
      studentId: ali.id,
      facility: "Badminton · Court 3",
      startsAt: fromNow(0, thisHour, 0),
      endsAt: fromNow(0, thisHour + 1, 0),
      status: "approved",
      createdAt: fromNow(-2, 20, 15),
    },
  });
  let volleyballDay = 2;
  while ([0, 5, 6].includes(fromNow(volleyballDay, 12, 0).getUTCDay()))
    volleyballDay++;
  await db.booking.create({
    data: {
      studentId: ali.id,
      facility: "Volleyball · Court B",
      startsAt: fromNow(volleyballDay, 17, 0),
      endsAt: fromNow(volleyballDay, 18, 0),
      status: "approved",
      createdAt: fromNow(-1, 9, 41),
    },
  });
  // Screen 33: a sticker that has been checked and is ready to collect.
  await db.vehicleApplication.create({
    data: {
      studentId: ali.id,
      plateNo: "JTX 4821",
      model: "Honda City 1.5 V",
      colour: "Platinum white",
      owner: "Self",
      roadTaxExpiry: fromNow(100, 0, 0),
      kind: "car",
      status: "approved",
      licenceFile: "licence_ali.jpg · 820 KB",
      roadTaxFile: "roadtax.pdf · 210 KB",
      grantFile: "grant.pdf · 540 KB",
      createdAt: fromNow(-5, 10, 12),
      verifiedAt: fromNow(-3, 11, 30),
      readyAt: fromNow(-2, 9, 0),
    },
  });

  // Quiz questions (Huey Lym): the same 15 questions for every quiz
  for (const quiz of await db.quiz.findMany()) {
    await seedQuizQuestions(db, quiz.id);
  }

  console.log(`Seeded ${ali.name} (${ali.matricNo} / password123).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => void db.$disconnect());
