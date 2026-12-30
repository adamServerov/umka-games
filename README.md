# Polyanka (Полянка)

Fourteen learning games for children aged 3–7, with Ulya the snail. Russian and English. No ads, no data collection.

**Want to publish it? Open [Publishing/README.md](Publishing/README.md).**

| Folder | What is inside |
|---|---|
| `download` | Your own Ultra version for testing: everything open |
| `src` | The app itself |
| `static` | Page, icons, pictures |
| `android` | Android project (Capacitor) |
| `Publishing` | Texts, pictures and guides for each platform |
| `tools` | Premium keys, icons, Android settings |
| `test` | Checks |

`app.config.json` holds your name, e-mail, prices and payment links.

```
npm ci            # once
npm test          # check the rules
npm run build     # make the web version in www
```

Three editions come from one code: `store` (free part + Premium by key), `play` (free part only, for Google Play, Huawei and Samsung) and `ultra` (your own test version).
