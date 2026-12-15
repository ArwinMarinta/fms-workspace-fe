import type { LucideIcon } from "lucide-react";

interface DashboardStatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  color?: "red" | "green" | "amber" | "blue" | "gray";
}

const colorStyles = {
  red: "bg-red-50 text-[#C7091C]",
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  blue: "bg-blue-50 text-blue-600",
  gray: "bg-slate-100 text-slate-600",
};

export default function DashboardStatCard({
  title,
  value,
  description,
  icon: Icon,
  color = "red",
}: DashboardStatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
            {value}
          </h2>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${colorStyles[color]}`}
        >
          <Icon size={21} strokeWidth={1.8} />
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-gray-500">
        {description}
      </p>
    </div>
  );
}