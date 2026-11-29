// Owner: Chen Yan · Design: screens 34 "Sticker application" and 34b "errors"
import { PageHeader } from "~/shared/layout/PageHeader";
import { Placeholder } from "~/shared/ui";

export default function NewStickerPage() {
  return (
    <>
      <PageHeader title="New sticker application" backHref="/campus/sticker" />
      <Placeholder owner="Chen Yan" />
    </>
  );
}
