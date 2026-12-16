import {
  LayoutDashboard,
  Ticket,
  Server,
  HardDrive,
  Database,
  FolderOpen,
  Layers,
  Link2,
  type LucideIcon,
} from "lucide-react";

export interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const navigation: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Release Monitoring",
    href: "/release-monitoring",
    icon: Ticket,
  },
  {
    label: "Infrastructure",
    href: "/infrastructure/storage-analytic",
    icon: Server,
  },
  {
    label: "Weekly Storage",
    href: "/infrastructure/weekly-storage",
    icon: HardDrive,
  },
  {
    label: "Documentation",
    href: "/documentation",
    icon: FolderOpen,
  },
  // {
  //   label: "Tech Stack",
  //   href: "/tech-stack",
  //   icon: Layers,
  // },
  {
    label: "Quick Access",
    href: "/quick-access",
    icon: Link2,
  },
  // {
  //   label: "Master Data",
  //   href: "/master-data",
  //   icon: Database,
  // },
];