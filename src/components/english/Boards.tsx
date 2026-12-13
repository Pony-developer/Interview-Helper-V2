"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { seededShuffle } from "@/lib/english";
import { Key, Mark, tone, type PlayProps } from "./parts";

type Placed = { group?: string; form?: string };

/**
 * Sorting into groups: pick a word, then the group (or drag it there). Where the task asks for a form
 * ("fly → flies"), the placed word gets a field for it. A placed word goes back when its × is clicked.
 */
export function Sort({ section, value, set, result, reveal, disabled }: PlayProps<"sort">) {
  const t = useTranslations("course.english");
  const [picked, setPicked] = useState<string | null>(null);
  const order = useMemo(() => seededShuffle(section.items, section.id), [section]);
  const placed = (id: string) => (value[id] as Placed | undefined) ?? {};
  const pool = order.filter((it) => !placed(it.id).group);

  function drop(group: string, id = picked) {
    if (!id || disabled) return;
    set(id, { ...placed(id), group });
    setPicked(null);
  }

  return (
    <div className="space-y-4">
      <div role="group" aria-label={t("toSort")} className="flex min-h-12 flex-wrap gap-2 rounded-2xl bg-paper-2 p-3">
        {pool.length === 0 ? <span className="self-center px-1 text-sm text-ink-soft">{t("allSorted")}</span> : null}
        {pool.map((it) => (
          <button
            key={it.id}
            type="button"
            draggable={!disabled}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", it.id)}
            disabled={disabled}
            aria-pressed={picked === it.id}
            onClick={() => setPicked(picked === it.id ? null : it.id)}
            className={`rounded-lg px-3 py-1.5 font-semibold shadow-sm transition ${
              picked === it.id ? "bg-forest-700 text-white" : "bg-white text-forest-800 ring-1 ring-forest-200 hover:ring-forest-600"
            }`}
          >
            {it.text}
          </button>
        ))}
      </div>
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${section.items.some((i) => i.form) ? 15 : 11}rem, 1fr))` }}>
        {section.groups.map((g) => (
          <section
            key={g.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              drop(g.id, e.dataTransfer.getData("text/plain"));
            }}
            aria-label={g.label}
            className={`flex flex-col rounded-2xl ring-1 transition ${picked ? "ring-2 ring-gold-500" : "ring-paper-3"}`}
          >
            <button
              type="button"
              onClick={() => drop(g.id)}
              disabled={!picked || disabled}
              className="rounded-t-2xl bg-forest-800 px-3 py-2 text-left font-bold text-white disabled:cursor-default enabled:hover:bg-forest-700"
            >
              {g.label}
              {picked ? <span className="ml-2 text-xs font-normal text-gold-300">{t("putHere")}</span> : null}
            </button>
            <ul className="flex-1 space-y-1.5 p-2">
              {order
                .filter((it) => placed(it.id).group === g.id)
                .map((it) => {
                  const ok = result(it.id);
                  const p = placed(it.id);
                  return (
                    <li key={it.id} className={`flex flex-wrap items-center gap-1.5 rounded-lg border-2 px-2 py-1 ${tone(ok)}`}>
                      <span className="font-semibold text-ink">{it.text}</span>
                      {it.form ? (
                        <>
                          <span aria-hidden className="text-ink-soft">→</span>
                          <input
                            type="text"
                            value={p.form ?? ""}
                            onChange={(e) => set(it.id, { ...p, form: e.target.value })}
                            aria-label={t("formOf", { word: it.text })}
                            disabled={disabled}
                            autoComplete="off"
                            spellCheck={false}
                            className="w-[11ch] min-w-0 flex-1 rounded border-b border-forest-600/40 bg-white/70 px-1 outline-none focus:border-forest-700"
                          />
                        </>
                      ) : null}
                      <span className="ml-auto flex items-center gap-1">
                        <Mark ok={ok} />
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => set(it.id, { form: p.form })}
                          aria-label={t("removeWord", { word: it.text })}
                          className="rounded-full p-0.5 text-ink-soft hover:bg-paper-2"
                        >
                          <X aria-hidden className="h-3.5 w-3.5" />
                        </button>
                      </span>
                      {reveal && ok === false ? (
                        <span className="w-full">
                          <Key>
                            {section.groups.find((x) => x.id === it.group)?.label}
                            {it.form ? ` · ${it.form[0]}` : ""}
                          </Key>
                        </span>
                      ) : null}
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>
      {reveal
        ? pool
            .filter((it) => result(it.id) === false)
            .map((it) => (
              <p key={it.id} className="text-sm">
                <span className="font-semibold">{it.text}</span>{" "}
                <Key>
                  {section.groups.find((x) => x.id === it.group)?.label}
                  {it.form ? ` · ${it.form[0]}` : ""}
                </Key>
              </p>
            ))
        : null}
    </div>
  );
}

/** Matching: pick an item on the left, then its partner on the right (either order works). */
export function Match({ section, value, set, result, reveal, disabled }: PlayProps<"match">) {
  const t = useTranslations("course.english");
  const [left, setLeft] = useState<string | null>(null);
  const [right, setRight] = useState<string | null>(null);
  const rights = useMemo(() => seededShuffle([...section.pairs.map((p) => p.right), ...(section.extra ?? [])], section.id), [section]);
  const owner = new Map(section.pairs.flatMap((p, i) => (typeof value[p.id] === "string" ? [[value[p.id] as string, i]] : [])));

  function connect(pairId: string, r: string) {
    // A right-hand item belongs to one left-hand item at a time.
    for (const p of section.pairs) if (p.id !== pairId && value[p.id] === r) set(p.id, null);
    set(pairId, r);
    setLeft(null);
    setRight(null);
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <ol className="space-y-2">
        {section.pairs.map((p, i) => {
          const chosen = typeof value[p.id] === "string" ? (value[p.id] as string) : null;
          const ok = result(p.id);
          return (
            <li key={p.id}>
              <button
                type="button"
                disabled={disabled}
                aria-pressed={left === p.id}
                onClick={() => (right ? connect(p.id, right) : chosen ? set(p.id, null) : setLeft(left === p.id ? null : p.id))}
                className={`flex w-full items-start gap-3 rounded-xl border-2 px-3 py-2 text-left transition ${left === p.id ? "border-gold-500 bg-gold-100" : tone(chosen ? ok : undefined)}`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-800 text-xs font-bold text-white">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{p.left}</span>
                  {chosen ? <span className="block text-sm text-forest-700">→ {chosen}</span> : null}
                </span>
                <Mark ok={ok} />
              </button>
              {reveal && ok === false ? (
                <p className="mt-1 pl-9">
                  <Key>{p.right}</Key>
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      <ul role="group" aria-label={t("partners")} className="space-y-2">
        {rights.map((r) => {
          const by = owner.get(r);
          return (
            <li key={r}>
              <button
                type="button"
                disabled={disabled}
                aria-pressed={right === r}
                onClick={() => (left ? connect(left, r) : setRight(right === r ? null : r))}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left ring-1 transition ${
                  right === r ? "bg-gold-100 ring-2 ring-gold-500" : by !== undefined ? "bg-forest-50 text-ink-muted ring-forest-200" : "bg-white ring-paper-3 hover:ring-forest-600"
                }`}
              >
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${by !== undefined ? "bg-forest-700 text-white" : "bg-paper-2 text-ink-soft"}`}>
                  {by !== undefined ? by + 1 : "·"}
                </span>
                <span>{r}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
