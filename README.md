# Durasius brand

**Vision. Motion. Legacy.**

The one source of the Durasius logo, colours, type and rules. Every Durasius website and product takes its copy from here. The public version is at [durasius.com/brand](https://durasius.com/brand).

## Logo

| Version | Files in `package/logo` | Use |
| --- | --- | --- |
| Icon, white | `icon-white.svg` | Default, on black |
| Icon, black | `icon-black.svg` | On white and in one-colour print |
| Icon, silver | `icon-silver.svg` | Large, on black only: hero images, covers, avatars |
| Icon, gold | `icon-gold.svg` | Rare: engraving, foil, special occasions |
| Logo | `logo-white.svg`, `logo-black.svg` | Icon with the name, side by side |
| Logo, stacked | `logo-stacked-*.svg` | Square and narrow spaces |
| Name | `wordmark-*.svg` | Where the icon is already present |
| App icons | `favicon.svg`, `avatar.svg` | Browser tabs, profiles |

PNG versions are in `package/png`. Prefer SVG.

- **Clear space:** a quarter of the icon's height, free on every side.
- **Smallest size:** icon 16 px or 5 mm high. Logo 24 px or 8 mm high.
- **Direction:** the face always looks right.
- **Never** stretch, rotate, mirror, outline or recolour it, add shadows or glows, fill the eye, or place it on a busy photo.

## Colour

| Name | Value | Use |
| --- | --- | --- |
| Black | `#060709` | Background |
| Coal | `#14171b` | Raised areas on black |
| Iron | `#262a30` | Lines on black |
| Slate | `#4a515a` | Secondary text on white |
| Steel | `#6f7781` | Strong lines on black |
| Silver | `#a0a7b1` | Secondary text on black |
| Mist | `#c3c8cf` | Lines on white, long text on black |
| White | `#f5f6f7` | Text on black, light areas |
| Gold | `#dfbf7f` | The accent |

Black leads, white speaks, silver supports. **Gold is a spark, not a colour scheme:** one small thing in view at a time, such as a thin line, a marker or a short label. It belongs on black. Never use gold text on white, because it cannot be read there.

## Type

Archivo, in `package/fonts` (free under the SIL Open Font License). Headings 800, strong text 700, text 400. Sentence case. If Archivo is not available, use the system sans-serif.

Letter spacing:

| Where | Spacing | Note |
|---|---|---|
| DURASIUS in the logo | +0.05em (5%) | Archivo 700, capitals. Already in the logo files, never add it again |
| Large headings | -0.035em (-3.5%) | Archivo 800 |
| Small headings | -0.015em to -0.02em | About 18 to 28 px |
| Text | 0 | |

Use the logo files wherever you can. Set the name in type only where a file cannot be used, with the values above.

## Shape and motion

- Square corners, thin lines, a lot of empty space. No gradients or shadows.
- Movement is short and calm, and starts fast and settles gently: `cubic-bezier(.16, 1, .3, 1)`.
- It shows where something came from or that something is happening. It never delays reading, and it switches off for people who ask their device for less motion.

## Name, motto and voice

- **Durasius** in text. **DURASIUS** only in the logo. **Durasius s. r. o.** in contracts, invoices and legal text.
- The motto is **Vision. Motion. Legacy.** Always in English, in this order, with three full stops.
- Write short and plain sentences. Say what was done, not how great it is. No exclamation marks.

## Products

Products such as Perusius have their own brand: name, symbol, colours and rules. This package does not change them. It applies wherever a product shows Durasius itself, such as the icon and name in a footer, "by Durasius" or the owner section. Those files always come from here and are never redrawn.

## Using it in a project

1. Copy the `package` folder into the project, for example as `public/brand`.
2. Import `tokens.css` and use its variables (`var(--black)`, `var(--gold)`).
3. Run both checks before every build, so it stops when a brand file was edited or a foreign colour was used:

   ```bash
   node public/brand/sync.mjs --check && node public/brand/sync.mjs --lint app
   ```

   A product with its own brand skips step 2 and `--lint`, and uses only the logo files.

4. Update to the newest version at any time:

   ```bash
   node public/brand/sync.mjs
   ```

## Changing the brand

Edit `package/brand.json` or `source/shapes.json`, raise `version`, then:

```bash
npm install && npm run build
```

Commit everything. Projects pick it up with their next sync.

The Durasius name and logo belong to Durasius s. r. o. This package may be used to refer to Durasius, not to suggest a partnership that does not exist.
