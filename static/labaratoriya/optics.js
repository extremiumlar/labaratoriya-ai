const scene = document.getElementById("opticsLab");
const statusText = document.getElementById("opticsStatus");
const objectDistText = document.getElementById("objectDist");
const imageDistText = document.getElementById("imageDist");
const focalLengthText = document.getElementById("focalLengthOut");
const magText = document.getElementById("magOut");
const focusErrorText = document.getElementById("focusError");
const snapBtn = document.getElementById("snapOpticsFocus");

const candle = document.createElement("div");
candle.className = "candle";
candle.setAttribute("title", "Sham — sudrang");
const flame = document.createElement("div");
flame.className = "flame";
const lens = document.createElement("div");
lens.className = "lens";
lens.setAttribute("title", "Lupa — sudrang");
const screen = document.createElement("div");
screen.className = "screen";
screen.setAttribute("title", "Ekran — sudrang");

const labelC = document.createElement("div");
const labelL = document.createElement("div");
const labelS = document.createElement("div");
[labelC, labelL, labelS].forEach((el) => {
    el.className = "optics-drag-label";
});
labelC.textContent = "Sham";
labelL.textContent = "Lupa";
labelS.textContent = "Ekran";

const hud = document.createElement("div");
hud.className = "hud";
hud.innerHTML = `
    <div class="hud-title">Optik o'lchov paneli</div>
    <div class="hud-focal" id="optHudFocal">f ≈ — sm</div>
    <div class="meter">
        <div class="meter-label">do (obyekt masofasi)</div>
        <div class="meter-track"><div id="optDoBar" class="meter-fill"></div></div>
    </div>
    <div class="meter">
        <div class="meter-label">di (tasvir masofasi)</div>
        <div class="meter-track"><div id="optDiBar" class="meter-fill"></div></div>
    </div>
    <div class="meter">
        <div class="meter-label">Fokus mosligi</div>
        <div class="meter-track"><div id="optFocusBar" class="meter-fill"></div></div>
    </div>
`;

const svgLayer = document.createElementNS("http://www.w3.org/2000/svg", "svg");
svgLayer.classList.add("optics-svg-layer");
svgLayer.setAttribute("aria-hidden", "true");
svgLayer.setAttribute("width", "100%");
svgLayer.setAttribute("height", "100%");
scene.appendChild(svgLayer);

const rays = [];
for (let i = 0; i < 5; i += 1) {
    const ray = document.createElement("div");
    ray.className = "ray";
    scene.appendChild(ray);
    rays.push(ray);
}

scene.appendChild(candle);
scene.appendChild(flame);
scene.appendChild(lens);
scene.appendChild(screen);
scene.appendChild(labelC);
scene.appendChild(labelL);
scene.appendChild(labelS);
scene.appendChild(hud);

const doBar = document.getElementById("optDoBar");
const diBar = document.getElementById("optDiBar");
const focusBar = document.getElementById("optFocusBar");
const optHudFocal = document.getElementById("optHudFocal");

let lit = false;
let candleN = 0.07;
let lensN = 0.38;
let screenN = 0.82;
let bestFocusErrorCm = 999;

const session = initLabSession({
    labSlug: "optics",
    stepDoneId: "optStepsDone",
    selfInputId: "optAnswer",
    selfCheckBtnId: "optCheckBtn",
    selfResultId: "optCheckResult",
    studentNameId: "optStudentName",
    notesId: "optNote",
    saveBtnId: "optSaveBtn",
    saveResultId: "optSaveResult",
    expectedValue: 1,
    tolerance: 1.5,
    collectMetrics: () => ({
        best_focus_error_cm: Number(bestFocusErrorCm.toFixed(2)),
        lens_pos_ratio: Number(lensN.toFixed(3)),
        screen_pos_ratio: Number(screenN.toFixed(3)),
    }),
});

let dragState = null;

function sceneW() {
    return Math.max(scene.clientWidth, 200);
}

function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
}

function nToPx(n) {
    return n * sceneW();
}

function setTx(el, text) {
    if (el) {
        el.textContent = text;
    }
}

function setStatus(msg) {
    setTx(statusText, msg);
}

