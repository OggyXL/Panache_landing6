"use client";

import { CalendarPlus, Check, ChefHat, ChevronLeft, ChevronRight, Minus, Pause, Play, Plus, Printer, Share2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ingredientMap } from "@/data/ingredients";
import { addDays, fromKey } from "@/lib/dates";
import { formatQty } from "@/lib/ingredients";
import { SUBSTITUTES } from "@/lib/match";
import { MEALS, planKey, savedGrams } from "@/lib/planner";
import { recipeBySlug } from "@/lib/recipe-index";
import { actions, getKitchen, setKitchen, useKitchen, useSelection, useToday } from "@/lib/store";
import type { Meal, RecipeIngredient } from "@/lib/types";
import { Katori } from "./katori";
import { SaveButton } from "./save-button";
import { toast } from "./toast";

type Props = { slug: string; name: string; serves: number; meals: Meal[]; ingredients: RecipeIngredient[]; steps: string[] };

function useDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [isOpen, setOpen] = useState(false);
  return {
    ref,
    isOpen,
    open: () => {
      ref.current?.showModal();
      setOpen(true);
    },
    close: () => ref.current?.close(),
    /** Also fires for the Escape key and the phone's back gesture. */
    onClosed: () => setOpen(false),
  };
}

function DialogHead({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-2xl">{title}</h2>
      <button className="icon-btn -mr-2 hover:bg-baingan-soft" aria-label="Close" onClick={onClose}><X size={22} /></button>
    </div>
  );
}

