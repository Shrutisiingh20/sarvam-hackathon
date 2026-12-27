# Bol Bazaar (बोल बाज़ार)

**Don't study a language. Bargain in it.**

Bol Bazaar is a 3D Indian market where you learn by talking to the shopkeepers. Walk up to a stall, speak, and get answered out loud, in 10 Indian languages and English.

**[Play it live](https://bol-bazaar-nine.vercel.app)**. It runs in the browser, with nothing to install. Or **[watch the demo (2:43)](https://youtu.be/fRre7MrJ-Ok)**.

![Bargaining with Lakshmi for vegetables in Kannada](docs/bargain.jpg)

| Walk in | Remember your words | Reach the festival |
|---|---|---|
| ![The lane seen from the gate](docs/lane.jpg) | ![Raju asks how to say sugar in Kannada](docs/remember.jpg) | ![The rooftop at night with lanterns](docs/rooftop.jpg) |

Built for the Sarvam Year-End Hackathon, in the **Learn a New Skill** track, for anyone whose New Year resolution is to finally speak the language of the place they live.

## The demo

The [demo video](https://youtu.be/fRre7MrJ-Ok) is played by voice: every line the player says is spoken, never typed or picked from the suggestions. It moves through five languages:

| Language | Who | What happens | Sarvam |
|---|---|---|---|
| Hindi | A scooter in the lane | Stop at it and hear its name | Bulbul |
| Hindi | Raju, chai | Order a chai, hear the local way slowly, tap a word, hear the line in your own voice | Saaras v4, Dictate, 105B, Prism, Bulbul v4 Flash, Mayura, voice cloning |
| Marathi | Dadu | Ask how he is, and help a neighbour | 105B, Prism, Bulbul v4 Flash |
| Kannada | Lakshmi, vegetables | Ask the price, bargain, then show a photo of a handwritten list | Saaras v4, 105B, Prism, Bulbul v4 Flash, Document AI |
| Bengali | Imran, cloth | Ask for a red saree | Saaras v4, 105B, Prism, Bulbul v3 |

It ends with the language passport, the wordbook, and the festival night on the rooftop.

The player's lines were made with a Bulbul voice and fed into the microphone. Everything after that is the live game: Saaras really hears them, and every reply is a real Sarvam call.

## What you can do

- **Talk to 14 people.** Order chai, bargain for vegetables, find a red saree, or help a lost traveller.
- **Speak your way.** Use the language you're learning, your own, or a mix. Your words appear as you speak.
- **Never get stuck.** Each reply comes with things you could say next.
- **Sound local.** Hear how a local would say your line, in their voice or, if you allow it, in your own.
- **Remember it.** New words go into your wordbook. When you come back, people ask you for them, and each word you remember returns after a longer gap.
- **Make friends.** Become a regular, then a friend, then family. People remember what you tell them.
- **Follow the story** to the rooftop on festival night. You can also show Lakshmi a photo of your shopping list.

**Languages:** Hindi, Kannada, Tamil, Telugu, Bengali, Marathi, Malayalam, Gujarati, Punjabi, Odia and English. Any one can be the language you know or the one you're learning.

## Sarvam products used

| Product | What it does here | Code |
|---|---|---|
| Saaras v4 (speech to text) | Hears you, including mixed languages | `src/lib/sarvam/speech.ts` |
| Sarvam 105B (chat, strict JSON) | Plays the shopkeeper, and separately coaches your language | `src/lib/sarvam/llm.ts` |
| Sarvam Prism (decisions) | Judges whether your words really attempted a mission | `src/lib/sarvam/prism.ts` |
| Saaras Dictate | Shows your words while you're still speaking | `src/lib/sarvam/speech.ts` |
| Bulbul v3 and v4 Flash (text to speech) | Gives each person their own voice and way of speaking | `src/lib/sarvam/tts.ts` |
| Mayura v1 (translation) | Translates a word when you tap it | `src/lib/sarvam/language.ts` |
| Voice cloning | Says the corrected line in your own voice, only if you allow it | `src/lib/sarvam/clone.ts` |
| Document AI | Reads your shopping list from a photo | `src/lib/sarvam/list.ts` |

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
| `VISITOR_CALLS_PER_HOUR` | No | 480 |
| `TOTAL_CALLS_PER_DAY` | No | 6000 |
| `VOICE_AGENT_KEY`, `VOICE_AGENT_ORG`, `VOICE_AGENT_WORKSPACE`, `VOICE_AGENT_ID` | For the auto driver | none |
| `RIDES_PER_DAY` | No | 150 |

The keys are only read on the server.

**The auto driver:** Munna is a Sarvam Voice Agent you talk to hands-free. Tell him where to go and he drops you there. He only appears once you've made his agent, which [docs/munna.md](docs/munna.md) explains.

**Demo mode:** if Sarvam can't be reached because there's no key or no credit, the whole story can still be played in all 11 languages with short scripted chats. It is always labelled "Demo mode". It uses your browser's own voice where it has one, and you tap or type instead of speaking.

## Controls

| | Computer | Phone |
|---|---|---|
| Walk | W A S D or arrow keys, Shift to run | Round pad |
| Look | Drag | Drag |
| Zoom | Scroll | Pinch |
| Talk, look at something, take the stairs | E | Tap the button |
| Leave | Esc | Leave |

## How it's built

Next.js, React Three Fiber, Zustand, Zod and Tailwind. The street, shops, people, textures and sounds are all made in code, so there are no model or audio files to download.

- `src/lib/world/` builds the street and people
- `src/components/game/` runs the 3D scene, player and camera
- `src/components/interface/` holds the panels
- `src/lib/game/` holds missions, the rules for earning them, and when each word comes back
- `src/app/api/` holds the server routes
- `src/data/` holds the people, stock, events and scripted chats

## Limits

- Progress is saved in your browser only.
- Call limits are counted in the server's memory. They reset on restart and aren't shared between servers.
- The object names and scripted chats have not been checked by native speakers yet.
- A recording can be up to 25 seconds.
- The language coach is AI and can be wrong.

See [CREDITS.md](CREDITS.md) for fonts and libraries.
