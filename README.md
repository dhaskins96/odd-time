# Odd Time

Learn to hear, feel and write progressions in 22 time signatures: 4/4 to 15/4 and 5/8 to 15/8.
Made for a keyboard player who plays by ear. Every meter has three tabs:

- **Hear**: a groove with piano, drums, bass and a voice counting the groups, plus real songs in that meter (Spotify).
- **Feel**: play along on the group starts, with two hands, then with chords. Each hit shows on, early or late.
- **Write**: put chords (as numbers in a key, like `6m9 · Fm9`) on beats, hear them over the groove, save them.

Works with a MIDI keyboard where the browser has Web MIDI, and without one (on-screen pads, or the F and J keys).
Saved progressions stay on the device; "My progressions" can copy them out as text and restore them.

## Run it locally

No build step. Serve the folder and open it:

```sh
python3 -m http.server 8080   # then open http://localhost:8080
npm test                      # unit tests (node:test)
npm run e2e                   # browser smoke test (Playwright + Chromium)
```

`BASE_URL=https://example.github.io/odd-time/ npm run e2e` runs the smoke test against a live copy.

## Layout

- `js/meters.js`, `count.js`, `theory.js`, `progression.js`, `groove.js`: the music: meters and groupings, counting, chord numbers and voicings, grooves.
- `js/clock.js`, `judge.js`: the audio-clock scheduler and hit timing.
- `js/audio/`: Web Audio engine, sampled piano and drums, synth bass, count voice, the player.
- `js/input.js`: one input model for MIDI, pads and keys.
- `js/ui/`: home, meter frame, Hear, Feel, Write, My progressions.
- `js/songs.js`: song examples; each meter claim is backed by two sources listed next to it.

Sample credits are in [CREDITS.md](CREDITS.md).
