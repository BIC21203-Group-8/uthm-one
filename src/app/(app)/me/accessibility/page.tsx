// Reached from "Accessibility and data saver" on the Me page. Supports SDG 9 (Target 9.c): everyone can use
// the portal, whatever their eyesight, device or connection.
import { HERO_PHOTOS } from "~/app/(app)/home/_components/heroMedia";
import { PageHeader } from "~/shared/layout/PageHeader";
import { getT } from "~/shared/i18n/server";
import { getPrefs, TEXT_SIZES } from "~/shared/prefs";
import { SubmitButton, Toggle } from "~/shared/ui";
import { savePrefsAction } from "./actions";

export default async function AccessibilityPage() {
  const t = await getT();
  const prefs = await getPrefs();

  const sizeNames = {
    normal: t("Normal"),
    large: t("Large"),
    xlarge: t("Extra large"),
  };

  const switches = [
    {
      name: "dataSaver",
      title: t("Data saver"),
      hint: t(
        "Hides photos and videos so pages load faster on a slow or limited connection.",
      ),
      on: prefs.dataSaver,
    },
    {
      name: "highContrast",
      title: t("High contrast"),
      hint: t(
        "Darker text and stronger lines, easier to read in bright light.",
      ),
      on: prefs.highContrast,
    },
    {
      name: "reduceMotion",
      title: t("Reduce motion"),
      hint: t("Turns off animations and loading effects."),
      on: prefs.reduceMotion,
    },
  ];

  return (
    <>
      <PageHeader title={t("Accessibility and data saver")} backHref="/me" />

      {/* Plain form with a Save button: works without any JavaScript */}
      <form action={savePrefsAction} className="space-y-6">
        <fieldset>
          <legend className="text-caption mb-2 font-bold">
            {t("Text size")}
          </legend>
          <div className="rounded-card border-rule divide-rule divide-y overflow-hidden border">
            {TEXT_SIZES.map((size) => (
              <label
                key={size}
                className="has-checked:bg-blue-tint flex min-h-12 items-center gap-3 px-4 py-2 transition-colors"
              >
                <input
                  type="radio"
                  name="textSize"
                  value={size}
                  defaultChecked={prefs.textSize === size}
                  className="accent-blue size-5"
                />
                <span
                  className={
                    size === "normal"
                      ? "text-meta"
                      : size === "large"
                        ? "text-body"
                        : "text-card-title"
                  }
                >
                  {sizeNames[size]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-caption mb-2 font-bold">
            {t("Display")}
          </legend>
          <div className="rounded-card border-rule divide-rule divide-y overflow-hidden border">
            {switches.map((s) => (
              // Same on/off switch as Notifications on the Me page
              <div
                key={s.name}
                className="flex min-h-14 items-center gap-3 px-4 py-3"
              >
                <span className="min-w-0 flex-1">
                  <span className="text-meta block font-bold">{s.title}</span>
                  <span className="text-caption text-muted block">
                    {s.hint}
                  </span>
                </span>
                <Toggle name={s.name} label={s.title} defaultChecked={s.on} />
              </div>
            ))}
          </div>
        </fieldset>

        <SubmitButton pendingText={t("Saving…")}>{t("Save")}</SubmitButton>
      </form>

      <p className="text-caption text-muted mt-4">
        {t(
          "These settings are saved on this device only. UTHM One also follows your browser's Save-Data setting until you choose.",
        )}
      </p>

      <section aria-labelledby="credits" className="mt-6">
        <h2 id="credits" className="text-caption mb-2 font-bold">
          {t("Photo and video credits")}
        </h2>
        <ul className="text-caption text-muted space-y-1">
          {HERO_PHOTOS.filter((photo) => photo.credit).map((photo) => (
            <li key={photo.src}>
              {t(photo.caption)}:{" "}
              {t("Photo: {name}, CC BY-SA 3.0, Wikimedia Commons", {
                name: photo.credit,
              })}
            </li>
          ))}
          <li>
            {t("Video: Google Earth Timelapse, CC BY 3.0, Wikimedia Commons")}
          </li>
        </ul>
      </section>
    </>
  );
}
