# Sticker calendar + Food Fight

A fitness habit app for the Sarvam Year-End Hackathon (Hit the Gym track).

- **Calendar:** snap a photo of your workout. It is cut into a sticker, stamped with the time and stuck on the day. A day ends at 4 am, so a midnight session counts for the evening before.
- **Map:** stickers whose photo matches the activity unlock new stops.
- **Food Fight:** scan a snack's label and question it out loud for three rounds. Two confessions win.

## Sarvam products used

| Product | Used for | Code |
|---|---|---|
| Document AI | Reading the packet label | `api/scan.js` |
| Saaras v4 | Hearing you, in any supported language | `api/listen.js` |
| Sarvam 105B | Playing the snack, filling in forms from speech | `api/fight.js`, `api/understand.js` |
| Bulbul v4 Flash | The snacks' and ringmaster's voices | `api/fight.js`, `scripts/ringmaster.js` |
| Token Factory (Gemma 4) | Checking a photo matches the activity | `api/check-photo.js` |

A snack's confessions are built from its label in `api/_secrets.js`, not written by the model.

## Run it

You need Node.js 20 or later and a Sarvam API key. There is nothing to install.

1. Create a file named `.env` containing `SARVAM_API_KEY=your-key`
2. Run `npm run dev`
3. Open http://localhost:8000

`npm run voices` records the ringmaster's lines again.

## Good to know

- Stickers, goals and fight records are saved in your browser only.
- Photos you check or scan, and voice recordings, are sent to Sarvam. The sticker cut-out happens in your browser, using [MediaPipe](https://github.com/google-ai-edge/mediapipe).
- `DAILY_CREDITS` (150) and `VISITOR_CREDITS` (40) limit estimated spending. They are counted in the server's memory, so treat them as a brake, not a guarantee.
- Labels for the three ready-made snacks come from [Open Food Facts](https://world.openfoodfacts.org) under the ODbL.
- This is a game, not nutrition advice.
