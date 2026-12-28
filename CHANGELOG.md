# Changes

Each version has its own commit. Your project keeps the version in its workflow file until you change it.

## 1.0.0

The first version for everyone.

- Four checks: passwords and keys, packages, risky code and settings. [Everything they look for](docs/rules.md).
- Eleven programming languages, and the package lists of npm, yarn, pnpm, Bun, Python, PHP, Ruby, Go, Dart,
  Rust, C# and Gradle.
- Settings of web projects, containers, mobile apps and Firebase.
- Only a problem that is new compared with `live` stops a change.
- A second action moves `live` forward after a pass, so a host can publish only what passed.
- A problem can be accepted in `.nincol/accepted.json`, with a reason, for at most 90 days.
- A weekly run reports serious holes in packages that became known in the last 30 days.
- The result names what could not be read, and its headline says so.
