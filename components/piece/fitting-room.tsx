"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { ArrowLeftIcon, PauseIcon, PlayIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPrice, piecesIn, type Piece } from "@/lib/catalog";
import { fittingSamples } from "@/lib/fitting/samples";
import { pieceHref } from "@/lib/piece-page";

/*
  First fitting: the mirror that speaks.

  1. Step in: the visitor picks a photo, reads the fitting ticket and agrees to it.
  2. The glass: the try-on picture stands in an arched mirror. A tailor's chalk line rests on one
     part of the garment at a time, and a short note says in plain words how it sits there.
     Up and down arrows move the chalk; Play reads every note aloud.

  The page is built so that someone who cannot see the picture still learns how the piece sits.
  The visitor's photo is shown only here, to them, and is never stored by this site.
*/

type Mode = "live" | "practice";
type Zone = { id: string; name: string; word: string; /** Where the chalk rests, as a share of the mirror's height. */ at: number; note: string };
type Photo = { blob: Blob; url: string; check: "ready" | "wide" | "small" };
type Result = {
  url: string;
  mode: Mode;
  zones: Zone[];
  /** True when the notes were written from this picture by the reader. */
  read: boolean;
  /** True for the saved sample: a real try-on, but not of this visitor. */
  sample?: boolean;
};

/*
  Practice notes describe the room, never the visitor: no try-on was made, so there is nothing
  true to say about how the cloth sits on them yet.
*/
const practiceZones: Zone[] = [
  { id: "neck", name: "Neckline", word: "Neck", at: 20, note: "In a live fitting, the chalk rests on the neckline and this note says where it sits on you." },
  { id: "sleeve", name: "Shoulder and sleeve", word: "Sleeve", at: 31, note: "Here it says where the shoulder seam lands and where the sleeve ends." },
  { id: "body", name: "Body", word: "Body", at: 46, note: "Here it says how the cloth falls from chest to waist: close, or with room." },
  { id: "hem", name: "Hem", word: "Hem", at: 86, note: "Here it says where the piece ends on you: hip, knee, calf or ankle." },
];

const parts = {
  neck: { name: "Neckline", word: "Neck", at: 20 },
  sleeve: { name: "Shoulder and sleeve", word: "Sleeve", at: 31 },
  body: { name: "Body", word: "Body", at: 46 },
  hem: { name: "Hem", word: "Hem", at: 86 },
} as const;
const isPart = (value: unknown): value is keyof typeof parts => typeof value === "string" && value in parts;

/** Stand-in notes for a live try-on whose notes could not be written. */
const unwrittenZones: Zone[] = practiceZones.map((zone) => ({ ...zone, note: "This note could not be written this time." }));

/** The reader's notes, sent beside the picture. Anything that is not exactly four well-formed notes is ignored. */
function readNotes(header: string | null): Zone[] | null {
  if (!header) return null;
  try {
    const bytes = Uint8Array.from(atob(header.replaceAll("-", "+").replaceAll("_", "/")), (char) => char.charCodeAt(0));
    const data: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(data) || data.length !== 4) return null;

    const list: unknown[] = data;
    const zones: Zone[] = [];
    for (const item of list) {
      if (typeof item !== "object" || item === null || !("id" in item) || !("at" in item) || !("note" in item)) return null;
      const { id, at, note } = item;
      if (!isPart(id) || typeof at !== "number" || typeof note !== "string") return null;
      zones.push({ id, name: parts[id].name, word: parts[id].word, at: Math.min(94, Math.max(6, at)), note });
    }
    return zones;
  } catch {
    return null;
  }
}

/** The longest side sent for a try-on. Bigger photos are scaled down in the browser first. */
const LONG_SIDE = 1600;
const label = "font-mono text-xs tracking-widest uppercase";
const two = (value: number) => String(value).padStart(2, "0");
const subscribeNever = () => () => {};
const unreachable = "The fitting room could not be reached. Check your connection and try again.";

/** Redraws the photo as a JPEG no longer than LONG_SIDE. This also drops location and camera details. */
async function prepare(file: File): Promise<Photo> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, LONG_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  if (!blob) throw new Error("The photo could not be read");

  const check = canvas.height < 480 ? "small" : canvas.width > canvas.height ? "wide" : "ready";
  return { blob, url: URL.createObjectURL(blob), check };
}

