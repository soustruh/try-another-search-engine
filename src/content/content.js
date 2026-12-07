async function main() {
    try {
        const source = searchEngines.find((engine) => engine.hosts.includes(location.hostname));
        if (!source) return;

        const stored = await browser.storage.sync.get([
            "engineOrder",
            "disabledEngines",
            "toolbarPosition",
        ]);
        const settings = normalizeEngineSettings(stored);
        const engines = settings.engineOrder
            .filter((id) => !settings.disabledEngines.includes(id))
            .map((id) => searchEngines.find((engine) => engine.id === id));
        if (engines.every((engine) => engine.id === source.id)) return;

        const toolbar = document.createElement("div");
        toolbar.id = "pmsAddon";

        const links = document.createElement("span");
        links.id = "links";
        toolbar.appendChild(links);

        const searchLinks = engines.map((engine) => {
            const link = document.createElement("a");
            link.title = engine.name;
            if (engine.id === source.id) link.classList.add("disabled");

            const icon = document.createElement("img");
            icon.src = browser.runtime.getURL(engine.icon);
            icon.alt = engine.name;
            icon.width = 32;
            icon.height = 32;
            link.appendChild(icon);
            links.appendChild(link);

            return { engine, link };
        });

        const close = document.createElement("a");
        close.id = "switch";
        close.href = "#";
        close.textContent = "×";
        close.addEventListener("click", (event) => {
            event.preventDefault();
            toolbar.classList.add("hide");
            toolbar.inert = true;
        });
        toolbar.appendChild(close);

        // Narrow screens have no room for the toolbar at the top.
        const narrowScreen = matchMedia("(max-width: 799px)");
        const showPosition = () => {
            toolbar.dataset.position = narrowScreen.matches
                ? "right"
                : (stored.toolbarPosition ?? "top");
        };
        showPosition();
        narrowScreen.addEventListener("change", showPosition);

        watchSearchPage((page) => updateToolbar(toolbar, searchLinks, page));
    } catch (error) {
        console.error("Try Another Search Engine:", error);
    }
}

function updateToolbar(toolbar, searchLinks, page) {
    toolbar.hidden = !page;
    if (!page) return;

    const mode = page.mode === "images" ? "images" : "web";
    const query = encodeURIComponent(page.query);
    for (const { engine, link } of searchLinks) {
        if (engine.id === page.engine.id) continue;
        link.href = engine[mode] + query;
    }
    if (!toolbar.isConnected) document.body.appendChild(toolbar);
}

function watchSearchPage(onChange) {
    let previousUrl;
    function checkUrl() {
        const url = location.href;
        if (url === previousUrl) return;
        previousUrl = url;
        onChange(getSearchPage(new URL(url)));
    }

    checkUrl();
    window.navigation.addEventListener("currententrychange", checkUrl);
}

main();
