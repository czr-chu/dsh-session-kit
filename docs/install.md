# Install and upgrade

## Requirements

- **DeepSeek Harness `0.2.1-rc.3`–`0.2.x`, `0.3.0-rc.2`–`0.3.x`, or `0.4.0-alpha.1`–`0.4.x`.**
  The plugin declares `engines.dsh`; a DSH build outside that range refuses to install/activate the bundle.
- **Node.js 22+** for the plugin itself (DSH 0.4 requires Node 24.22.3+ or 26.13.1+).
- A **Web or Desktop** deployment for the session-manager panel. A headless
  deployment still gets the `session_kit` agent tool but no browser UI.
- A GitHub-compatible `git` on the target machine for git-based installs.

## Install from the public repository (recommended)

```bash
# pinned release tag — reproducible and easy to audit
dsh plugin --profile web add github:czr-chu/dsh-session-kit#v0.16.0

# or track the main branch (not recommended for production)
dsh plugin --profile web add github:czr-chu/dsh-session-kit

# confirm the bundle row is present
dsh plugin --profile web list --depth 0
```

Then **restart `dsh web`** and refresh the page. The sidebar gains a
**Session manager** row and the `session_kit` agent tool becomes available.

DSH installs the package into `$DSH_HOME/profiles/web` and reads the bundle row
from `cordis.patch.yml`; published packages contain the built `lib/client.js`, so no build step or npm install is required for installation. A local checkout that edits `src/client/` must run `npm ci && npm run build:client` before restarting DSH.

## Install from a GitHub Release asset

Every tagged release workflow attaches the packed tarball, for example:

```text
https://github.com/czr-chu/dsh-session-kit/releases/download/v0.16.0/dsh-session-kit-0.16.0.tgz
```

Each release also carries a stable alias `dsh-session-kit.tgz`. The DSH Market
uses that alias through `releases/latest/download/dsh-session-kit.tgz` so a
GitHub-only install can be offered updates without an npm package.

Install the asset directly (the URL must end in `.tgz`):

```bash
dsh plugin --profile web add 'https://github.com/czr-chu/dsh-session-kit/releases/download/v0.16.0/dsh-session-kit-0.16.0.tgz'
```

### Updates through the DSH Market

Installing a version-pinned release asset via the Market makes it a fixed
archive; the Market will show the installed version but cannot offer updates
unless its catalog entry uses the floating alias above. Install the current
release with the stable alias below, or update the catalog entry first:

```bash
dsh plugin --profile web add 'https://github.com/czr-chu/dsh-session-kit/releases/latest/download/dsh-session-kit.tgz'
```

A `link:` install is intentionally reported as a linked checkout and is not
offered an update.

The Desktop/Web **Plugins → Add plugin** dialog accepts the same forms:
a package name, a GitHub repository URL, a Release `.tgz` URL, or an absolute
local directory. For a tagged Git install enter:

```text
https://github.com/czr-chu/dsh-session-kit#v0.16.0
```

or the shorthand `github:czr-chu/dsh-session-kit#v0.16.0`. Without a tag the
default branch is installed.

### What the repository must provide

For a Git URL install to work, the repository must be reachable from the target
machine and the package must be at the repository root (or addressed with a
`path:` fragment). It must contain:

- a root `package.json` with `dsh.bundle.patch` and, for this UI, `dsh.client`;
- a committed browser artifact (`lib/client.js` here) unless the package has a
  `prepare` build script that the installer is allowed to run;
- `exports` and `files` covering the Host entry, `./client`, patch, locales and
  icon;
- a compatible `engines.dsh`;
- optionally a Git tag for a reproducible install.

The public repository satisfies these; the Release asset is optional and is
convenient for machines without Git access to GitHub. A private fork requires
the target machine's Git credential helper or SSH key.

## Install from npm (not available under this name)

The npm package name `dsh-session-kit` is already used by an unrelated project,
so this plugin is not published under that name and
`dsh plugin --profile web add dsh-session-kit` would install the wrong plugin.
Use the GitHub or Release-tarball commands above. If this project is later
published under a unique name, replace the package name in these commands and
in the market entry; the plugin itself does not depend on the npm name.

## Private fork (optional)

Private forks install the same way, but the target machine's git must already be
authenticated to GitHub. DSH does not store GitHub credentials.

```bash
# SSH (the machine needs a working GitHub key)
dsh plugin --profile web add git+ssh://git@github.com/<your-org>/dsh-session-kit.git#v0.16.0

# HTTPS (a git credential helper must already hold a token)
dsh plugin --profile web add https://github.com/<your-org>/dsh-session-kit.git#v0.16.0
```

Never paste a token into a command line or commit it anywhere; use the platform
credential helper instead.

## Linked checkout (development only)

```bash
dsh plugin --profile web add <path-to-local-checkout>
```

A linked checkout picks up source edits on the next DSH restart, which is handy
while iterating but not intended for production installs.

## Upgrade, uninstall and restart

```bash
# upgrade to a newer pinned tag (replace <newer-tag>, e.g. #v0.16.0)
dsh plugin --profile web add github:czr-chu/dsh-session-kit#<newer-tag>
# or, for a registry/git install:
dsh plugin --profile web update dsh-session-kit

# remove the plugin
dsh plugin --profile web remove dsh-session-kit
```

**Restart `dsh web` after install, upgrade or removal** — bundle rows are not
hot-reloaded in the browser. A page refresh is enough once the server restarted.

## Verify the install

1. `dsh plugin --profile web list --depth 0` shows `dsh-session-kit`.
2. The sidebar contains **Session manager**; opening it lists sessions grouped by
   workspace (main conversations only, archived rows marked).
3. In a headless deployment, ask the agent to call the `session_kit` tool with
   `action=list`.

## Custom plugin index (optional, experimental)

DSH can browse a static plugin index (Settings → Plugins → custom indexes).
An entry may point at the public repository and a pinned commit:

```json
{
  "name": "dsh-session-kit",
  "versions": [
    {
      "version": "0.16.0",
      "source": {
        "type": "git",
        "url": "https://github.com/czr-chu/dsh-session-kit",
        "commit": "<full commit sha of the v0.16.0 tag>"
      }
    }
  ]
}
```

For a private repository, plain `https` index entries cannot authenticate; use
the `git+ssh` install command above or publish the package to a registry.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Install refused with an engines/version message | The running DSH is older than the declared `engines.dsh` range; upgrade DSH or use an older plugin tag. |
| No Session manager row after install | `dsh web` was not restarted, or the installed profile is not the one being served. |
| Git install fails to authenticate | The target machine has no valid SSH key/credential helper for the private fork. |
| Share import fails with `share-fetch`/`share-api` | The deployment cannot reach `chat.deepseek.com`, or the share link was deleted/private. |

## Uninstall and data

Removing the plugin does not delete your sessions, exports or trash directories.
`$DSH_HOME/session-kit-trash` is only removed when you delete it yourself.