export function RecipeTools({ slug, name, serves, meals, ingredients, steps }: Props) {
  const kitchen = useKitchen();
  const { have, soon, noStaples } = useSelection();
  const [servings, setServings] = useState(serves);
  const cook = useDialog();
  const plan = useDialog();
  const done = useDialog();
  const [session, setSession] = useState(0);
  const known = have.length > 0;
  const missing = ingredients.filter((i) => !i.optional && !kitchen.pantry[i.slug] && (!ingredientMap[i.slug].staple || noStaples.includes(i.slug)));

  async function share() {
    const url = location.href.split(/[?#]/)[0];
    if (navigator.share) await navigator.share({ title: name, url }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(`${name}: ${url}`)}`, "_blank", "noopener");
  }

  return (
    <>
      <div className="no-print flex flex-wrap gap-2">
        <button className="btn btn-main" onClick={cook.open}><ChefHat size={19} aria-hidden /> Start cooking</button>
        <button className="btn btn-line" onClick={plan.open}><CalendarPlus size={18} aria-hidden /> Add to plan</button>
        <SaveButton slug={slug} name={name} wide />
        <button className="btn btn-line" onClick={share}><Share2 size={18} aria-hidden /> Share</button>
        <button className="icon-btn border-[1.5px] border-line bg-card" aria-label="Print recipe" onClick={() => window.print()}><Printer size={18} /></button>
      </div>

      <section className="panel mt-8 p-5 md:p-7" aria-labelledby="ingredients">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="ingredients" className="text-2xl">Ingredients</h2>
          <div className="flex items-center gap-1" role="group" aria-label="Servings">
            <button className="icon-btn border-[1.5px] border-line" aria-label="Fewer servings" disabled={servings <= 1} onClick={() => setServings(servings - 1)}><Minus size={18} /></button>
            <span className="min-w-20 text-center font-semibold tabular-nums" aria-live="polite">Serves {servings}</span>
            <button className="icon-btn border-[1.5px] border-line" aria-label="More servings" disabled={servings >= 20} onClick={() => setServings(servings + 1)}><Plus size={18} /></button>
          </div>
        </div>
        {known && (
          <p className={`mt-3 font-medium ${missing.length ? "text-ink" : "text-leaf"}`}>
            {missing.length ? `You need ${missing.length} more: ${missing.map((m) => ingredientMap[m.slug].name.toLowerCase()).join(", ")}.` : "You have everything for this."}
          </p>
        )}
        <ul className="mt-4 divide-y divide-line">
          {ingredients.map((line) => {
            const item = ingredientMap[line.slug];
            const got = Boolean(kitchen.pantry[line.slug]) || (item.staple && !kitchen.noStaples[line.slug]);
            const swap = !got && known && SUBSTITUTES[line.slug];
            return (
              <li key={line.slug} className="flex items-center gap-3 py-2.5">
                <Katori slug={line.slug} size={38} />
                <div className="min-w-0 flex-1">
                  <p>
                    <span className="font-semibold tabular-nums">{formatQty((line.qty * servings) / serves, line.unit, line.slug)}</span> {item.name}{" "}
                    <span lang="hi" className="text-mute">{item.hi}</span>
                  </p>
                  {(line.note || line.optional) && <p className="text-[0.95rem] text-mute">{[line.note, line.optional && "optional"].filter(Boolean).join(", ")}</p>}
                  {swap && <p className="text-[0.95rem] text-baingan">Swap: {swap}</p>}
                </div>
                {item.staple ? (
                  got && known && <span className="text-sm text-mute">Basic</span>
                ) : (
                  <button
                    aria-pressed={got}
                    aria-label={`I have ${item.name}`}
                    onClick={() => actions.toggleIngredient(line.slug)}
                    className={`no-print grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] ${got ? "border-leaf bg-leaf text-white" : "border-line text-transparent hover:border-leaf hover:text-leaf"}`}
                  >
                    <Check size={19} aria-hidden />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <p className="no-print mt-3 text-sm text-mute">Tick what you have. It is added to your kitchen.</p>
      </section>

      <button className="no-print btn btn-haldi mt-6 min-h-13 w-full text-lg" onClick={done.open}><Check size={20} aria-hidden /> I cooked this</button>

      <CookMode key={session} dialog={cook.ref} isOpen={cook.isOpen} name={name} steps={steps} onClose={cook.close} onClosed={cook.onClosed} onDone={() => { cook.close(); cook.onClosed(); setSession(session + 1); done.open(); }} />
      <PlanDialog dialog={plan.ref} close={plan.close} slug={slug} name={name} meals={meals} servings={servings} />
      <DoneDialog dialog={done.ref} close={done.close} slug={slug} name={name} servings={servings} ingredients={ingredients} soon={soon} />
    </>
  );
}

type WakeLock = { release(): Promise<void> };

function CookMode({ dialog, isOpen, name, steps, onClose, onClosed, onDone }: { dialog: React.RefObject<HTMLDialogElement | null>; isOpen: boolean; name: string; steps: string[]; onClose: () => void; onClosed: () => void; onDone: () => void }) {
  const [step, setStep] = useState(0);

  // Keep the screen on while cooking. Browsers drop the lock when the tab is hidden, so ask again on return.
  useEffect(() => {
    if (!isOpen) return;
    let lock: WakeLock | undefined;
    let ended = false;
    const ask = async () => {
      if (document.visibilityState !== "visible") return;
      const got = await navigator.wakeLock?.request("screen").catch(() => undefined);
      if (ended) got?.release();
      else lock = got;
    };
    ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      ended = true;
      document.removeEventListener("visibilitychange", ask);
      lock?.release();
    };
  }, [isOpen]);

  const last = step === steps.length - 1;

  return (
    <dialog ref={dialog} onClose={onClosed} aria-label={`Cooking ${name}`} className="m-0 h-dvh max-h-none w-screen max-w-none bg-baingan-deep text-white">
      <div className="mx-auto flex h-full max-w-3xl flex-col p-5 md:p-10">
        <div className="flex items-center justify-between gap-4">
          <p className="text-lg font-semibold">{name}</p>
          <button className="icon-btn bg-white/10 hover:bg-white/20" aria-label="Close cooking mode" onClick={onClose}><X size={22} /></button>
        </div>
        <div className="mt-5 flex gap-1.5" aria-hidden>
          {steps.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-haldi" : "bg-white/20"}`} />)}
        </div>
        <div className="flex flex-1 flex-col justify-center overflow-auto py-6" aria-live="polite">
          <p className="text-xl font-semibold text-haldi">Step {step + 1} of {steps.length}</p>
          <p className="mt-4 text-[clamp(1.6rem,4.6vw,2.6rem)] leading-snug font-medium">{steps[step]}</p>
        </div>
        <div className="space-y-2">
          {steps.map((text, i) => {
            const mins = text.match(/(\d+)(?: to (\d+))? minutes?/);
            return mins && <Timer key={i} step={i + 1} current={i === step} minutes={Number(mins[2] ?? mins[1])} />;
          })}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button className="btn min-h-14 border-[1.5px] border-white/40 text-lg" disabled={step === 0} onClick={() => setStep(step - 1)}><ChevronLeft size={20} aria-hidden /> Back</button>
          {last ? (
            <button className="btn btn-haldi min-h-14 text-lg" onClick={onDone}><Check size={20} aria-hidden /> Finish</button>
          ) : (
            <button className="btn btn-haldi min-h-14 text-lg" onClick={() => setStep(step + 1)}>Next <ChevronRight size={20} aria-hidden /></button>
          )}
        </div>
      </div>
    </dialog>
  );
}

let audio: AudioContext | undefined;
/** iPhones only allow sound that was set up during a tap, so this runs when a timer starts. */
function allowSound() {
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
  } catch {
    // No sound available. The visible message is enough.
  }
}

function beep() {
  try {
    const ctx = audio;
    if (!ctx) return;
    [0, 0.35, 0.7].forEach((t) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.2;
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + t);
      osc.stop(ctx.currentTime + t + 0.2);
    });
  } catch {
    // No sound available. The visible message is enough.
  }
}