function updateOpticsSvg(w, h, lensX, focalPx, rayY) {
    svgLayer.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const fL = lensX - focalPx;
    const fR = lensX + focalPx;
    const dash = "6 5";
    svgLayer.innerHTML = `
        <line x1="0" y1="${rayY}" x2="${w}" y2="${rayY}" stroke="rgba(148,163,184,0.4)" stroke-width="1" stroke-dasharray="${dash}"/>
        <line x1="${lensX}" y1="${rayY - 14}" x2="${lensX}" y2="${rayY + 14}" stroke="rgba(96,165,250,0.55)" stroke-width="2"/>
        <line x1="${fL}" y1="${rayY - 10}" x2="${fL}" y2="${rayY + 10}" stroke="rgba(203,213,225,0.85)" stroke-width="2"/>
        <line x1="${fR}" y1="${rayY - 10}" x2="${fR}" y2="${rayY + 10}" stroke="rgba(203,213,225,0.85)" stroke-width="2"/>
        <text x="${fL}" y="${rayY + 22}" font-size="11" fill="#cbd5e1" text-anchor="middle" font-family="system-ui,sans-serif">F</text>
        <text x="${fR}" y="${rayY + 22}" font-size="11" fill="#cbd5e1" text-anchor="middle" font-family="system-ui,sans-serif">F'</text>
        <text x="${lensX}" y="${rayY - 20}" font-size="10" fill="rgba(96,165,250,0.75)" text-anchor="middle" font-family="system-ui,sans-serif">linza</text>
    `;
}

function placeLabels() {
    const h = Math.max(scene.clientHeight, 320);
    const topY = h * 0.62;
    labelC.style.left = `${nToPx(candleN)}px`;
    labelC.style.top = `${topY}px`;
    labelL.style.left = `${nToPx(lensN)}px`;
    labelL.style.top = `${topY}px`;
    labelS.style.left = `${nToPx(screenN)}px`;
    labelS.style.top = `${topY}px`;
}

function drawRays() {
    const w = sceneW();
    const candleX = nToPx(candleN);
    const lensX = nToPx(lensN);
    const screenX = nToPx(screenN);

    candle.style.left = `${candleX}px`;
    flame.style.left = `${candleX + 6}px`;
    lens.style.left = `${lensX}px`;
    screen.style.left = `${screenX}px`;
    placeLabels();

    const pxPerCm = w / 48;
    const focalPx = w * 0.22;
    const fCm = focalPx / pxPerCm;
    const doPx = Math.max(w * 0.08, lensX - (candleX + 24));
    const diPxRaw = 1 / (1 / focalPx - 1 / doPx);
    const diPx = Number.isFinite(diPxRaw) ? diPxRaw : 9999;
    const expectedScreenX = lensX + diPx;
    const focusErrPx = Math.abs(screenX - expectedScreenX);

    const doCm = doPx / pxPerCm;
    const focusErrCm = focusErrPx / pxPerCm;
    bestFocusErrorCm = Math.min(bestFocusErrorCm, focusErrCm);

    setTx(objectDistText, `Obyekt masofasi (do): ${doCm.toFixed(1)} sm`);
    setTx(
        imageDistText,
        Number.isFinite(diPxRaw) && diPxRaw > 0 && diPxRaw < 1e7
            ? `Hisoblangan tasvir masofasi (di): ${(diPxRaw / pxPerCm).toFixed(1)} sm`
            : "Hisoblangan tasvir masofasi (di): cheksiz",
    );
    setTx(focalLengthText, `Fokus masofasi (f): ${fCm.toFixed(1)} sm`);
    setTx(optHudFocal, `f ≈ ${fCm.toFixed(1)} sm`);

    if (Number.isFinite(diPxRaw) && diPxRaw > 0 && doPx > 1e-6) {
        const gamma = diPxRaw / doPx;
        setTx(magText, `Kattalashtirish (Γ): ${gamma.toFixed(2)}× (|di/do|)`);
    } else {
        setTx(magText, "Kattalashtirish (Γ): —");
    }

    setTx(focusErrorText, `Fokus xatoligi: ${focusErrCm.toFixed(1)} sm`);
    if (doBar) doBar.style.width = `${Math.min(100, (doPx / w) * 140)}%`;
    if (diBar) diBar.style.width = `${Math.min(100, (Math.min(diPx, w * 1.2) / (w * 1.2)) * 100)}%`;
    if (focusBar) focusBar.style.width = `${Math.max(0, 100 - Math.min(100, (focusErrPx / (w * 0.25)) * 100))}%`;

    const h = Math.max(scene.clientHeight, 320);
    const rayTopPx = h * 0.48;
    updateOpticsSvg(w, h, lensX, focalPx, rayTopPx);
    rays.forEach((ray, i) => {
        ray.style.top = `${rayTopPx + (i - 2) * 10}px`;
        ray.style.left = `${candleX + 30}px`;
        ray.style.width = `${Math.max(20, screenX - (candleX + 30))}px`;
        if (!lit) {
            ray.style.opacity = 0;
            return;
        }
        ray.style.opacity = 1;
        const focusX = expectedScreenX;
        const error = Math.abs(screenX - focusX);
        const spread = Math.min(16, error / 10 + 2);
        const base = (focusX - (candleX + 30)) / 36;
        const angle = (i - 2) * spread + base * 0.25;
        ray.style.transform = `rotate(${angle}deg)`;
    });

    if (!lit) {
        setStatus("Avval shamni yoqing.");
        screen.style.boxShadow = "none";
        lens.classList.remove("lens--focused");
        if (snapBtn) snapBtn.disabled = true;
        return;
    }
    session.markStep(0);

    if (snapBtn) snapBtn.disabled = false;

    const err = focusErrPx;
    if (err < w * 0.025) {
        session.markStep(1);
        session.markStep(2);
        screen.style.boxShadow = "0 0 36px #fde047";
        lens.classList.add("lens--focused");
        setStatus("Fokus topildi: yupqa linza formulasi bo'yicha tasvir ekran tekisligiga tushdi.");
    } else if (err < w * 0.08) {
        screen.style.boxShadow = "0 0 14px #facc15";
        lens.classList.remove("lens--focused");
        setStatus("Yaqinlashdingiz. Lupa/ekran yoki sham joyini ozgina moslang.");
    } else {
        screen.style.boxShadow = "none";
        lens.classList.remove("lens--focused");
        setStatus("Fokus xatosi katta. do, di va f orasidagi bog'lanishni amalda tekshiring.");
    }
}

