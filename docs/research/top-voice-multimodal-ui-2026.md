# Top voice & multimodal UI (2026 research)

**Purpose:** Evaluate **voice input/output**, speech APIs, voice agents, and multimodal chat UI — and **reject them as defaults** for standard SaaS while shipping **captions/a11y** correctly when voice *is* the product.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**Default:** **No voice UI** for typical UDS admin/CRUD/SaaS. Keyboard, pointer, and clear forms win. Add voice only when the job-to-be-done is hands-free, conversational, or media-native.  
**Companions:** [`top-a11y-tools-2026.md`](./top-a11y-tools-2026.md) · [`top-ai-llm-2026.md`](./top-ai-llm-2026.md) · [`top-realtime-2026.md`](./top-realtime-2026.md) · [`top-media-tools-2026.md`](./top-media-tools-2026.md) · [`top-keyboard-shortcuts-2026.md`](./top-keyboard-shortcuts-2026.md) · `docs/design/wcag-checklist.md`

Sources: MDN Web Speech API; WCAG media alternatives (captions, transcripts); OpenAI/Realtime & voice agent patterns; Whisper / cloud STT-TTS vendors; mobile speech UX constraints; privacy of always-listen 2025–2026.

---

## Decide first: is voice a product requirement?

| Situation | Ship voice? |
|-----------|-------------|
| Standard B2B SaaS dashboard | **No ⭐** |
| Accessibility of existing GUI | **Improve GUI** — voice is not an a11y silver bullet |
| Hands-free field / warehouse / driving-adjacent (careful!) | **Maybe** — domain-specific |
| Call center / voice bot is the product | **Yes** — full multimodal stack |
| AI chat “with a mic button” for novelty | **Usually no** — chat text is enough |
| Media player / webinar / course | **Captions/transcripts required**; voice control optional |
| Voice as only path to a feature | **Never** — always GUI equivalent |

**Rule:** Voice is a **modality**, not a brand upgrade. Novelty mics on every screen create permission fatigue, privacy risk, and support load.

---

## Modality map

| Modality | User I/O | Typical stack | UDS role |
|----------|----------|---------------|----------|
| **GUI ⭐ default** | Pointer/keyboard | `@uds/react` forms, tables | Core product |
| **Text chat** | Typed | AI SDK chat UI | Optional AI features |
| **Voice in** | STT / Web Speech | Mic → text → same as chat/commands | Opt-in |
| **Voice out** | TTS | Assistant speech | Opt-in; never only channel |
| **Realtime voice agent** | Full duplex audio | WebRTC / provider SDKs | Product-shaped |
| **Vision / file multimodal** | Images, PDFs | AI SDK attachments | Separate from mic |
| **Captions / transcript** | Text alternate | VTT, live caption | ⭐ **Required when audio is content** |

---

## Hard rules

| Rule | Why |
|------|-----|
| **Reject voice as SaaS default** | Debt, privacy, reliability |
| **GUI parity always** | Every voice action doable without mic |
| **No always-listening by surprise** | Explicit start; visible listening state |
| **Permission UX honest** | Why mic/camera; denial empty state |
| **Captions for speech content** | WCAG media; live meetings too |
| **Status = icon + label + color** | Listening / processing / error — not pulse-only |
| **Honor reduced motion** | Listening animations subtle |
| **Don’t use voice as sole a11y strategy** | SR users already have AT; broken STT ≠ access |
| **PII in audio** | Treat recordings as sensitive data |
| **Offline / noisy failure** | Error + retry; don’t hang on “…” |
| **Language / locale explicit** | STT language mismatch is silent failure |
| **Facade UI** | Mic controls, sheets, dialogs via `@uds/react` |

---

## Top building blocks

| # | Name | Role | Best for | Stance |
|---|------|------|----------|--------|
| **1** | **No voice / GUI-first** | Product default | Most UDS apps | ⭐ **Default** |
| **2** | **Captions & transcripts** | A11y alternate | Video, audio, meetings, voice agents | ⭐ **Required with audio content** |
| **3** | **Web Speech API** (`SpeechRecognition` / `speechSynthesis`) | Browser STT/TTS | Prototypes, light dictation, Chrome-heavy | ⚠️ Limited / inconsistent |
| **4** | **Cloud STT** (Whisper API, Deepgram, Google, AssemblyAI…) | Accurate transcription | Production dictation, post-call | ⭐ When voice is real |
| **5** | **Cloud TTS** (provider neural voices) | Spoken responses | Agents, accessibility read-aloud opt-in | When needed |
| **6** | **Voice agent platforms / Realtime APIs** | Full duplex | Conversational products | Product-only |
| **7** | **Multimodal chat UI** (text + attachments ± mic) | AI features | Same composer; mic optional | Mic **off** by default |
| **8** | **Media Session / OS speech** | Platform | Mobile/desktop integration | Niche |
| **9** | **Live caption pipelines** | Realtime a11y | Meetings, streams | When live audio |
| **10** | **Wake-word / always-on** | Ambient | Hardware appliances | **Avoid in browser SaaS** |

