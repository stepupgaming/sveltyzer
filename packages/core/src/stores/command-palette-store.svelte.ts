class CommandPaletteStore {
  isOpen = $state(false);

  toggle = () => {
    this.isOpen = !this.isOpen;
  };

  open = () => {
    this.isOpen = true;
  };

  close = () => {
    this.isOpen = false;
  };
}

export const commandPaletteStore = new CommandPaletteStore();
