# Werewolf Narrator

A static website for running in-person games of Werewolf: rules, role reference, and an automated narrator that reads the night script aloud and keeps the timers.

## Pages

- **index.html**: landing page.
- **rules.html**: how to play, win conditions, the One Night variant, and a filterable catalogue of every role.
- **host.html**: game setup (game style, role counts, number of nights, time limits, voice) and the live narrator.

## Running it

No build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

The narrator plays the recorded clips in `audio/<lang>/`. If a clip is missing or can't play, it reads that line with the browser's Web Speech API instead. You can also choose the device voice on the Host page. The device voice works in current Chrome, Edge, and Safari. In Firefox it depends on the voices installed on the system.

### In a container

The `Dockerfile` packages the site into a small nginx image (about 58 MB) that runs as a non-root user on port 8080:

```sh
docker build -t werewolf-narrator .
docker run --rm -p 8080:8080 werewolf-narrator
# then visit http://localhost:8080
```

Or, with Docker Compose (runs in the background, restarts automatically, read-only file system):

```sh
docker compose up -d --build
docker compose down        # to stop it
```

The image only contains the pages, `css/`, `js/` and the `audio/` clips. `docs/`, `tools/` and the clip lists are left out. The server settings are in `deploy/nginx.conf`:

- Pages, scripts and styles are revalidated on every visit, so a new deploy shows up right away.
- Audio clips are cached for 7 days.
- `/healthz` answers `ok` for health checks.

Rebuild the image after changing any file.

Browsers only let a page keep the screen awake (so the host's phone doesn't lock mid-game) when it is served securely, so a public deployment should use **HTTPS** (put it behind your platform's load balancer or a reverse proxy such as Caddy or Traefik). `localhost` counts as secure for testing.

## Project layout

```
css/style.css   theme and layout
js/i18n.js      EN / ES switch in the nav bar, and the page text in each language
js/roles.js     role data: descriptions (English and Spanish), wake order, which lines each role uses
js/narration.js every spoken line in English and Spanish, plus in-game UI text
js/host.js      setup form, script builder, speech, timers, controls
js/common.js    forest silhouette and footer year
audio/<lang>/   narrator clips per language (see docs/voice-clips.md)
tools/          export_clips.py: builds the clip lists from narration.js
deploy/         nginx.conf used by the container image
Dockerfile      container image (see "In a container" above)
compose.yaml    Docker Compose setup for the image
```

## Languages and voice clips

The site is in English or Latin American Spanish. The **EN / ES** switch in the navigation bar changes every page and the narrator, and the choice is remembered. Page text is marked with `data-i18n` attributes. English comes from the HTML, and the other languages are in `js/i18n.js`.

The narrator's clips were generated with ElevenLabs (see [docs/voice-clips.md](docs/voice-clips.md)). After editing any line in `js/narration.js`, run `python3 tools/export_clips.py` to refresh the clip lists, then generate that clip again in both languages.

To add a role, add an entry to `ROLES` in `js/roles.js`, plus its Spanish name and text in `ROLE_TEXT`. Give it a `wake` order and `script` line IDs for each mode in which it wakes at night, add those lines (in both languages) to `js/narration.js`, and generate their clips. The Rules and Host pages pick it up automatically.
