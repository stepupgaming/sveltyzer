import BadgeCheck from "@lucide/svelte/icons/badge-check";
import Bell from "@lucide/svelte/icons/bell";
import Box from "@lucide/svelte/icons/box";
import PieChart from "@lucide/svelte/icons/chart-pie";
import CreditCard from "@lucide/svelte/icons/credit-card";
import Home from "@lucide/svelte/icons/house";
import LayoutDashboard from "@lucide/svelte/icons/layout-dashboard";
import LogOut from "@lucide/svelte/icons/log-out";
import Search from "@lucide/svelte/icons/search";
import Send from "@lucide/svelte/icons/send";
import Settings from "@lucide/svelte/icons/settings";
import Sparkles from "@lucide/svelte/icons/sparkles";
import User from "@lucide/svelte/icons/user";
import { siteConfig } from "@workspace/core/config/site";
import Github from "@workspace/ui/components/svgs/github.svelte";
import type { Component } from "svelte";

/** Lucide icons and the SVG logo components: both accept `class` (and Lucide `strokeWidth`). */
export type NavIcon = Component<{ class?: string; strokeWidth?: number }>;

export interface UserNavItem {
  avatar: string;
  email: string;
  name: string;
}

export interface SubNavItem {
  title: string;
  translationKey: string;
  url: string;
}

export interface MainNavItem {
  href?: string;
  icon: NavIcon;
  isActive?: boolean;
  items?: SubNavItem[];
  title: string;
  translationKey: string;
  url: string;
}

export interface MobileNavItem {
  href?: string;
  icon: NavIcon;
  title: string;
  translationKey: string;
  url: string;
}

export interface SecondaryNavItem {
  external?: boolean;
  icon: NavIcon;
  title: string;
  translationKey: string;
  url: string;
}

export interface ProjectNavItem {
  icon: NavIcon;
  name: string;
  translationKey: string;
  url: string;
}

export interface ProfileNavItem {
  icon: NavIcon;
  title: string;
  translationKey: string;
  url: string;
}

export interface ProfileNavGroup {
  id: string;
  items: ProfileNavItem[];
}

export interface NavigationData {
  navMain: MainNavItem[];
  navMobile: MobileNavItem[];
  navProfile: ProfileNavGroup[];
  navSecondary: SecondaryNavItem[];
  projects: ProjectNavItem[];
  user: UserNavItem;
}

export const navigationData: NavigationData = {
  user: {
    name: siteConfig.owner,
    email: "user@example.com",
    avatar: "/avatar.svg",
  },
  navMain: [
    {
      title: "Home",
      url: "/home",
      icon: Home,
      isActive: true,
      items: [],
      translationKey: "home",
    },
    {
      title: "Dashboard",
      url: "/dashboard",
      href: "/dashboard/overview",
      icon: LayoutDashboard,
      isActive: true,
      translationKey: "dashboard",
      items: [
        {
          title: "Overview",
          url: "/dashboard/overview",
          translationKey: "overview",
        },
        {
          title: "Analytics",
          url: "/dashboard/analytics",
          translationKey: "analytics",
        },
        {
          title: "Reports",
          url: "/dashboard/reports",
          translationKey: "reports",
        },
      ],
    },
    {
      // Optional 3D demo (packages/3d). Remove this entry and the /3d route to drop it.
      title: "3D",
      url: "/3d",
      icon: Box,
      isActive: false,
      items: [],
      translationKey: "threeD",
    },
  ],
  navMobile: [
    { title: "Home", url: "/home", icon: Home, translationKey: "home" },
    {
      title: "Search",
      url: "#search",
      icon: Search,
      translationKey: "search_tab",
    },
    {
      title: "Dashboard",
      url: "/dashboard",
      href: "/dashboard/overview",
      icon: LayoutDashboard,
      translationKey: "dashboard",
    },
    {
      title: "Profile",
      url: "#profile",
      icon: User,
      translationKey: "profile",
    },
    {
      title: "Settings",
      url: "/settings",
      icon: Settings,
      translationKey: "settings",
    },
  ],
  navSecondary: [
    {
      title: "Feedback",
      url: siteConfig.links.issues,
      icon: Send,
      translationKey: "feedback",
      external: true,
    },
    {
      title: "Github",
      url: siteConfig.links.github,
      icon: Github,
      translationKey: "github",
      external: true,
    },
    {
      title: "Settings",
      url: "/settings",
      icon: Settings,
      translationKey: "settings",
    },
  ],
  projects: [
    {
      name: "Project Alpha",
      url: "#",
      icon: PieChart,
      translationKey: "projectAlpha",
    },
  ],
  navProfile: [
    {
      id: "group-1",
      items: [
        {
          title: "Upgrade to Pro",
          url: "#upgrade",
          icon: Sparkles,
          translationKey: "upgradeToPro",
        },
      ],
    },
    {
      id: "group-2",
      items: [
        {
          title: "Account",
          url: "#account",
          icon: BadgeCheck,
          translationKey: "account",
        },
        {
          title: "Billing",
          url: "#billing",
          icon: CreditCard,
          translationKey: "billing",
        },
        {
          title: "Notifications",
          url: "#notifications",
          icon: Bell,
          translationKey: "notifications",
        },
      ],
    },
    {
      id: "group-3",
      items: [
        {
          title: "Log Out",
          url: "#logout",
          icon: LogOut,
          translationKey: "logOut",
        },
      ],
    },
  ],
};
