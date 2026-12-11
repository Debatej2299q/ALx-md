# Runtime data

This folder stores runtime state:

- `database.json` — group settings, warnings, users and command statistics.
- `settings.json` — settings changed with `.settings` or `.setprefix`.

Both files are ignored by git. Delete `settings.json` to fall back to `.env`, or
delete `database.json` to reset group settings and statistics.
