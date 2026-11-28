# Himani Prabhu — Cinematic Dark-Themed Portfolio

An immersive, dark-themed personal portfolio website built with HTML5, CSS3, and vanilla JavaScript. Features a deep space cosmic aesthetic, smooth scroll-snap sections, interactive project tabs, authentic polaroid collages, Web Audio API ambient sound synthesizer, and dynamic canvas effects.

## Visual Aesthetic & Acts Breakdown

The portfolio is architected across 6 cinematic acts with synchronized scroll-spy and atmospheric color shifts:

1. **Act 01: The Entry** (`#act-01`)
   - Deep space void `#0a0a0f` with purple & cyan volumetric nebula glow.
   - Editorial headline: *"I didn't choose **curiosity.** It chose me at age 6."* with glowing purple italic serif typography (*Cormorant Garamond*).
   - Monogram `//H HIMANI PRABHU` and tagline.
   - Cinematic figure looking into cosmic orbit rings with stardust and handwritten annotation *"same girl bigger dreams ✨"*.
   - Smooth scroll-to-begin prompt.

2. **Act 02: The Origin** (`#act-02`)
   - Warm dark amber/brown tone shift with candlelight memory mood.
   - Headline: *"Where it all **began.**"*
   - Tactile pinned polaroid board with vintage CRT workstation, starry sky questions, compass and engineering blueprints.
   - Pinned memo: *"small steps big dreams"*.
   - Interactive vintage book stack (`TECHNOLOGY`, `ART`, `MUSIC`, `TRAVEL`) with slide-out tooltips.

3. **Act 03: The Lab** (`#act-03`)
   - Cyber dark blue high-tech ambiance (`#050d1a`) with glowing cyan accents.
   - Interactive project selector with live tabs:
     1. **TiO₂ Nanoparticle Research** (Material Science · Green Synthesis) — Silver-decorated polypyrrole–titanium dioxide (Ag/PPy–TiO₂) nanocomposite for resistive humidity sensing, derived via Tulsi leaf extract and presented at NCQTAM-2026, REVA University.
     2. **ASON: Adaptive Self-Healing OS Network** (Systems · Networking · Patent Pending) — Research-grade system prototype unifying OS and network awareness into an autonomous self-sustaining fabric.
     3. **ARIA: Ambient Room Intelligence Assistant** (TinyML · IoT · Edge AI) — General-purpose ambient intelligence device with on-device TinyML multi-sensor inference.
     4. **AI Student Feedback Chatbot** (AI · CBSE Capstone · 12th Standard) — AI chatbot assessing post-class concept comprehension and instructional efficacy.
     5. **Pictournic: Travel & Creative Portal** (Web Development · Live · Production) — Full production client travel portal with interactive maps, 3D destination globe, and travel recommendation tools at pictournic.com.
   - Interactive Featured Card with device mockup preview, thumbnail gallery, Problem / Solution / Impact breakdown, and deep-dive specification modals.

4. **Act 04: The Human** (`#act-04`)
   - Luminous violet/purple glow (`#0d071d`).
   - Headline: *"More than **just code.**"*
   - Category filter pills: `ALL FACETS`, `⭐ ARTIST`, `🎵 MUSICIAN`, `🧭 TRAVELER`, `🌿 PLANTS`, `🐟 FISH KEEPER`.
   - Dynamic mosaic collage with polaroid white borders, authentic handwritten captions, and full-screen image lightbox:
     - Watercolors & botanical studies
     - Sunlit acoustic guitar corner
     - Alpine lake reflection: *"collect moments not things ♡"*
     - Santorini cliffside village: *"different places same sunset ♡"*
     - Lush indoor tropical monstera sanctuary
     - Glowing planted aquascape with schooling neon fish: *"little creatures big joy ♡"*

5. **Act 05: The Signal** (`#act-05`)
   - Deep celestial nebula void with rotating constellation rings.
   - Headline: *"Every interesting journey begins when two **curious people** **decide to talk.**"*
   - Contact channels:
     - Email card `himaniprabhu@gmail.com` with one-click copy button and toast confirmation.
     - LinkedIn profile card with direct link out.
     - Curriculum Vitae card with interactive modal viewer and printable CV download.
   - Interactive transmission form with live sending state.
   - Handwritten annotation: *"let's connect ♡"*.

6. **Act 06: The Explorer** (`#act-06`)
   - Twilight dusk alpine horizon with mountain ridges and crescent moon.
   - Grand editorial headline: `EXPLORER`.
   - Subhead: *"I don't think I'll ever fit neatly into one definition. Choose where to go."*
   - 6 Interactive Identity Matrix Tiles:
     - `♾️ ENGINEER` · `🎨 ARTIST` · `🎵 MUSICIAN` · `↗️ TRAVELER` · `⚛️ EXPERIMENTER` · `🤍 HUMAN`
     - Each card opens an in-depth modal with personal reflections and philosophical principles.
   - Handwritten signature: *"Still exploring. ♡"*.
   - Quick jump: `↑ BACK TO THE BEGINNING` (smoothly snaps back to Act 01).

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
