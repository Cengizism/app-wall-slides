<img width="1271" height="1037" alt="Screenshot 2026-12-19 at 16 09 11" src="https://github.com/user-attachments/assets/9a464f24-7330-4644-9938-cff99f5ab8de" />

# Flapboard

[Open Flapboard](https://cengizism.com/flapboard/)

A split-flap display built with React, TypeScript and Vite. Inter is served locally through Fontsource. The controls use Lucide icons.

## Getting started

Use Node.js 22.12 or newer. Run `npm ci`, then `npm run dev` and open the URL printed by Vite. Run `npm test` for component and layout tests and `npm run build` for type checking and the production bundle.

## Editing the board

Edit [src/slides.json](src/slides.json). Each slide has a `lines` array and an optional `cite` string. The `source` link records the reference and is never displayed. Lines wrap at 30 characters and the board holds 8 rows. Longer slides automatically paginate and share the 100-second slide duration. The footer counts individual board pages.

## Controls

- Arrow keys, Page Up, Page Down or horizontal swipes change pages.
- Space pauses and resumes the countdown.
- Random uses one shuffled order for autoplay, arrow keys and swipes. Each round visits every page once and avoids repeating the last page at the start of the next round. Switching modes keeps the current page and countdown. The setting is saved locally and reloading in Random mode starts a fresh shuffle. Previous wraps within the current playlist, including after a reshuffle.
- The speaker button toggles mechanical clicks. Each visit starts muted. Enabling sound plays one confirmation click.
- Light, dark and system change the wall and toolbar colors. The default follows the system until a preference is saved in local storage.
- Click the wall outside the board to hide or restore the controls. The progress bar stays visible and the choice is saved locally.
- The display respects the system reduced-motion preference.
