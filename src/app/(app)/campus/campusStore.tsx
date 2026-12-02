"use client";

export type BookingStatus = "Now" | "Upcoming" | "Cancelled";

export interface CampusBooking {
  id: string;
  code: string;
  sport: string;
  court: string;
  schedule: string;
  bookedAt: string;
  status: BookingStatus;
}

export interface AddBookingResult {
  ok: boolean;
  booking?: CampusBooking;
  error?: string;
}

export interface SportItem {
  slug: string;
  name: string;
  availability: string;
  code: string;
}

export interface StickerTimelineStep {
  title: string;
  subtitle?: string;
  date: string;
  done: boolean;
}

export interface VehicleStickerRecord {
  id: string;
  sessionLabel: string;
  plateNumber: string;
  type: "CAR" | "MOTO";
  vehicleType: "Car" | "Motorcycle";
  session: string;
  plate: string;
  model: string;
  colour: string;
  owner: string;
  roadTaxExpiry: string;
  validUntil: string;
  statusLabel: string;
  documents: {
    name: string;
    fileMeta: string;
    verified: boolean;
  }[];
  timeline: StickerTimelineStep[];
}

export interface CampusState {
  bookings: CampusBooking[];
  sticker: VehicleStickerRecord;
  stickers: VehicleStickerRecord[];
}

const STORAGE_KEY = "uthm_campus_state_v1";
const UPDATE_EVENT = "uthm-campus-state-updated";
export const MAX_ACTIVE_BOOKINGS = 2;

export const FEATURED_SPORTS: SportItem[] = [
  { slug: "badminton", name: "Badminton", availability: "Free Tue 5 PM", code: "BD" },
  { slug: "volleyball", name: "Volleyball", availability: "Free Tue 3 PM", code: "VB" },
  { slug: "futsal", name: "Futsal", availability: "Free Wed 9 PM", code: "FT" },
  { slug: "basketball", name: "Basketball", availability: "Free Tue 8 PM", code: "BK" },
  { slug: "tennis", name: "Tennis", availability: "Free Tue 3 PM", code: "TN" },
  { slug: "ping-pong", name: "Ping pong", availability: "Free Tue 3 PM", code: "PP" },
];

export const DEFAULT_HONDA_STICKER: VehicleStickerRecord = {
  id: "stk-default-honda-city",
  sessionLabel: "SESSION 2026/2027 · CAR",
  plateNumber: "JTX 4821",
  type: "CAR",
  vehicleType: "Car",
  session: "SESSION 2026/2027 · CAR",
  plate: "JTX 4821",
  model: "Honda City 1.5 V",
  colour: "Platinum white",
  owner: "Self",
  roadTaxExpiry: "14 Mar 2027",
  validUntil: "Valid until 31 Aug 2027",
  statusLabel: "Ready to collect",
  documents: [
    { name: "Driving licence", fileMeta: "licence_jtx.jpg · 820 KB", verified: true },
    { name: "Road tax", fileMeta: "roadtax.pdf · 210 KB", verified: true },
    { name: "Vehicle grant", fileMeta: "grant.pdf · 640 KB", verified: true },
  ],
  timeline: [
    { title: "Application sent", date: "2 Sep", done: true },
    {
      title: "Documents verified",
      subtitle: "Licence, road tax and grant checked",
      date: "4 Sep",
      done: true,
    },
    {
      title: "Ready for collection",
      subtitle: "Security office, 8:00 AM to 5:00 PM. Bring your student ID.",
      date: "5 Sep",
      done: true,
    },
  ],
};

export const DEFAULT_CAMPUS_STATE: CampusState = {
  bookings: [
    {
      id: "1",
      code: "BK-2026-1041",
      sport: "Badminton",
      court: "Court 3",
      schedule: "Today · 2:00–3:00 PM",
      bookedAt: "Booked 2 days ago",
      status: "Now",
    },
    {
      id: "2",
      code: "BK-2026-1048",
      sport: "Volleyball",
      court: "Court B",
      schedule: "Wed 2 Dec · 5:00–6:00 PM",
      bookedAt: "Booked yesterday",
      status: "Upcoming",
    },
  ],
  sticker: DEFAULT_HONDA_STICKER,
  stickers: [DEFAULT_HONDA_STICKER],
};

function isHondaPlate(item: VehicleStickerRecord): boolean {
  return (
    item.id === DEFAULT_HONDA_STICKER.id ||
    (item.plate || item.plateNumber || "").replace(/\s+/g, "").toUpperCase() ===
      "JTX4821"
  );
}

function ensureHondaIncluded(list: VehicleStickerRecord[]): VehicleStickerRecord[] {
  const normalizedList = list.map((item) =>
    isHondaPlate(item)
      ? {
          ...DEFAULT_HONDA_STICKER,
          ...item,
          id: DEFAULT_HONDA_STICKER.id,
          plate: "JTX 4821",
          plateNumber: "JTX 4821",
          model: item.model || DEFAULT_HONDA_STICKER.model,
          statusLabel: "Ready to collect",
        }
      : {
          ...item,
          statusLabel: item.statusLabel || "Under review",
        }
  );

  const hasHonda = normalizedList.some((item) => isHondaPlate(item));
  return hasHonda ? normalizedList : [...normalizedList, DEFAULT_HONDA_STICKER];
}

