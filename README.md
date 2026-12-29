# Imperial Anatol

The government website of Imperial Anatol, a fictional Minecraft nation.

## Put it online

You need a free Cloudflare account.

1. In the [Cloudflare dashboard](https://dash.cloudflare.com), open **Workers & Pages**, select **Create application**, then **GitHub**, and pick this repository.
2. Keep the project name `imperial-anatol`. Leave the build command empty and keep the deploy command `npx wrangler deploy`.
3. Select **Deploy** and wait for the build to succeed. The site gets a free `workers.dev` address.
4. Reload the dashboard page. In the project's **Settings**, under **Variables and Secrets**, add `ADMIN_PASSWORD` for **Production** with **Secret** ticked. Use at least 12 characters. Never put the password in this repository, because anyone can read it.
5. Open the site, go to **Staff sign-in** at the bottom, and sign in.

If Cloudflare says the new version "does not export class 'Archive'", it is working from an old version of the project. Run the latest build again under **Deployments**, reload the page and add the password again. Do not add a delete-class migration: it would erase all saved content.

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
| `public/js/scene.js` | Everything that moves: the skyline, flags and walking figures |
| `tools/make_art.py` | Draws the still skyline, tiles and sample map |
| `tools/make_art2.py` | Draws the buildings, rooms, frames and seals |
| `tools/make_layers.py` | Draws the moving skyline's layers and the top of the tower |

## Credits

[Leaflet](https://leafletjs.com) (BSD 2-Clause), [flag-icons](https://github.com/lipis/flag-icons) (MIT), the Alegreya and Metamorphous fonts (SIL Open Font License), and player faces from [mc-heads.net](https://mc-heads.net). Not affiliated with Mojang or Microsoft.
