// Window events that let independent components talk without shared React state.
//
//   PALETTE_OPEN  open the command palette (CommandPalette listens; the header button emits it)
export const PALETTE_OPEN = 'portfolio:palette-open';

export function emit(name, detail) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}
