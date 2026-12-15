import {
  FileSpreadsheet,
  Terminal,
  ClipboardList,
} from "lucide-react";

export const dashboardQuickAccess = [
  {
    id: "gitlab",
    name: "GitLab Minergo",
    category: "Repository",
    description: "Source code, merge request dan deployment.",
    url: "https://gitlab.minergosystems.com/",
    icon: Terminal,
    color: "bg-orange-50 text-orange-600",
  },
  {
    id: "github",
    name: "GitHub Minergo",
    category: "Repository",
    description: "Repository dan project development.",
    url: "https://github.com/Minergo-System/",
    icon: Terminal,
    color: "bg-gray-100 text-gray-800",
  },
  {
    id: "release-report",
    name: "Release Monitoring BIB",
    category: "Administration",
    description: "Dokumentasi release tiket Project BIB.",
    url: "https://docs.google.com/spreadsheets/d/1QpQUZ7jhuCszG_S6kC7enwRefBuovVz7y0ErhVjZGio/edit?usp=sharing",
    icon: FileSpreadsheet,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    id: "storage-script",
    name: "Storage Usage Script",
    category: "Technical Resources",
    description: "Script untuk statistik penggunaan storage.",
    url: "https://pastecode.io/s/yxynxpq6",
    icon: Terminal,
    color: "bg-blue-50 text-blue-600",
  },
  {
    id: "clickup",
    name: "ClickUp",
    category: "Project Management",
    description: "Task, ticket dan project tracking.",
    url: "https://app.clickup.com/",
    icon: ClipboardList,
    color: "bg-violet-50 text-violet-600",
  },
];