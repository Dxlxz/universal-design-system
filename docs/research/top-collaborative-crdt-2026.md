# Top collaborative editing & CRDTs (2026 research)

**Purpose:** Choose **multiplayer document / presence / shared state** stacks for UDS products — cursors, comments, conflict-free edits — without stacking five realtime buses and a DIY CRDT.  
**Motto:** *Simple. Optimal. No hidden debt.*  
**UI note:** Collab is product UX: **presence avatars**, connection status, conflict/offline honesty. Status = **icon + label + color**. Motion: presence ticks ≤150ms chrome; don’t animate every remote keystroke.  
**Default:** **Reject full CRDT by default.** Prefer **SSE/WS broadcast** for live views; **Liveblocks** ⭐ or **Yjs + provider** when multiplayer editing is a product pillar.  
**Companions:** [`top-realtime-2026.md`](./top-realtime-2026.md) · [`top-rich-text-editors-2026.md`](./top-rich-text-editors-2026.md) · [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md)

Sources: Yjs docs & ecosystem, Automerge, Liveblocks, PartyKit multiplayer patterns, Loro/Jazz notes, presence UX research, CRDT vs OT primers 2025–2026.

---

## Decide first: do you need CRDTs?

| You need… | Ship CRDT / collab platform? |
|-----------|------------------------------|
| Live dashboard numbers | **No** — SSE / WS fanout ⭐ |
| “User X is viewing this page” | **Often no** — simple presence channel |
| Shared cursors on a canvas/doc | **Yes** — collab stack |
| Simultaneous rich-text editing | **Yes** — Yjs/Liveblocks-class |
| Comments / threads on a doc | **Maybe** — Liveblocks or custom + WS |
| Form multiplayer (two people, same settings form) | **Usually no** — locking or last-write + toast |
| Offline-first local-first app | **Yes** — CRDT/local-first carefully |
| Chat messages ordered | **No CRDT required** — server authority + WS |

**Rule of thumb:** If two users **merge concurrent structured edits** without a single lock owner, you need CRDT/OT or a vendor that owns that problem. If they only **watch** or **take turns**, keep it simple.

---

## Problem shapes

| Shape | Examples | Fit |
|-------|----------|-----|
| **Ephemeral presence** | Online list, “typing…” | WS room / Liveblocks presence / PartyKit |
| **Awareness cursors** | Named cursors on doc/canvas | Collab provider awareness API |
| **Shared document** | Rich text, whiteboard strokes | **Yjs** or **Liveblocks Storage** / Automerge |
| **Shared app state** | Multiplayer board columns | CRDT map/list or Liveblocks |
| **Comments** | Anchored threads | Vendor threads or custom + positions |
| **Conflict on forms** | Two admins, same entity | Optimistic lock / version field — not CRDT |
| **Local-first sync** | Offline notes → merge later | Automerge / Yjs + sync protocol |

---

## Hard rules

| Rule | Why |
|------|-----|
| **Reject CRDT by default** | Complexity, storage, debugging cost |
| **One collab stack** | Yjs + Automerge + Liveblocks Storage = debt |
| **Server authority for money/permissions** | CRDT is not your billing ledger |
| **Authz on every mutation path** | Presence ≠ permission to edit |
| **Offline UI is honest** | Banner + retry; no fake “saved” |
| **Presence is not PII dump** | Minimal user fields in awareness |
| **Throttle remote cursors** | Network + main-thread kindness |
| **UDS owns chrome** | No vendor demo CSS as brand |
| **Test multi-tab & multi-user** | Single-browser demos lie |
| **Document conflict policy** | Merge vs lock vs branch |
| **Backup / export** | Binary CRDT blobs need export story |
| **Status tokens** | Connected / reconnecting / offline / conflict |

---

## Top options (2026)

