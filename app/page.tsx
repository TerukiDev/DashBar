import { Suspense } from "react";
import { connection } from "next/server";
import Dashboard from "./components/Dashboard";

// Jour de service à Paris : avant 6h, on est encore sur la soirée de la veille.
async function ServiceDay() {
  await connection();
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris",
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const weekday = parts.find((p) => p.type === "weekday")!.value;
  const hour = Number(parts.find((p) => p.type === "hour")!.value);
  const index = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(weekday);
  const today = hour < 6 ? (index + 6) % 7 : index;
  return <Dashboard today={today} />;
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <p className="m-auto font-display text-5xl uppercase text-terracotta">Bisou.</p>
      }
    >
      <ServiceDay />
    </Suspense>
  );
}
