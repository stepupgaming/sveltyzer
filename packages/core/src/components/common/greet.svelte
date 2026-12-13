<script lang="ts">
  import { invoke, isTauri } from "@tauri-apps/api/core";
  import { type MessageKey, useTranslations } from "@workspace/i18n";
  import { Button } from "@workspace/ui/components/button";
  import { Input } from "@workspace/ui/components/input";
  import { IsMobile } from "@workspace/ui/hooks/is-mobile.svelte";
  import { toast } from "svelte-sonner";

  interface GreetResponse {
    message_key: string;
    name: string;
    source: string;
  }

  let name = $state("");
  const t = useTranslations("Greet");
  const isMobile = new IsMobile();

  const toastPosition = $derived(
    isMobile.current ? "top-center" : "bottom-right"
  );

  const fetchGreeting = async (value: string): Promise<GreetResponse> => {
    await new Promise((res) => setTimeout(res, 1000));

    if (isTauri()) {
      return await invoke<GreetResponse>("greet", { name: value });
    }

    const response = await fetch("/api/greet", {
      method: "POST",
      body: JSON.stringify({ name: value }),
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  };

  const handleGreet = () => {
    if (!name || name.trim() === "") {
      toast.warning(t("missingName"), {
        description: t("missingNameDesc"),
        position: toastPosition,
      });
      return;
    }

    toast.promise(fetchGreeting(name), {
      loading: isTauri() ? t("loadingTauri") : t("loadingWeb"),
      success: (data: GreetResponse) =>
        t(data.message_key as MessageKey<"Greet">, {
          name: data.name,
          source: data.source,
        }),
      error: t("error"),
      position: toastPosition,
    });

    name = "";
  };
</script>

<div>
  <form
    class="flex gap-2"
    onsubmit={(e) => {
      e.preventDefault();
      handleGreet();
    }}
  >
    <Input bind:value={name} id="greet-input" placeholder={t("placeholder")} />
    <Button type="submit">{t("button")}</Button>
  </form>
</div>
