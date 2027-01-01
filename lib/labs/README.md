# Labs

Playable lessons at `/paths/labs`. They all share one 3D room: you at a laptop, a website, and the cat that guards four records. A lab is one file with its words and its rules. The room, the page, the list and the phone version come for free.

## Add a lab

1. Copy `idor.ts` (the shortest one), give it a new `id` and change it.
2. Add it to `index.ts`. It now has a page at `/paths/labs/<id>` and a line in the list.
3. Run `npx tsx lib/labs/check.ts`. It plays every lab and names what is wrong: an answer that doesn't solve its mission, a mission that is solved before you start, a second fix that works too.
4. Play it: `npm run dev`, then `/paths/labs/<id>`.

`types.ts` explains every field.

## What to write

- `missions`: start with normal use, then break it, then use it, and end with the fix. One new idea each. `learned` says why it worked.
- `fixes`: the first is the code with the hole. Add one that looks right but isn't; its `verdict` says why.
- `run(fields, fix)`: the only code. It works out what really happens with any text, not only the right answer, so people can try their own ideas. It returns the command as `blocks` (who wrote each piece), which records open and why, and one line for each stop.

Nothing typed in a lab leaves the browser. Keep it that way: work out the result, never run the text.

## What fits

Anything where your text ends up inside a command, or opens a record it shouldn't: command injection, reading files with `../`, a changed cookie or token, NoSQL injection. A hole with another story, like a script running in someone else's browser, needs new things in `stage.ts`.

## Files

`index.ts` the list, `types.ts` the parts of a lab, `check.ts` the check, `stage.ts` the 3D room, `sql.ts` the small SQL reader, `components/RoomLab.tsx` the page.
