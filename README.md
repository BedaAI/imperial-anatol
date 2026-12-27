# Imperial Anatol

The government website of Imperial Anatol, a fictional Minecraft nation.

## Put it online

You need a free Cloudflare account.

1. In the [Cloudflare dashboard](https://dash.cloudflare.com), open **Workers & Pages**, create an application and import this GitHub repository.
2. Keep the project name `imperial-anatol`. Leave the build command empty and set the deploy command to `npx wrangler deploy`.
3. Deploy. The site gets a free `workers.dev` address.
4. In the project's **Settings**, under **Variables and Secrets**, add a **Secret** named `ADMIN_PASSWORD` with a password of at least 12 characters. Never put the password in this repository, because anyone can read it.
5. Open the site, go to **Staff sign-in** at the bottom, and sign in.

Every push to `main` then updates the site. Content edited on the site is stored separately and is not overwritten.

## Edit the site

Everything is edited from **Staff sign-in**: news, leaders, ranks, constitution, nations, the archive, pictures and the map.

To add the real city map:

1. Upload the exported PNG under **Map**. This removes the sample plots.
2. Enter the X and Z of the image's top-left corner, and how many blocks each pixel covers.
3. Draw each plot, then fill in its name, type and owner. New plots stay hidden from visitors until you untick **Hide from visitors**.

If **Show coordinates to visitors** is off, the site does not send real coordinates to visitors at all.

## Work on the code

```bash
npm install
npm run dev    # needs a .dev.vars file containing ADMIN_PASSWORD=...
npm test
```

| Path | What it is |
|---|---|
| `public/` | The pages, styles, fonts and pictures |
| `public/data/seed.json` | Starting content, written by `tools/seed.py` |
| `src/worker.js` | Sign-in, saving and image storage |
| `tools/make_art.py` | Draws the skyline, tiles and sample map |

## Credits

[Leaflet](https://leafletjs.com) (BSD 2-Clause), [flag-icons](https://github.com/lipis/flag-icons) (MIT), the Alegreya and Metamorphous fonts (SIL Open Font License), and player faces from [mc-heads.net](https://mc-heads.net). Not affiliated with Mojang or Microsoft.
