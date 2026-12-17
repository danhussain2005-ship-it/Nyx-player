# Nyx

A private, installable web music player. Import your own songs, build playlists, and pick up where you left off on any device.

Built with plain HTML, CSS and JavaScript. No frameworks. Supabase handles optional cloud sync.

**Live demo:** _coming soon_

## Why I built it

I wanted a quiet, good-looking player for my own music library, without ads, algorithms or subscriptions. I also wanted to learn how real web apps work by building one from scratch: audio, storage, routing, offline support and sync.

## Features

- Play your own MP3, WAV, FLAC and M4A files
- Import single files, whole folders, or drag and drop
- Reads title, artist, album and cover art from the files
- Queue with reorder and remove
- Playlists and favourites
- Search across songs, albums and artists
- Remembers the last song and position
- Lock-screen and media-key controls
- Installable on your phone (PWA)
- Cloud sync across devices with Supabase (optional)

## Roadmap

- [ ] Page skeleton and project setup
- [ ] Glass dark theme
- [ ] Audio playback engine
- [ ] Import songs and store them in the browser (IndexedDB)
- [ ] Library view
- [ ] Queue
- [ ] Search
- [ ] Playlists and favourites
- [ ] Settings
- [ ] Installable PWA
- [ ] Supabase sync
- [ ] Album and artist detail pages

## Tech stack

| Area | Choice |
| --- | --- |
| Markup, styling, logic | HTML, CSS, JavaScript |
| Song storage | IndexedDB |
| Settings storage | localStorage |
| Metadata and cover art | jsmediatags |
| Accounts and sync | Supabase (Auth, Postgres, Storage) |
| Offline and install | Service worker and web manifest |

## Getting started

```bash
git clone https://github.com/YOUR-USERNAME/nyx.git
cd nyx
python -m http.server 8000
```

Open `http://localhost:8000`. Use a local server rather than opening `index.html` directly, because the service worker and install option need `http://localhost` or HTTPS.

## Enabling cloud sync (optional)

1. Create a project at [supabase.com](https://supabase.com).
2. Run the SQL from `supabase-setup.sql` in the SQL Editor.
3. Put your project URL and anon key in `config.js`.
4. Open Settings in nyx, create an account, and choose Sync now.

The anon key is designed to be public. Row-level security rules ensure each user can only read their own songs.

## Project structure

```
nyx/
├── index.html      # page shell
├── style.css       # theme and layout
├── app.js          # player, library, views
├── sync.js         # Supabase sync
├── sw.js           # service worker
├── manifest.webmanifest
├── supabase-setup.sql
└── README.md
```

## Design

Near-black background, translucent glass panels, a soft lavender-blue accent, serif titles and quiet sans-serif labels. Designed in Google Stitch, then built by hand.

## Limits

- Songs are stored in the browser, so clearing site data removes them unless sync is on.
- Supabase's free tier allows 1 GB of storage and 50 MB per file.
- Gapless playback and loudness normalization are not supported by browsers reliably, so they are left out.

## Author

Built by Dan, a B.Tech CSE student at Siliguri Institute of Technology.

## License

MIT
