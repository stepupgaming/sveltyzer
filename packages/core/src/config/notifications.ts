import Download from "@lucide/svelte/icons/download";
import FileText from "@lucide/svelte/icons/file-text";
import MessageCircle from "@lucide/svelte/icons/message-circle";
import Tag from "@lucide/svelte/icons/tag";
import type { NavIcon } from "@workspace/core/config/navigation";

export interface NotificationItem {
  avatar?: string;
  description: string;
  icon?: NavIcon;
  id: string;
  time: string;
  title: string;
  unread: boolean;
}

export const notifications: NotificationItem[] = [
  {
    id: "n-1",
    title: "loginTitle",
    description: "loginDescription",
    time: "loginTime",
    unread: true,
    avatar: "/avatar.svg",
  },
  {
    id: "n-2",
    title: "mentionTitle",
    description: "mentionDescription",
    time: "mentionTime",
    unread: true,
    icon: MessageCircle,
  },
  {
    id: "n-3",
    title: "reportTitle",
    description: "reportDescription",
    time: "reportTime",
    unread: true,
    icon: FileText,
  },
  {
    id: "n-4",
    title: "exportTitle",
    description: "exportDescription",
    time: "exportTime",
    unread: false,
    icon: Download,
  },
  {
    id: "n-5",
    title: "versionTitle",
    description: "versionDescription",
    time: "versionTime",
    unread: false,
    icon: Tag,
  },
];
