# RiverSynth

![RiverSynth logo](assets/logo.svg)

**▶ Play it live: https://kecognac.github.io/RiverSynth/**

RiverSynth turns river flow into music.

An 8-voice polyphonic synthesizer that runs in the web browser. It started from the KORG minilogue
(xd) layout and has grown modern extras (supersaw, vowel filter, shimmer reverb, sidechain pump),
with a Moog Grandmother-inspired look. It can also turn USGS streamflow data into music.

Everything runs in the browser using the Web Audio API. There's no build step and no
dependencies (just web fonts), so it can be hosted for free on GitHub Pages.

## Run it locally

Browsers only load the audio engine from a web server, not by double-clicking `index.html`:

```bash
python3 -m http.server 8123
```

Then open <http://localhost:8123> and press a key or the power button to start audio.

## Playing

- **Computer keyboard:** a two-row piano layout covering all 25 on-screen keys. Lower octave:
  `Z X C V B N M` white keys, `S D G H J` black keys. Upper octave: `Q W E R T Y U I` white keys,
  `2 3 5 6 7` black keys. `-` / `=` shift the octave.
- **On-screen keyboard:** click, tap or drag across keys.
- **Simple and Advanced:** step 02 opens in **Simple** view: pick an instrument (Guitar, Cello,
  Flute, Glockenspiel, Keys, Dreamy pad) and shape it with six knobs. **Mood** goes from wistful
  (darker scales, a darker tone) to bright, **Speed** from half to double the tempo, **Space**
  from a close room to a canyon (reverb, then echo), **Texture** from clean to old tape
  (tape warble, chorus, then a little bit-crush), **Touch** from plucked (notes snap on and die
  away) to swelling (notes fade in and ring on) and **Flow** from steady (notes glide into each
  other) to cascading (each river note becomes a ripple of 2, 3, then 4 picked notes). The
  middle of each knob is the preset's own sound, and a knob also shifts any Data → Sound route
  on the same control, so the river keeps moving it. Changing instrument keeps the preset's
  playing style (arpeggio or chord). **Reset to preset** puts it all back; double-click a knob
  to centre it. **Advanced** shows the full
  knob panel, and the browser remembers which view you used last.
- **Knobs:** drag up and down, use the scroll wheel or the arrow keys. Hold `Shift` for fine
  control, and double-click to reset a knob.
- **MIDI keyboard:** click **MIDI** (next to the octave buttons) to play from a USB/MIDI keyboard,
  including the sustain pedal. Works in Chrome, Edge and Firefox; Safari has no Web MIDI.
- **Programs:** choose a factory preset, save your own (stored in this browser), or export and
  import them as `.json` files.
- **🎲 Random** makes a new sound within musical limits, **Mutate** nudges the current one, and
  **↶ / ↷** (or Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z) undo and redo any change.
- **Share link** copies a URL that opens the app with your exact sound.

## What's implemented

| Section | Controls |
|---|---|
| VCO 1 / VCO 2 | Saw / Tri / Square / **Super** (7 detuned saws), octave (16'–2'), pitch ±1200¢, continuous **Shape** (saw→square morph, triangle wavefold, pulse width, supersaw detune); VCO 2 **Sync** and **Ring** |
| Multi Engine | **Noise** (High, Low, Peak, Decim), **VPM** (2-operator phase modulation: Sine, Octave, Bell, Metal, Sub) or **String** (Karplus–Strong plucked string; Shape = brightness) |
| Mixer | VCO 1, VCO 2, Multi levels |
| Filter | **LP 12**, **LP 24** (ladder-style, saturating), **HP**, **BP**, **Notch** and **Vowel** (three formants morphing A–E–I–O–U; EG/LFO cutoff modulation sweeps the vowel, Cutoff shifts the voice size); cutoff, resonance, drive, key tracking |
| Amp EG | Attack, Decay, Sustain, Release |
| EG | Attack, Decay, bipolar Intensity → Cutoff, Pitch 2 or Pitch |
| LFO | Saw / Tri / Square / **S&H** (stepped random) / **Drift** (smooth random), free rate or **tempo sync** (2 bars–1/16), **key sync**, bipolar intensity → Pitch, Shape or Cutoff |
| Voice Mode | **Glide** (portamento) for all modes · **Poly** (depth = detune), **Unison** (all 8 voices stacked, depth = detune), **Chord** (buttons pick 1 of 14 chord types: 5th, sus2, m, Maj, sus4, m7, 7, Maj7, plus More… for 7sus4, aug, dim, m7b5, mMaj7, Maj7b5), **Arp** (Pattern and Octaves buttons) |
| Arpeggiator | Manual / Rise / Fall / Rise Fall / Poly over 1–2 octaves, Random over 1–3 octaves; Latch, Rate (1/4–1/32 incl. triplets), Gate |
| Pump | Tempo-synced sidechain-style ducking (1/2, 1/4, 1/8) with depth and release; restarts on the first note you play |
| Tempo | One global tempo (Master section) for the arpeggiator, synced LFO and pump |
| Effects | **Crush:** bit depth + downsampling · **Distortion:** Tube, Fuzz, Fold · **Tape:** wow & flutter · **Mod:** Chorus, Ensemble, Phaser, Flanger · **Delay:** Stereo, Tape, Ping-Pong · **Reverb:** Hall, Room, Plate, Riser, Spring, **Shimmer** (octave-up feedback; Tone = shimmer amount) |
| Display | Live oscilloscope with a readout of the parameter you're changing |
| Programs | 56 factory presets, unlimited user presets, JSON export/import |
| Record | **● Rec** saves the output (keyboard, data player, everything) as a WAV file |
| River Data | Play any USGS stream gauge's daily discharge as notes (see below) |

