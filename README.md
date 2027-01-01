# Burnerhood

## Android APK

Download and install `downloads/Burnerhood-Playable-Test.apk` on an Android 6.0+
device. If Android blocks installation, allow installs from your browser or file
manager for this APK, then open **Burnerhood**. It is a self-signed test APK,
not a Play Store release.

Direct APK download: https://github.com/sevencast2022mm-hue/Burnerhood-/releases/latest/download/Burnerhood-Playable-Test.apk

The APK is a WebView wrapper around the included browser game. Its local
single-player match works offline. Invite-room presence is a same-browser-tab
demo only; there is no cross-device online service. The APK hasn't been
installed on a physical device in this environment.

For desktop testing, open `index.html` or run `python3 server.py` and visit
`http://localhost:8000`. `downloads/Burnerhood-Playable-Test.zip` contains the
browser build.

An Unreal Engine 5 C++ foundation for an original 1v1 fighting game. Open
`Burnerhood.uproject` in Unreal Engine 5.4 or newer and let Unreal generate the
IDE project files before building.

## Current implementation

- Replicated character movement using Unreal's server-authoritative character
  movement.
- Server-validated light/heavy attack requests, swept hit detection, health,
  directional blocking, dodge invulnerability, hit stun, and knockout state.
- Keyboard and gamepad input bindings.
- A data-only roster of twelve original fighter concepts.
- Blueprint events on the combat component for connecting animation and UI
  assets without tying gameplay rules to a particular animation pack.

Controls: WASD move, mouse to turn/look, J light attack, K heavy attack, hold
Left Shift to block, Space to dodge. Gamepad movement and combat bindings are
included in `Config/DefaultInput.ini`.

## Important scope and setup

This repository started empty. It contains no Unreal Engine installation,
character meshes, animation sequences, materials, sound, levels, uploaded
environment references, or multiplayer hosting configuration. Therefore it
does **not** claim AAA visuals, motion capture, completed character selection,
living arenas, a finished menu, or a working cross-device invitation service.
The roster is metadata, not twelve modeled fighters. Those features require
production art/content and project assets.

Combat RPCs and actor replication are ready to run in a listen-server session
once the project is built in Unreal. This is not a deployed online service:
playing across separate internet connections still requires configuring an
online subsystem (such as EOS or Steam), session discovery/invites, platform
credentials, and hosted or peer-to-peer transport. A link cannot join a room
until that service and a client-facing invite flow are implemented and deployed.

The project has not been compiled here because Unreal Engine is not installed
in this environment.