export function readCampusState(): CampusState {
  if (typeof window === "undefined") return DEFAULT_CAMPUS_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CAMPUS_STATE;
    const parsed = JSON.parse(raw) as Partial<CampusState>;

    const baseSticker: VehicleStickerRecord = parsed.sticker
      ? { ...DEFAULT_HONDA_STICKER, ...parsed.sticker }
      : DEFAULT_HONDA_STICKER;

    const rawList =
      Array.isArray(parsed.stickers) && parsed.stickers.length > 0
        ? parsed.stickers.map((item) => ({ ...DEFAULT_HONDA_STICKER, ...item }))
        : [baseSticker];

    const mergedStickers = ensureHondaIncluded(rawList);

    return {
      bookings: Array.isArray(parsed.bookings)
        ? parsed.bookings
        : DEFAULT_CAMPUS_STATE.bookings,
      sticker: mergedStickers[0] ?? DEFAULT_HONDA_STICKER,
      stickers: mergedStickers,
    };
  } catch {
    return DEFAULT_CAMPUS_STATE;
  }
}

export function writeCampusState(nextState: CampusState): void {
  if (typeof window === "undefined") return;
  try {
    const mergedStickers = ensureHondaIncluded(
      Array.isArray(nextState.stickers) && nextState.stickers.length > 0
        ? nextState.stickers
        : [nextState.sticker || DEFAULT_HONDA_STICKER]
    );
    const normalizedNext: CampusState = {
      ...nextState,
      stickers: mergedStickers,
      sticker: nextState.sticker || mergedStickers[0] || DEFAULT_HONDA_STICKER,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedNext));
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: normalizedNext }));
  } catch {}
}

export function subscribeCampusState(onChange: (state: CampusState) => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleCustom = (event: Event) => {
    const customEvent = event as CustomEvent<CampusState>;
    onChange(customEvent.detail ?? readCampusState());
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      onChange(readCampusState());
    }
  };

  window.addEventListener(UPDATE_EVENT, handleCustom);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(UPDATE_EVENT, handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}

export function addCampusBooking(input: {
  sport: string;
  court: string;
  schedule: string;
}): AddBookingResult {
  const current = readCampusState();
  const activeBookings = current.bookings.filter(
    (item) => item.status !== "Cancelled"
  );

  const duplicateSlot = activeBookings.some(
    (item) =>
      item.sport.toLowerCase() === input.sport.toLowerCase() &&
      item.court.toLowerCase() === input.court.toLowerCase() &&
      item.schedule.toLowerCase() === input.schedule.toLowerCase()
  );

  if (duplicateSlot) {
    return {
      ok: false,
      error: `${input.court} is already booked for ${input.schedule}. Pick another slot or court.`,
    };
  }

  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Maximum ${MAX_ACTIVE_BOOKINGS} active bookings reached. Cancel one booking first to reserve another court.`,
    };
  }

  const nextNum = current.bookings.length + 1;
  const id = `${Date.now()}`;
  const code = `BK-2026-${1040 + nextNum + (current.bookings.length % 90)}`;
  const newBooking: CampusBooking = {
    id,
    code,
    sport: input.sport,
    court: input.court,
    schedule: input.schedule,
    bookedAt: "Booked just now",
    status: "Upcoming",
  };

  writeCampusState({
    ...current,
    bookings: [newBooking, ...current.bookings],
  });

  return { ok: true, booking: newBooking };
}

export function cancelCampusBooking(bookingId: string): void {
  const current = readCampusState();
  writeCampusState({
    ...current,
    bookings: current.bookings.map((item) =>
      item.id === bookingId ? { ...item, status: "Cancelled" } : item
    ),
  });
}

export function submitStickerApplication(input: {
  vehicleType: "Car" | "Motorcycle";
  plate: string;
  model: string;
  colour: string;
  owner: string;
  roadTaxExpiry: string;
  documents: { name: string; fileMeta: string; verified: boolean }[];
}): void {
  const current = readCampusState();
  const cleanPlate = input.plate.trim().toUpperCase();
  const normalizedCleanPlate = cleanPlate.replace(/\s+/g, "");
  const isHondaSubmission = normalizedCleanPlate === "JTX4821";
  const typeTag = input.vehicleType === "Car" ? "CAR" : "MOTORCYCLE";

  const nextSticker: VehicleStickerRecord = {
    id: isHondaSubmission ? DEFAULT_HONDA_STICKER.id : `stk-${Date.now()}`,
    sessionLabel: `SESSION 2026/2027 · ${typeTag}`,
    plateNumber: cleanPlate,
    type: input.vehicleType === "Car" ? "CAR" : "MOTO",
    vehicleType: input.vehicleType,
    session: `SESSION 2026/2027 · ${typeTag}`,
    plate: cleanPlate,
    model: input.model.trim(),
    colour: input.colour.trim(),
    owner: input.owner.trim(),
    roadTaxExpiry: input.roadTaxExpiry.trim(),
    validUntil: "Valid until 31 Aug 2027",
    statusLabel: isHondaSubmission ? "Ready to collect" : "Under review",
    documents: input.documents,
    timeline: isHondaSubmission
      ? DEFAULT_HONDA_STICKER.timeline
      : [
          { title: "Application sent", date: "Today", done: true },
          {
            title: "Documents verification",
            subtitle: "Checking licence, road tax and grant",
            date: "Pending",
            done: false,
          },
          {
            title: "Ready for collection",
            subtitle: "Security office, 8:00 AM to 5:00 PM. Bring your student ID.",
            date: "—",
            done: false,
          },
        ],
  };

  const existingWithoutDup = (current.stickers ?? []).filter(
    (item) =>
      (item.plate || item.plateNumber || "").replace(/\s+/g, "").toUpperCase() !==
      normalizedCleanPlate
  );

  const updatedStickers = ensureHondaIncluded([nextSticker, ...existingWithoutDup]);

  writeCampusState({
    ...current,
    sticker: nextSticker,
    stickers: updatedStickers,
  });
}