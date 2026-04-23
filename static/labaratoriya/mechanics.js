const scene = document.getElementById("mechanicsLab");
const statusText = document.getElementById("mechanicsStatus");
const containerPosText = document.getElementById("mechContainerPos");
const boatLagText = document.getElementById("mechBoatLag");
const accelText = document.getElementById("mechAccel");

const paperStack = document.createElement("div");
paperStack.className = "paper-stack";
const bench = document.createElement("div");
bench.className = "bench";
const tank = document.createElement("div");
tank.className = "tank";
const water = document.createElement("div");
water.className = "water";
const waterWave = document.createElement("div");
waterWave.className = "water-wave";
const boat = document.createElement("div");
boat.className = "boat";
const dragLabel = document.createElement("div");
dragLabel.className = "drag-label";
dragLabel.textContent = "Kantenerni ushlab chayqating";
const hud = document.createElement("div");
hud.className = "hud";
hud.innerHTML = `
    <div class="hud-title">Jonli o'lchovlar</div>
    <div class="meter">
        <div class="meter-label">Siljish</div>
        <div class="meter-track"><div id="mechDispBar" class="meter-fill"></div></div>
    </div>
    <div class="meter">
        <div class="meter-label">Inersiya javobi</div>
        <div class="meter-track"><div id="mechLagBar" class="meter-fill"></div></div>
    </div>
    <div class="meter">
        <div class="meter-label">Tezlanish</div>
        <div class="meter-track"><div id="mechAccBar" class="meter-fill"></div></div>
    </div>
`;

water.appendChild(waterWave);
tank.appendChild(water);
scene.appendChild(paperStack);
scene.appendChild(bench);
scene.appendChild(tank);
scene.appendChild(boat);
scene.appendChild(dragLabel);
scene.appendChild(hud);
const dispBar = document.getElementById("mechDispBar");
const lagBar = document.getElementById("mechLagBar");
const accBar = document.getElementById("mechAccBar");

let dragging = false;
let prevX = 0;
let targetTankX = 0;
let tankX = 0;
let tankV = 0;
let lastTankV = 0;
let boatX = 0;
let boatV = 0;
let waveAmp = 0;
let waveT = 0;
let peakAcceleration = 0;
let peakLag = 0;

const session = initLabSession({
    labSlug: "mechanics",
    stepDoneId: "mechStepsDone",
    selfInputId: "mechAnswer",
    selfCheckBtnId: "mechCheckBtn",
    selfResultId: "mechCheckResult",
    studentNameId: "mechStudentName",
    notesId: "mechNote",
    saveBtnId: "mechSaveBtn",
    saveResultId: "mechSaveResult",
    expectedValue: 2,
    tolerance: 0.9,
    collectMetrics: () => ({
        peak_accel: Number(peakAcceleration.toFixed(2)),
        peak_lag_cm: Number((peakLag * 0.22).toFixed(2)),
    }),
});

function setStatus(msg) {
    statusText.textContent = msg;
}

function resetLab() {
    dragging = false;
    targetTankX = 0;
    tankX = 0;
    tankV = 0;
    lastTankV = 0;
    boatX = 0;
    boatV = 0;
    waveAmp = 0;
    waveT = 0;
    peakAcceleration = 0;
    peakLag = 0;
    tank.style.transform = "translateX(0px)";
    boat.style.transform = "translateX(0px)";
    waterWave.style.transform = "translateX(0px)";
    setStatus("Kantenerni o'ng-chapga torting: qayiqcha inersiya sababli kechikib harakat qiladi.");
}

tank.addEventListener("pointerdown", (e) => {
    dragging = true;
    prevX = e.clientX;
    tank.style.cursor = "grabbing";
    session.markStep(0);
});

scene.addEventListener("pointerup", () => {
    dragging = false;
    tank.style.cursor = "grab";
});

scene.addEventListener("pointerleave", () => {
    dragging = false;
    tank.style.cursor = "grab";
});

scene.addEventListener("pointermove", (e) => {
    if (!dragging) {
        return;
    }
    const dx = e.clientX - prevX;
    prevX = e.clientX;
    targetTankX = Math.max(-140, Math.min(140, targetTankX + dx));
});

function animate() {
    const spring = (targetTankX - tankX) * 0.12;
    tankV += spring;
    tankV *= 0.78;
    tankX += tankV;

    const acceleration = tankV - lastTankV;
    lastTankV = tankV;
    peakAcceleration = Math.max(peakAcceleration, Math.abs(acceleration) * 1.8);

    boatV += -acceleration * 4.5;
    boatV += (-boatX - tankX * 0.35) * 0.015;
    boatV *= 0.92;
    boatX += boatV;
    boatX = Math.max(-180, Math.min(180, boatX));
    peakLag = Math.max(peakLag, Math.abs(boatX));

    waveAmp = Math.min(28, waveAmp * 0.9 + Math.abs(acceleration) * 22);
    waveT += 0.11;
    const waveShift = Math.sin(waveT) * waveAmp;

    tank.style.transform = `translateX(${tankX}px)`;
    waterWave.style.transform = `translateX(${waveShift}px)`;
    waterWave.style.top = `${-20 + Math.sin(waveT * 1.7) * (waveAmp * 0.15)}px`;

    const bob = Math.sin(waveT * 2.2) * (waveAmp * 0.08);
    boat.style.left = "50%";
    boat.style.transform = `translateX(${tankX * 0.45 + boatX}px) translateY(${bob}px) rotate(${(-tankV + boatV) * 0.8}deg)`;

    containerPosText.textContent = `Kantener siljishi: ${(tankX * 0.28).toFixed(1)} sm`;
    boatLagText.textContent = `Qayiqcha nisbiy siljishi: ${(boatX * 0.22).toFixed(1)} sm`;
    accelText.textContent = `Taxminiy tezlanish: ${(Math.abs(acceleration) * 1.8).toFixed(2)} m/s²`;
    if (Math.abs(boatX) > 18) {
        session.markStep(1);
    }
    if (Math.abs(acceleration) * 1.8 > 1.2) {
        session.markStep(2);
    }
    dispBar.style.width = `${Math.min(100, Math.abs(tankX) / 1.4)}%`;
    lagBar.style.width = `${Math.min(100, Math.abs(boatX) / 1.8)}%`;
    accBar.style.width = `${Math.min(100, Math.abs(acceleration) * 180)}%`;

    requestAnimationFrame(animate);
}

document.getElementById("resetMechanics").addEventListener("click", resetLab);
resetLab();
animate();
