# Hapag

A weekly meal planner for Filipino home cooks, priced in pesos. Type your weekly food budget, how many people are eating, and where you shop. Hapag plans seven days of Filipino dishes that fit the budget and makes a shopping list priced for your store.

**Live site:** https://hapag-psi.vercel.app

## What it does

- **Plans the week to fit your budget.** It picks breakfast, lunch and dinner from 52 Filipino dishes. You can lock dishes you want to keep, swap any meal for a cheaper one, or shuffle the rest.
- **Prices the list for your store.** Prices are estimates for the palengke, O!Save, Puregold, Savemore, LCC, WalterMart, SM and Robinsons. Each store is cheaper for some kinds of food than others.
- **Splits the list between two stores.** Pick a second store and each item is priced at the cheaper of the two. The list is then grouped by where to buy it.
- **Tipid tips.** It compares stores (fare included), suggests cheaper dish swaps, and shows what's left over so you can cook it instead of wasting it.
- **My prices.** Type the prices you see at your own store. They replace the estimates everywhere: in the plan, the list, the tips and the downloads.
- **What can I cook?** Tick what's already in your kitchen to see which dishes you can make.
- **Downloads.** The plan and shopping list download as an Excel workbook or a Word document. They are built in the browser, with no libraries.
- **Easy to use.**
  - Three text sizes, and Glass, Light, Dark or device-matched themes.
  - A bottom tab bar on phones.
  - Keyboard and screen-reader support.
  - A print layout.
  - It installs as an app and works offline.
- **Sign-in.** Use it as a guest, or sign in with Google. Plans are saved in the browser, separately for each account, so the site needs no server.

## How it's built

Plain HTML, CSS and JavaScript modules, with no framework and no build step. It's hosted on Vercel as a static site.

| Path | What's in it |
| --- | --- |
| `index.html` | The app: sidebar, pages, dialogs |
| `login.html`, `js/login.js`, `js/auth.js` | Sign-in page (Google or guest) and session handling |
| `js/app.js` | Page rendering, routing (`#/plan`, `#/list`, …), saving to localStorage |
| `js/planner.js` | Planning, pricing, budget repair, store comparison, swaps |
| `js/data.js` | Dishes, ingredients, pack sizes, base prices, store price factors |
| `js/format.js` | Peso, quantity and unit formatting |
| `js/export.js` | Builds the .xlsx and .docx files in the browser |
| `js/photos.js`, `credits.html` | Photo sources and credits |
| `css/styles.css` | All styles and themes |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline support and app install |
| `js/config.js` | Google sign-in client ID |

## Run it locally

Any static file server works. It needs to be served over HTTP, not opened as a file, because it uses JavaScript modules and a service worker:

```sh
npx serve .
```

Then open the address it prints. Run `npx vercel dev` instead to match the Vercel setup exactly.

## Turning on Google sign-in

1. Create an OAuth client of type **Web application** in Google Cloud (APIs & Services > Credentials).
2. Add the site's address as an authorized JavaScript origin.
3. Put the client ID in `js/config.js`:

   ```js
   export const GOOGLE_CLIENT_ID = 'your-id.apps.googleusercontent.com';
   ```

The client ID is public, not a secret. While it's empty, the login page offers guest access only.

## Notes

- Prices are estimates for planning, not live store prices. The **My prices** page is there for real prices.
- Dish photos are from Wikimedia Commons. Their authors and licenses are listed in `credits.html`.
- After changing files that the app caches, update the `CACHE` name in `sw.js` so returning visitors get the new version.
