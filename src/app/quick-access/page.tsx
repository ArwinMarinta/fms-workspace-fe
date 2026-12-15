import HeaderLayout from "@/components/layouts/HeaderLayout";
import { GitBranch, ExternalLink } from "lucide-react";

const links = [
  {
    id: 1,
    name: "GitLab Minergo",
    description: "Source code dan merge request.",
    url: "https://gitlab.minergosystems.com/",
    icon: GitBranch,
  },
  {
    id: 2,
    name: "GitHub Minergo",
    description: "Project repositories.",
    url: "https://github.com/Minergo-System/",
    icon: GitBranch,
  },
];

export default function QuickAccessPage() {
  return (
    <>
      <HeaderLayout
        title="Quick Access"
        description="Akses cepat aplikasi dan tools project."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-gray-200 bg-white p-5 hover:border-red-300"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-red-50 p-3 text-[#C7091C]">
                  <Icon size={24} />
                </div>

                <ExternalLink size={16} className="text-gray-400" />
              </div>

              <h3 className="mt-4 font-semibold">{link.name}</h3>

              <p className="mt-1 text-sm text-gray-500">
                {link.description}
              </p>
            </a>
          );
        })}
      </div>
    </>
  );
}