### Planned next

- River layers (drone following the trend, event hits at peaks) and 15-minute data
- 16-step polyphonic sequencer with motion sequencing
- Joystick (pitch bend / modulation)
- User oscillator and effect slots

## Code layout

```
index.html                      page layout
css/style.css                   styling
js/params.js                    every parameter: range, default, label, panel layout
js/worklet/synth-processor.js   the voice engine (oscillators, filters, envelopes, LFO, voice modes, arpeggiator, pump)
js/worklet/fx-processors.js     audio-thread effects: shimmer pitch shifter, bitcrusher, recorder
js/recorder.js                  live recording and WAV encoding
js/randomize.js                 Randomize and Mutate
                                runs on the audio thread as an AudioWorklet
js/fx.js                        crush, mod FX, delay, reverb (incl. shimmer) and the river roar
js/synth.js                     ties it together; the one API every input uses
js/presets.js                   factory presets and saved user presets
js/ui/                          knobs and switches, Simple view, keyboard, oscilloscope
js/main.js                      builds the page and connects everything
js/data/usgs.js                 fetch USGS daily values in the browser; parse CSVs
js/data/player.js               data → notes mapping, scheduler and chart
js/data/features.js             derived signals: change, anomaly vs normal, trend, turbulence
js/data/gauges.js               the River menu's gauges
js/data/nearby.js               find the nearest active gauges to a location, ZIP code or town
js/data/river-presets.js        built-in river presets and saved user ones
js/data/midi.js                 MIDI file export
js/ui/midi-input.js             MIDI keyboard input
data_helper/                    Python: fetch USGS data for sonification
```

Every input (keyboards now, data later) drives the synth through the same three calls in
`js/synth.js`:

```js
synth.noteOn(60);                       // MIDI note number
synth.noteOff(60);
synth.setParam('filter.cutoff', 1200);  // any id from js/params.js
```

You can try these in the browser's developer console, where the synth is available as
`window.synth`.

## River Data: play a stream gauge

