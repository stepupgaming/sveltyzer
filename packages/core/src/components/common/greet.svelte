<script lang="ts">
  import { invoke, isTauri } from "@tauri-apps/api/core";
  import { m, scoped } from "@workspace/i18n";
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
  const t = scoped("greet");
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
      toast.warning(m.greet_missing_name(), {
        description: m.greet_missing_name_desc(),
        position: toastPosition,
      });
      return;
    }

    toast.promise(fetchGreeting(name), {
      loading: isTauri() ? m.greet_loading_tauri() : m.greet_loading_web(),
      success: (data: GreetResponse) =>
        t(data.message_key, {
          name: data.name,
          source: data.source,
        }),
      error: m.greet_error(),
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
    <Input
      bind:value={name}
      id="greet-input"
      placeholder={m.greet_placeholder()}
    />
    <Button type="submit">{m.greet_button()}</Button>
  </form>
</div>
