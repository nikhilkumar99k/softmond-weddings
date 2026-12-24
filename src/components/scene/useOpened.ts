"use client";

import { useEffect, useState } from "react";

/** true once the opening starts to part (or when there is none, as with a "?skip" link); false again on "Replay" */
export function useOpened() {
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (document.documentElement.dataset.skip !== undefined || !document.querySelector("[data-opening]")) setOpened(true);
    const on = () => setOpened(true);
    const off = () => setOpened(false);
    window.addEventListener("invite-opening", on);
    window.addEventListener("replay-invite", off);
    return () => {
      window.removeEventListener("invite-opening", on);
      window.removeEventListener("replay-invite", off);
    };
  }, []);
  return opened;
}