The **River Data** panel loads daily mean discharge for any USGS gauge, straight from the
[USGS Water Data API](https://api.waterdata.usgs.gov) in the browser. No Python is needed for
this part. It opens on the **Merced River in Yosemite (11264500)** (the Snowmelt Flute preset) for
the latest year, the 365 days up to yesterday, and the **River** menu has about thirty more with
very different characters (snowmelt, tropical flash floods, giant rivers, dam-controlled flow,
arctic ice breakup, Colorado's mountains and plains), also starting on their latest year, or type
any gauge number.

Above the chart, **River preset** recalls a whole setup at once: sound, scale and speed, Data →
Sound routes, river roar and (for some) a gauge and dates. Eleven sound presets are built in (Snowmelt Flute, Desert Twang,
Flash Flood Pump, Lo-Fi Creek, Headwaters on the Animas, Poudre Pickin' (old-time acoustic guitar in F# Mixolydian,
melody on the beat and a drone string on the off-beat, on the Cache la Poudre), Big River (smooth
strings on the lower Mississippi), Drip Flow, Glacier Bells on Alaska's glacier-fed Matanuska, Drought Watch, Arctic Breakup), plus the river stories below, and **Save**
stores your own in this browser. The app opens on the first one, Snowmelt Flute.

**Compare: natural vs regulated** pairs two presets on the same gauge, the Colorado River at
Lees Ferry, AZ, before and after Glen Canyon Dam (1963). **Wild Colorado · 1957** sweeps up to a
124,000 cfs June snowmelt flood with a breathing flute and the river roar; **Engineered
Colorado · 2024** barely moves (6,880–12,700 cfs, peaking in August with power demand) with a
pulse wave, a steady pump and a turbine-like drone. Both use **Note spread: Fixed scale**, which
maps the same cfs range (2,000–130,000) to the same notes and chart height, so the difference you
hear comes from the river itself. Each year plays three days per step, about 15 seconds.

The story presets below are kept short too: under 30 seconds, or about 15 seconds per side of
a comparison.

**A century of change** plays one step per calendar year. **A Century of Floods · 1922–2025** is the
Colorado River at Lees Ferry again: each year is a three-note guitar phrase placed by that year's
biggest day, over a bowed cello. Glen Canyon Dam closed in 1963 (marked on the chart), and the typical
yearly peak fell from about 77,000 cfs (median, 1922–1962) to about 22,000 (1964–2025). Any gauge can
be played this way with **Days per step: a whole year** and a long date range; years missing more
than about two months of data rest.

**Compare: dry year, wet year** pairs two summers. **Poudre Drought · 2002** and **Poudre
Wet Year · 2023** play the Cache la Poudre just below Fort Collins' diversions from April 1 to
October 1 with the Headwaters sound on one fixed 0–2,500 cfs scale: in the 2002 drought it
typically ran 2.6 cfs and fell to 0.03 cfs, so with **Rest below: 2 cfs** much of the summer goes
silent.

**Where the water goes** shows a river emptied by pumping. **Arkansas River · 1950** and
**Arkansas River · 2006** play Dodge City, Kansas, one step per week, with a bowed cello over
strings and no river roar: in 1950 the river flowed every day (typically 185 cfs); in 2006, after
decades of groundwater pumping from the Ogallala Aquifer and upstream diversions, it was dry all
365 days, so the second year is silence.

**Ideas to try**, next to the River menu, opens a small card of questions that each lead to something
to hear. It also opens by itself once, after someone's first song. The first idea asks for a place and
a year (the year you were born, say), finds the nearest gauge with nearly complete records for both that
year and the latest full year, and plays either one on the same flow scale so they compare fairly.

**Find a river near you** (under the chart, next to the gauge number and dates) lists the five
nearest active USGS stream gauges, either from your browser's location (**📍 Near me**) or from a
ZIP code or town (like "Lowell, MA"). Only river and stream gauges that reported daily flow in the last 120 days are listed
(no canals, ditches, wells or lakes), and the search widens up to 150 miles until it finds some.
Click one to load it. You can also browse the
[USGS map](https://waterdata.usgs.gov/explore/) and type any gauge number into **USGS gauge**.

The rest of the river controls (Music, Layer 2, Data → Sound, Save & export) are folded under
**Settings** so the first view stays simple; the app remembers whether you left it open.

Changing a start or end date reloads the data by itself (after a short pause, so typing a year
doesn't fire a request per digit). After loading, the app also fetches the gauge's full daily record in the background to work out
the **normal** (median) flow for each date, drawn as a dashed line on the chart.

USGS records have holes (a broken sensor, ice on the river, or recent data not yet reviewed).
Every calendar day is kept so time stays to scale: gaps of up to 7 days are filled in with a
straight line between the days either side (dashed on the chart, "est." in the readout), and
longer gaps are left as breaks in the line and shading, where the music rests. A status chip
says how many days were filled in or missing.

- Each day becomes one step and its flow picks a note from the chosen **Scale** and **Key**
  between **Low** and **High**. With **Note spread: Even** (the default) the days are ranked,
  so every note gets used about equally; **Proportional** follows the flow's actual size
  (log scale by default); **Fixed scale** uses a set cfs range so different rivers or years
  can be compared fairly. **Rest below** (cfs) silences days with less flow than that, so a
  river that nearly stops goes quiet.
- **Days per step** (1–14) plays several days as one step, so years fit in a minute or two;
  **Combine** picks whether each step uses the days' **Average** or their **Peak** (best for
  flash floods that last only a day).
- **Notes: Single / Triad** gives each day one note or a triad from the scale; with an
  arpeggiator sound, triads sweep across octaves (the arp flows on from day to day).
- **Tempo** and **Step** set the speed (at 120 BPM in 1/16 steps, a year of data plays in about
  46 seconds). **Gate** sets note length, and **Tie repeats** holds a note while the flow stays
  on the same pitch.
- Click the chart to move the playhead. Notes play through the current program and voice mode,
  so Chord or Arp mode turn each day into a chord or an arpeggio.
- **Data → Sound** lets the river move other controls too. Each row picks a control (filter
  cutoff, resonance, reverb or delay mix, delay feedback, LFO rate, voice detune and so on) and
  what it **follows**:
  - **Flow**: the flow itself
  - **Change**: falling vs rising
  - **Anomaly vs normal**: drier vs wetter than the median for that date
  - **Trend (30-day)**: the slow, seasonal movement
  - **Turbulence (7-day)**: calm vs stormy weeks
  - **Surge (slow to drain)**: jumps up with high water, then fades over a couple of seconds,
    so a brief flood still swells and lingers

  Because these move independently, the sound gets more than one dimension. The defaults:
  flow opens the filter, wetter-than-normal adds reverb, turbulence adds resonance. Routed
  knobs move on the panel while playing and return to where they were when you stop. (Reverb
  Decay and Tone aren't available because they rebuild the reverb on every change.)
- **Layer 2** adds a second sound playing the same river: pick any program (or copy the main
  sound), then set its level, octave, how often it plays (every 1–16 days, each note held for its
  span) and single notes or triads. Sustained programs like Drone Bass, Upright Bass, Bowed
  Cello, Shruti Drone and River Pad are made for it. **Drone** makes it hold one fixed note
  instead of following the river (like a banjo's short thumb string; it rests when the river
  does), and **Off-beat** plays it half a step late, between the main notes. River presets save
  it; WAV export includes it and MIDI export puts it on channel 2.
- **River roar** adds a continuous rushing-water layer whose loudness and brightness follow the
  flow: a quiet trickle at low flow, a bright roar at high flow.
- **Export WAV** renders the whole river song (start to end, plus a tail for reverb) to a
  44.1 kHz stereo WAV, offline and faster than real time: a year at 1/16 notes takes a few
  seconds. **Export MIDI** saves the notes plus the river signals as controllers (CC 20 Flow,
  21 Change, 22 Anomaly, 23 Trend, 24 Turbulence), so a music program can map them to any knob.
- **Load CSV** accepts files from the Python helper below, or any CSV with a date column
  (YYYY-MM-DD) and a flow column in cfs, one row per day; a header row naming them (like
  `date,discharge_cfs`) is optional.

Notes from the data are scheduled with exact audio-clock times
(`synth.noteOn(note, velocity, time)`), so playback stays in time.

Note: the better-known *Cache la Poudre at Mouth of Canyon* gauge (06752000) has no USGS daily
discharge for recent years, which is why the Fort Collins gauge is the default.

## USGS streamflow helper (Python)

```bash
pip install -r data_helper/requirements.txt
python data_helper/fetch_streamflow.py --site 01646500 --start 2024-01-01 --end 2024-12-31
```

This writes `data/<site>_<start>_<end>.csv` with `date`, `discharge_cfs` and a `normalized`
column (0–1, log-scaled by default), ready to map onto pitch or filter cutoff. An example file
for the Potomac River in 2024 is included in `data/`.

## How to cite

If you use RiverSynth in teaching, research, talks, art or media, please give credit. A suggested
citation:

> Cognac, K. (2026). *RiverSynth: turn river flow into music* [Computer software].
> https://github.com/KECognac/RiverSynth

On GitHub, the **Cite this repository** button (from [`CITATION.cff`](CITATION.cff)) gives this in
APA and BibTeX. For videos and posts, a simple "Made with RiverSynth by Kristen Cognac" is perfect.

The music you make and export with RiverSynth is yours to use however you like; credit is
appreciated but not required.

## Data

Streamflow data comes from the U.S. Geological Survey through the
[USGS Water Data API](https://api.waterdata.usgs.gov). USGS data is in the public domain; please
credit the USGS as the data source. Under the chart, **Why measure rivers?** opens a short pop-up on
what streamflow data is used for (flood warnings, water supply, dams, bridges, ecosystems,
recreation and climate), with links that load the matching presets and to the USGS pages on how
streamflow is measured and on its streamgage network.

ZIP code searches are looked up with the free [Zippopotam.us](https://zippopotam.us) service, and
town names with the free [Open-Meteo](https://open-meteo.com) place search, so what you type is
sent there. **Near me** stays in the browser apart from a search area sent to the
USGS.

Visits to the live site are counted with [GoatCounter](https://www.goatcounter.com), which uses
no cookies and stores no personal data: just page views, presses of **Play**, referring sites,
browser, screen size and country.

Fonts: [Geist and Geist Mono](https://vercel.com/font) (Vercel) and
[Kode Mono](https://fonts.google.com/specimen/Kode+Mono), served by Google Fonts under the
SIL Open Font License.

## Questions and ideas

Suggestions, questions and comments are welcome: use the **Questions or ideas? Email me** link at
the bottom of the app.

## License

RiverSynth is released under the [MIT License](LICENSE) © 2026 Kristen Cognac. You're free to use,
change and share it, as long as the copyright notice stays with the code.
