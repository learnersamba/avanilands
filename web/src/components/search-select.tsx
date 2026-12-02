"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type SearchOption = { value: string; label: string; note?: string };

/**
 * A dropdown styled like the site (the browser's own list can't be), for the
 * home search bar ("hero": label above the value) and the listing filters and
 * sort ("field": one bordered line). With `name`, the choice is sent with its
 * form through a hidden input; `onChange` hears every pick.
 *
 * The open list is drawn on top of the page (a portal, inside the phone
 * filter sheet when it is open), so no edge or scrolling panel can cut it off.
 *
 * Keyboard: Enter, Space or the arrow keys open it; arrows move, Enter picks,
 * Escape or Tab closes.
 */
export function SearchSelect({
  name,
  label,
  options,
  defaultValue = "",
  onChange,
  variant = "hero",
  className = "",
}: {
  name?: string;
  /** Shown above the value ("hero"), or read out by screen readers ("field"). */
  label: string;
  /** In the search bar, the first option is the "any" choice (value ""). */
  options: SearchOption[];
  defaultValue?: string;
  onChange?: (value: string) => void;
  variant?: "hero" | "field";
  className?: string;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState<{
    top: number;
    left: number;
    width: number;
    /** Where the list is drawn: the page, or the open phone filter sheet. */
    host: Element;
  } | null>(null);
  const selected = options.find((option) => option.value === value) ?? options[0];

  // Keep the list under its field while the page scrolls or resizes.
  useLayoutEffect(() => {
    if (!open) return;
    const follow = () => {
      const rect = box.current?.getBoundingClientRect();
      if (rect)
        setPlace({
          top: rect.bottom + (variant === "hero" ? 10 : 6),
          left: rect.left,
          width: Math.max(rect.width, variant === "hero" ? 288 : 200),
          // Inside an open <dialog> (the phone filter sheet) the list must be in
          // the dialog too, or it would sit behind it.
          host: box.current?.closest("dialog") ?? document.body,
        });
    };
    follow();
    // Capture: also follows scrolling inside panels (the filter sidebar).
    window.addEventListener("scroll", follow, { capture: true, passive: true });
    window.addEventListener("resize", follow);
    return () => {
      window.removeEventListener("scroll", follow, { capture: true });
      window.removeEventListener("resize", follow);
    };
  }, [open, variant]);

  // Close when the page is left: Next.js keeps the old page hidden (not
  // removed), and the open list is drawn outside it, so it would stay on screen.
  useLayoutEffect(() => () => setOpen(false), []);

  // Close when clicking anywhere else.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!box.current?.contains(target) && !list.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Keep the highlighted option in view while moving with the keyboard.
  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const show = () => {
    setActive(
      Math.max(
        0,
        options.findIndex((option) => option.value === value),
      ),
    );
    setOpen(true);
  };
  const pick = (index: number) => {
    const next = options[index].value;
    setValue(next);
    setOpen(false);
    if (next !== value) onChange?.(next);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) {
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        show();
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(options.length - 1, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(options.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(active);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={box} className={`relative min-w-0 ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        type="button"
        id={`${id}-button`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        aria-label={variant === "field" ? `${label}: ${selected.label}` : undefined}
        className={
          variant === "hero"
            ? `group block w-full rounded-md px-4 py-2.5 text-left transition-colors hover:bg-paper focus-visible:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand/60 ${
                open ? "bg-paper" : ""
              }`
            : `flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2.5 text-left text-sm transition-colors hover:border-forest/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand/60 ${
                open ? "border-forest" : "border-line"
              }`
        }
      >
        {variant === "hero" ? (
          <>
            <span className="block text-xs font-medium text-muted">{label}</span>
            <span className="flex items-center justify-between gap-2 pb-1">
              <span className={`truncate text-base ${value ? "font-medium text-forest-dark" : "text-ink"}`}>
                {selected.label}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${open ? "rotate-180 text-forest-dark" : ""}`}
                aria-hidden
              />
            </span>
          </>
        ) : (
          <>
            <span className={`truncate ${value && value !== options[0]?.value ? "font-medium text-forest-dark" : "text-ink"}`}>
              {selected.label}
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${open ? "rotate-180 text-forest-dark" : ""}`}
              aria-hidden
            />
          </>
        )}
      </button>

      {open &&
        place &&
        createPortal(
          <ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-labelledby={`${id}-button`}
            style={{ top: place.top, left: place.left, width: place.width }}
            className="search-select-panel fixed z-50 max-h-72 overflow-auto rounded-xl bg-white p-1.5 text-ink shadow-[0_24px_48px_-16px_rgba(11,59,46,0.45)] ring-1 ring-forest-dark/10"
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <li
                  key={option.value}
                  id={`${id}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onPointerEnter={() => setActive(index)}
                  onClick={() => pick(index)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 ${variant === "hero" ? "py-2.5 text-[0.95rem]" : "py-2 text-sm"} transition-colors ${
                    index === active ? "bg-paper" : ""
                  } ${isSelected ? "font-semibold text-forest-dark" : ""}`}
                >
                  <span className="truncate">{option.label}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    {option.note && <span className="text-xs font-normal text-muted">{option.note}</span>}
                    <Check className={`h-4 w-4 text-forest-light ${isSelected ? "" : "invisible"}`} aria-hidden />
                  </span>
                </li>
              );
            })}
          </ul>,
          place.host,
        )}
    </div>
  );
}
