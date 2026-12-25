"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";

/**
 * "Lotteries" drop-down of the wide header. The browser's own popover opens it and closes it on
 * Escape or a press outside; this only closes it when a link inside is followed.
 */
const LotteryMenu = ({ label, children }: { label: ReactNode; children: ReactNode }) => {
  const panel = useRef<HTMLDivElement>(null);
  const onClick = ({ target }: MouseEvent) => {
    if (target instanceof Element && target.closest("a")) panel.current?.hidePopover();
  };
  return (
    <>
      <button type="button" className="nav-drop" popoverTarget="lottery-menu">
        {label}
      </button>
      <div ref={panel} id="lottery-menu" className="lottery-menu" popover="auto" onClick={onClick}>
        {children}
      </div>
    </>
  );
};

export default LotteryMenu;
