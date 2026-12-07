const list = document.getElementById("engines");
const rowTemplate = document.getElementById("engine").content.firstElementChild;
const positionForm = document.getElementById("position");

function saveOptions() {
    const rows = [...list.children];
    browser.storage.sync.set({
        engineOrder: rows.map((row) => row.dataset.id),
        disabledEngines: rows
            .filter((row) => !row.querySelector("input").checked)
            .map((row) => row.dataset.id),
    });
}

async function restoreOptions() {
    const stored = await browser.storage.sync.get([
        "engineOrder",
        "disabledEngines",
        "toolbarPosition",
    ]);
    const settings = normalizeEngineSettings(stored);
    positionForm.elements.position.value = stored.toolbarPosition ?? "top";
    for (const id of settings.engineOrder) {
        const engine = searchEngines.find((engine) => engine.id === id);
        const row = rowTemplate.cloneNode(true);
        row.dataset.id = id;
        row.querySelector("input").checked = !settings.disabledEngines.includes(id);
        row.querySelector("img").src = browser.runtime.getURL(engine.icon);
        row.querySelector("span").textContent = engine.name;
        list.appendChild(row);
    }
}

function moveEngine(event) {
    const button = event.target.closest("button");
    if (!button) return;

    // Move the neighbour, not the row, so the focused button keeps its focus.
    const row = button.closest("li");
    if (button.classList.contains("up")) {
        row.after(row.previousElementSibling);
    } else {
        row.before(row.nextElementSibling);
    }
    saveOptions();
}

async function resetOptions() {
    await browser.storage.sync.clear();
    list.replaceChildren();
    await restoreOptions();
}

document.addEventListener("DOMContentLoaded", restoreOptions);
list.addEventListener("change", saveOptions);
list.addEventListener("click", moveEngine);
positionForm.addEventListener("change", (event) =>
    browser.storage.sync.set({ toolbarPosition: event.target.value }),
);
document.getElementById("reset").addEventListener("click", resetOptions);
