# Odd Time: a time-signature practice app for keyboard players (design)

Date: 2026-12-20 · Status: draft for approval

## Intent

One church keyboard player, by ear, ten years in, wants to **write chord progressions that feel good** in 22 meters:
4/4, 5/4, 6/4, 7/4, 8/4, 9/4, 10/4, 11/4, 12/4, 13/4, 14/4, 15/4, 5/8, 6/8, 7/8, 9/8, 10/8, 11/8, 12/8, 13/8, 14/8, 15/8.

"Being able to play a meter" = writing a progression in it that grooves, and keeping your place over it.
They quit earlier tools because:
- the interface was either toy-colorful or lifeless;
- a metronome is "a ticking time bomb on a blank canvas of sound," not part of the music;
- practice felt like practice, not making music (they cite Victor Wooten);
- videos contradicted each other and showed "watch me count" rather than "hear me play and count over what I'm playing."

It is primarily for the user themself. Used mostly on iPhone and iPad, on the go.

## Goals

1. **Hear** each meter in real music: real songs (Spotify) plus an in-app groove with a voice counting *over the music*.
2. **Feel** each meter: play or tap along to its groupings over a groove, with timing feedback.
3. **Write** progressions in each meter on a beat grid, hear them loop with drums, bass, piano and count voice, and save them.
4. Work with a MIDI keyboard when one is available; work fully without one.

## Non-goals

- Sheet-music notation anywhere.
- Accounts, cloud sync, sharing between devices (decided: each device keeps its own progressions).
- A native iOS app in this phase (see Approaches).
- Ear-training for chords, scales, or anything not about meter.

## Anti-goals (fails even if it "works")

- A bare click as the main time source. Time is always carried by a groove; a click may exist only as an optional layer.
- A lesson that feels like homework: every screen should be making sound you'd want to play over.
- Conflicting explanations: one counting system and one vocabulary across the whole app.
- A toy or a lifeless look (see Look).
- Song examples that are wrong about their meter.

## Constraints

- **iPhone/iPad Safari has no Web MIDI**, and every iOS browser uses Safari's engine. Plugged-in keyboards are only readable in Chrome/Edge on desktop/Android, or via the third-party iPad app "Web MIDI Browser" (old, status unconfirmed).
- iOS audio starts only after a tap; the app needs a "tap to start sound" moment and must survive the silent switch / backgrounding.
- **Spotify embeds** can't start at a timestamp, and play a 30-second preview unless the viewer is signed in to Spotify in that browser. Song start points of the odd-meter section are given as text ("the 7/8 part starts at 1:42").
- Static hosting only (no server). Storage is the device's browser storage, which iOS can clear for home-screen apps left unused for weeks: offer a "copy all progressions" backup as text.
- Must be usable one-handed on iPhone (390 px wide) and in iPad landscape.

## Approaches

**Platform** (chosen by the user: C)
- A. Web app only. Fast; keyboard on iPad depends on Web MIDI Browser.
- B. Native iPhone/iPad app (Swift + CoreMIDI). Keyboard reliable on iOS, but needs the user's Mac + Xcode for every build, and $99/yr or 7-day reinstalls.
- **C. Web app now, built so the keyboard-input part is swappable; wrap it later in a thin native shell (e.g. Capacitor + a MIDI plugin) only if Web MIDI Browser doesn't work.** Chosen: usable on the go immediately, native cost paid only if needed.

**Hosting** (my call, user did not object)
- Claude artifact: rejected. Its sandbox blocks Spotify embeds and other sites' iframes, and Web MIDI.
- **Own static site on GitHub Pages**, added to the home screen. Chosen: allows Spotify embeds, works in Web MIDI Browser, is the same code a native shell would wrap.

**Progression storage** (user decided): per device, no sync.

## What the user sees

### Home: the meter list
All 22 meters, each a card with its name and its default grouping drawn as colored blocks (7/8 = ▮▮ ▮▮ ▮▮▮). A **suggested path** runs easiest to hardest:
4/4 → 6/8, 12/8, 9/8 (groups of three) → 5/4, 5/8 → 7/8, 7/4 → 6/4, 8/4, 10/8 → 9/4, 10/4, 11/8, 11/4 → 12/4, 13/8, 13/4, 14/8, 14/4, 15/8, 15/4.
Any meter can be opened at any time. A meter is marked "visited" / "has a saved progression"; no scores, streaks or locks.

### Each meter has three tabs: Hear · Feel · Write

**Hear**
- 1–3 real songs as Spotify players, any genre; gospel/worship when a good one exists, never forced.
- Each player has an "Open in Spotify" button too (my call): in a home-screen web app the embed is likely to play only a 30-second preview, which may not be the odd-meter part; the Spotify app plays the whole song.
- Each song shows: title, artist, the grouping it uses (e.g. 2+2+3), tempo, and "whole song" or "this section only, starts at m:ss."
- Every song must be **verified** in at least two independent sources (or by ear against its known tempo). If a meter has no verifiable song, show "no solid example found" rather than a doubtful one. 13/4, 14/4, 15/4 and 14/8 are expected to be thin.
- **In-app demo**: a groove in the meter with drums, bass and piano playing a sample progression, and a voice counting over it. Toggle each layer. This is the "hear me play and count over it" example, and it is the same engine as Write.

