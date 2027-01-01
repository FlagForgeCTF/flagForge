"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { AdminHead, BadgeIcon, day, DELETE, Grep, ListState, send, useList, useNotice } from "@/components/AdminParts";

const API = "/api/admin/assign-badge";
const PAGE = 50;

interface Player {
  _id: string;
  name?: string;
  email?: string;
  totalScore?: number;
  customBadges: { name: string; icon: string }[];
}

interface Assignment {
  _id: string;
  badgeName: string;
  badgeIcon: string;
  assignedBy: string;
  assignedAt: string;
}

interface BadgeDesign {
  _id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
}

/** What one player has, and what they can still get. */
const PlayerBadges = ({ player, say, onChange }: { player: Player; say: (text: string, bad?: boolean) => void; onChange: () => void }) => {
  const { data: session } = useSession();
  const given = useList<Assignment>(`${API}?userId=${player._id}`, "assignments");
  const designs = useList<BadgeDesign>("/api/admin/badge-templates", "templates");
  const [busy, setBusy] = useState(false);

  const owned = new Set(given.list?.map((a) => a.badgeName));
  const left = designs.list?.filter((d) => d.isActive && !owned.has(d.name)) ?? [];

  const act = async (request: ReturnType<typeof send>, done: string) => {
    setBusy(true);
    const answer = await request;
    if (!answer.error) await given.reload();
    setBusy(false);
    say(answer.error ?? done, Boolean(answer.error));
    if (!answer.error) onChange();
  };

  const give = ({ name, description, icon, color }: BadgeDesign) =>
    act(
      send(API, "POST", {
        userId: player._id,
        badge: { name, description, icon, color, assignedBy: session?.user?.name || session?.user?.email?.split("@")[0] || "admin", assignedAt: new Date().toISOString() },
      }),
      `${player.name} now has "${name}".`
    );

  const take = ({ _id, badgeName }: Assignment) => {
    if (!confirm(`Take "${badgeName}" away from ${player.name}?`)) return;
    act(send(`${API}?id=${_id}`, "DELETE"), `Took "${badgeName}" from ${player.name}.`);
  };

  return (
    <div className="grid gap-8 bg-gray-900 p-4 sm:p-6 xl:grid-cols-2">
      <section>
        <h3 className="text-lg font-bold">Has</h3>
        <ListState {...given} empty="No badges yet." />
        <ul>
          {given.list?.map((a) => (
            <li key={a._id} className="flex items-center gap-4 border-t border-gray-700 py-3">
              <BadgeIcon src={a.badgeIcon} size={44} />
              <p className="min-w-0 flex-1 font-semibold">
                {a.badgeName}
                <span className="block text-sm font-normal text-gray-300">
                  from {a.assignedBy}, {day(a.assignedAt)}
                </span>
              </p>
              <button type="button" disabled={busy} onClick={() => take(a)} aria-label={`Take ${a.badgeName} away`} className={DELETE}>
                Take away
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="text-lg font-bold">Can get</h3>
        <ListState {...designs} list={designs.list && left} empty="Nothing left to give. Make a new badge design first." />
        <ul>
          {left.map((d) => (
            <li key={d._id} className="flex items-center gap-4 border-t border-gray-700 py-3">
              <BadgeIcon src={d.icon} size={44} />
              <p className="min-w-0 flex-1 font-semibold">
                {d.name}
                <span className="block text-sm font-normal text-gray-300">{d.description}</span>
              </p>
              <button type="button" disabled={busy || !given.list} onClick={() => give(d)} aria-label={`Give ${d.name}`} className="btn-primary">
                Give
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default function GiveBadges() {
  const { list, error, reload } = useList<Player>("/api/admin/users", "users");
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<string | null>(null);
  const [notice, say] = useNotice();

  const query = search.trim().toLowerCase();
  const visible = (list ?? []).filter((p) => !query || `${p.name} ${p.email}`.toLowerCase().includes(query));

  return (
    <>
      <AdminHead title="Give badges" text="Find a player, then give them a badge or take one away.">
        <Link href="/roles/developers/admins/badge-templates" className="btn-quiet">
          Badge designs
        </Link>
      </AdminHead>
      <div className="flex py-6">
        <Grep
          label="player name or email"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setShown(PAGE);
          }}
        />
      </div>
      <ListState list={list} error={error} reload={reload} empty="Nobody has signed up yet." />
      {query && list && visible.length === 0 && <p className="py-6 text-lg font-semibold">No player matches &quot;{search.trim()}&quot;.</p>}
      <ul className="border-b border-gray-700 empty:hidden">
        {visible.slice(0, shown).map((p) => (
          <li key={p._id} className="border-t border-gray-700 first:border-t-0">
            <button
              type="button"
              aria-expanded={open === p._id}
              onClick={() => setOpen(open === p._id ? null : p._id)}
              className="group grid min-h-[3.75rem] w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 py-2 text-left hover:text-amber-400 aria-expanded:text-amber-400 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.2fr)_8rem_10rem_4rem]"
            >
              <span className="truncate text-lg font-bold">{p.name || "No name"}</span>
              <span className="truncate text-gray-300 max-lg:order-2">{p.email}</span>
              <span className="text-right tabular-nums text-gray-300 max-lg:hidden">{(p.totalScore ?? 0).toLocaleString()} points</span>
              <span className="flex items-center gap-1 max-lg:hidden">
                {p.customBadges.slice(0, 3).map((b) => (
                  <BadgeIcon key={b.name} src={b.icon} size={32} />
                ))}
                {p.customBadges.length > 3 && <span className="pl-1 text-sm text-gray-300">+{p.customBadges.length - 3}</span>}
                <span className="sr-only">{p.customBadges.length} badges</span>
              </span>
              <span className="text-right font-semibold underline decoration-2 underline-offset-4">{open === p._id ? "Close" : "Open"}</span>
            </button>
            {open === p._id && <PlayerBadges player={p} say={say} onChange={reload} />}
          </li>
        ))}
      </ul>
      {visible.length > shown && (
        <button type="button" onClick={() => setShown(shown + PAGE)} className="btn-quiet mt-6">
          Show more ({visible.length - shown} left)
        </button>
      )}
      {notice}
    </>
  );
}