| # | Name | Type | Best for | UDS / product stance |
|---|------|------|----------|----------------------|
| **1** | **No CRDT — broadcast / SSE / WS** | Simple realtime | Live views, notifications, presence-lite | ⭐ **Default** |
| **2** | **[Liveblocks](https://liveblocks.io)** | Collab platform | Cursors, storage, comments, productized multiplayer | ⭐ **Default managed collab** |
| **3** | **[Yjs](https://yjs.dev)** + provider | CRDT library | Custom editors, open protocol, self-host sync | ⭐ **Default DIY CRDT** |
| **4** | **[PartyKit](https://www.partykit.io)** / rooms | Edge room compute | Presence rooms, light shared state, Yjs host | ⭐ Collab-lite / room apps |
| **5** | **[Automerge](https://automerge.org)** | CRDT library | Local-first, rich history, doc merge | Local-first / research-grade |
| **6** | **y-websocket / y-webrtc / Hocuspocus** | Yjs providers | Self-hosted Yjs sync | ⭐ Self-host Yjs path |
| **7** | **Liveblocks + Yjs** | Bridge | TipTap/Lexical Yjs with Liveblocks infra | Valid product path |
| **8** | **Cloudflare Durable Objects** | Edge actor | Sticky room authority + custom protocol | CF-native multiplayer |
| **9** | **[Loro](https://loro.dev)** / **Jazz** / emerging | Newer local-first | Experiments, specialized CRDT DX | Watch; not default |
| **10** | **OT servers (ShareDB, etc.)** | Operational transform | Legacy collab systems | Migrate-only / niche |

**Honorable:** Fluid Framework, Mirror (historical), Replicache (sync engine — related problem), ElectricSQL / PowerSync (sync ≠ full CRDT editor), Supabase Realtime presence (simple), Ably Spaces, Firebase RTDB (legacy collab patterns), TipTap Collaboration extension, BlockNote multiplayer paths.

---

## Comparison matrix

| Option | Ops | Presence/cursors | Doc CRDT | Vendor lock | Offline merge | Debt risk |
|--------|-----|------------------|----------|-------------|---------------|-----------|
| **Broadcast only** | **Low** | DIY light | No | None | No | **Lowest** |
| **Liveblocks** | **Lowest** eng | **Best productized** | Strong | Med | Supported paths | Med vendor |
| **Yjs + Hocuspocus** | Med | Via awareness | **Excellent** | Low | Yes with design | Med (you own ops) |
| **Yjs + Liveblocks** | Low | Excellent | Excellent | Med | Yes | Med |
| **PartyKit rooms** | Low–Med | Strong | Via Yjs or custom | Low–Med | DIY | Low–Med |
| **Automerge** | Med | DIY | Strong (doc model) | Low | **Strong local-first** | Med learning |
| **Durable Objects** | Med CF | DIY | DIY | CF | DIY | Med |
| **ShareDB OT** | Med | DIY | OT not CRDT | Low | Harder | Legacy complexity |
| **Emerging Loro/Jazz** | Varies | Varies | Growing | Low | Core thesis | Early adoption |

---

## Deep dives

### 1. Broadcast / no CRDT ⭐ default

| | |
|--|--|
| **What** | Server is source of truth; clients subscribe; occasional optimistic UI |
| **Pros** | Debuggable; fits REST/tRPC mental model; UDS loading/error natural |
| **Cons** | Concurrent edit conflicts need locks or last-write-wins |
| **Choose when** | Almost all SaaS admin/tools |
| **Presence-lite** | WS channel: `{ userId, name, route, lastSeen }` — not a CRDT |

---

### 2. Liveblocks ⭐ default managed collab

| | |
|--|--|
| **What** | Hosted multiplayer: Room, Presence, Storage, Yjs support, Comments, Notifications APIs |
| **Pros** | Ships cursors/storage years faster; conflict expertise; React hooks |
| **Cons** | Pricing; vendor in critical path; overkill for “who’s online” alone |
| **Debt** | **Med** vendor — still **lower** than wrong DIY CRDT |
| **Choose when** | Document/canvas/design collab is a **product pillar** |
| **Avoid when** | Only need job-progress SSE |
| **UDS** | Build presence list + cursor labels with UDS avatars/tokens; replace demo theme |

| Feature | Use |
|---------|-----|
| **Presence** | Ephemeral cursors, selections, “following” |
| **Storage** | Shared structured state without hand-rolling CRDT |
| **Yjs** | When editor ecosystem expects Y.Doc |
| **Comments** | Anchored product review workflows |

---

### 3. Yjs ⭐ default open CRDT

| | |
|--|--|
| **What** | CRDT library (`Y.Doc`, `Y.Text`, `Y.Map`, `Y.Array`) + providers for sync |
| **Pros** | De facto standard for editor collab; huge ecosystem (TipTap, ProseMirror, CodeMirror, Monaco bindings); awareness protocol for cursors |
| **Cons** | You own provider reliability, auth, persistence, compaction, backups |
| **Debt** | **Med** self-host — **Low** library itself |
| **Choose when** | Custom multiplayer editor and want portable CRDT |
| **Pair** | Hocuspocus (Node), y-websocket, PartyKit Yjs host, Liveblocks Yjs, Cloudflare workers patterns |

```text
Editor binding  ↔  Y.Doc  ↔  Provider (WS)  ↔  Persistence (DB/S3)
Awareness       ↔  cursors / names / colors
```

**Persistence rule:** Store updates or snapshots with versioning; plan vacuum/compaction; export to markdown/JSON for product portability.

---

### 4. PartyKit ⭐ rooms as code

| | |
|--|--|
| **What** | Deploy per-room server logic at the edge; great for presence and light state; can host Yjs |
| **Pros** | Excellent “one room = one process” model; DX for multiplayer tools |
| **Cons** | Not a global pub/sub replacement; platform model learning |
| **Debt** | **Low–Med** |
| **Choose when** | Lobby, whiteboard-lite, session-scoped tools |
| **UDS** | Connection chip + avatar stack in app chrome |

---

### 5. Automerge

| | |
|--|--|
| **What** | CRDT library oriented to **local-first** documents, history, and merge |
| **Pros** | Strong academic/practical local-first story; rich histories |
| **Cons** | Smaller editor-binding ecosystem than Yjs for some RTE stacks; model learning curve |
| **Debt** | **Med** |
| **Choose when** | Offline-first notebooks, mergeable documents, research-y local-first products |
| **vs Yjs** | Yjs wins default **editor collab** ecosystem; Automerge wins some **local-first doc** narratives |

---

### 6. Hocuspocus / y-websocket (Yjs providers)

| | |
|--|--|
| **What** | Server that speaks Yjs sync protocol; auth hooks; persistence hooks |
| **Pros** | Keep Yjs without Liveblocks bill; full control |
| **Cons** | You run multi-node sticky/routing, monitoring, DoS protection |
| **Choose when** | Data residency or cost demands self-host |
| **Auth** | Token on connect; per-doc ACL on load/store — never trust client doc id alone |

---

### 7. Durable Objects / custom edge authority

| | |
|--|--|
| **What** | Single-threaded room authority at edge; custom messages or embed Yjs |
| **Pros** | Strong consistency per room; CF integration |
| **Cons** | You invent protocol unless using known patterns |
| **Choose when** | Already Cloudflare-native multiplayer platform |

---

### 8. Emerging: Loro, Jazz, etc.

| | |
|--|--|
| **Stance** | Watchlist for local-first DX; **not** UDS default in 0.x product guidance |
| **Rule** | Prove with spike; don’t dual-run with Yjs |

---

## Presence & cursors (UX)

| Element | Practice |
|---------|----------|
| **Avatar stack** | Max N visible + “+K more”; names on hover/focus |
| **Cursor labels** | Name + color from **stable hash of user id** (not random each session) |
| **Colors** | Distinct but accessible on light/dark; not status colors misuse |
| **Throttle** | 30–60ms send; interpolate remote positions |
| **Follow mode** | Explicit opt-in; announce for SR |
| **Privacy** | Don’t broadcast email/private route params |
| **Self cursor** | Usually hide local cursor chrome |
| **Connection** | `Live` / `Reconnecting` / `Offline` chip — icon+label+color |
| **Reduced motion** | Optional disable cursor smoothing |

**Never** use emoji-only presence. **Never** color-only “user is editing.”

---

## Permissions & integrity

| Rule | Detail |
|------|--------|
| **Room access** | Server issues short-lived room tokens scoped to resource |
| **Field-level** | CRDT can merge forbidden fields — filter on server / use schema allowlists |
| **History rewrite** | Compaction must not resurrect deleted secrets |
| **GDPR** | User leave → purge awareness; document data deletion in CRDT store |
| **Audit** | Money, ACL, legal — server log of intent, not only CRDT blob |
| **Rate limits** | Bind awareness spam and update floods |

---

## Editor pairing

| Editor path | Collab path |
|-------------|-------------|
| TipTap | Yjs collaboration extension ⭐ or Liveblocks |
| Lexical | Yjs binding / community collab |
| BlockNote | Prefer documented multiplayer path |
| CodeMirror 6 | y-codemirror.next |
| Monaco | y-monaco |
| Canvas whiteboard | Yjs + custom shared types or Liveblocks Storage |
| Plain forms | **No CRDT** — version column + lock |

See [`top-rich-text-editors-2026.md`](./top-rich-text-editors-2026.md).

---

## Offline & sync honesty

| State | UDS UI |
|-------|--------|
| **Synced** | Optional brief success |
| **Syncing** | Info status “Syncing…” |
| **Offline edits queued** | Warning “Offline — changes will sync” |
| **Conflict needs user** | Danger/warning + resolve UI |
| **Permission lost** | Danger + read-only switch |

**Rule:** Never claim offline collab without testing partition + merge. Pair with [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md).

---

## Decision tree

```text
Do users only watch live data or presence-lite?
  → SSE/WS broadcast ⭐ — no CRDT

Is multiplayer editing a product pillar (docs, design, board)?
  → YES:
       Want managed product (cursors, comments, storage) fast?
         → Liveblocks ⭐
       Need open CRDT + self-host or editor Yjs ecosystem?
         → Yjs ⭐ + Hocuspocus/PartyKit/Liveblocks provider
       Local-first offline merge as core thesis?
         → Automerge ⭐ (or Yjs with offline design)
  → NO: stay broadcast

Session rooms / games / lobby state only?
  → PartyKit ⭐ or Durable Objects

Already Liveblocks?
  → Don’t add parallel Automerge “for flexibility”
```

### Decision block example

```markdown
### Decision
| Field | Value |
|-------|--------|
| **Pick** | Yjs + Hocuspocus for TipTap collab; presence via awareness; UDS cursor chrome |
| **Domain** | Tech stack / realtime collab |
| **Why** | Multiplayer docs are a pillar; portable CRDT; team can run Node provider |
| **Rejected** | Full Liveblocks — cost at projected seats; DIY OT — obsolete path |
| **Debt risk** | Med (ops + persistence + a11y of remote cursors) |
| **Source** | docs/research/top-collaborative-crdt-2026.md |
```

---

## Explicitly non-optimal

| Combo | Why |
|-------|-----|
| Yjs + Automerge same doc | Two merge truths |
| CRDT for checkout inventory | Integrity / money needs authority |
| Liveblocks only for “export ready” toast | Use SSE |
| Unthrottled cursor WS at 1ms | Battery & battery of servers |
| Awareness full profile PII | Privacy debt |
| No auth on room id guess | Data leak |
| Silent offline merge failures | Trust destruction |
| Vendor demo theme as product UI | Dual design system |

---

## Do / Don’t

| Do | Don’t |
|----|-------|
| Start with broadcast | Install CRDT “for scale later” |
| One collab stack | Mix Liveblocks Storage + Automerge casually |
| UDS presence + connection status | Color-only online dots |
| Server ACL on docs | Trust client document id |
| Export/backup story for CRDT | Binary blob only forever |
| Test two browsers + offline | Demo single-tab only |
| Throttle awareness | Broadcast every pointer pixel raw |

---

## How this pairs with other research

| Doc | Relationship |
|-----|----------------|
| [`top-realtime-2026.md`](./top-realtime-2026.md) | Transport layer under collab |
| [`top-rich-text-editors-2026.md`](./top-rich-text-editors-2026.md) | Editor × Yjs bindings |
| [`top-pwa-offline-2026.md`](./top-pwa-offline-2026.md) | Offline-first honesty |
| [`top-spreadsheet-grid-editing-2026.md`](./top-spreadsheet-grid-editing-2026.md) | Multiplayer sheets rare & hard |
| [`top-permissions-rbac-ui-2026.md`](./top-permissions-rbac-ui-2026.md) | Room/doc entitlements |
| [`top-in-app-notifications-2026.md`](./top-in-app-notifications-2026.md) | Comment notifications |

---

## References

- https://yjs.dev — Yjs CRDT  
- https://automerge.org — Automerge  
- https://liveblocks.io — managed collab  
- https://www.partykit.io — edge rooms  
- https://tiptap.dev/docs/editor/guide/collaborative-editing — editor collab  
- Hocuspocus / y-websocket providers  
- CRDT literature primers (Shapiro et al.) · local-first essays (Ink & Switch)  

**Last research pass:** 2026-07-17