/** Keeps counting while you read the next steps, and stays on screen until it is dealt with. */
function Timer({ minutes, step, current }: { minutes: number; step: number; current: boolean }) {
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  const toggle = () => {
    allowSound();
    setRunning(!running);
  };

  useEffect(() => {
    if (!running) return;
    // Work from a fixed end time so that a sleeping tab does not lose minutes.
    const end = Date.now() + left * 1000;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        setRunning(false);
        beep();
        navigator.vibrate?.([200, 100, 200]);
      }
    }, 250);
    return () => clearInterval(id);
    // `left` is only the starting point for each run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const finished = left === 0;
  if (!current && !running && !finished) return null;
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-white/10 px-5 py-3">
      <p className="text-3xl font-semibold tabular-nums" role="timer">{!current && <span className="mr-3 text-lg font-medium text-haldi">Step {step}</span>}{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>
      {finished ? (
        <button className="btn btn-haldi" onClick={() => setLeft(minutes * 60)}>Time is up. Reset</button>
      ) : (
        <button className="btn bg-white text-ink" onClick={toggle}>{running ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />} {running ? "Pause" : `Start ${minutes} min timer`}</button>
      )}
    </div>
  );
}

function PlanDialog({ dialog, close, slug, name, meals, servings }: { dialog: React.RefObject<HTMLDialogElement | null>; close: () => void; slug: string; name: string; meals: Meal[]; servings: number }) {
  const today = useToday();
  const { plan } = useKitchen();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const [day, setDay] = useState<string | null>(null);
  const [meal, setMeal] = useState<Meal>(meals[meals.length - 1]);
  const chosen = day && days.includes(day) ? day : days[0];
  const existing = plan[planKey(chosen, meal)];

  return (
    <dialog ref={dialog} aria-label="Add to weekly plan" className="w-[min(30rem,94vw)] rounded-card bg-card p-6 text-ink">
      <DialogHead title="Add to plan" onClose={close} />
      <fieldset className="mt-4">
        <legend className="font-medium">Day</legend>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {days.map((d) => (
            <button key={d} aria-pressed={d === chosen} onClick={() => setDay(d)} className="toggle flex-col justify-center gap-0 rounded-2xl px-1 leading-tight">
              <span>{d === today ? "Today" : fromKey(d).toLocaleDateString("en-IN", { weekday: "short" })}</span>
              <span className="text-sm opacity-80">{fromKey(d).getDate()}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="font-medium">Meal</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {MEALS.map((m) => <button key={m} aria-pressed={m === meal} onClick={() => setMeal(m)} className="toggle capitalize">{m}</button>)}
        </div>
      </fieldset>
      {existing && <p className="mt-4 text-mute">This replaces {recipeBySlug.get(existing.recipe)?.name ?? "the planned dish"}.</p>}
      <button
        className="btn btn-main mt-6 w-full"
        onClick={() => {
          const key = planKey(chosen, meal);
          actions.setMeal(key, { recipe: slug, servings });
          close();
          toast(`${name} added to your plan`, () => actions.setMeal(key, existing ?? null));
        }}
      >
        Add to {meal}
      </button>
    </dialog>
  );
}

function DoneDialog({ dialog, close, slug, name, servings, ingredients, soon }: { dialog: React.RefObject<HTMLDialogElement | null>; close: () => void; slug: string; name: string; servings: number; ingredients: RecipeIngredient[]; soon: string[] }) {
  const { pantry } = useKitchen();
  const [finished, setFinished] = useState<Record<string, boolean>>({});
  const used = ingredients.filter((i) => pantry[i.slug] && !ingredientMap[i.slug].staple).map((i) => i.slug);
  const isFinished = (s: string) => finished[s] ?? soon.includes(s);
  const recipe = recipeBySlug.get(slug);
  const grams = recipe ? savedGrams(recipe, servings, soon) : 0;

  return (
    <dialog ref={dialog} aria-label="I cooked this" className="w-[min(30rem,94vw)] rounded-card bg-card p-6 text-ink">
      <DialogHead title="Nice, enjoy your meal" onClose={close} />
      {grams > 0 && <p className="mt-3 rounded-2xl bg-leaf-soft p-4 text-leaf">You used up food that was about to go off: about <strong>{grams} g</strong> saved.</p>}
      {used.length > 0 ? (
        <fieldset className="mt-4">
          <legend className="font-medium">Is any of this finished?</legend>
          <ul className="mt-2">
            {used.map((s) => (
              <li key={s}>
                <label className="flex min-h-12 cursor-pointer items-center gap-3">
                  <input type="checkbox" className="size-5 accent-baingan" checked={isFinished(s)} onChange={(e) => setFinished({ ...finished, [s]: e.target.checked })} />
                  <Katori slug={s} size={30} /> {ingredientMap[s].name}
                </label>
              </li>
            ))}
          </ul>
          <p className="text-sm text-mute">Ticked items leave your kitchen list.</p>
        </fieldset>
      ) : (
        <p className="mt-3 text-mute">We will add it to your cooking history.</p>
      )}
      <button
        className="btn btn-main mt-6 w-full"
        onClick={() => {
          const before = getKitchen();
          actions.logCooked({ recipe: slug, servings, grams }, used.filter(isFinished));
          setFinished({});
          close();
          toast(`${name} marked as cooked`, () => setKitchen({ ...getKitchen(), cooked: before.cooked, pantry: before.pantry }));
        }}
      >
        Save
      </button>
    </dialog>
  );
}
