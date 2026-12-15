"use client";

import agendaStyles from "@/components/agenda-page-client.module.css";
import cardStyles from "@/components/content-cards.module.css";
import uiStyles from "@/components/ui.module.css";

import { useEffect, useState } from "react";
import { AgendaItem } from "@/components/content-cards";
import { ContentFeedback, EmptyState } from "@/components/ui";
import { apiGet, listItems, messageFromError } from "@/lib/api";
import type { Agenda, ListResponse } from "@/lib/types";

export default function AgendaPageClient() {
  const [upcoming, setUpcoming] = useState<Agenda[]>([]);
  const [completed, setCompleted] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet<ListResponse<Agenda>>("api/agenda/?waktu=akan-datang"),
      apiGet<ListResponse<Agenda>>("api/agenda/?waktu=selesai"),
      ])
      .then(([nextUpcoming, nextCompleted]) => {
        if (!active) return;
        setUpcoming(listItems(nextUpcoming));
        setCompleted(listItems(nextCompleted));
      })
      .catch((reason: unknown) => {
        if (active) setError(messageFromError(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={uiStyles["page-container"]}>
      <ContentFeedback loading={loading} error={error} />
      {!loading && !error ? (
        <div className={agendaStyles["agenda-groups"]}>
          <section className={agendaStyles["agenda-section"]}>
            <div className={agendaStyles["agenda-section-heading"]}>
              <h2>Yang akan datang</h2>
            </div>
            {upcoming.length ? (
              <div className={`${cardStyles["agenda-list"]} ${agendaStyles["agenda-upcoming"]}`}>
                {upcoming.map((agenda) => <AgendaItem agenda={agenda} key={agenda.id} />)}
              </div>
            ) : (
              <EmptyState title="Belum ada agenda mendatang." />
            )}
          </section>
          <section className={agendaStyles["agenda-section"]}>
            <div className={agendaStyles["agenda-section-heading"]}>
              <h2>Sudah terlaksana</h2>
            </div>
            {completed.length ? (
              <div className={`${cardStyles["agenda-list"]} ${agendaStyles["agenda-completed"]}`}>
                {completed.map((agenda) => <AgendaItem agenda={agenda} key={agenda.id} />)}
              </div>
            ) : (
              <EmptyState title="Belum ada agenda terdahulu." />
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
