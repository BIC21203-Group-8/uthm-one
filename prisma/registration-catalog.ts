import type { PrismaClient } from "../generated/prisma";
import timetable from "./uthm-timetable.json";

export const REGISTRATION_SESSION = "Sem 1 · 2026/2027";

// Real FSKTM class times and lecturers from timetable.uthm.edu.my (saved in uthm-timetable.json,
// refresh it with `node scripts/fetch-uthm-timetable.mjs`). The timetable site doesn't publish
// seat numbers, so the seats are made up, and the co-curricular courses (not on that site) are too.
type Offering = {
  code: string;
  shortName: string;
  category: "core" | "elective" | "co-curricular";
  seatsPerSection: number;
  taken: number; // seats already taken in each section
};
const REAL: Offering[] = [
  {
    code: "BIC10103",
    shortName: "DM",
    category: "core",
    seatsPerSection: 40,
    taken: 18,
  },
  {
    code: "BIC20803",
    shortName: "OS",
    category: "core",
    seatsPerSection: 40,
    taken: 31,
  },
  {
    code: "BIC20903",
    shortName: "OOP",
    category: "core",
    seatsPerSection: 40,
    taken: 26,
  },
  {
    code: "BIC21203",
    shortName: "WEB",
    category: "core",
    seatsPerSection: 40,
    taken: 29,
  },
  {
    code: "BIC22003",
    shortName: "HCI",
    category: "core",
    seatsPerSection: 40,
    taken: 22,
  },
  {
    code: "UHB23102",
    shortName: "ETC",
    category: "core",
    seatsPerSection: 40,
    taken: 19,
  },
  {
    code: "UQU10702",
    shortName: "EP",
    category: "core",
    seatsPerSection: 60,
    taken: 33,
  },
  {
    code: "BIE30803",
    shortName: "ST",
    category: "elective",
    seatsPerSection: 40,
    taken: 36,
  },
  {
    code: "BIE33103",
    shortName: "NET",
    category: "elective",
    seatsPerSection: 40,
    taken: 24,
  },
  {
    code: "BIM33103",
    shortName: "GD",
    category: "elective",
    seatsPerSection: 40,
    taken: 40,
  }, // full
];
const COCURRICULAR = [
  {
    code: "UQS11001",
    shortName: "GLF",
    name: "Golf",
    seatsPerSection: 20,
    taken: 12,
    schedules: ["Thu 4:00 PM, Padang Golf"],
  },
  {
    code: "UQS10101",
    shortName: "BAD",
    name: "Badminton",
    seatsPerSection: 30,
    taken: 21,
    schedules: ["Wed 4:00 PM, Dewan", "Fri 10:00 AM, Dewan"],
  },
  {
    code: "UQK10201",
    shortName: "SG",
    name: "Silat Gayong",
    seatsPerSection: 40,
    taken: 22,
    schedules: ["Tue 4:00 PM, Dewan"],
  },
];

const small = new Set(["bin", "binti", "a", "al"]);

// "AHMAD TAJUDIN BIN BAHARIN" -> "Ahmad Tajudin bin Baharin"
function properName(name: string) {
  return name
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (small.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}
const titleCase = (text: string) =>
  text
    .toLowerCase()
    .replace(
      /(^|[\s(/-])([a-z])/g,
      (_, a: string, b: string) => a + b.toUpperCase(),
    );
function clock(hour: number) {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:00 ${hour < 12 ? "AM" : "PM"}`;
}

type Section = {
  number: number;
  lecturer: string;
  schedule: string;
  room: string;
};
type Course = {
  code: string;
  shortName: string;
  name: string;
  credits: number;
  category: string;
  seatsPerSection: number;
  taken: number;
  sections: Section[];
};

function catalog(): Course[] {
  const real = REAL.flatMap((offering) => {
    const found = timetable.courses.find((c) => c.code === offering.code);
    if (!found) return [];
    const sections = found.sections.map((s) => {
      const lecture = s.slots.find((t) => t.type === "K") ?? s.slots[0]!;
      return {
        number: s.number,
        lecturer: properName(s.lecturer),
        schedule: `${lecture.day} ${clock(lecture.start)}, ${lecture.venue}`,
        room: lecture.venue,
      };
    });
    return [
      {
        ...offering,
        name: titleCase(found.name),
        credits: Number(offering.code.slice(-1)), // BIC20803 is a 3-credit course
        sections,
      },
    ];
  });
  const other = COCURRICULAR.map((c) => ({
    code: c.code,
    shortName: c.shortName,
    name: c.name,
    credits: 1,
    category: "co-curricular",
    seatsPerSection: c.seatsPerSection,
    taken: c.taken,
    sections: c.schedules.map((schedule, i) => ({
      number: i + 1,
      lecturer: "Unit Kokurikulum",
      schedule,
      room: schedule.split(", ")[1] ?? "-",
    })),
  }));
  return [...real, ...other];
}

export async function seedRegistrationCatalog(db: PrismaClient) {
  // Registration is always open: it closes two weeks from whenever the database is seeded, at 5 PM Malaysia time.
  const closes = new Date(Date.now() + 8 * 3_600_000 + 14 * 86_400_000);
  const closesAt = new Date(
    Date.UTC(
      closes.getUTCFullYear(),
      closes.getUTCMonth(),
      closes.getUTCDate(),
      9,
      0,
    ),
  );
  await db.registrationPeriod.upsert({
    where: { session: REGISTRATION_SESSION },
    create: { session: REGISTRATION_SESSION, closesAt, maxCredits: 20 },
    update: { closesAt },
  });

  for (const offering of catalog()) {
    let course = await db.course.findUnique({
      where: { code: offering.code },
      include: { sections: true },
    });
    if (course) {
      // The demo seed may have created this course with just one section; add the rest offered for registration
      const have = new Set(course.sections.map((section) => section.number));
      const missing = offering.sections.filter((s) => !have.has(s.number));
      if (missing.length) {
        await db.course.update({
          where: { id: course.id },
          data: {
            sections: {
              create: missing.map((s) => ({
                number: s.number,
                lecturerName: s.lecturer,
                lecturerEmail: `${offering.code.toLowerCase()}@uthm.edu.my`,
                lecturerRoom: s.room,
                schedule: s.schedule,
              })),
            },
          },
        });
        course = await db.course.findUniqueOrThrow({
          where: { id: course.id },
          include: { sections: true },
        });
      }
    } else {
      course = await db.course.create({
        data: {
          code: offering.code,
          shortName: offering.shortName,
          name: offering.name,
          credits: offering.credits,
          sections: {
            create: offering.sections.map((s) => ({
              number: s.number,
              lecturerName: s.lecturer,
              lecturerEmail: `${offering.code.toLowerCase()}@uthm.edu.my`,
              lecturerRoom: s.room,
              schedule: s.schedule,
            })),
          },
        },
        include: { sections: true },
      });
    }
    for (const section of course.sections) {
      await db.registrationOption.upsert({
        where: {
          sectionId_session: {
            sectionId: section.id,
            session: REGISTRATION_SESSION,
          },
        },
        create: {
          sectionId: section.id,
          session: REGISTRATION_SESSION,
          category: offering.category,
          capacity: offering.seatsPerSection,
          seatsTaken: offering.taken,
        },
        update: {},
      });
    }
  }
}
