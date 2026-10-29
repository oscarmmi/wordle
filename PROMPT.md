Build Wordle in THIS folder: C:\xampp\htdocs\wordle

A recruiter-ready browser clone of Wordle. Playable, polished, no backend.

## Game
- 6 guesses, 5-letter English words.
- Green / yellow / gray evaluation (correct position, present, absent). Repeat-letter rules must match Wordle (a second A is gray if only one A is in the answer).
- On-screen keyboard plus physical keyboard.
- Daily puzzle: seed from UTC date so the same day always has the same answer. Also a "Random" mode.
- Word lists: answers (~2300) and valid guesses. Reject invalid words with a shake + toast.
- localStorage: games played, wins, streak, last daily date.
- Win/lose modal with the answer, share-grid (emoji squares), Play again (random) vs Wait for tomorrow (daily).
- Do not copy The New York Times logo or trademark lockup. Call it "Daily Word" in the UI. README may say "Wordle-style".

## UI
- Dark, tight, editorial. Centered board, keyboard at the bottom.
- Tile flip on reveal. Do not look like default Vite/Tailwind candy.
- 390px phone and 1280px desktop.

## Tests
- Vitest: evaluation of repeat letters; invalid guess rejected; daily seed is stable for a fixed date.
- `npm test` and `npm run build` must pass.

## GitHub
- Repo: https://github.com/oscarmmi/wordle
- Pages: https://oscarmmi.github.io/wordle/
- vite base `/wordle/`
- Commit: feat: add wordle-style daily word game
- gh repo edit --description "Wordle-style daily word game in Vue 3 + TypeScript, playable on GitHub Pages." --add-topic vue --add-topic typescript --add-topic game --add-topic wordle --add-topic vite
- Stop. Print the repo URL and Pages URL.
