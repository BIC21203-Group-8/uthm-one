import type { PrismaClient } from "../generated/prisma";

export const REGISTRATION_SESSION = "Sem 2 · 2026/2027";

// Sample course offerings and seat counts transcribed from design screens 17–18.
const COURSES = [
  {
    code: "BIC21504",
    shortName: "MAD",
    name: "Mobile Application Development",
    credits: 4,
    category: "core",
    capacity: 160,
    remaining: 23,
    schedules: [
      "Mon 9:00 AM, BK4",
      "Mon 2:00 PM, Makmal 3",
      "Tue 2:00 PM, Makmal 3",
      "Thu 2:00 PM, Makmal 2",
    ],
  },
  {
    code: "BIC21603",
    shortName: "HCI",
    name: "Human–Computer Interaction",
    credits: 3,
    category: "core",
    capacity: 120,
    remaining: 41,
    schedules: ["Tue 10:00 AM, BK2", "Wed 10:00 AM, BKT1", "Wed 2:00 PM, BK1"],
  },
  {
    code: "BIC21703",
    shortName: "OS",
    name: "Operating Systems",
    credits: 3,
    category: "core",
    capacity: 200,
    remaining: 57,
    schedules: [
      "Tue 11:00 AM, DK3",
      "Thu 9:00 AM, DK3",
      "Wed 2:00 PM, DK3",
      "Mon 11:00 AM, DK3",
      "Fri 10:00 AM, DK3",
    ],
  },
  {
    code: "BIE21303",
    shortName: "P&S",
    name: "Probability and Statistics",
    credits: 3,
    category: "core",
    capacity: 240,
    remaining: 12,
    schedules: [
      "Thu 11:00 AM, DK5",
      "Mon 10:00 AM, DK5",
      "Tue 9:00 AM, DK5",
      "Wed 11:00 AM, DK5",
      "Fri 9:00 AM, DK5",
      "Fri 2:00 PM, DK5",
    ],
  },
  {
    code: "BIC22103",
    shortName: "CC",
    name: "Cloud Computing",
    credits: 3,
    category: "elective",
    capacity: 80,
    remaining: 4,
    schedules: ["Mon 9:00 AM, DK2", "Thu 2:00 PM, DK2"],
  },
  {
    code: "BIC22203",
    shortName: "GD",
    name: "Game Development",
    credits: 3,
    category: "elective",
    capacity: 40,
    remaining: 0,
    schedules: ["Thu 2:00 PM, Makmal 2"],
  },
  {
    code: "UQS10101",
    shortName: "BAD",
    name: "Badminton",
    credits: 1,
    category: "co-curricular",
    capacity: 60,
    remaining: 9,
    schedules: ["Wed 4:00 PM, Dewan", "Fri 10:00 AM, Dewan"],
  },
  {
    code: "UQK10201",
    shortName: "SG",
    name: "Silat Gayong",
    credits: 1,
    category: "co-curricular",
    capacity: 40,
    remaining: 18,
    schedules: ["Tue 4:00 PM, Dewan"],
  },
];

export async function seedRegistrationCatalog(db: PrismaClient) {
  await db.registrationPeriod.upsert({
    where: { session: REGISTRATION_SESSION },
    create: {
      session: REGISTRATION_SESSION,
      closesAt: new Date("2027-01-15T17:00:00+08:00"),
      maxCredits: 20,
    },
    update: {},
  });
  for (const offering of COURSES) {
    let course = await db.course.findUnique({
      where: { code: offering.code },
      include: { sections: true },
    });
    if (!course) {
      course = await db.course.create({
        data: {
          code: offering.code,
          shortName: offering.shortName,
          name: offering.name,
          credits: offering.credits,
          sections: {
            create: offering.schedules.map((schedule, index) => ({
              number: index + 1,
              lecturerName: "-",
              lecturerEmail: "-",
              lecturerRoom: schedule.split(", ")[1] ?? "-",
              schedule,
            })),
          },
        },
        include: { sections: true },
      });
    }
    const seatsFilled = offering.capacity - offering.remaining;
    for (const [index, section] of course.sections.entries()) {
      const existing = await db.registrationOption.findUnique({
        where: {
          sectionId_session: {
            sectionId: section.id,
            session: REGISTRATION_SESSION,
          },
        },
      });
      if (existing) continue;
      const capacity =
        Math.floor(offering.capacity / offering.schedules.length) +
        (index < offering.capacity % offering.schedules.length ? 1 : 0);
      const seatsTaken =
        Math.floor(seatsFilled / offering.schedules.length) +
        (index < seatsFilled % offering.schedules.length ? 1 : 0);
      await db.registrationOption.create({
        data: {
          sectionId: section.id,
          session: REGISTRATION_SESSION,
          category: offering.category,
          capacity,
          seatsTaken,
        },
      });
    }
  }
}
