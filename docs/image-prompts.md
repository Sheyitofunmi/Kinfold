# KINFOLD image prompts

> **Optional now.** In Nov 2026 the owner chose to use the garments from her prompt sheets, already cut into `public/garments/`. Use these prompts only to add new pieces or replace existing ones.

Every picture the site needs, in the order to make them. Tool: Google Gemini image (first choice) or ChatGPT image.

## Rules for every picture

- **Nothing from the reference prompts.** No models, backgrounds or garments copied from them. Everything here is original.
- **Background:** one flat pale grey, no floor line, no props, no text. The background is removed afterwards, so plain is all that matters.
- **Lighting:** soft, even daylight from the front. No hard shadows, no coloured light.
- **One subject per picture**, centred, with a small margin all round. Nothing cropped.
- **Save as PNG** at the largest size the tool gives.
- **Check each result** before moving on: front view, symmetrical, nothing cropped, no invented logos or lettering.

## Garments only

KINFOLD shows **no people**: no avatars and no models in any department. Every picture is a garment on its own. Colour options are made in the browser by tinting one picture, so each garment is generated **once, in one colour**. Light and mid-tone garments tint best; pure black and pure white hardly tint at all.

## Order to work in

1. Women's garments (12) — unlocks the home stage.
2. Women's product-page pictures (3 per piece, start with 4 pieces).
3. Men's garments (12).
4. Children's garments (5).

---

## 1. Women's garments (12 pictures)

Folder: `public/garments/women/`. Size: vertical 3:4.

**Prompt (change only the line in brackets):**

```
Photoreal product photo of one women's garment, front view, laid perfectly
flat and symmetrical as a "ghost mannequin" shot: the garment holds its
natural worn shape but no person, no mannequin and no hanger is visible.
Garment: [GARMENT LINE].
Centred, whole garment visible with a small margin, vertical 3:4.
Soft even daylight, true colours, visible fabric texture, no creases.
Background: one flat pale grey. No shadow, no text, no label, no logo.
```

| File name | Garment line |
|---|---|
| `01-black-tailored-blazer.png` | a black single-breasted tailored wool blazer, notch lapel, two buttons, flap pockets, slightly oversized |
| `02-oat-wool-blazer.png` | an oat-beige single-breasted wool blazer, notch lapel, two horn buttons, flap pockets, slightly oversized |
| `03-bone-belted-trench.png` | a long bone-white cotton trench coat, double-breasted, storm flap, belt tied at the waist, calf length |
| `04-moss-belted-trench.png` | a long moss-green cotton trench coat, double-breasted, storm flap, belt tied at the waist, calf length |
| `05-wine-silk-slip.png` | a deep wine-red silk slip dress, thin straps, V neck, bias cut, ankle length |
| `06-sand-silk-slip.png` | a warm sand-gold silk slip dress, thin straps, V neck, bias cut, ankle length |
| `07-chalk-silk-slip.png` | a chalk-white silk slip dress, thin straps, V neck, bias cut, ankle length |
| `08-forest-satin-gown.png` | a floor-length forest-green satin evening gown, thin straps, fitted bodice, full skirt |
| `09-pearl-puffer.png` | a short pearl-grey glossy down puffer jacket, stand collar, centre zip |
| `10-clay-fleece.png` | a clay-brown thick fleece zip jacket, stand collar, two zip pockets |
| `11-stone-shell.png` | a stone-grey technical hooded rain shell, black zips, drawcord hood |
| `12-ink-parka.png` | a deep ink-green hooded parka, thigh length, snap placket, two flap pockets |

(Colours are chosen to suit the sage studio. Change any of them, but keep the list of 12 cuts.)

---

## 2. Women's product-page pictures (3 per piece)

Folder: `public/garments/women/detail/`. Start with four pieces (one blazer, one trench, one slip, one jacket). Upload the garment picture from step 1 with each prompt.

**Back view** — `NN-back.png`, vertical 3:4:

```
The same garment as in my picture, shown from the back, as a ghost
mannequin product photo: natural worn shape, no person, no mannequin, no
hanger. Same colour and fabric. Centred, whole garment visible, flat pale
grey background, soft even daylight, no text.
```

**Fabric close-up** — `NN-fabric.png`, square:

```
Extreme close-up macro photo of the fabric of the garment in my picture,
filling the whole frame. Show the weave, the texture and the true colour.
Soft daylight from the side. Nothing else in the picture.
```

**Detail close-up** — `NN-detail.png`, square:

```
Close-up photo of one detail of the garment in my picture: [the lapel and
top button / the belt buckle / the strap and neckline / the collar and zip].
Shallow depth of field, soft daylight, flat pale grey background, no text.
```

---

## 3. Men's garments (12 pictures)

Folder: `public/garments/men/`. Use the garment prompt from section 1 with "men's" in place of "women's".

| File name | Garment line |
|---|---|
| `m-01-black-shell.png` | a matte black hooded technical rain shell, black zips |
| `m-02-charcoal-parka.png` | a knee-length charcoal hooded parka, snap placket |
| `m-03-forest-vest.png` | a deep forest-green quilted down vest, stand collar |
| `m-04-corduroy-chore.png` | a brown corduroy chore jacket, three patch pockets |
| `m-05-oatmeal-rollneck.png` | a heavy oatmeal rollneck knit jumper |
| `m-06-washed-overshirt.png` | a washed black cotton overshirt, two chest pockets |
| `m-07-cargo-trousers.png` | black wide cargo trousers, laid flat |
| `m-08-pleated-trousers.png` | dark olive pleated wool trousers, laid flat |
| `m-09-ecru-trousers.png` | wide ecru cotton trousers, laid flat |
| `m-10-straight-jeans.png` | faded black straight jeans, laid flat |
| `m-11-grey-hoodie.png` | a heather grey heavyweight hoodie |
| `m-12-cream-tee.png` | a cream heavyweight cotton tee |

---

## 4. Children's garments (5 pictures)

Folder: `public/garments/children/`. Square. No children are pictured anywhere on the site: garments only.

```
Photoreal product photo of one small children's garment (age 2 to 6),
front view, laid flat and symmetrical, natural soft shape, no person, no
mannequin, no hanger.
Garment: [PIECE] in a soft oat colour.
Centred, whole garment visible with a small margin, square.
Soft even daylight, visible fabric texture, flat pale grey background.
No shadow, no text, no label, no logo, no print.
```

| Piece | Description to use |
|---|---|
| `dungarees` | cotton twill dungarees with a bib pocket and rolled cuffs |
| `knit-vest` | a chunky knit button vest with wooden buttons |
| `rain-jacket` | a hooded rain jacket with a centre zip and two pockets |
| `overshirt` | a brushed cotton overshirt with two chest pockets |
| `sun-hat` | a soft canvas bucket hat |

File names: `dungarees.png`, `knit-vest.png` and so on. The four colours shown on the site are tinted in the browser.

---

## What to send back

Send pictures in small batches (2 or 3 first), so problems are caught before all of them are made. For each batch say which files they are. Backgrounds are removed on our side.

## Count

| Set | Pictures | Unlocks |
|---|---|---|
| Women's garments | 12 | The rail on the home stage |
| Women's product page | 12 (4 pieces × 3) | Product page tabs |
| Men's garments | 12 | Men's department |
| Children's garments | 5 | Children's department |
