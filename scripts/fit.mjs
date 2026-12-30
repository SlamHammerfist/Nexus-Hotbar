/**
 * Keeps the whole bar on screen. Foundry moves the hotbar left of the chat box, but only when the chat
 * box changes, and it expects the core bar's width. Ours is wider and changes with the actor, so it's
 * placed here instead: centered, moved left to clear the chat and sidebar, and made smaller only when
 * there still isn't room.
 */

import { MODULE } from "./constants.mjs";

/** Room kept clear at the left edge. */
const MARGIN = 8;

/** Widths at 100% interface scale: the sidebar's tabs with gaps, an open sidebar, the chat box beside it. */
const SIDEBAR_TABS = 80;
const SIDEBAR_PANEL = 300;
const CHAT_BOX = 300;

/** The bar scale picked in the gear dialog, as a factor. */
function chosenScale() {
  return Math.clamp(Number(game.settings.get(MODULE, "barScale")) || 100, 50, 150) / 100;
}

/** The left and right edges the bar has to stay between, in screen pixels. */
function freeSpace() {
  const { left, right } = document.getElementById("interface").getBoundingClientRect();
  // Not from the setting, which is still the old one while the interface dialog previews a change
  const uiScale = Number(getComputedStyle(document.body).getPropertyValue("--ui-scale")) || 1;
  let taken = SIDEBAR_TABS;
  if ( ui.sidebar?.expanded ) taken += SIDEBAR_PANEL;
  if ( document.querySelector("#chat-notifications #chat-message") ) taken += CHAT_BOX;
  return { left: left + MARGIN, right: right - (taken * uiScale) };
}

/** Scale and place the bar. Called on each render and whenever the window, sidebar or chat box changes. */
export function fitBar(bar) {
  const el = bar.element;
  if ( !el?.isConnected ) return;
  const place = (zoom, shift) => {
    el.style.zoom = String(zoom);
    el.style.setProperty("--nex-shift", `${shift}px`);
    return el.getBoundingClientRect();
  };

  let zoom = chosenScale();
  let rect = place(zoom, 0);
  if ( !rect.width ) return;
  const free = freeSpace();
  const room = free.right - free.left;
  if ( (room > 0) && (rect.width > room) ) {
    zoom *= room / rect.width;
    rect = place(zoom, 0);
  }

  const shift = Math.max(Math.min(free.right - rect.right, 0), free.left - rect.left);
  if ( !shift ) return;
  // The bar's own scale and the interface's also scale how far it moves: try 100px to see how much
  const perPixel = (place(zoom, 100).left - rect.left) / 100;
  place(zoom, shift / (perPixel || 1));
}
