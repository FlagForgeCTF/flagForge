# Labs

Playable lessons at `/paths/labs`. They all share one 3D room: you at a laptop, a website, and the cat that guards four records. A lab is one file with its words and its rules. The room, the page, the list and the phone version come for free.

## Add a lab in the admin pages

Admin > Labs > New lab. Pick the attack, write the steps, watch them in the preview, publish. No code and no deploy. A lab is published only when every step's own answer really solves it; the server checks that again. Built-in labs can't be edited there, only copied.

`written.ts` holds all of this: what is saved, the checks, and how a saved lab becomes a playable one. A new kind of attack needs its rules in code first: write them like `idorRules` in `idor.ts` and add them to `HOLES` in `written.ts`.

## Add a lab in code

Needed only for something the form can't do.

1. Copy `idor.ts` (the shortest one), give it a new `id` and change it.
2. Add it to `index.ts`. It now has a page at `/paths/labs/<id>` and a line in the list.
3. Run `npx tsx lib/labs/check.ts`. It plays every lab and names what is wrong: an answer that doesn't solve its step, a step that is solved before you start, a question without exactly one right answer, a second fix that works too.
4. Play it: `npm run dev`, then `/paths/labs/<id>`.

`types.ts` explains every field.

## How a lab teaches

A lab is a lesson, not a list of tasks. `steps` are played in order, and `chapter` on a step starts a new chapter. There are three kinds:

- `read`: explains one idea while the room shows it. Two short paragraphs at most.
- `ask`: say what you think will happen. Every answer has a `why`, also the wrong ones, and the right one plays it in the room.
- `do`: your turn to type it. `hints` help a little more each time, and `learned` says why it worked.

A good order: how it works normally, one new idea, a question or a try, the next idea, a true story with its `source`, and the fix. Show an idea on one example and let people do it on another. Never ask for something the steps before didn't explain.

- `fixes`: the first is the code with the hole. Add one that looks right but isn't; its `verdict` says why.
- `run(fields, fix)`: the only code. It works out what really happens with any text, not only the right answer, so people can try their own ideas. It returns the command as `blocks` (who wrote each piece), which records open and why, and one line for each stop.

Progress is kept in the visitor's browser under each step's `tab`.

Nothing typed in a lab leaves the browser. Keep it that way: work out the result, never run the text.

## What fits

Anything where your text ends up inside a command, or opens a record it shouldn't: command injection, reading files with `../`, a changed cookie or token, NoSQL injection. A hole with another story, like a script running in someone else's browser, needs new things in `stage.ts`.

## Files

`index.ts` the list, `types.ts` the parts of a lab, `check.ts` the check, `stage.ts` the 3D room, `sql.ts` the small SQL reader, `progress.ts` how far someone got, `written.ts` labs from the admin form, `save.ts` what the server does before saving one, `useLabs.ts` both kinds in one list, `components/RoomLab.tsx` the page, `components/LabList.tsx` the list, `components/LabForm.tsx` and `components/LabPreview.tsx` the admin form.
