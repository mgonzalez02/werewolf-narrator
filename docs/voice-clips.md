# Narrator Voice Clips

The narrator plays pre-generated audio clips. The browser's voice is used only when a clip is missing, or when the host picks **Device voice** on the Host page. Each language needs **47 clips**:

| Language | Clip list | Spreadsheet | Save clips to |
|---|---|---|---|
| English | [clips-en.md](clips-en.md) | [`audio/en/clips.csv`](../audio/en/clips.csv) | `audio/en/` |
| Spanish (Latin America) | [clips-es.md](clips-es.md) | [`audio/es/clips.csv`](../audio/es/clips.csv) | `audio/es/` |

The file names are the same in both languages (for example `audio/en/dawn.mp3` and `audio/es/dawn.mp3`). Only the text differs.

All spoken text is kept in [`js/narration.js`](../js/narration.js). If you change a line there, run `python3 tools/export_clips.py` to update the lists above, then generate that clip again.

## Tools for generating clips

Prices and free tiers change often, so check each site before you commit.

### Hosted tools (web interface; type the line and download the MP3)

| Tool | Why use it | Things to know |
|---|---|---|
| **ElevenLabs** | Very natural, expressive voices. A large library of voices made by its users (search "narrator", "storyteller", "old man", "dark"). **Voice Design** creates a voice from a description, and you can also clone a voice from a recording. | Best all-round choice for this project. Has a free tier. Paid plans are needed for commercial use. |
| **Hume AI (Octave)** | Describe both the voice and how to act it in plain English, for example "a gravelly old village elder telling a ghost story by the fire." Strong emotional delivery. | Good if you want lots of mood and drama. |
| **OpenAI text-to-speech** (try voices at openai.fm) | A handful of fixed voices, plus a free-text "instructions" box that controls tone, pacing and accent. | Fewer voices to choose from, but easy to direct. |
| **Microsoft Azure AI Speech** (Speech Studio → Audio Content Creation) | Hundreds of neural voices with styles such as whispering or terrified, plus exact control over pauses and pitch. | Needs an Azure account. Its interface is more technical. |
| **Google Cloud Text-to-Speech** (Chirp 3 HD voices) | High-quality, consistent voices. | Needs a Google Cloud account. Works best through its API or the console. |
| **Amazon Polly** | Cheap and reliable. | Sounds flatter and less dramatic than the tools above. |
| **Murf.ai** / **WellSaid** | Studio-style editors aimed at voice-overs, with a timeline and per-word emphasis. | Polished, but usually paid. |

### Free tools that run on your Mac

| Tool | Why use it | Things to know |
|---|---|---|
| **macOS `say` command** | Already installed. Uses your Mac's voices, including any Premium voices you have downloaded. Example: `say -v "Daniel" -r 160 -o welcome.aiff "Welcome to the village…"` | Quality matches what you hear in the browser now. Good for a quick test of the full clip set. |
| **Kokoro** | Small open-source model with surprisingly good quality. Runs offline. | Needs Python. |
| **Chatterbox** (open source, from Resemble AI) | Voice cloning plus an "exaggeration" control for dramatic delivery. | Needs Python and is slower without a strong GPU. |
| **Piper** | Very fast. Offline. Many voices. | Sounds more robotic than the others. |

**Recommendation:** use ElevenLabs. Pick or design one voice and generate all 47 clips for a language in one session with the same settings, so the narrator sounds consistent throughout.

## Tips for good clips

- **One voice, one set of settings.** Don't change the voice, stability or style between clips.
- **Suggested voice direction** (for Voice Design, Hume or OpenAI instructions): *"A deep, calm, slightly ominous storyteller. Slow and deliberate, with short dramatic pauses. Quietly menacing at night, warmer at dawn."*
- **Count-off line** (`onenight-vote.mp3`): the pauses between "One… Two… Three…" matter. If a tool rushes them, write "One… … Two… … Three… … Point!" or use the tool's pause or break feature.
- **Endings** (`win-*.mp3`) can be more theatrical than the night instructions.
- **Short lines** like `ten-seconds.mp3` play over the timer, so keep them quick.
- **Format:** MP3 is fine. Trim long silence at the start and end. Try to keep the volume about the same across clips.
- Generate **every** line, including roles you don't plan to use, so any setup works. The browser voice only fills in for lines that have no clip.

## Spanish (Latin America) tips

- In ElevenLabs, filter the **Voice Library** by language *Spanish* and accent *Mexican* or *Latin American*. A native voice has a far more natural accent than an English voice speaking Spanish.
- With ElevenLabs, use one of its **multilingual** models so the Spanish pronunciation is correct.
- Azure and Google both offer Mexican Spanish (`es-MX`) and US Spanish (`es-US`) neural voices. For a neutral Latin American sound, pick one of those rather than a Spain (`es-ES`) voice.
- The script uses **ustedes** when talking to everyone ("Todos, cierren los ojos") and **tú** when talking to one role ("Vidente, abre los ojos"), which is natural in Latin America.
- Use the same voice for all 47 Spanish clips. It doesn't have to be the same voice as the English set.
- Suggested voice direction in Spanish: *"Narrador de voz grave y tranquila, un poco siniestra. Habla despacio, con pausas dramáticas, como si contara una historia de terror junto a la fogata."*
