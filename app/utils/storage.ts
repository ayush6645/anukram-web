/** Some browsers do not allow a page to keep anything. Then nothing is kept, and the page still works. */
const storeIn = (open: () => Storage) => ({
  get(name: string) {
    try {
      return open().getItem(name);
    } catch {
      return null;
    }
  },
  set(name: string, value: string) {
    try {
      open().setItem(name, value);
    } catch {
      // Not allowed here.
    }
  },
  remove(name: string) {
    try {
      open().removeItem(name);
    } catch {
      // Not allowed here.
    }
  }
});

/** Small choices that this browser remembers. */
export const remembered = storeIn(() => localStorage);

/** Kept until this tab is closed. */
export const inThisTab = storeIn(() => sessionStorage);
