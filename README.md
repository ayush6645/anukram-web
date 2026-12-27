# anukram-web

The website of [anukram](https://anukram.ayush6645.workers.dev): type a topic, and our AI makes a day-by-day plan with videos, summaries, quizzes and answers from the video itself. [Try the demo](https://anukram.ayush6645.workers.dev/demo), without an account.

It is written in TypeScript with React and React Router, built with Vite, and runs on Cloudflare Workers. The AI is in [anukram-backend](https://github.com/ayush6645/anukram-backend).

## Start

You need Node.js 22.

```
npm install
npm run dev
```

Open http://localhost:3400. The public pages and the demo work at once. To sign in, start the backend too and copy `.env.example` to `.env`.

## Where things are

| Folder                                 | What is in it                                                                                                   |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `app/routes.ts`                        | Every address of the website, in one list                                                                       |
| `app/routes`                           | One small file for each page                                                                                    |
| `app/features`                         | One folder for each part of the product: lesson, quiz, plans, film and so on. Styles lie beside their component |
| `app/components`                       | Pieces that every part uses, such as buttons, the menu and the route map                                        |
| `app/hooks`                            | What the pages know: the user, the plans, the notes                                                             |
| `app/services`                         | The only place that talks to the backend. The demo answers from here, with saved answers of our AI              |
| `app/utils`, `app/types`, `app/styles` | Dates and words, what a plan looks like, colours and fonts                                                      |
| `server`                               | The Cloudflare Worker: it passes requests on to our services, and sends the film in parts                       |
| `public`                               | Icons, the film, and the security rules for the browser                                                         |
| `__tests__`                            | Unit tests and browser tests                                                                                    |

Only a page puts parts of the product together, and no file has more than 200 lines. The checks look for both.

## Test

| Command                | What it does                                                                  |
| ---------------------- | ----------------------------------------------------------------------------- |
| `npm run check`        | Formatting, code rules and types                                              |
| `npm test`             | Tests of the logic and of the Worker                                          |
| `npm run test:browser` | Builds the website and uses it in Chrome, with made-up answers of the backend |

GitHub runs all three for every change (`.github/workflows/checks.yml`). `npm run deploy` puts the website online.

The drawings behind these pages are in [anukram-design](https://github.com/ayush6645/anukram-design).

## Licence

The code is under the [MIT licence](LICENSE). The anukram name, logo and film are not part of it: please do not use them for your own product.
