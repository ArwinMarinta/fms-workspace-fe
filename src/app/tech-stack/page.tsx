import HeaderLayout from "@/components/layouts/HeaderLayout";
import {
  Monitor,
  Server,
  Database,
  RadioTower,
  Container,
} from "lucide-react";

const technologyGroups = [
  {
    title: "Frontend",
    icon: Monitor,
    items: ["React", "Vite", "Material UI"],
  },
  {
    title: "Backend",
    icon: Server,
    items: ["Node.js", "Express.js", "Laravel", "Golang"],
  },
  {
    title: "Database & Cache",
    icon: Database,
    items: ["MySQL", "Redis"],
  },
  {
    title: "Tracking & Communication",
    icon: RadioTower,
    items: ["Traccar", "MQTT", "Socket.IO", "Howen VSS"],
  },
  {
    title: "Infrastructure",
    icon: Container,
    items: ["Docker", "Nginx", "Linux"],
  },
];

export default function TechStackPage() {
  return (
    <>
      <HeaderLayout
        title="Tech Stack"
        description="Daftar teknologi yang digunakan dalam project."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {technologyGroups.map((group) => {
          const Icon = group.icon;

          return (
            <section
              key={group.title}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-red-50 p-3 text-[#C7091C]">
                  <Icon size={22} />
                </div>

                <h2 className="font-semibold">
                  {group.title}
                </h2>
              </div>

              <div className="mt-5 space-y-3">
                {group.items.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 rounded-lg bg-gray-50 px-3 py-3 text-sm text-gray-700"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#C7091C]" />
                    {item}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}