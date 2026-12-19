<p align="center"><img src="docs/hero.png" alt="Signage Player editor and a screen showing a hotel welcome slide" width="100%"></p>

<h1 align="center">Free Signage Player</h1>

<p align="center">Turn any browser, smart TV or mini PC into a digital signage screen.<br>No account, no server, no install.</p>

<p align="center">
  <a href="https://neurixone.github.io/signage-player/editor.html"><b>Create a playlist</b></a> ·
  <a href="https://neurixone.github.io/signage-player/"><b>Watch the demo</b></a> ·
  <a href="LICENSE">MIT License</a> ·
  <a href="https://neurixone.com">Made by NeurixOne</a>
</p>

---

## How it works

1. Open the [playlist editor](https://neurixone.github.io/signage-player/editor.html) and add images, videos or web pages by their https address.
2. Set how long each item shows, and optionally which days and hours it plays.
3. Copy the **screen link** and open it on the screen. Click once to go full screen.

The whole playlist travels inside the link, so the player needs no server or sign-in. To change what a screen shows, update the playlist and open the new link on the screen.

## Features

- Images, muted videos and web pages in a loop
- Fade or cut transitions
- Schedule each item by day of the week and time of day (the screen's local time)
- Landscape, portrait and upside-down screens
- Fill the screen or fit the whole picture. Pictures are never stretched
- Keeps the screen awake where the browser allows it
- Keeps showing cached images if the internet connection drops

## Hosting your own playlist file

Instead of a link with the playlist inside, you can host a JSON file and point the player at it:

```
https://neurixone.github.io/signage-player/player.html?src=https://example.com/lobby.json
```

The player reads the file each time it starts. The editor's **Download playlist file** button gives you the right format:

```json
{
  "v": 1,
  "name": "Lobby",
  "rotate": 0,
  "transition": "fade",
  "items": [
    { "type": "image", "url": "https://example.com/welcome.jpg", "duration": 10, "fit": "cover" },
    { "type": "video", "url": "https://example.com/promo.mp4", "fit": "cover" },
    { "type": "web", "url": "https://example.com/menu", "duration": 20, "from": "11:00", "to": "21:00", "days": [1, 2, 3, 4, 5] }
  ]
}
```

| Field | Meaning |
|---|---|
| `type` | `image`, `video` or `web` |
| `duration` | Seconds on screen (2 to 3600). Videos play to the end |
| `fit` | `cover` fills the screen, `contain` shows the whole picture |
| `days` | Optional. 0 is Sunday, 6 is Saturday |
| `from`, `to` | Optional. 24 hour `HH:MM`. Overnight ranges such as 22:00 to 02:00 work |
| `rotate` | 0, 90, 180 or 270 |

The file must be served with CORS enabled so the player can read it.

## Run it yourself

Plain HTML and JavaScript. Serve the folder with any static web server:

```bash
npx serve .
```

## Need to manage many screens?

[Neurix Cast](https://neurixone.com) pairs any screen with a code and lets you update every screen remotely from your phone, with templates, schedules, emergency messages and live data.

## License

[MIT](LICENSE), Copyright (c) 2026 Neurixmedia LLC. Sample slides are fictional.
