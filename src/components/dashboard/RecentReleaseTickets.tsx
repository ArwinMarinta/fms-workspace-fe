"use client";

import Link from "next/link";

import {
  Rocket,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

import StatusBadge from "@/components/ui/StatusBadge";
import type { ReleaseTicket } from "@/types/release";

import {
  sortReleaseTickets,
} from "@/helpers/dashboard";

interface RecentReleaseTicketsProps {
  tickets: ReleaseTicket[];
}

export default function RecentReleaseTickets({
  tickets,
}: RecentReleaseTicketsProps) {
  const recentTickets = sortReleaseTickets(tickets).slice(0, 5);

  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-red-50 p-2.5 text-[#C7091C]">
            <Rocket size={19} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Recent Release Tickets
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Lima aktivitas release terakhir.
            </p>
          </div>
        </div>

        <Link
          href="/release-monitoring"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#C7091C]"
        >
          View All Tickets
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-100 bg-gray-50 text-xs text-gray-500">
            <tr>
              <th className="whitespace-nowrap px-5 py-3 font-medium">
                Ticket
              </th>

              <th className="whitespace-nowrap px-4 py-3 font-medium">
                Release Date
              </th>

              <th className="px-4 py-3 font-medium">
                Developer
              </th>

              <th className="px-4 py-3 font-medium">
                Status
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {recentTickets.map((ticket) => (
              <tr
                key={ticket.id}
                className="transition-colors hover:bg-gray-50"
              >
                <td className="min-w-[250px] px-5 py-4">
                  {ticket.ticketLink ? (
                    <a
                      href={ticket.ticketLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#C7091C]"
                    >
                      {ticket.ticketId}
                      <ExternalLink size={11} />
                    </a>
                  ) : (
                    <span className="text-xs font-semibold text-[#C7091C]">
                      {ticket.ticketId}
                    </span>
                  )}

                  <p className="mt-1 max-w-[320px] truncate font-medium text-gray-800">
                    {ticket.title}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {ticket.source} · {ticket.module}
                  </p>
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                  {ticket.releaseDate || "-"}
                </td>

                <td className="whitespace-nowrap px-4 py-4">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                      {ticket.developerPic
                        ?.substring(0, 2)
                        .toUpperCase() || "-"}
                    </span>

                    <span>
                      {ticket.developerPic || "-"}
                    </span>
                  </div>
                </td>

                <td className="whitespace-nowrap px-4 py-4">
                  <StatusBadge
                    status={ticket.releaseStatus}
                  />
                </td>
              </tr>
            ))}

            {!recentTickets.length && (
              <tr>
                <td
                  colSpan={4}
                  className="px-5 py-12 text-center text-gray-400"
                >
                  Belum ada release ticket.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}