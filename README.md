# Himani Prabhu — Cinematic Dark-Themed Portfolio

An immersive, dark-themed personal portfolio website built with HTML5, CSS3, and vanilla JavaScript. Features a deep space cosmic aesthetic, smooth scroll-snap sections, interactive project tabs, authentic polaroid collages, Web Audio API ambient sound synthesizer, and dynamic canvas effects.

## Visual Aesthetic & Sections Breakdown

The portfolio is architected across 6 sections with synchronized scroll-spy and subtle atmospheric color shifts:

1. **Introduction** (`#act-01`)
   - Deep space void `#0a0a0f` with purple & cyan volumetric nebula glow.
   - Editorial headline: *"Driven by **questions** most people outgrow."* with glowing purple italic serif typography (*Cormorant Garamond*).
   - Monogram `//H HIMANI PRABHU` and tagline.
   - Cinematic figure looking into cosmic orbit rings with stardust and handwritten annotation *"same girl bigger dreams ✨"*.
   - Smooth scroll-to-begin prompt.

2. **About Me** (`#act-02`)
   - Warm restrained charcoal/brown tone shift with memory mood.
   - Headline: *"Where it all **began.**"*
   - Tactile pinned polaroid board with vintage CRT workstation, starry sky questions, compass and engineering blueprints.
   - Pinned memo: *"small steps big dreams"*.
   - Interactive vintage book stack (`TECHNOLOGY`, `ART`, `MUSIC`, `TRAVEL`) with slide-out tooltips.

3. **Selected Work** (`#act-03`)
   - Cyber dark blue high-tech ambiance (`#050d1a`) with glowing cyan accents.
   - Interactive project selector with live tabs:
     1. **TiO₂ Nanoparticle Research** (Material Science · Green Synthesis) — Green combustion synthesis of TiO₂ nanoparticles using Tulsi leaf extract reducing agent, loaded into silver-decorated polypyrrole for 13–97% RH resistive humidity sensing and S-band EMI shielding. Presented at NCQTAM-2026, REVA University.
     2. **Pictournic: Travel & Creative Portal** (Web Development · Live · Production) — Full production client travel portal with interactive maps, 3D destination globe, and travel recommendation tools at pictournic.com.
   - Interactive Featured Card with Problem / Solution / Impact breakdown, metrics, and deep-dive specification modals.

4. **Beyond Engineering** (`#act-04`)
   - Restrained plum/purple tone (`#0d0916`).
   - Headline: *"More than **just code.**"*
   - Category filter pills: `ALL FACETS`, `⭐ ARTIST`, `🎵 MUSICIAN`, `🧭 TRAVELER`, `🌿 PLANTS`, `🐟 FISH KEEPER`.
   - Dynamic mosaic collage with polaroid white borders, authentic handwritten captions, and full-screen image lightbox.

5. **Get in Touch** (`#act-05`)
   - Deep celestial void with subtle nebula visual and prominent contact channels:
     - Email card `prabhuhimani35@gmail.com` with one-click copy button and toast confirmation.
     - LinkedIn profile card with direct link out.
     - Resume card with interactive modal viewer and 1-page printable PDF view.
   - Interactive transmission form with live sending state.
   - Handwritten annotation: *"let's connect ♡"*.

6. **Explorer** (`#act-06`)
   - Twilight dusk alpine horizon with mountain ridges, crescent moon, and dark readability scrim.
   - Grand editorial headline: `EXPLORER`.
   - Subhead: *"Where engineering rigor and creative instinct fuel one another. Choose where to go."*
   - 6 Interactive Identity Matrix Tiles:
     - `♾️ ENGINEER` · `🎨 ARTIST` · `🎵 MUSICIAN` · `↗️ TRAVELER` · `⚛️ EXPERIMENTER` · `🤍 HUMAN`
     - Each card opens an in-depth modal with personal reflections and philosophical principles.
   - Handwritten signature: *"Still exploring. ♡"*.
   - Quick jump: `↑ BACK TO THE BEGINNING` (smoothly snaps back to Introduction).

---

## Technical Highlights

- **Web Audio API Ambient Synthesizer**: Generates an ethereal harmonic space drone and chime effect on demand without external audio files. Toggled via the soundwave button in the top navbar.
- **Interactive Space Canvas**: 2D canvas running twinkling starfields, shooting stars, and mouse-tracked parallax.
- **Scroll-Snap & Observer**: Native CSS scroll-snap on desktop with smooth fallback on mobile/tablets, paired with `IntersectionObserver` for staggered reveals and navbar synchronization.
- **Zero External Heavy Dependencies**: Pure HTML5, CSS3, and modern vanilla JavaScript for 60fps performance and zero build-step overhead.

---

## How to Run

1. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari).
2. Alternatively, run a local development server:
   ```bash
   python -m http.server 8080
   ```
   Then navigate to `http://localhost:8080`.
