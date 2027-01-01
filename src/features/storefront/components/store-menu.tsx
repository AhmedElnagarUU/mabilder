"use client";

import Link from "next/link";
import { useRef } from "react";
import { CloseIcon, MenuIcon } from "./icons";

export type MenuLink = { href: string; label: string };

export function StoreMenu({
  links,
  name,
  contact,
  labels,
}: {
  links: MenuLink[];
  name: string;
  contact?: MenuLink;
  labels: { open: string; close: string };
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
          <nav>
            <ul>
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} onClick={close}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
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
