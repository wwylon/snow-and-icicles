<p align="center"><img src="docs/assets/logo.png" width="96" alt=""></p>

<h1 align="center">Snow and Icicles</h1>

<p align="center"><b>Snow that piles up on your web page.</b><br>
Flakes settle on your buttons and cards, icicles grow under them, and visitors can dig, throw snowballs and break the icicles.<br>
One script tag · about 41 KB gzipped · no dependencies · free (MIT)</p>

<p align="center"><a href="https://snow-and-icicles.com"><img src="docs/assets/demo.gif" width="720" alt="Snow piling up on a web page's heading and buttons, icicles under them"></a></p>

## Try it, then add it

| | |
|---|---|
| 👀 **See it** | [snow-and-icicles.com](https://snow-and-icicles.com): pick the weather and copy your line of code |
| 🌐 **Your website** | Paste one line before `</body>` (below) |
| 🧩 **WordPress, Shopify, Wix, Squarespace, Webflow** | The same line in the footer code box, step by step: [WordPress](https://snow-and-icicles.com/wordpress/) · [Shopify](https://snow-and-icicles.com/shopify/) · [Wix](https://snow-and-icicles.com/wix/) · [others](https://snow-and-icicles.com/squarespace-webflow-and-others/) |
| ⚛️ **React, Vue, Svelte** | `npm i snow-and-icicles` ([how](https://snow-and-icicles.com/react-vue-svelte/)) |
| 🧭 **Any website, just for you** | The Chrome and Edge extension: [how to install](https://snow-and-icicles.com/chrome/) |

## Add it

```html
<script src="https://cdn.jsdelivr.net/gh/wwylon/snow-and-icicles@0.5/dist/snow.min.js" data-snow></script>
```

That's all. Change it with attributes:

```html
<script src="https://cdn.jsdelivr.net/gh/wwylon/snow-and-icicles@0.5/dist/snow.min.js"
        data-snow data-snow-preset="gentle" data-snow-toggle="true"
        data-snow-from="12-01" data-snow-to="01-06"></script>
```

This one falls gently, gives visitors a ❄ button to switch it off, and only snows from 1 December to 6 January, so you can leave it in all year.

## What can fall

❄️ snow: `gentle`, `powder`, `wet`, `blizzard` · 🌧️ rain: `drizzle`, `rain`, `storm` (with thunder), `sleet` ·
🎉 `confetti` · 🍂 `leaves` · 🌸 `petals` · 💗 `hearts` · 🕷️ `spiders` · 📅 `data-snow-season="auto"` picks by the date

## What visitors can do

- **Dig** through a pile with the mouse or a finger, **pack a snowball** and throw it.
- **Break the icicles** with a swipe or a click.
- **Double-click** and someone outside throws a snowball at the window.
- **Shake the phone** and the snow tumbles off everything; **tilt it** and the snow slides.
- Build a **snowman** on the drift at the bottom.

## Safe on your site

No cookies, no tracking, nothing sent anywhere. Buttons, links and text stay usable: the snow never blocks a click.
It pauses in background tabs, slows down on weak devices, and stays calm for people who prefer reduced motion.

## Control it from code

```js
Snow.set({ preset: 'blizzard', glass: 'frost' }); // live; the snow already lying stays
Snow.gust(5, -1);  Snow.hitWindow();  Snow.shake();  Snow.stop();  Snow.destroy();
```

**[Every option and method →](docs/OPTIONS.md)**

## License

MIT · made by [wwylon.com](https://wwylon.com)
