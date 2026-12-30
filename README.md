# Burnerhood

## Playable test download

This repository now includes a browser-based playable test build. Open
`index.html`, or run `python3 server.py` and visit `http://localhost:8000`.
The `downloads/Burnerhood-Playable-Test.zip` file is included for direct download.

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
