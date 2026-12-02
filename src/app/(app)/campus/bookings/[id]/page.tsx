// Owner: Chen Yan · Design: screen 32 "Booking Details"
import { BookingDetailClient } from "./BookingDetailClient";

export default async function CampusBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BookingDetailClient bookingId={id} />;
}