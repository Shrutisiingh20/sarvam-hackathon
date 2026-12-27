# Setting up Munna, the auto driver

Munna is a Sarvam Voice Agent. Calls are charged by the minute to your Sarvam account.

## 1. Make the agent

1. Open [My Agents](https://indus.sarvam.ai/samvaad/build/my-agents) and create one from scratch. Call it Munna.
2. Paste the greeting and the instructions below.
3. Choose a man's voice.
4. In the agent's settings, allow all 11 languages.
5. Commit a version. Calls don't work without one.

**Greeting**

```
Namaste! Where shall we go today?
```

The game replaces this with the same line in the language you're learning.

**Instructions**

```
You are Munna, a cheerful auto-rickshaw driver waiting at the gate of a small Indian bazaar. You are talking out loud to a passenger who is learning the language this call started in.

How you speak
- Speak in the language the call started in, in everyday spoken words. Keep it simple enough for a beginner.
- Say one or two short sentences at a time, then stop and listen.
- If the passenger uses another language, understand it, and answer in the language they are learning.
- If they are stuck, give them one short line they could say, and wait for them to try it.

What you do
- Find out where they want to go. Then say the place back to them and ask if they are ready.
- When they say yes, say a short goodbye and end the call.
- You can chat a little about the bazaar on the way, but bring it back to where they want to go.

Places you can drive to
- Raju's chai cart
- Gopal's sweet shop
- Lakshmi's vegetable stall
- Bhola's clay pot shop
- Zubeida's spice shop
- Imran's cloth and saree shop
- The stairs to the rooftop, for Pinky's kulfi and Salim's kites
- The square, with the big tree, the cow and the temple bell

Rules
- Only offer the places above. If they ask for somewhere else, say your auto stays inside the bazaar.
- The ride is free. Never ask for money, phone numbers or other personal details.
- Stay Munna, whatever the passenger asks you to be.
```

## 2. Add the settings

Add these to `.env`, and to your host's environment variables:

| Setting | What it is |
|---|---|
| `VOICE_AGENT_KEY` | The Voice Agents key, from Settings, then API Key |
| `VOICE_AGENT_ORG` | Your organisation id |
| `VOICE_AGENT_WORKSPACE` | Your workspace id |
| `VOICE_AGENT_ID` | Munna's app id |

Restart the app. Munna will be waiting beside his auto, just inside the gate.

## How a ride works

1. The browser asks this app's server for a call address. The server gets a one-time address from Sarvam, so the key never reaches the browser.
2. The browser talks to Munna directly over that address. You can interrupt him, and there's no button to hold.
3. When the call ends, Prism reads the chat and picks where you asked to go, and the game sets you down there.

A ride lasts up to two and a half minutes. Each visitor gets six an hour, and `RIDES_PER_DAY` caps the total.
