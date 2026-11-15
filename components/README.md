# Components

All components live in `components/ui`. They use theme tokens from `app/globals.css` only.
See every state at `/components-preview` (delete that page before launch).

## Button

Variants: `primary` (default), `secondary`, `outline`, `ghost`, `destructive`, `link`.
Sizes: `sm`, `md` (default), `lg`, `icon`.

```tsx
import { Button } from "@/components/ui/button";

<Button>Save</Button>
<Button variant="outline" size="sm">Cancel</Button>
<Button variant="destructive">Delete account</Button>

// Shows a spinner and blocks clicks. The button keeps focus, and screen readers hear "Sending".
<Button type="submit" loading={pending} loadingLabel="Sending">Send message</Button>

// A link that looks like a button
<Button asChild>
  <Link href="/contact">Contact us</Link>
</Button>

// Icon-only buttons need a name for screen readers
<Button size="icon" variant="outline" aria-label="Add item">
  <PlusIcon />
</Button>
```

## Input and Textarea

Sizes: `fieldSize="md"` (default) or `"lg"`. Always pair with a `Label`.

```tsx
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

<Label htmlFor="email">Email</Label>
<Input id="email" name="email" type="email" autoComplete="email" />

<Label htmlFor="message">Message</Label>
<Textarea id="message" name="message" fieldSize="lg" />
```

Error state: set `aria-invalid` and point `aria-describedby` at the message.
The red border comes from `aria-invalid`, so screen readers and the styling stay in step.

```tsx
<Input id="email" aria-invalid={Boolean(error)} aria-describedby={error ? "email-error" : undefined} />
{error ? <p id="email-error" className="text-sm text-destructive">{error}</p> : null}
```

## Select

The trigger takes the same `fieldSize`, `aria-invalid` and `disabled` as Input.

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

<Label htmlFor="plan">Plan</Label>
<Select name="plan" defaultValue="starter">
  <SelectTrigger id="plan">
    <SelectValue placeholder="Choose a plan" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="starter">Starter</SelectItem>
    <SelectItem value="team">Team</SelectItem>
  </SelectContent>
</Select>
```

Use `SelectGroup`, `SelectLabel` and `SelectSeparator` to group long lists.

## Dialog

Sizes: `size="sm"`, `"md"` (default), `"lg"`. Always include a `DialogTitle`.

```tsx
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline">Edit profile</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit profile</DialogTitle>
      <DialogDescription>Change your name and save.</DialogDescription>
    </DialogHeader>
    {/* form fields */}
    <DialogFooter>
      <DialogClose asChild>
        <Button variant="ghost">Cancel</Button>
      </DialogClose>
      <Button>Save</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

For a confirm dialog use `size="sm" showClose={false}` and give it its own Cancel button.

## Dropdown menu

```tsx
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="outline">Actions</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onSelect={rename}>Rename</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive" onSelect={remove}>Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

Also exported: `DropdownMenuLabel`, `DropdownMenuShortcut` (visual only: show it only for shortcuts that work, and set `aria-keyshortcuts` on the item), `DropdownMenuCheckboxItem`,
`DropdownMenuRadioGroup` and `DropdownMenuRadioItem`, and `DropdownMenuSub` for submenus.

## Tabs

Variants on `TabsList`: `underline` (default) or `boxed` (for two to four short options).

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

<Tabs defaultValue="monthly">
  <TabsList variant="boxed">
    <TabsTrigger value="monthly">Monthly</TabsTrigger>
    <TabsTrigger value="yearly">Yearly</TabsTrigger>
  </TabsList>
  <TabsContent value="monthly">Billed every month.</TabsContent>
  <TabsContent value="yearly">Billed once a year.</TabsContent>
</Tabs>
```

## Accordion

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

<Accordion type="single" collapsible>
  <AccordionItem value="shipping">
    <AccordionTrigger>How long does shipping take?</AccordionTrigger>
    <AccordionContent>Three to five working days.</AccordionContent>
  </AccordionItem>
</Accordion>
```

Each trigger sits in an `h3`. Change it with `headingLevel="h2"` or `"h4"` to fit the page outline.

## Card

Variants: `outlined` (default), `plain`, `interactive`.

```tsx
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardLink, CardTitle } from "@/components/ui/card";

<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Short description.</CardDescription>
  </CardHeader>
  <CardContent>Body</CardContent>
</Card>

// The whole card is one link
<Card variant="interactive">
  <CardHeader>
    <CardTitle>
      <CardLink href="/blog/first-post">First post</CardLink>
    </CardTitle>
  </CardHeader>
</Card>
```

`CardTitle` renders an `h3`. Change it with `as="h2"` or `"h4"`.

## Navbar and Footer

Both are already in `app/layout.tsx`. Edit their links in `lib/site.ts`:
`navLinks`, `navCta` (the button on the right) and `footerGroups`.
Below 768px the Navbar shows a menu button that opens the links in a side panel.

```tsx
<Navbar cta={null} />                       // no button
<Footer note="Registered in England." />    // small line at the bottom
```

## Page sections

These live in `components/sections`. Each one is a full-width section that takes its content as props.

```tsx
import { CtaBanner } from "@/components/sections/cta-banner";
import { Faq } from "@/components/sections/faq";
import { Hero } from "@/components/sections/hero";
import { Pricing } from "@/components/sections/pricing";
import { Testimonials } from "@/components/sections/testimonials";

<Hero
  eyebrow="New"
  title="A short, clear headline."
  description="Who it is for and what it does."
  align="center" // or "left" (default)
  actions={<Button size="lg">Get started</Button>}
/>

<Pricing
  title="Pick a plan"
  plans={[
    { name: "Team", price: "$29", period: "per month", description: "For small teams.",
      features: ["Unlimited projects"], cta: { label: "Choose plan", href: "/contact" }, featured: true },
  ]}
/>

<Testimonials title="What people say" items={[{ quote: "...", name: "Full name", role: "Role, Company" }]} />

<Faq title="Common questions" items={[{ question: "Do you offer refunds?", answer: "Yes, within 30 days." }]} />

<CtaBanner title="Ready to start?" align="left" actions={<Button size="lg">Get started</Button>} />
```

Notes:

- `Hero` renders the page `h1`. Pass `as="h2"` if the page already has one.
- With more than one of the same section on a page, give each its own `id`.
- Use real quotes from real customers in `Testimonials`.

## Theme toggle

`components/theme-toggle.tsx` switches System, Light and Dark and remembers the choice in the browser.
A small script in `app/layout.tsx` applies the saved choice before the page paints, so there is no flash.
It is only on `/components-preview` for now. To offer it on every page, add `<ThemeToggle />` to the Navbar.