**Honorable:** Azure Speech, Amazon Transcribe/Polly, OpenAI whisper-1 / Realtime, Vapi/Retell-class telephony agents, WebRTC insertable streams, `MediaRecorder` for manual review, speaker diarization, forced alignment for caption timing, `@react-three/xr` (not voice — don’t confuse multimodal).

---

## Comparison matrix

| Approach | Accuracy | Browser support | Privacy | Cost | Latency | When |
|----------|----------|-----------------|---------|------|---------|------|
| **No voice** | N/A | Perfect | Best | $0 | N/A | ⭐ Default SaaS |
| **Web Speech STT** | Med | **Uneven** (Chromium best) | Vendor/browser path | Often free-ish | Low | Experiments |
| **Web Speech TTS** | Robotic–OK | Better than STT | Local-ish | Free | Low | Lightweight readback |
| **Cloud STT** | **High** | Any (you send audio) | Your DPA | Metered | Med | Production |
| **Cloud TTS** | High | Any | DPA | Metered | Med | Agents |
| **Realtime voice agent** | High | WebRTC/SDK | High scrutiny | High | Low duplex | Voice products |
| **Captions human+ASR** | High with edit | Players | Medium | Med | Pipeline | Media/courses |

---

## Web Speech API (reality check)

### SpeechRecognition (STT)

| | |
|--|--|
| **Pros** | Fast to demo; no audio server for simple cases |
| **Cons** | Prefixes (`webkit`), permission quirks, **spotty Safari/Firefox**, network-dependent implementations, language packs |
| **Debt** | High if you promise “works everywhere” |
| **Use** | Progressive enhancement dictation behind feature detect |
| **Never** | Sole input for critical workflows |

### speechSynthesis (TTS)

| | |
|--|--|
| **Pros** | Easy read-aloud; voice list per OS |
| **Cons** | Voice quality varies; interruption/queue bugs; user may prefer OS SR |
| **Use** | Optional “speak response”; user-initiated |
| **A11y note** | Screen reader users often **don’t** want double speech — don’t autoplay TTS |

```text
featureDetect SpeechRecognition
  → if missing: hide mic, keep text input
  → if present: mic optional, GUI primary
```

---

## Production STT/TTS ⭐ when voice is real

| Concern | Practice |
|---------|----------|
| **Transport** | HTTPS; prefer streaming for longform |
| **Format** | Prefer compressed; document sample rates |
| **Language** | User-selectable; default from locale |
| **Punctuation / diarization** | Product-dependent |
| **PII redaction** | Before logs/storage |
| **Retention** | Default **no store**; if store, encrypt + TTL |
| **Consent** | Especially recording others / calls |
| **Fallback** | Manual text always |

**Pair with AI:** STT → text → existing LLM/tool stack (see [`top-ai-llm-2026.md`](./top-ai-llm-2026.md)) → optional TTS. Don’t invent a second agent framework for “voice magic.”

---

## Voice agents & multimodal chat

### Architecture (sane)

```text
Mic (user gesture)
  → STT (stream)
  → same agent/orchestrator as text chat
  → tools / RAG / APIs
  → text response (primary UI)
  → optional TTS
```

| Do | Don’t |
|----|-------|
| Show live partial transcript | Audio-only black box |
| Allow interrupt / cancel | Force listen the whole answer |
| Text transcript history | Voice without audit trail in B2B |
| Same RBAC as GUI actions | Voice bypasses permissions |

### Multimodal (vision + files)

Separate from voice: image/PDF attach to chat is often higher value for SaaS than mic. Use explicit attachment UI, size limits, and virus scanning — not ambient camera.

---

## Captions, transcripts & a11y ⭐

When the product **includes audio/video speech**, alternatives are not optional polish.

