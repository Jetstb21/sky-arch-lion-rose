import { createFileRoute } from "@tanstack/react-router";
import { InwardApp } from "@/components/inward/app";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <InwardApp />;
}
