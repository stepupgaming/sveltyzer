import {
  Blocks,
  BookOpen,
  CloudUpload,
  Component,
  Cpu,
  FileCode,
  FileText,
  GitBranch,
  Globe,
  Languages,
  Layers,
  MessageSquare,
  Monitor,
  Package,
  Palette,
  Puzzle,
  Settings,
  Smartphone,
  Terminal,
  Zap,
} from "@lucide/svelte";

// Icon names used by `icon:` in the frontmatter and meta.json files (lucide names, like fumadocs).
// Lucide icons all take the same props, so any one of them stands for the type.
type IconComponent = typeof Zap;

const ICONS: Record<string, IconComponent> = {
  Blocks,
  BookOpen,
  CloudUpload,
  Component,
  Cpu,
  FileCode,
  FileText,
  GitBranch,
  Globe,
  Languages,
  Layers,
  MessageSquare,
  Monitor,
  Package,
  Palette,
  Puzzle,
  Settings,
  Smartphone,
  Terminal,
  Zap,
};

export function docsIcon(name: string | undefined): IconComponent | undefined {
  return name ? ICONS[name] : undefined;
}
