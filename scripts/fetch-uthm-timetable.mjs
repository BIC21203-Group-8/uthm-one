// Downloads the real class timetable for the courses in the registration catalogue from
// https://timetable.uthm.edu.my (the public "Course Timetable" page) and saves it to
// prisma/uthm-timetable.json. Run when you want newer data: node scripts/fetch-uthm-timetable.mjs
import { writeFileSync } from "node:fs";

const BASE = "https://timetable.uthm.edu.my/index.php/site/course";
const CODES = [
  "BIC20803", // Operating Systems
  "BIC21203", // Web Development
  "BIC22003", // Human-Computer Interaction
  "BIC32203", // Mobile Application Development
  "BIE20103",
  "BIE20203",
  "BIE20303",
  "BIC21102",
  "BIS20503",
  "BIC20903", // Object-Oriented Programming
  "UQI11202",
  "BIE30803",
  "BIE33103",
  "BIM33103",
  "UQU10103",
  "UQU10903",
  "BIC10103", // Discrete Structure
  "UHB23102", // English for Technical Communication
  "UQU10702", // Appreciation, Ethics and Civilization
];
const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const text = (html) =>
  html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;| |�/g, " ")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

async function fetchCourse(code) {
  const body = new URLSearchParams({
    "Dummy[text2]": "50",
    "Dummy[text5]": code,
    "Dummy[text4]": "",
    "Dummy[text6]": "",
    "Dummy[text7]": "",
    "Dummy[text1]": "",
  });
  const res = await fetch(BASE, { method: "POST", body });
  const html = await res.text();
  const table = html.slice(html.lastIndexOf("<table"));
  const sections = new Map();
  let name = "";
  let day = "";
  for (const row of table.split(/<\/tr>/i)) {
    const cells = [...row.matchAll(/<td([^>]*)>([\s\S]*?)<\/td>/gi)];
    if (!cells.length) continue;
    let col = 0; // 0 = 08:00
    for (const [i, [, attrs, inner]] of cells.entries()) {
      const lines = text(inner);
      if (i === 0 && DAYS.includes(lines[0])) {
        day = lines[0];
        continue;
      }
      const span = Number(/colspan="(\d+)"/i.exec(attrs)?.[1] ?? 1);
      if (lines[0] === code) {
        // CODE / NAME / (S3) A / VENUE / (LECTURER)
        name = lines[1] ?? name;
        const m = /^\(S(\d+)\)\s*([A-Z])$/.exec(lines[2] ?? "");
        if (m) {
          const number = Number(m[1]);
          const section = sections.get(number) ?? {
            number,
            lecturer: "",
            slots: [],
          };
          const lecturer = (lines[4] ?? "").replace(/^\(|\)$/g, "");
          if (lecturer) section.lecturer = lecturer;
          section.slots.push({
            type: m[2], // K = lecture, A = lab
            day: day.slice(0, 3),
            start: 8 + col,
            hours: span,
            venue: lines[3] ?? "",
          });
          sections.set(number, section);
        }
      }
      col += span;
    }
  }
  return {
    code,
    name,
    sections: [...sections.values()].sort((a, b) => a.number - b.number),
  };
}

const courses = [];
for (const code of CODES) {
  const course = await fetchCourse(code);
  console.log(code, course.name, course.sections.length, "sections");
  if (course.sections.length) courses.push(course);
}
writeFileSync(
  new URL("../prisma/uthm-timetable.json", import.meta.url),
  JSON.stringify(
    { source: BASE, fetchedAt: new Date().toISOString(), courses },
    null,
    2,
  ) + "\n",
);
