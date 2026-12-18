# Adding the snow to a site builder

Every site builder below lets you paste a small piece of code that runs on every page. Paste this one:

```html
<script src="https://cdn.jsdelivr.net/gh/wwylon/snow-and-icicles@0.6/dist/snow.min.js"
        data-snow data-snow-preset="gentle" data-snow-toggle="true"
        data-snow-from="12-01" data-snow-to="01-06"></script>
```

- `data-snow-from` / `data-snow-to`: the snow shows only between 1 December and 6 January each year, so you can leave the code in all year.
- `data-snow-toggle`: adds a small ❄ button visitors can use to switch the snow off.
- Any other option works the same way: `data-snow-` plus the option name with dashes, for example `data-snow-glass="frost"` or `data-snow-weather="rain"`.

Menu names change from time to time, and some builders only allow custom code on paid plans. The steps below were right in December 2026. Snow and Icicles is not affiliated with any of these companies.

| Builder | Where to paste it |
|---|---|
| **WordPress** | Use a header-and-footer code plugin (for example WPCode) and paste it into the **Footer** box. With a child theme, you can put it just before `</body>` in `footer.php` instead. |
| **Shopify** | Online Store → Themes → ⋯ → **Edit code** → `layout/theme.liquid`, just before `</body>`. |
| **Webflow** | Site settings → **Custom code** → **Footer code**, then publish. |
| **Squarespace** | Settings → Developer tools → **Code injection** → **Footer**. |
| **Wix** | Settings → **Custom code** → Add custom code → place it in **Body – end**, on all pages. |
| **Ghost** | Settings → **Code injection** → **Site footer**. |
| **Carrd** | Add an **Embed** element, set its type to Code and its position to "Body end", and paste the snippet. |
| **Plain HTML** | Just before `</body>` on each page, or in a shared footer template. |

## If the snow doesn't appear

- **Check the date.** Outside the `from` / `to` dates nothing appears; remove those two attributes to test.
- **Content-Security-Policy.** If your site sends a CSP header, allow `https://cdn.jsdelivr.net` in `script-src`. Alternatively, download `snow.min.js` and host it yourself.
- **Preview mode.** Some builders don't run custom code in the editor or preview. Check the published site.