**Feel**
Play-along over the groove, three steps per meter:
1. Tap (or play any note) on the **start of each group** (the colored, accented beats).
2. Left hand on group starts, right hand on every beat (two pads/keys, or two keyboard zones).
3. Play a chord on each group start while the progression loops.
Feedback is musical and immediate: each hit lights its beat green (on), amber (early/late, with which), or shows a "lost the 1" marker when a bar's first beat is missed. Tempo slider; start slow. A short summary after each run (e.g. "12 of 14 on time, you rush the 3-group"). No grades stored beyond "last run."

**Write** (the core; matches mockup C)
- Grouping selector (the meter's curated groupings, e.g. 7/8: 2+2+3 · 3+2+2 · 2+3+2). Changing it regroups the grid and changes the groove's accents, with the chords kept where they are.
- Beat grid: 1–4 bars (default 2) looping. Each beat cell shows its count; group-starts are larger and in their group's color. A sustain line shows how long each chord lasts.
- **Chords land only on beats** (each quarter in /4, each eighth in /8). No pushes or between-beat placement (user decided).
- Tap a beat to select it, then pick a chord. **Chords are shown as numbers with names**: "6m · Fm9". Picker shows the diatonic numbers (1, 2m, 3m, 4, 5, 6m), common church moves (4/5, 1/3, 2-5 shortcuts), and "More": 7, maj7, m7, 9, 11, 13, sus, add9, dim, slash chords, and borrowed chords (b7, b6, b3, 3 major, etc.).
- **With a keyboard connected: play a chord and it drops onto the selected beat** (detected as a chord symbol + number in the current key; the exact notes played are kept and used as the voicing).
- Key, tempo, bars, and layer toggles (Drums / Bass / Count, plus optional Click). Play loops.
- Piano plays rich voicings (not triads) generated from the chord symbol, unless the user played the voicing themself.
- Save with a name; saved progressions list per meter and on a "My progressions" screen. Rename, duplicate, delete. "Copy all as text / paste to restore" for backup.

### Input (one model, three sources)
All drills and Write read from one input layer that emits "note on/off with time" events:
- **MIDI keyboard** (Web MIDI where available; later a native shell's MIDI plugin).
- **On-screen pads** (two large pads for Feel; a mini two-octave keyboard is not required).
- **Computer keys** F and J (when used on a Mac).
It switches automatically: MIDI if a device is connected, otherwise pads/keys. The status pill on every screen says which ("Tap mode" / "Keyboard: <device name>"). Plugging in mid-session switches over.

### Counting system (one, everywhere)
- /4 meters count quarter notes; /8 meters count eighth notes, numbered straight through the bar (7/8: "one two three four five six seven").
- The first beat of each group is spoken louder and shown in caps + its group color ("ONE two THREE four FIVE six seven").
- The same words appear on screen, in the voice, and in every explanation. No "1-e-and-a", no "ta-ka" syllables.
- Each meter has a one-sentence explanation in plain words ("Seven eighth notes a bar, usually felt as two, two, three"). No theory beyond that.

## Look (chosen: C, "Stage lights")
- Deep navy ground (#0E1424), raised surfaces #162038 / #22304F, text #EEF1F8, secondary #A6B0CB.
- **Each beat group gets its own color**, in order: amber #FFB547, teal #4FD1C5, pink #F27EA9 (repeats for 4+ groups). Color always means "which group," never decoration.
- Amber is also the single action color (play button, selected grouping).
- Manrope for text; JetBrains Mono for counts, chord numbers and tempo.
- 44 px minimum touch targets. Reduced-motion respected (no moving playhead animation, only the lit beat).
- Reference: the mockup canvas https://claude.ai/artifact/T5poktdoiTMctB8rv51FiK, board "C · Stage lights".

## Sound
- Web Audio with a look-ahead scheduler (audio clock, not timers) so groove, count and input timing share one clock.
- **Piano**: sampled grand (a freely licensed sample set, e.g. Salamander Grand, credited), a few velocity layers, bundled with the site.
- **Drums**: sampled kit, grooves written per grouping so the kick and snare land where the groups do. Styles: at least one neo-soul/gospel feel per meter, plus a lighter "brushes/rim" feel.
- **Bass**: simple sampled or synthesized bass playing chord roots on group starts.
- **Count voice**: pre-recorded word files "one" … "fifteen" at two loudnesses (accented / normal), generated once with a text-to-speech voice and bundled as MP3. Not live speech synthesis (its timing is unreliable).
- Everything works offline once loaded, except Spotify.
- Keep total sound files small enough for mobile data (target under ~15 MB; my call): a trimmed piano sample set, loaded after the first screen shows.

## Success
- The user writes a progression in 7/8 that feels good to them, and can keep their place playing over it.
- They are still opening the app after two weeks.
- Every song example's meter is right.

## Left to the builder
- Framework and file structure (keep it a static site; no backend).
- The curated grouping list per meter (built from 2s and 3s, most common first, at most four per meter).
- Drum patterns, bass lines, voicing rules, the demo progression per meter.
- Timing windows for on-time/early/late (start ±40 ms on time, tune by feel).
- How the chord-from-keyboard detection names chords.
- iPad landscape layout (same content; grid and picker side by side).
- Song research and verification, following the rules in Hear.
