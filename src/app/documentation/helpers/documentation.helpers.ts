import {
  FileSpreadsheet,
  FileCode,
  FileText,
  FolderOpen,
} from "lucide-react";

export function getDocumentationIcon(url: string) {
  const value = url.toLowerCase();

  if (
    value.includes("docs.google.com/spreadsheets") ||
    value.endsWith(".xlsx") ||
    value.endsWith(".csv")
  ) {
    return FileSpreadsheet;
  }

  if (value.includes("github.com")) {
    return FolderOpen;
  }

  if (
    value.includes("pastecode.io") ||
    value.includes("gitlab.com")
  ) {
    return FileCode;
  }

  if (value.includes("drive.google.com/drive/folders")) {
    return FolderOpen;
  }

  return FileText;
}

export function isValidDocumentationUrl(url: string) {
  try {
    const parsed = new URL(url);

    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}