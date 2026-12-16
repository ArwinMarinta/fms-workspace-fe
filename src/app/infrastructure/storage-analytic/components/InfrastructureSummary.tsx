import {
  Database,
  HardDrive,
  Layers,
  Activity,
} from "lucide-react";

import {
  formatCapacity,
  getStorageStatistics,
  getWeekLabel,
} from "../helpers/infrastructure.helpers";

import type {
  WeeklyStorage,
} from "../../weekly-storage/types/weekly-storage.types";
interface InfrastructureSummaryProps {
  report: WeeklyStorage;
}

export default function InfrastructureSummary({
  report,
}: InfrastructureSummaryProps) {
  const statistics = getStorageStatistics(
    report.items,
  );

  const cards = [
    {
      label: "Total Capacity",
      value: formatCapacity(statistics.total),
      description: `${report.items.length} Monitored Servers`,
      icon: Database,
      color: "text-blue-600",
      background: "bg-blue-50",
    },
    {
      label: "Used Capacity",
      value: formatCapacity(statistics.used),
      description: `${statistics.overallUsage.toFixed(1)}% of total capacity`,
      icon: HardDrive,
      color: "text-[#C7091C]",
      background: "bg-red-50",
    },
    {
      label: "Available Capacity",
      value: formatCapacity(statistics.available),
      description: "Remaining storage capacity",
      icon: Layers,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
    {
      label: "Average Usage",
      value: `${statistics.averageUsage.toFixed(1)}%`,
      description: getWeekLabel(report),
      icon: Activity,
      color: "text-violet-600",
      background: "bg-violet-50",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-slate-500">
                {card.label}
              </p>

              <div
                className={`rounded-xl p-3 ${card.background} ${card.color}`}
              >
                <Icon size={22} />
              </div>
            </div>

            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              {card.value}
            </h2>

            <p className="mt-2 text-xs text-slate-500">
              {card.description}
            </p>
          </article>
        );
      })}
    </section>
  );
}