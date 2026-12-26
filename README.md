# anukram-web

The website of anukram: plain HTML, CSS and JavaScript, without a build step.
It needs the services in [anukram-backend](https://github.com/ayush6645/anukram-backend). That repo starts both together: see its README.

Check: `node .github/check.mjs` finds broken JavaScript and links to missing files.

It is made for Cloudflare Workers. In the `cloudflare` folder, run `npm install` once, then `npm run check` to build without uploading, `npm run dev` to try it on port 3500, or `npm run deploy` to put it online.

The drawings behind these pages are in [anukram-design](https://github.com/ayush6645/anukram-design).

## Licence

The code is under the [MIT licence](LICENSE). The anukram name, logo and film are not part of it: please do not use them for your own product.
