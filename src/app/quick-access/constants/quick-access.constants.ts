import {
  GitBranch,
  Globe,
  Server,
  Database,
  LayoutDashboard,
  Monitor,
  Terminal,
  FileText,
  Link2,
  Cloud,
  Shield,
} from "lucide-react";

export const QUICK_ACCESS_CATEGORIES = [
  { id: 1, label: "Development" },
  { id: 2, label: "Infrastructure" },
  { id: 3, label: "Monitoring" },
  { id: 4, label: "Administration" },
  { id: 5, label: "Documentation" },
  { id: 6, label: "Other" },
];

export const QUICK_ACCESS_ICONS = [
  { value: "git-branch", label: "Git Branch", icon: GitBranch },
  { value: "github", label: "GitHub", icon: GitBranch },
  { value: "globe", label: "Website", icon: Globe },
  { value: "server", label: "Server", icon: Server },
  { value: "database", label: "Database", icon: Database },
  { value: "layout-dashboard", label: "Dashboard", icon: LayoutDashboard },
  { value: "monitor", label: "Monitoring", icon: Monitor },
  { value: "terminal", label: "Terminal", icon: Terminal },
  { value: "file-text", label: "Document", icon: FileText },
  { value: "link-2", label: "Link", icon: Link2 },
  { value: "cloud", label: "Cloud", icon: Cloud },
  { value: "shield", label: "Security", icon: Shield },
];