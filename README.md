# ☀️ BrightnessMAX 9000™ — *The Worst Brightness Slider*

A parody brightness control for the "Creatively Bad UI" assignment. It **does** adjust brightness — the on-screen dim overlay, the sun icon's size/speed, and the percentage readout are all genuinely tied to a single underlying value. It just makes the experience of changing that value as unpleasant as possible, on purpose.

## How to run it

Open `index.html` directly in a browser. No server, no build step, no dependencies.

## The "bit"

Every everyday UI sin is exaggerated into its own gag:

- **Consent theater** — a Terms & Conditions modal you must "agree" to before touching anything. The checkbox is rigged: your first two clicks are silently rejected ("Nice try (1/3)") before the third one finally registers, parodying dark-pattern consent flows that pretend to require agreement while making agreement annoying to give.
- **The evasive handle** — hover near the slider knob and it physically dodges your cursor to a random spot on the track, up to 4 times, with a taunting hint ("Nice try! 🏃"). After that it lets you grab it — the slider still has to be usable, it just makes you earn it first.
- **Lag + overshoot feedback** — the actual "brightness" overlay reacts to your input with a slow, bouncy CSS transition, so the visual result always feels disconnected from what you just did, like a dimmer switch with a half-second delay and a spring in it.
- **A readout that lies** — while dragging, the percentage flickers through nearby fake numbers before "settling" on a value suffixed with `(probably)`, because no good UI should ever be fully sure of itself.
- **An uninvited siren** — a Web Audio oscillator pitches up and down with the brightness value while you drag, sawtooth wave included, because every slider deserves a noise complaint.
- **Captcha fatigue** — every third adjustment triggers an "Are you still human?" modal you must tick and confirm before continuing, satirizing apps that re-verify you for absolutely no reason.
- **An unskippable ad** — a fake "$9.99/month to remove this ad" banner with a close button that's disabled for 5 seconds, counting down at you.
- **Passive-aggressive marquee** — a scrolling `<marquee>` ticker (yes, that tag) rotating through guilt-trippy commentary like *"Did you really need to change that?"*
- **Screen shake + confetti** — because every successful brightness change deserves a small earthquake and an emoji parade you didn't ask for.
- **Comic Sans + a clashing animated neon gradient background**, because aesthetics.

## Technical notes

- Pure HTML/CSS/JS, no frameworks or build tools.
- Dragging uses the Pointer Events API (`pointerdown`/`pointermove`/`pointerup`) so it works with mouse and touch.
- The Web Audio `AudioContext` is created lazily on the first drag (`pointerdown`) to respect browser autoplay restrictions.
- Despite all of the above, the component is fully functional: it has a single source of truth (`brightness`, 0–100), the slider always ends up at the position you released it on, and the overlay/sun/readout all reflect that real value once the chaos settles.

## File structure

```
bad-brightness-ui/
├── index.html
├── style.css
├── script.js
└── README.md
```

> Rename the folder to `your-rollno-bad-ui` before submitting, per the assignment spec.
