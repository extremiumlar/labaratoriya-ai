(function () {
    var path = window.location.pathname || "";
    if (path !== "/" && path !== "") {
        return;
    }
    try {
        if (localStorage.getItem("ym_seen_labs_prompt")) {
            return;
        }
    } catch (_e) {
        return;
    }

    var wrap = document.createElement("div");
    wrap.id = "ymLabsEntryPrompt";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute(
        "aria-label",
        "Laboratoriyalar bo'limiga yo'naltirish",
    );
    wrap.innerHTML =
        '<div class="ym-labs-backdrop"></div>' +
        '<div class="ym-labs-card">' +
        '<p class="ym-labs-kicker">Xush kelibsiz</p>' +
        '<h2 class="ym-labs-title">Avvalo «Laboratoriyalar» bo‘limiga kiring</h2>' +
        '<p class="ym-labs-text">Virtual tajribalar va PhET simulyatsiyalari ro‘yxati shu yerda — zanjir, optika va boshqa mashg‘ulotlarni tanlang.</p>' +
        '<div class="ym-labs-actions">' +
        '<a href="/labs/" class="ym-labs-primary">Laboratoriyalar</a>' +
        '<button type="button" class="ym-labs-secondary" id="ymLabsPromptDismiss">Keyinroq</button>' +
        '</div>' +
        "</div>";

    document.body.appendChild(wrap);

    function finish() {
        try {
            localStorage.setItem("ym_seen_labs_prompt", "1");
        } catch (_e2) {}
        wrap.remove();
    }

    var goLabs = wrap.querySelector(".ym-labs-primary");
    if (goLabs) {
        goLabs.addEventListener("click", function () {
            try {
                localStorage.setItem("ym_seen_labs_prompt", "1");
            } catch (_e3) {}
        });
    }
    wrap.querySelector("#ymLabsPromptDismiss").addEventListener("click", finish);
    wrap.querySelector(".ym-labs-backdrop").addEventListener("click", finish);
})();