| Requirement | Practice |
|-------------|----------|
| **Prerecorded video** | Captions (VTT); transcript page or expandable |
| **Live audio** | Live captions where feasible; recording + transcript after |
| **Voice agent calls** | On-screen transcript ⭐; post-call summary text |
| **Auto-captions** | OK start; human edit for public marketing media |
| **Player** | Keyboard operable; caption toggle visible |
| **Language** | Match spoken language; multi-lang if product claims it |
| **Deaf / HoH** | Captions accuracy matters more than mic animations |
| **Non-audio users** | Quiet office / no mic = full product via GUI |

**WCAG mindset:** Media alternatives + operable controls. Voice control ≠ satisfying caption requirements.

### UDS patterns for voice-related UI

| State | UI |
|-------|-----|
| Mic denied | Empty/error: what/why/next (browser settings link) |
| Listening | `info` status + label “Listening…” + stop control |
| Processing | Loading skeleton / spinner + label |
| STT low confidence | Confirm text before submit |
| Network fail | `danger` + retry |
| TTS playing | Pause/stop; don’t trap focus |

**Banned:** Emoji-only mic states; unlabeled pulsing orbs; auto-start mic on page load.

---

## Privacy & trust

| Risk | Mitigation |
|------|------------|
| Covert recording | User gesture to start; clear UI |
| Vendor training on audio | Contractual opt-out; prefer no retention |
| Workplace surveillance fears | Enterprise admin controls; transparency |
| Cross-tab mic abuse | Stop tracks on unmount; permission scope |
| Children / sensitive contexts | Extra legal review — out of casual scope |

---

## Anti-patterns

| Anti-pattern | Why it hurts | Do instead |
|--------------|--------------|------------|
| Mic on every SaaS screen | Noise, permission fatigue | GUI default |
| Voice-only critical path | Exclusion | GUI parity |
| Autoplay TTS | Hostile to SR & offices | User-initiated |
| Web Speech only in prod global | Support nightmare | Feature detect + cloud or no |
| No captions on product video | A11y fail | VTT + transcript |
| Listening without visible state | Trust fail | Labeled status |
| Always-on wake word in browser | Creepy + flaky | Push-to-talk |
| Storing audio forever “for AI” | Compliance debt | TTL + purpose limit |
| Purple orb voice “brand” | Slop | UDS tokens, calm chrome |
| Treating STT as a11y checkbox | Wrong tool | Real a11y on GUI + captions on media |

---

## Decision tree

```text
Is the product voice/telephony/media-first?
  → No: do not add Web Speech or mic ⭐
  → Improve forms, focus, SR names instead

Is there audio/video content?
  → Captions + transcripts required
  → Player keyboard support

Is hands-free a written requirement?
  → Push-to-talk
  → Cloud STT production path
  → GUI parity for every command
  → Transcript on screen

AI chat requested?
  → Text ± file multimodal first
  → Mic only if users ask twice and locales supported

Prototype only?
  → Web Speech OK behind detect
  → Do not market as universal
```

---

## Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | No voice UI for standard SaaS; captions/transcripts whenever audio is content; if voice required, push-to-talk + cloud STT + on-screen transcript + GUI parity; Web Speech only as progressive enhancement |
| **Domain** | UX / a11y / product |
| **Why** | Avoid privacy and support debt; meet real a11y via captions + solid GUI; voice when JTBD demands it |
| **Rejected** | Default mic buttons; voice-only flows; autoplay TTS; always-on listen |
| **Debt risk** | Low if rejected by default; high if realtime agents without transcript/RBAC |
| **Source** | docs/research/top-voice-multimodal-ui-2026.md |
```

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| GUI-first SaaS | Mic as “AI polish” |
| Captions for speech media | Audio without alternative |
| Push-to-talk + visible state | Surprise listening |
| Cloud STT for production voice | Web Speech as sole global bet |
| Text transcript | Audio-only agent UX |
| Same permissions as GUI | Voice privilege escalation |
| User-initiated TTS | Auto-speak every token |
| Denial/error empty states | Silent mic failure |

---

## Snapshot defaults

| Context | Default |
|---------|---------|
| Typical UDS SaaS | **No voice** |
| AI assistant | **Text ± files**; mic off |
| Marketing/product video | **Captions + transcript** |
| Hands-free product | Push-to-talk + **cloud STT** + transcript |
| Browser STT | **Progressive enhancement** only |
| Always-on | **Reject** in web SaaS |
| A11y | Fix GUI + captions — **not** “add voice” |

---

*Last research pass: 2026-07-17*
