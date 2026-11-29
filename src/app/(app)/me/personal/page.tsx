// Owner: Edmund · Reached from "Personal details" on screen 02 "Me" (not drawn in the design)
//
// How this page is split up (copy it for your own forms):
//   page.tsx                          server: reads the data, draws everything that doesn't change
//   _components/PersonalDetailsForm   browser: the form, shows errors and "Saved"
//   actions.ts                        server: checks and saves what was typed
import { getCurrentStudent } from "~/shared/data";
import { PageHeader } from "~/shared/layout/PageHeader";
import { Card, ListRow } from "~/shared/ui";
import { PersonalDetailsForm } from "./_components/PersonalDetailsForm";

export default async function PersonalDetailsPage() {
  const student = await getCurrentStudent();

  return (
    <div className="space-y-5">
      <PageHeader title="Personal details" backHref="/me" />

      {/* Things only the university can change */}
      <Card title="From your student record">
        <ListRow title="Name" right={student.name} />
        <ListRow title="Matric number" right={student.matricNo} />
        <ListRow title="Student email" right={student.email} />
      </Card>

      <section>
        <h2 className="text-caption mb-2 font-bold">Contact</h2>
        {/* Only pass the form what it needs: everything given to a "use client" component is sent to the browser */}
        <PersonalDetailsForm
          phone={student.phone}
          personalEmail={student.personalEmail}
        />
      </section>

      <p className="text-caption text-muted">
        Name or matric number wrong? Contact the Academic Management Office
        (PPA) to correct your record.
      </p>
    </div>
  );
}
