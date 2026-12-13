class ProfileDrawerStore {
  isOpen = $state(false);

  setOpen = (open: boolean) => {
    this.isOpen = open;
  };

  open = () => {
    this.isOpen = true;
  };

  close = () => {
    this.isOpen = false;
  };
}

export const profileDrawerStore = new ProfileDrawerStore();
