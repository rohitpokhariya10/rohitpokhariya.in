export const OPEN_COMMAND_MENU = "open-command-menu";
export function openCommandMenu(trigger?: HTMLElement | null) {
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_MENU, { detail: { trigger: trigger ?? null } }));
}
