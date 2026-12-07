import { Suspense } from "react";

import { getUnreadNotificationCount } from "~/shared/data";
import { BellButton } from "~/shared/ui/BellButton";
import { PageHeaderBar } from "./PageHeaderBar";

type PageHeaderProps = {
  title: string;
  backHref?: string; // set this on inner pages: shows a back button instead of the bell
  right?: React.ReactNode; // optional action on the right of an inner page, e.g. "Mark all read"
};

export function PageHeader({ title, backHref, right }: PageHeaderProps) {
  return (
    <PageHeaderBar
      title={title}
      backHref={backHref}
      right={right}
      // The page shows straight away; the red count on the bell fills in when it's ready.
      bell={
        <Suspense fallback={<BellButton />}>
          <UnreadBell />
        </Suspense>
      }
    />
  );
}

async function UnreadBell() {
  return <BellButton count={await getUnreadNotificationCount()} />;
}
