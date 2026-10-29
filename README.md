# Daily Word

Wordle-style daily word game in Vue 3 + TypeScript. Six guesses, five letters, green / yellow / gray scoring, including the official repeat-letter rule.

Play: [oscarmmi.github.io/wordle](https://oscarmmi.github.io/wordle/)

## How to play

Type a five-letter word and press Enter. Green is the right letter in the right place. Yellow is the right letter elsewhere. Gray is not in the answer. Daily mode uses the UTC date so everyone gets the same puzzle that day. Random mode picks another answer from the list.

```mermaid
flowchart LR
  type[Type guess] --> valid{In word list?}
  valid -->|no| reject[Shake + toast]
  valid -->|yes| score[Score tiles]
  score --> win{All green?}
  win -->|yes| done[Win modal]
  win -->|no| tries{Tries left?}
  tries -->|yes| type
  tries -->|no| lose[Reveal answer]
```

## Run locally

```bash
npm install
npm test
npm run dev
```

Build for GitHub Pages (`base` is `/wordle/`):

```bash
npm run build
```

No API key. Stats live in `localStorage`. This is not affiliated with The New York Times.
