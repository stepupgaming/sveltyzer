// Drawer on @harshmandan/svaul (runes-native, zero deps) instead of vaul-svelte.
// Same compound API as shadcn-svelte's drawer: Root > Content > Header/Title/Description/Footer.

import Root from "./drawer.svelte";
import Close from "./drawer-close.svelte";
import Content from "./drawer-content.svelte";
import Description from "./drawer-description.svelte";
import Footer from "./drawer-footer.svelte";
import Header from "./drawer-header.svelte";
import Title from "./drawer-title.svelte";
import Trigger from "./drawer-trigger.svelte";

export {
  Close,
  Close as DrawerClose,
  Content,
  Content as DrawerContent,
  Description,
  Description as DrawerDescription,
  Footer,
  Footer as DrawerFooter,
  Header,
  Header as DrawerHeader,
  Root,
  //
  Root as Drawer,
  Title,
  Title as DrawerTitle,
  Trigger,
  Trigger as DrawerTrigger,
};
