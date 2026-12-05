# Try another search engine

Switch between Google, Seznam, DuckDuckGo, Ecosia, Bing, and Brave from a web or image search results page. Choose and reorder the engines in the add-on settings. The add-on is [available on AMO](https://addons.mozilla.org/firefox/addon/try-another-search-engine/) for Firefox 153 and later on desktop and Android.

**The add-on collects no data at all, not even telemetry.**

1. Clone 🐑
1. Install 🔧

    ```
    npm ci             # Node.js 26 or newer: Prettier, web-ext, and the git hook that refuses unformatted commits
    ```

1. Edit & Format ✏️

    ```
    npm run format     # before a commit, the hook and CI check the same
    ```

    Search engines live in `src/common/searchEngines.js`. A new engine also needs its host in `manifest.template.json` and an icon in `icons/`.

1. Build & Try 📦

    ```
    npm run build      # manifest.template.json + src/ + icons/ → dist/, with version 0.0.0
    ```

    To try it in Firefox, open `about:debugging`, click **Load Temporary Add-on…** and select `dist/manifest.json`.

1. Check 🔎

    ```
    npm run check      # source formatting (Prettier)
    npm run lint       # builds dist/ and checks the package against the AMO rules (web-ext)
    ```

    CI runs both on every push and pull request.

1. Release 🚀

    Create a draft in GitHub Releases with a plain `N.N.N` tag, for example `1.0.2`, and write the release notes in its description. **Publish release** builds the add-on with the tag as its version and sends it with the notes to AMO, where Mozilla reviews it. Drafts, prereleases, and later edits of the description do not go to AMO.

    The workflow needs the repository secrets `AMO_JWT_ISSUER` and `AMO_JWT_SECRET` from [AMO API credentials](https://addons.mozilla.org/developers/addon/api/key/).
