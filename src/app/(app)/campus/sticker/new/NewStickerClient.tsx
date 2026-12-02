"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { submitStickerApplication } from "../../campusStore";

type VehicleCategory = "Car" | "Motorcycle";

interface StickerDocItem {
  id: "licence" | "roadTax" | "grant";
  label: string;
  fileName: string | null;
  fileSize: string | null;
}

const INITIAL_DOCS: StickerDocItem[] = [
  {
    id: "licence",
    label: "Driving licence",
    fileName: "licence_all.jpg",
    fileSize: "820 KB",
  },
  {
    id: "roadTax",
    label: "Road tax",
    fileName: "roadtax.pdf",
    fileSize: "210 KB",
  },
  {
    id: "grant",
    label: "Vehicle grant",
    fileName: "grant.pdf",
    fileSize: "540 KB",
  },
];

export function NewStickerClient() {
  const router = useRouter();

  const [vehicleType, setVehicleType] = useState<VehicleCategory>("Car");
  const [plateNumber, setPlateNumber] = useState<string>("");
  const [model, setModel] = useState<string>("");
  const [colour, setColour] = useState<string>("");
  const [owner, setOwner] = useState<string>("");
  const [roadTaxExpiry, setRoadTaxExpiry] = useState<string>("");
  const [docs, setDocs] = useState<StickerDocItem[]>(INITIAL_DOCS);
  const [showErrors, setShowErrors] = useState<boolean>(false);

  const trimmedPlate = plateNumber.trim();
  const hasInvalidPlate =
    trimmedPlate.length > 0 &&
    (trimmedPlate.length < 3 || !/^[A-Za-z0-9\s]+$/.test(trimmedPlate));

  const isRoadTaxExpired = (() => {
    if (!roadTaxExpiry) return false;
    const parsed = new Date(`${roadTaxExpiry}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return true;
    const cutoff = new Date(2026, 11, 1);
    return parsed < cutoff;
  })();

  const missingDocIds = docs.filter((d) => !d.fileName).map((d) => d.id);

  const isFormEmpty =
    !trimmedPlate || !model.trim() || !colour.trim() || !owner.trim() || !roadTaxExpiry;

  const issueCount =
    (hasInvalidPlate || !trimmedPlate ? 1 : 0) +
    (isRoadTaxExpired || !roadTaxExpiry ? 1 : 0) +
    missingDocIds.length;

  function formatDisplayDate(isoDate: string): string {
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate || "14 Mar 2027";
    const year = Number(parts[0]);
    const monthIdx = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const monthLabel = months[monthIdx] ?? "Mar";
    return `${day} ${monthLabel} ${year}`;
  }

  function handleRemoveDoc(docId: StickerDocItem["id"]) {
    setDocs((prev) =>
      prev.map((item) =>
        item.id === docId ? { ...item, fileName: null, fileSize: null } : item
      )
    );
  }

  function handleUploadDoc(docId: StickerDocItem["id"]) {
    setDocs((prev) =>
      prev.map((item) => {
        if (item.id !== docId) return item;
        if (docId === "licence") {
          return { ...item, fileName: "licence_all.jpg", fileSize: "820 KB" };
        }
        if (docId === "roadTax") {
          return { ...item, fileName: "roadtax.pdf", fileSize: "210 KB" };
        }
        return { ...item, fileName: "grant.pdf", fileSize: "540 KB" };
      })
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isFormEmpty || issueCount > 0) {
      setShowErrors(true);
      return;
    }

    submitStickerApplication({
      vehicleType,
      plate: trimmedPlate,
      model,
      colour,
      owner,
      roadTaxExpiry: formatDisplayDate(roadTaxExpiry),
      documents: docs.map((d) => ({
        name: d.label,
        fileMeta: d.fileName ? `${d.fileName} · ${d.fileSize ?? ""}` : "Attached",
        verified: Boolean(d.fileName),
      })),
    });

    router.push("/campus");
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-[430px] bg-white px-4 pt-4 pb-28 text-[#0F1A2E]">
      <header className="flex items-center gap-3 pb-3">
        <Link
          href="/campus/sticker"
          aria-label="Back to Vehicle sticker"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F4F8] text-[18px] font-bold text-[#0F1A2E]"
        >
          ←
        </Link>
        <h1 className="text-[20px] font-extrabold tracking-tight text-[#0F1A2E]">
          New sticker application
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 rounded-[12px] bg-[#F2F4F8] p-1">
          {(["Car", "Motorcycle"] as VehicleCategory[]).map((tab) => {
            const active = vehicleType === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setVehicleType(tab)}
                className={`rounded-[9px] py-2 text-[13px] font-bold transition-colors ${
                  active
                    ? "bg-white text-[#0F1A2E] shadow-2xs"
                    : "text-[#5C667A] hover:text-[#0F1A2E]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="space-y-1">
          <label
            htmlFor="plate-number"
            className="block text-[12px] font-bold text-[#0F1A2E]"
          >
            Plate number
          </label>
          <input
            id="plate-number"
            type="text"
            value={plateNumber}
            onChange={(e) => setPlateNumber(e.target.value)}
            placeholder="e.g. ABC 1234"
            className={`w-full rounded-[12px] border px-3.5 py-2.5 text-[14px] font-semibold text-[#0F1A2E] placeholder:font-normal placeholder:text-[#8E96A6] focus:outline-none ${
              showErrors && (hasInvalidPlate || !trimmedPlate)
                ? "border-[#CC2233] bg-[#FDF1F2]/40"
                : "border-[#E5E8EE] bg-white focus:border-[#123886]"
            }`}
          />
          {showErrors && (hasInvalidPlate || !trimmedPlate) && (
            <p className="text-[11px] font-semibold text-[#CC2233]">
              ⚠{" "}
              {!trimmedPlate
                ? "Plate number is required."
                : "Letters and numbers only, like ABC 1234."}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label
              htmlFor="vehicle-model"
              className="block text-[12px] font-bold text-[#0F1A2E]"
            >
              Model
            </label>
            <input
              id="vehicle-model"
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g. Perodua Myvi 1.5"
              className={`w-full rounded-[12px] border px-3 py-2.5 text-[13px] font-semibold text-[#0F1A2E] placeholder:font-normal placeholder:text-[#8E96A6] focus:outline-none ${
                showErrors && !model.trim()
                  ? "border-[#CC2233] bg-[#FDF1F2]/40"
                  : "border-[#E5E8EE] bg-white focus:border-[#123886]"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="vehicle-colour"
              className="block text-[12px] font-bold text-[#0F1A2E]"
            >
              Colour
            </label>
            <input
              id="vehicle-colour"
              type="text"
              value={colour}
              onChange={(e) => setColour(e.target.value)}
              placeholder="e.g. Silver"
              className={`w-full rounded-[12px] border px-3 py-2.5 text-[13px] font-semibold text-[#0F1A2E] placeholder:font-normal placeholder:text-[#8E96A6] focus:outline-none ${
                showErrors && !colour.trim()
                  ? "border-[#CC2233] bg-[#FDF1F2]/40"
                  : "border-[#E5E8EE] bg-white focus:border-[#123886]"
              }`}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label
              htmlFor="vehicle-owner"
              className="block text-[12px] font-bold text-[#0F1A2E]"
            >
              Owner
            </label>
            <input
              id="vehicle-owner"
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="e.g. Self or Parent"
              className={`w-full rounded-[12px] border px-3 py-2.5 text-[13px] font-semibold text-[#0F1A2E] placeholder:font-normal placeholder:text-[#8E96A6] focus:outline-none ${
                showErrors && !owner.trim()
                  ? "border-[#CC2233] bg-[#FDF1F2]/40"
                  : "border-[#E5E8EE] bg-white focus:border-[#123886]"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="road-tax-expiry"
              className="block text-[12px] font-bold text-[#0F1A2E]"
            >
              Road tax expiry
            </label>
            <input
              id="road-tax-expiry"
              type="date"
              value={roadTaxExpiry}
              onChange={(e) => setRoadTaxExpiry(e.target.value)}
              className={`w-full rounded-[12px] border px-3 py-2.5 text-[13px] font-semibold text-[#0F1A2E] focus:outline-none ${
                showErrors && (isRoadTaxExpired || !roadTaxExpiry)
                  ? "border-[#CC2233] bg-[#FDF1F2]/40"
                  : "border-[#E5E8EE] bg-white focus:border-[#123886]"
              }`}
            />
          </div>
        </div>

        <section className="space-y-2 pt-1">
          <h2 className="text-[13px] font-extrabold text-[#0F1A2E]">
            Documents
          </h2>

          <div className="space-y-2">
            {docs.map((doc) => {
              const isMissing = !doc.fileName;
              const highlightMissing = showErrors && isMissing;

              return (
                <div
                  key={doc.id}
                  className={`flex items-center justify-between gap-3 rounded-[12px] border px-3.5 py-2.5 ${
                    highlightMissing
                      ? "border-[#CC2233] bg-[#FDF1F2]/50"
                      : "border-[#E5E8EE] bg-white"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] text-[12px] font-bold ${
                        highlightMissing
                          ? "bg-[#FDF1F2] text-[#CC2233]"
                          : isMissing
                            ? "bg-[#F2F4F8] text-[#5C667A]"
                            : "bg-[#E6F4EC] text-[#1D7444]"
                      }`}
                    >
                      {highlightMissing ? "⚠" : isMissing ? "+" : "✓"}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-[#0F1A2E]">
                        {doc.label}
                      </p>
                      {!isMissing ? (
                        <p className="truncate text-[11px] text-[#5C667A]">
                          {doc.fileName} · {doc.fileSize}
                        </p>
                      ) : (
                        <p
                          className={`truncate text-[11px] font-semibold ${
                            highlightMissing ? "text-[#CC2233]" : "text-[#5C667A]"
                          }`}
                        >
                          {highlightMissing ? "Required" : "Not attached"}
                        </p>
                      )}
                    </div>
                  </div>

                  {!isMissing ? (
                    <button
                      type="button"
                      onClick={() => handleRemoveDoc(doc.id)}
                      aria-label={`Remove ${doc.label}`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-[#5C667A] hover:bg-[#F2F4F8] hover:text-[#0F1A2E]"
                    >
                      ×
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleUploadDoc(doc.id)}
                      className="shrink-0 rounded-[8px] px-2.5 py-1 text-[12px] font-bold text-[#123886] hover:bg-[#F2F4F8]"
                    >
                      Upload
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {showErrors && issueCount > 0 ? (
          <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[#E5E8EE] bg-white p-3.5 shadow-2xs">
            <div>
              <p className="text-[13px] font-extrabold text-[#CC2233]">
                {issueCount} {issueCount === 1 ? "thing" : "things"} to fix
              </p>
              <p className="text-[11px] text-[#5C667A]">
                Check the fields in red
              </p>
            </div>
            <button
              type="submit"
              className="rounded-[10px] bg-[#E5E8EE] px-4 py-2 text-[13px] font-bold text-[#8E96A6]"
            >
              Submit
            </button>
          </div>
        ) : (
          <button
            type="submit"
            className="w-full rounded-[12px] bg-[#123886] py-3 text-[14px] font-bold text-white transition-opacity hover:opacity-95"
          >
            Submit application
          </button>
        )}
      </form>
    </div>
  );
}