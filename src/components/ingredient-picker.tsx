"use client";

import { Plus, Search } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { parseIngredientText, searchIngredients } from "@/lib/search";
import { actions, useKitchen } from "@/lib/store";
import { Katori } from "./katori";
import { toast } from "./toast";

/** Search box that understands English, Hindi and regional names. Commas add several at once. */
export function IngredientPicker({ autoFocus = false }: { autoFocus?: boolean }) {
  const { pantry } = useKitchen();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const options = useMemo(() => searchIngredients(text, 7), [text]);
  const showList = open && text.trim().length > 0 && !/[,;\n]/.test(text);

  function add(slug: string, name: string) {
    if (pantry[slug]) toast(`${name} is already in your kitchen`);
    else actions.addIngredients([slug]);
    setText("");
    setActive(0);
    input.current?.focus();
  }

  function addMany(value: string) {
    const { found, unknown } = parseIngredientText(value);
    if (found.length) actions.addIngredients(found.map((f) => f.slug));
    setText(unknown.join(", "));
    if (unknown.length) toast(`We don't know "${unknown.join(", ")}" yet. Try another name.`);
    else if (found.length > 1) toast(`Added ${found.length} ingredients`);
  }

  function submit() {
    if (!text.trim()) return;
    if (/[,;\n]/.test(text) || !options.length) addMany(text);
    else add(options[Math.min(active, options.length - 1)].slug, options[Math.min(active, options.length - 1)].name);
  }

  return (
    <div className="relative">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex items-center gap-2 rounded-full border-2 border-steel bg-card py-1.5 pr-1.5 pl-5 text-ink focus-within:border-haldi"
      >
        <Search size={20} className="shrink-0 text-mute" aria-hidden />
        <input
          ref={input}
          autoFocus={autoFocus}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && options.length) {
              e.preventDefault();
              setActive((a) => (a + 1) % options.length);
            } else if (e.key === "ArrowUp" && options.length) {
              e.preventDefault();
              setActive((a) => (a - 1 + options.length) % options.length);
            } else if (e.key === "Escape") setOpen(false);
          }}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && options.length ? `${listId}-${active}` : undefined}
          aria-label="Add an ingredient"
          placeholder="aloo, pyaaz, besan..."
          autoComplete="off"
          enterKeyHint="done"
          className="min-h-11 min-w-0 flex-1 bg-transparent text-lg shadow-none! outline-none placeholder:text-mute"
        />
        <button type="submit" className="btn btn-haldi">
          <Plus size={18} aria-hidden /> Add
        </button>
      </form>
      <ul
        id={listId}
        role="listbox"
        aria-label="Matching ingredients"
        hidden={!showList}
        className="absolute inset-x-0 top-full z-30 mt-2 max-h-96 overflow-auto rounded-2xl border border-line bg-card p-1.5 text-ink shadow-lift"
      >
        {options.map((item, i) => (
          <li
            key={item.slug}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => add(item.slug, item.name)}
            onPointerMove={() => setActive(i)}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-2.5 py-1.5 aria-selected:bg-baingan-soft"
          >
            <Katori slug={item.slug} size={34} />
            <span className="font-medium">{item.name}</span>
            <span lang="hi" className="text-mute">{item.hi}</span>
            {pantry[item.slug] && <span className="ml-auto text-sm text-leaf">Added</span>}
          </li>
        ))}
        {!options.length && <li className="px-3 py-3 text-mute">No match for &ldquo;{text.trim()}&rdquo;. Try its Hindi or English name.</li>}
      </ul>
    </div>
  );
}
