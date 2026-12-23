# Nyx

A private, installable web music player. Import your own songs, build playlists and keep them in step across your devices.

Built with plain HTML, CSS and JavaScript. No framework and no build step.

**Live demo:** [nyx-player-red.vercel.app](https://nyx-player-red.vercel.app)

## My personal library

Nyx is also my own music player. My song library and playlists are stored in my private cloud account, which only I can open by signing in with my email and password.

Visitors can still use the full player: import your own audio files and they stay in your browser. My songs are not included in this repository or visible to you.

## Features

- Spinning vinyl with a tonearm, drag to scrub
- Space-themed background and optional RGB lighting
- Play, pause, seek, shuffle, repeat and volume (volume slider on desktop)
- Reads title, artist, album and cover art from your files
- Library, queue, playlists and search with recent searches
- Remembers the last song and position
- Lock-screen and media-key controls
- Installable on phones and desktops, with offline playback
- Optional cloud sync with Supabase

## Tech stack

| Area | Choice |
| --- | --- |
| Interface and logic | HTML, CSS, JavaScript |
| Song storage on the device | IndexedDB |
| Settings and playlists on the device | localStorage |
| Tags and cover art | jsmediatags |
| Accounts and sync | Supabase (Auth, Postgres, Storage) |
| Offline and install | Service worker and web manifest |

## Run it locally

```bash
git clone https://github.com/danhussain2005-ship-it/Nyx-player.git
cd Nyx-player
python -m http.server 8000
```

Open `http://localhost:8000`. Opening `index.html` directly will not work for install or offline use.

## Use your own cloud sync

1. Create a project at [supabase.com](https://supabase.com).
2. Create the `songs` and `nyx_state` tables and a private `music` storage bucket, each with Row Level Security so users can only reach their own data.
3. Put your project URL and publishable key in `config.js`.
4. Open Settings in Nyx, create your account and sign in.
5. In Supabase, turn off new sign-ups if the library is only for you.

The publishable key is designed to be public. Never commit a secret or `service_role` key.

## Project structure

```
index.html             page shell
style.css              theme, vinyl and responsive layout
app.js                 player, library, screens and sync
config.js              Supabase URL and publishable key
sw.js                  offline cache
manifest.webmanifest   install details
assets/                icons and images
```

## Limits

- Songs live in browser storage, so clearing site data removes them unless they are synced.
- Supabase's free plan limits total storage and the size of each file.
- When two devices change playlists at the same time, the most recent change wins.

## Author

Dan, B.Tech CSE student at Siliguri Institute of Technology.
[GitHub](https://github.com/danhussain2005-ship-it)

## License

MIT
