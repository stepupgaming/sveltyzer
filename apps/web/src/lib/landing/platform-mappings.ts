import Download from "@lucide/svelte/icons/download";
import { siteConfig } from "@workspace/core/config/site";
import Android from "@workspace/ui/components/svgs/android.svelte";
import Apple from "@workspace/ui/components/svgs/apple.svelte";
import Github from "@workspace/ui/components/svgs/github.svelte";
import Linux from "@workspace/ui/components/svgs/linux.svelte";
import Windows from "@workspace/ui/components/svgs/windows.svelte";
import type { Component } from "svelte";
import type { Platform } from "./detect-platform";

export type IconComponent = Component<{
  class?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

/** Label, icon and asset of the main download button for each platform. */
export const platformConfig: Record<
  Platform,
  { label: string; icon: IconComponent; primaryAssetKey: string }
> = {
  windows: {
    label: "Download for Windows",
    icon: Windows,
    primaryAssetKey: "windows_x64_exe",
  },
  macos: {
    label: "Download for macOS",
    icon: Apple,
    primaryAssetKey: "macos_aarch64_dmg",
  },
  linux: {
    label: "Download for Linux",
    icon: Linux,
    primaryAssetKey: "linux_amd64_deb",
  },
  android: {
    label: "Download for Android",
    icon: Android,
    primaryAssetKey: "android_arm64_apk",
  },
  ios: { label: "Download for iOS", icon: Apple, primaryAssetKey: "" },
  unknown: { label: "Download", icon: Download, primaryAssetKey: "" },
};

export interface DownloadOption {
  /** Asset key from `github-releases.ts`, or a full URL. */
  assetKey: string;
  ext: string;
  label: string;
}

export interface PlatformCardData {
  colSpan: 2 | 3;
  downloads: DownloadOption[];
  icon: IconComponent;
  name: string;
}

export const platformCards: PlatformCardData[] = [
  {
    name: "Windows",
    icon: Windows,
    colSpan: 2,
    downloads: [
      { assetKey: "windows_x64_exe", label: "Standard Installer", ext: ".exe" },
      { assetKey: "windows_x64_msi", label: "System Installer", ext: ".msi" },
    ],
  },
  {
    name: "macOS",
    icon: Apple,
    colSpan: 2,
    downloads: [
      { assetKey: "macos_aarch64_dmg", label: "Apple Silicon", ext: ".dmg" },
      { assetKey: "macos_x64_dmg", label: "Intel Chip", ext: ".dmg" },
    ],
  },
  {
    name: "Linux",
    icon: Linux,
    colSpan: 2,
    downloads: [
      { assetKey: "linux_amd64_deb", label: "Debian/Ubuntu", ext: ".deb" },
      {
        assetKey: "linux_amd64_appimage",
        label: "Universal",
        ext: ".AppImage",
      },
    ],
  },
  {
    name: "Android",
    icon: Android,
    colSpan: 3,
    downloads: [
      { assetKey: "android_universal_apk", label: "Universal", ext: ".apk" },
      { assetKey: "android_arm64_apk", label: "ARM64", ext: ".apk" },
    ],
  },
  {
    name: "Other Platforms",
    icon: Github,
    colSpan: 3,
    downloads: [
      {
        assetKey: siteConfig.links.releases,
        label: "iOS App",
        ext: "Coming soon",
      },
      {
        assetKey: siteConfig.links.releases,
        label: "View all releases",
        ext: "GitHub",
      },
    ],
  },
];
