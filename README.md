# Bol Bazaar (बोल बाज़ार)

Learn an Indian language by shopping in a 3D bazaar. Walk up to a stall, speak, and the shopkeeper answers out loud.

Built for the Sarvam Year-End Hackathon, in the **Learn a New Skill** track.

## What you can do

- **Order chai** from Raju, **ask prices and bargain** with Lakshmi, and **find a red saree** at Imran's shop.
- Speak or type in the language you're learning, your own language, or a mix.
- See each reply in its own script, in Latin letters and in your language.
- Hear how a local would say your line, slowly.
- Earn XP, coins and stamps in your Language Passport. Three missions open the rooftop.

**Languages:** Hindi, Kannada, Tamil, Telugu, Bengali, Marathi, Malayalam, Gujarati, Punjabi, Odia and English. Any one can be the language you know or the one you're learning.

## Sarvam products used

| Product | What it does here | Code |
|---|---|---|
| Saaras v4 (speech to text) | Hears you, including mixed languages | `src/lib/sarvam/speech.ts` |
| Sarvam 105B (chat, strict JSON) | Plays the shopkeeper, and separately coaches your language | `src/lib/sarvam/llm.ts` |
| Sarvam Prism (decisions) | Judges whether your words really attempted a mission | `src/lib/sarvam/prism.ts` |
| Bulbul v3 (text to speech) | Gives each shopkeeper their own voice | `src/lib/sarvam/tts.ts` |
| Mayura v1 (translation) | Translates a word when you tap it | `src/lib/sarvam/language.ts` |

### How one turn works

1. Saaras turns your speech into text.
2. Three calls run at once. Sarvam 105B replies as the shopkeeper, and a second 105B call coaches how you said it. Prism decides how likely it is that you attempted the mission.
3. The server checks both answers: the right script, the right prices, no deal below the shop's lowest price. If a check fails, it asks once more.
4. The game decides if you earned the mission, using Prism's answer, the item and the price. It also needs a quote from your own words, so chatting about the weather never earns a chai.
5. Bulbul speaks the reply.

## Run it

You need Node 20.9 or newer.

```bash
npm install
cp .env.example .env   # then add your key from platform.sarvam.ai
npm run dev            # http://localhost:3400
```

For a production copy, run `npm run build`, then `npm start`.

| Setting | Needed | Default |
|---|---|---|
| `SARVAM_API_KEY` | For live conversations | none |
| `VISITOR_CALLS_PER_HOUR` | No | 240 |
| `TOTAL_CALLS_PER_DAY` | No | 6000 |

The key is only read on the server.

**Demo mode:** with no key, the chai stall runs a short scripted chat in Hindi or Kannada. It is always labelled "Demo mode", has no voices, and you type instead of speaking.

## Controls

| | Computer | Phone |
|---|---|---|
| Walk | W A S D or arrow keys, Shift to run | Round pad |
| Look | Drag | Drag |
| Zoom | Scroll | Pinch |
| Talk | E | Tap the button |
| Leave | Esc | Leave |

## How it's built

Next.js, React Three Fiber, Zustand, Zod and Tailwind. The street, shops, people, textures and sounds are all made in code, so there are no model or audio files to download.

- `src/lib/world/` builds the street and people
- `src/components/game/` runs the 3D scene, player and camera
- `src/components/interface/` holds the panels
- `src/lib/game/` holds missions and the rules for earning them
- `src/app/api/` holds the four server routes

## Limits

- Progress is saved in your browser only.
- Call limits are counted in the server's memory. They reset on restart and aren't shared between servers.
- A recording can be up to 25 seconds.
- The language coach is AI and can be wrong.

See [CREDITS.md](CREDITS.md) for fonts and libraries.
