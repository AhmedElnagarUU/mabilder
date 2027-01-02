"use client";

import { useRef, type ReactNode } from "react";
import type { StoreLink } from "../page-links";
import { CloseIcon, MenuIcon } from "./icons";

// The menu of a phone. children: its links, drawn on the server.
export function StoreMenu({
  name,
  contact,
  labels,
  children,
}: {
  name: string;
  contact?: StoreLink;
  labels: { open: string; close: string };
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button type="button" aria-label={labels.open} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className="hd-menu">
        <MenuIcon />
      </button>
      <dialog
        ref={dialog}
        aria-label={labels.open}
        onClick={(event) => (event.target === dialog.current ? close() : undefined)}
        className="s-menu"
      >
        <div className="s-menu-body">
          <div className="s-menu-top">
            <p className="s-menu-name">{name}</p>
            <button type="button" aria-label={labels.close} onClick={close} className="hd-menu">
              <CloseIcon />
            </button>
          </div>
          <nav onClick={(event) => ((event.target as Element).closest("a") ? close() : undefined)}>{children}</nav>
          {contact ? (
            <a href={contact.href} target="_blank" rel="noopener noreferrer" className="s-menu-contact">
              {contact.label}
            </a>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