function resetOptics() {
    lit = false;
    flame.style.opacity = 0;
    flame.style.boxShadow = "none";
    candleN = 0.07;
    lensN = 0.38;
    screenN = 0.82;
    bestFocusErrorCm = 999;
    drawRays();
}

function clientToNorm(clientX) {
    const box = scene.getBoundingClientRect();
    const x = clientX - box.left - dragState.shiftX;
    return clamp(x / box.width, 0.03, 0.97);
}

function onWindowMove(e) {
    if (!dragState) {
        return;
    }
    const n = clientToNorm(e.clientX);
    if (dragState.role === "candle") {
        candleN = n;
        if (lensN <= candleN + 0.04) lensN = candleN + 0.04;
        if (screenN <= lensN + 0.04) screenN = lensN + 0.04;
    } else if (dragState.role === "lens") {
        lensN = n;
        if (lensN <= candleN + 0.04) lensN = candleN + 0.04;
        if (screenN <= lensN + 0.04) screenN = lensN + 0.04;
    } else {
        screenN = n;
        if (screenN <= lensN + 0.04) screenN = lensN + 0.04;
    }
    drawRays();
}

function onWindowUp(e) {
    if (dragState && dragState.el) {
        dragState.el.style.cursor = "grab";
    }
    dragState = null;
    window.removeEventListener("pointermove", onWindowMove);
    window.removeEventListener("pointerup", onWindowUp);
    window.removeEventListener("pointercancel", onWindowUp);
}

function bindDrag(el, role) {
    el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        dragState = {
            el,
            role,
            shiftX: e.clientX - el.getBoundingClientRect().left,
        };
        el.style.cursor = "grabbing";
        window.addEventListener("pointermove", onWindowMove);
        window.addEventListener("pointerup", onWindowUp);
        window.addEventListener("pointercancel", onWindowUp);
    });
}

bindDrag(candle, "candle");
bindDrag(lens, "lens");
bindDrag(screen, "screen");

document.getElementById("ignite").addEventListener("click", () => {
    lit = true;
    flame.style.opacity = 1;
    flame.style.boxShadow = "0 0 26px #facc15";
    drawRays();
});

document.getElementById("resetOptics").addEventListener("click", resetOptics);

if (snapBtn) {
    snapBtn.addEventListener("click", () => {
        if (!lit) {
            return;
        }
        const w = sceneW();
        const candleX = nToPx(candleN);
        const lensX = nToPx(lensN);
        const doPx = Math.max(w * 0.08, lensX - (candleX + 24));
        const focalPx = w * 0.22;
        const diPxRaw = 1 / (1 / focalPx - 1 / doPx);
        if (!Number.isFinite(diPxRaw) || diPxRaw <= 0) {
            setStatus("Bu holatda real tasvir cheksiz uzoqda — sham yoki linzani yaqinroq qiling.");
            return;
        }
        const expectedScreenX = lensX + diPxRaw;
        screenN = clamp(expectedScreenX / w, lensN + 0.04, 0.97);
        drawRays();
    });
}

let resizeTimer;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawRays, 80);
});

resetOptics();
