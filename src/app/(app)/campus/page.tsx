// Owner: Chen Yan · Design: screen 30 "Campus"
import { PageHeader } from "~/shared/layout/PageHeader";
import { CampusHubClient } from "./CampusHubClient";

export default function CampusPage() {
  return (
    <>
      <PageHeader title="Campus" />
      <CampusHubClient />
    </>
  );
}