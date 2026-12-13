/**
 * While a drawer/dialog is open, adds a history entry so the browser/Android back
 * button closes it instead of leaving the page. The router's own state is kept on
 * the entry so SvelteKit treats going back to it as staying on the same page.
 */
export function useDrawerHistory(
  isOpen: () => boolean,
  onOpenChange: (open: boolean) => void
) {
  $effect(() => {
    if (!isOpen()) {
      return;
    }

    window.history.pushState(
      { ...(window.history.state ?? {}), drawer: "open" },
      ""
    );

    const handlePopState = () => {
      onOpenChange(false);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      if (window.history.state?.drawer === "open") {
        window.history.back();
      }
    };
  });
}