/** The message the server sent with a refusal, in words fit to show. */
async function refusal(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (typeof body !== "object" || body === null || !("error" in body)) return unreachable;
    const { error } = body;
    if (typeof error !== "object" || error === null) return unreachable;

    const message = "message" in error && typeof error.message === "string" ? error.message : "";
    const fields =
      "fields" in error && typeof error.fields === "object" && error.fields !== null
        ? Object.values(error.fields).filter((value) => typeof value === "string" && value !== message)
        : [];
    return [message, ...fields].filter(Boolean).join(" ") || unreachable;
  } catch {
    return unreachable;
  }
}

const photoCheck = {
  ready: "Upright and sharp enough. Stand so your head to your hips are inside the chalk.",
  wide: "This photo is wider than it is tall. An upright, full-length photo sits better in the glass.",
  small: "This photo is too small to dress. Choose a larger one.",
} as const;

function Mirror({ src, alt, chip, children }: { src?: string; alt: string; chip?: string; children?: React.ReactNode }) {
  return (
    <div className="-rotate-1 rounded-t-full rounded-b-sm border border-foreground bg-card p-2">
      <div className="relative aspect-1/2 overflow-hidden rounded-t-full rounded-b-sm bg-accent">
        {src ? <Image src={src} alt={alt} fill unoptimized className="object-cover" /> : null}
        {children}
        {chip ? (
          <p className={`${label} absolute bottom-3 left-1/2 -translate-x-1/2 bg-paper px-2 py-1 whitespace-nowrap`}>{chip}</p>
        ) : null}
      </div>
    </div>
  );
}

