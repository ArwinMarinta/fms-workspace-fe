import {
  ExternalLink,
  Link2,
} from "lucide-react";

import {
  dashboardQuickAccess,
} from "@/constants/dashboardData";

export default function QuickAccess() {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="mb-5 flex items-start gap-3">
        <div className="rounded-lg bg-red-50 p-2.5 text-[#C7091C]">
          <Link2 size={19} />
        </div>

        <div>
          <h2 className="font-semibold text-gray-900">
            Quick Access
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Akses cepat tools dan dokumen project.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {dashboardQuickAccess.map((item) => {
          const Icon = item.icon;

          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-gray-100 p-3 transition-colors hover:border-red-200 hover:bg-red-50/30"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.color}`}
              >
                <Icon size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-gray-800">
                  {item.name}
                </h3>

                <p className="mt-0.5 truncate text-xs text-gray-500">
                  {item.category}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-gray-400">
                  {item.description}
                </p>
              </div>

              <ExternalLink
                size={15}
                className="shrink-0 text-gray-400 group-hover:text-[#C7091C]"
              />
            </a>
          );
        })}
      </div>
    </section>
  );
}