"use client";

import Image from "next/image";
import { useState } from "react";
import {
  BARS,
  JOURS,
  LEAVE_REQUESTS,
  MEMBERS,
  SHIFT_HOURS,
  type Bar,
  type LeaveRequest,
  type Member,
  type Shift,
  type Status,
} from "../lib/staff";

const NEXT_SHIFT: Record<string, Shift | undefined> = {
  none: "17h–2h",
  "17h–2h": "20h–2h",
  "20h–2h": undefined,
};

const STATUS_STYLE: Record<Status, string> = {
  actif: "bg-sauge text-white",
  congé: "bg-saumon text-encre",
  malade: "bg-terracotta text-white",
};

const fullName = (m: Member) => `${m.prenom} ${m.nom}`;
const weekHours = (m: Member) =>
  Object.values(m.planning).reduce((sum, s) => sum + SHIFT_HOURS[s!], 0);

export default function Dashboard({ today }: { today: number }) {
  const [members, setMembers] = useState(MEMBERS);
  const [leaves, setLeaves] = useState(LEAVE_REQUESTS);
  const [bar, setBar] = useState<Bar | "Tous">("Tous");
  const [query, setQuery] = useState("");

  const visible = members.filter((m) => bar === "Tous" || m.bar === bar);
  const working = (m: Member) => m.status === "actif" && m.planning[today];
  const tonight = visible.filter(working);
  const absents = visible.filter((m) => m.status !== "actif");
  const pending = leaves.filter((l) => l.statut === "en attente");
  const totalHours = visible.reduce((sum, m) => sum + weekHours(m), 0);
  const byId = (id: string) => members.find((m) => m.id === id)!;

  const updateMember = (id: string, patch: Partial<Member>) =>
    setMembers((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  const cycleShift = (m: Member, day: number) => {
    const next = NEXT_SHIFT[m.planning[day] ?? "none"];
    const planning = { ...m.planning };
    if (next) planning[day] = next;
    else delete planning[day];
    updateMember(m.id, { planning });
  };

  const decide = (id: string, statut: LeaveRequest["statut"]) =>
    setLeaves((ls) => ls.map((l) => (l.id === id ? { ...l, statut } : l)));

  const team = visible.filter((m) =>
    `${fullName(m)} ${m.role}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      {/* Bandeau terracotta, comme le site */}
      <header className="bg-terracotta text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div className="flex items-end gap-4">
            <Image
              src="/bisou-logo-blanc.png"
              alt="Bisou."
              width={3721}
              height={950}
              priority
              className="h-12 w-auto sm:h-16"
            />
            <span className="pb-1 font-display text-xl uppercase tracking-[0.15em]">Staff</span>
          </div>
          <nav className="flex gap-6 font-display text-sm uppercase tracking-[0.1em]">
            {(["Tous", ...BARS.map((b) => b.name)] as const).map((b) => (
              <button
                key={b}
                onClick={() => setBar(b)}
                className={`border-b-2 pb-1 transition-opacity ${
                  bar === b ? "border-white" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                {b === "Tous" ? "Tous les bars" : `Bisou. ${b}`}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 pb-20 sm:px-10">
        {/* Chiffres clés */}
        <section className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: `En service ce soir · ${JOURS[today]}`, value: tonight.length, bg: "bg-saumon" },
            { label: "Heures / semaine", value: `${totalHours}h`, bg: "bg-rose" },
            { label: "Absents", value: absents.length, bg: "bg-peche" },
            { label: "Congés à valider", value: pending.length, bg: "bg-terracotta text-white" },
          ].map((k) => (
            <div key={k.label} className={`rounded-2xl p-6 ${k.bg}`}>
              <p className="font-display text-xs uppercase tracking-[0.1em] opacity-80">{k.label}</p>
              <p className="mt-2 font-display text-5xl">{k.value}</p>
            </div>
          ))}
        </section>

        {/* Ce soir */}
        <SectionTitle title="Bisou. c'est qui ce soir ?" />
        <div className="grid gap-4 md:grid-cols-2">
          {BARS.filter((b) => bar === "Tous" || b.name === bar).map((b) => {
            const crew = members.filter((m) => m.bar === b.name && working(m));
            return (
              <div key={b.name} className="rounded-2xl bg-white/70 p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl uppercase text-terracotta">Bisou. {b.name}</h3>
                  <span className="font-display text-xs uppercase tracking-[0.1em] text-sauge">
                    {b.adresse}
                  </span>
                </div>
                <ul className="mt-4 divide-y divide-saumon/50">
                  {crew.map((m) => (
                    <li key={m.id} className="flex items-center justify-between py-2.5">
                      <span className="flex items-center gap-3">
                        <Avatar m={m} />
                        <span className="font-normal">
                          {fullName(m)}
                          <span className="block text-xs font-light opacity-60">{m.role}</span>
                        </span>
                      </span>
                      <span className="font-display text-sm tracking-wide text-terracotta">
                        {m.planning[today]}
                      </span>
                    </li>
                  ))}
                  {crew.length === 0 && (
                    <li className="py-3 text-sm opacity-60">Personne au planning ce soir.</li>
                  )}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Planning */}
        <SectionTitle title="Le planning" aside="Clique une case : 17h–2h → 20h–2h → repos" />
        <div className="overflow-x-auto rounded-2xl bg-white/70 p-4">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="font-display text-xs uppercase tracking-[0.1em]">
                <th className="py-3 text-left font-normal">Équipe</th>
                {JOURS.map((j, i) => (
                  <th
                    key={j}
                    className={`py-3 font-normal ${i === today ? "text-terracotta" : "opacity-60"}`}
                  >
                    {j}
                  </th>
                ))}
                <th className="py-3 text-right font-normal">Total</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((m) => (
                <tr key={m.id} className="border-t border-saumon/40">
                  <td className="py-2 pr-4 font-normal">
                    {fullName(m)}
                    <span className="ml-2 text-xs font-light opacity-50">{m.bar}</span>
                  </td>
                  {JOURS.map((j, i) => {
                    const s = m.planning[i];
                    return (
                      <td key={j} className={`p-1 ${i === today ? "bg-rose" : ""}`}>
                        <button
                          onClick={() => cycleShift(m, i)}
                          disabled={m.status !== "actif"}
                          className={`h-9 w-full rounded-full text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                            s === "17h–2h"
                              ? "bg-terracotta font-medium text-white"
                              : s === "20h–2h"
                                ? "bg-saumon font-medium"
                                : "border border-dashed border-encre/20 opacity-50 hover:border-terracotta"
                          }`}
                        >
                          {s ?? (m.status === "actif" ? "—" : m.status)}
                        </button>
                      </td>
                    );
                  })}
                  <td className="py-2 text-right font-display">{weekHours(m)}H</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid gap-x-10 lg:grid-cols-[1.6fr_1fr]">
          {/* Équipe */}
          <div>
            <SectionTitle title="L'équipe" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chercher un prénom, un rôle…"
              className="mb-4 w-full rounded-full border border-saumon bg-white/70 px-5 py-2.5 text-sm placeholder:opacity-50 focus:border-terracotta focus:outline-none"
            />
            <ul className="divide-y divide-saumon/50 rounded-2xl bg-white/70 px-5">
              {team.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-4 py-3">
                  <span className="flex items-center gap-3">
                    <Avatar m={m} />
                    <span className="font-normal">
                      {fullName(m)}
                      <span className="block text-xs font-light opacity-60">
                        {m.role} · Bisou. {m.bar} · {weekHours(m)}h
                      </span>
                    </span>
                  </span>
                  <select
                    value={m.status}
                    onChange={(e) => updateMember(m.id, { status: e.target.value as Status })}
                    className={`rounded-full px-3 py-1 font-display text-xs uppercase tracking-[0.1em] ${STATUS_STYLE[m.status]}`}
                  >
                    <option value="actif">Actif</option>
                    <option value="congé">Congé</option>
                    <option value="malade">Malade</option>
                  </select>
                </li>
              ))}
              {team.length === 0 && (
                <li className="py-3 text-sm opacity-60">Personne ne répond à ce nom.</li>
              )}
            </ul>
          </div>

          {/* Congés */}
          <div>
            <SectionTitle title="Les congés" />
            <ul className="space-y-3">
              {leaves
                .filter((l) => bar === "Tous" || byId(l.memberId).bar === bar)
                .map((l) => {
                  const m = byId(l.memberId);
                  return (
                    <li key={l.id} className="rounded-2xl bg-peche p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-normal">{fullName(m)}</p>
                          <p className="text-xs opacity-60">
                            {l.du === l.au ? l.du : `${l.du} → ${l.au}`} · {l.motif}
                          </p>
                        </div>
                        {l.statut !== "en attente" && (
                          <span
                            className={`font-display text-xs uppercase tracking-[0.1em] ${
                              l.statut === "accepté" ? "text-sauge" : "text-terracotta line-through"
                            }`}
                          >
                            {l.statut}
                          </span>
                        )}
                      </div>
                      {l.statut === "en attente" && (
                        <div className="mt-3 flex gap-2 font-display text-xs uppercase tracking-[0.1em]">
                          <button
                            onClick={() => decide(l.id, "accepté")}
                            className="rounded-full bg-sauge px-4 py-1.5 text-white hover:opacity-85"
                          >
                            Accepter
                          </button>
                          <button
                            onClick={() => decide(l.id, "refusé")}
                            className="rounded-full border border-terracotta px-4 py-1.5 text-terracotta hover:bg-terracotta hover:text-white"
                          >
                            Refuser
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
            </ul>
          </div>
        </div>
      </main>

      {/* Pied de page façon site Bisou. */}
      <footer className="bg-terracotta text-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 font-display text-xs uppercase sm:grid-cols-2 sm:px-10">
          <div>
            <p className="mb-2 text-lg tracking-[0.05em]">Adresses</p>
            {BARS.map((b) => (
              <p key={b.name}>
                Bisou. {b.name} : {b.adresse}
              </p>
            ))}
          </div>
          <div>
            <p className="mb-2 text-lg tracking-[0.05em]">Horaires</p>
            <p className="tracking-[0.1em]">Tous les jours · 17h-2h</p>
          </div>
        </div>
      </footer>
    </>
  );
}

function SectionTitle({ title, aside }: { title: string; aside?: string }) {
  return (
    <div className="mb-5 mt-14 flex flex-wrap items-end justify-between gap-2">
      <h2 className="font-display text-3xl uppercase text-terracotta">{title}</h2>
      {aside && <p className="text-xs opacity-60">{aside}</p>}
    </div>
  );
}

function Avatar({ m }: { m: Member }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-saumon font-display text-sm">
      {m.prenom[0]}
      {m.nom[0]}
    </span>
  );
}
