// Owner: Chen Yan · Design: screen 31 "Court Booking"
import { PageHeader } from "~/shared/layout/PageHeader";
import { BookingClient } from "./BookingClient";

export default function CampusBookingPage() {
  return (
    <>
      <PageHeader title="Book a court" />
      <BookingClient />
    </>
  );
}