export function FittingRoom({ piece, mode, reader }: { piece: Piece; mode: Mode; /** Whether an AI reader writes the notes. */ reader: boolean }) {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [adult, setAdult] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [zone, setZone] = useState(practiceZones[0].id);
  const [speaking, setSpeaking] = useState(false);

  const fileInput = useRef<HTMLInputElement>(null);
  const glassTitle = useRef<HTMLHeadingElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const urls = useRef(new Set<string>());
  const spoken = useRef<SpeechSynthesisUtterance[]>([]);
  const canSpeak = useSyncExternalStore(subscribeNever, () => "speechSynthesis" in window, () => false);

  const colour = piece.colours[0].name;
  const ticketNumber = String(piecesIn(piece.department).findIndex((item) => item.id === piece.id) + 1).padStart(4, "0");
  const home = pieceHref(piece);
  const zones = result?.zones ?? practiceZones;
  const current = zones.find((item) => item.id === zone) ?? zones[0];
  const number = two(zones.indexOf(current) + 1);

  // Pictures made in the browser are let go when the visitor leaves the room.
  useEffect(() => {
    const made = urls.current;
    return () => {
      window.speechSynthesis?.cancel();
      for (const url of made) URL.revokeObjectURL(url);
    };
  }, []);

  // When the glass is ready, move to it, so keyboard and screen reader users land on the result.
  // The page itself goes back to the top of the room, so the mirror is the first thing seen.
  useEffect(() => {
    if (!result) return;
    glassTitle.current?.focus({ preventScroll: true });
    room.current?.scrollIntoView({ block: "start" });
  }, [result]);

  const choose = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const next = await prepare(file);
      urls.current.add(next.url);
      setPhoto(next);
      setError("");
    } catch {
      setError("That file could not be opened as a photo. Choose a JPEG or PNG.");
    }
  };

  const tryOn = async () => {
    if (busy) return;
    if (!photo) return setError("Choose a photo first.");
    if (photo.check === "small") return setError(photoCheck.small);
    if (!adult || !consent) return setError("Tick both boxes on the ticket first.");

    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.set("photo", photo.blob, "photo.jpg");
      form.set("piece", piece.id);
      form.set("adult", "yes");
      form.set("consent", "yes");

      const response = await fetch("/api/fitting", { method: "POST", body: form });
      if (!response.ok) return setError(await refusal(response));

      const url = URL.createObjectURL(await response.blob());
      urls.current.add(url);
      const made: Mode = response.headers.get("X-Fitting-Mode") === "live" ? "live" : "practice";
      const notes = readNotes(response.headers.get("X-Fitting-Notes"));
      setZone(practiceZones[0].id);
      setResult({ url, mode: made, zones: notes ?? (made === "live" ? unwrittenZones : practiceZones), read: notes !== null });
    } catch {
      setError(unreachable);
    } finally {
      setBusy(false);
    }
  };

  const stopSpeaking = () => {
    spoken.current = [];
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  /**
   * Reads every note in turn. The chalk moves to each part as its note begins.
   * Each note is handed to the browser only when the one before has ended, and the lines are
   * kept in a ref: Chrome can drop a queued line nothing still points to, which stopped the
   * reading after two notes.
   */
  const play = () => {
    if (speaking) return stopSpeaking();
    window.speechSynthesis.cancel();
    const lines = zones.map((item) => {
      const line = new SpeechSynthesisUtterance(`${item.name}. ${item.note}`);
      line.rate = 0.92;
      line.onstart = () => setZone(item.id);
      return line;
    });
    const finish = () => {
      if (spoken.current !== lines) return;
      spoken.current = [];
      setSpeaking(false);
    };
    lines.forEach((line, index) => {
      line.onerror = finish;
      line.onend = () => {
        if (spoken.current !== lines) return;
        const next = lines[index + 1];
        if (next) window.speechSynthesis.speak(next);
        else finish();
      };
    });
    const first = lines[0];
    if (!first) return;
    spoken.current = lines;
    window.speechSynthesis.speak(first);
    setSpeaking(true);
  };

  const sample = fittingSamples[piece.id];

  /** Shows the saved sample. Nothing is sent anywhere and no try-on is spent. */
  const showSample = () => {
    if (!sample) return;
    setError("");
    setZone(practiceZones[0].id);
    setResult({
      url: sample.src,
      mode: "live",
      zones: sample.notes.map((item) => ({ ...item, name: parts[item.id].name, word: parts[item.id].word })),
      read: true,
      sample: true,
    });
  };

  const leave = () => {
    if (speaking) stopSpeaking();
    setResult(null);
  };

  const readerLine = " Groq's AI reads the picture to write the notes.";
  const consentLine =
    mode === "live"
      ? `This is a photo of me. I agree to Clothsy AI making one try-on picture from it, keeping both for up to 90 days and using them to improve its AI.${reader ? readerLine : ""}`
      : reader
        ? "This is a photo of me. I agree to Groq's AI reading it to write the notes for this practice fitting."
        : "This is a photo of me, and I agree to it being used for this practice fitting.";
  const ticketRows = [
    mode === "live" ? ["Your photo", "Clothsy, 90 days"] : ["Your photo", reader ? "Read by AI, not kept here" : "Not kept"],
    mode === "live" ? ["Live try-ons", "2 each visitor"] : ["This run", "Practice"],
    mode === "live" ? ["The picture", "Made with AI"] : ["The picture", "Your own photo"],
    ...(reader ? [["The notes", "Written by AI"]] : []),
  ];

  return (
    <div ref={room} className="relative isolate scroll-mt-header overflow-hidden px-gutter pt-5 pb-section md:scroll-mt-0 md:px-10 md:pt-8">
      <div className="flex items-center justify-between gap-4">
        <p className={`${label} text-muted-foreground`}>
          First fitting · {piece.name} · {colour}
        </p>
        <Link
          href={home}
          className={`${label} inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`}
        >
          <ArrowLeftIcon aria-hidden="true" className="size-4" strokeWidth={1.5} />
          Leave the room
        </Link>
      </div>

      <p
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-0 -z-10 lg:top-auto lg:bottom-10 font-heading text-8xl leading-none font-black whitespace-nowrap text-accent uppercase font-stretch-150% lg:text-9xl"
      >
        {result ? current.word : "Mirror"}
      </p>

      {result ? (
        <Tabs
          orientation="vertical"
          value={zone}
          onValueChange={setZone}
          className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-6"
        >
          <div className="order-2 flex flex-col gap-6 lg:order-1 lg:col-span-4 xl:col-span-3">
            <p aria-hidden="true" className="outline-type font-heading text-8xl leading-none font-black font-stretch-150% lg:text-9xl">
              {number}
            </p>
            <TabsList aria-label="Where the chalk line rests" className="flex-col items-stretch gap-0 overflow-visible border-b border-foreground/20">
              {zones.map((item, index) => (
                <TabsTrigger
                  key={item.id}
                  value={item.id}
                  className={`${label} group/zone justify-start gap-4 border-t border-foreground/20 group-data-[variant=underline]/tabs-list:h-auto group-data-[variant=underline]/tabs-list:min-h-11 group-data-[variant=underline]/tabs-list:border-b-0 group-data-[variant=underline]/tabs-list:px-2 group-data-[variant=underline]/tabs-list:py-2 group-data-[variant=underline]/tabs-list:whitespace-normal`}
                >
                  <span aria-hidden="true">{two(index + 1)}</span>
                  <span className="text-left">{item.name}</span>
                  <span
                    aria-hidden="true"
                    className="ml-auto size-2 shrink-0 rounded-full border border-foreground group-data-[state=active]/zone:bg-foreground"
                  />
                </TabsTrigger>
              ))}
            </TabsList>
            <p className={`${label} text-muted-foreground`}>Up and down arrows move the chalk</p>
          </div>

          <div className="order-1 flex justify-center lg:order-2 lg:col-span-4 xl:col-span-5">
            <div className="relative w-64 sm:w-72 lg:w-80">
              <Mirror
                src={result.url}
                alt={
                  result.sample && sample
                    ? sample.alt
                    : result.mode === "live"
                      ? `You, wearing the ${piece.name}. The notes beside this picture say how it sits.`
                      : "Your own photo. This was a practice run, so no try-on was made."
                }
                chip={result.sample ? "Sample · made with AI" : result.mode === "live" ? "Made with AI" : "Practice · your photo"}
              />
              {/* The chalk line. Its place is the one thing here that has to be set from script. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-6 h-0 transition-all duration-700 ease-soft motion-reduce:transition-none lg:-inset-x-10"
                style={{ top: `${current.at}%` }}
              >
                <div className="h-1 -translate-y-1/2 border-y border-foreground/40 bg-paper" />
                <div className="absolute top-0 right-0 flex w-28 translate-x-1/4 flex-col items-center xl:translate-x-3/4">
                  <span className="h-6 w-px bg-foreground" />
                  <div className="origin-top rotate-2 bg-paper px-3 py-2 text-center motion-safe:animate-breathe">
                    <p className={`${label} text-muted-foreground`}>Chalk {number}</p>
                    <p className="font-serif text-lg leading-tight font-light italic">{current.name}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="order-3 flex flex-col gap-6 lg:col-span-4">
            <h1 ref={glassTitle} tabIndex={-1} className={`${label} text-muted-foreground focus-visible:outline-none`}>
              How it sits · {current.name}
            </h1>
            {zones.map((item) => (
              <TabsContent
                key={item.id}
                value={item.id}
                aria-live={speaking ? "off" : "polite"}
                className="font-serif text-3xl leading-snug font-light text-balance italic"
              >
                {item.note}
              </TabsContent>
            ))}

            {result.read ? <p className={`${label} text-muted-foreground`}>Written by AI from the picture</p> : null}

            {result.sample ? (
              <p className="border-l border-foreground pl-4 text-sm text-muted-foreground">
                Our sample. A real try-on of this piece, made on this site and published with the wearer&apos;s consent. It costs no try-on.
              </p>
            ) : null}

            {result.mode === "practice" ? (
              <p className="border-l border-foreground pl-4 text-sm text-muted-foreground">
                {result.read
                  ? "Practice run. No try-on was made, so the glass shows your own photo and the notes describe what you are wearing in it."
                  : "Practice run. No try-on was made, so the glass shows your own photo and the notes explain what a live fitting will tell you."}
              </p>
            ) : null}

            {canSpeak ? (
              <div className="flex items-center gap-4">
                <Button
                  size="icon"
                  aria-pressed={speaking}
                  aria-label={speaking ? "Stop reading the notes" : "Read the notes aloud"}
                  onClick={play}
                  className="size-14 rounded-full"
                >
                  {speaking ? <PauseIcon strokeWidth={1.5} /> : <PlayIcon strokeWidth={1.5} />}
                </Button>
                <div className="flex flex-col gap-2">
                  <div aria-hidden="true" className={cn("barcode h-5 w-40", speaking && "motion-safe:animate-pulse")} />
                  <p className={`${label} text-muted-foreground`}>{speaking ? "Reading the notes" : "Play the fit notes"}</p>
                </div>
              </div>
            ) : null}

            <p className="max-w-sm text-sm text-muted-foreground">
              The glass shows where the cloth lands on you. It can&apos;t tell how it feels or whether the size is
              right, so check{" "}
              <Link href={`${home}#fit-title`} className="rounded-sm text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                Find your size
              </Link>
              .
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="lg" className="flex-1">
                <Link href={home}>Choose a size · {formatPrice(piece.price)}</Link>
              </Button>
              <Button variant="outline" size="lg" onClick={leave}>
                {result.sample ? "Use my own photo" : "Another photo"}
              </Button>
            </div>
          </div>
        </Tabs>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-6">
          <div className="flex flex-col gap-8 lg:col-span-4 xl:col-span-3">
            <div>
              <h1 className="font-serif text-6xl leading-none font-light italic md:text-7xl">Step in.</h1>
              <p className="mt-5 max-w-xs text-base text-muted-foreground md:text-lg">
                Show the glass a photo of yourself. It puts the {piece.name.toLowerCase()} on you, then tells you in
                plain words where the cloth lands.
              </p>
            </div>
            <div className="border-t border-foreground pt-4">
              <p className={`${label} flex items-center gap-2`}>
                <span aria-hidden="true" className={cn("size-2 rounded-full border border-foreground", photo?.check === "ready" && "bg-foreground")} />
                Photo check
              </p>
              <p role="status" className="mt-2 max-w-xs text-base">
                {photo ? photoCheck[photo.check] : "No photo yet. One clear, upright photo of only you works best."}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-6 lg:col-span-4 xl:col-span-5">
            <div className="w-64 sm:w-72 lg:w-80">
              <Mirror src={photo?.url} alt="The photo you chose" chip={photo ? "Your photo" : undefined}>
                <div aria-hidden="true" className="absolute inset-x-6 top-6 bottom-1/3 rounded-t-full border-2 border-dashed border-paper" />
                {photo ? null : (
                  <p className="absolute inset-x-6 top-1/3 text-center font-serif text-4xl leading-tight font-light italic">Stand here</p>
                )}
              </Mirror>
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              aria-label="Your photo"
              hidden
              onChange={choose}
            />
            <Button variant="outline" size="lg" onClick={() => fileInput.current?.click()}>
              {photo ? "Another photo" : "Choose a photo"}
            </Button>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <section aria-labelledby="ticket-title" className="rotate-1 bg-paper p-6">
              <div className={`${label} flex justify-between text-muted-foreground`}>
                <span>Fitting ticket</span>
                <span aria-hidden="true">No. {ticketNumber}</span>
              </div>
              <h2 id="ticket-title" className="mt-1 font-heading text-3xl leading-none font-black tracking-tight uppercase font-stretch-150%">
                Admit one
              </h2>
              <div className="mt-5 flex flex-col gap-3 border-y border-dashed border-foreground/40 py-5">
                <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={adult}
                    onChange={(event) => {
                      setAdult(event.target.checked);
                      setError("");
                    }}
                    className="mt-0.5 size-5 shrink-0 accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  />
                  <span>I am 18 or older.</span>
                </label>
                <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => {
                      setConsent(event.target.checked);
                      setError("");
                    }}
                    className="mt-0.5 size-5 shrink-0 accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  />
                  <span>{consentLine}</span>
                </label>
              </div>
              <dl className={`${label} mt-5 grid grid-cols-2 gap-y-1`}>
                {ticketRows.map(([term, value]) => (
                  <div key={term} className="col-span-2 flex justify-between gap-4">
                    <dt>{term}</dt>
                    <dd className="text-right">{value}</dd>
                  </div>
                ))}
              </dl>
              <div aria-hidden="true" className="barcode mt-5 h-8" />
            </section>

            <Button size="lg" loading={busy} loadingLabel="Making your fitting" onClick={tryOn}>
              Try it on me
            </Button>
            <p role="status" className={`${label} text-muted-foreground`}>
              {busy ? "Dressing the glass. This can take up to a minute." : mode === "practice" ? "Practice run · costs no try-on" : "Uses one of your two try-ons"}
            </p>
            {sample ? (
              <div className="flex flex-col gap-2 border-t border-foreground/20 pt-4">
                <Button variant="outline" size="lg" onClick={showSample}>
                  See our sample
                </Button>
                <p className={`${label} text-muted-foreground`}>No photo needed · costs no try-on</p>
              </div>
            ) : null}
            {error ? (
              <p role="alert" className="border-l border-destructive pl-4 text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
