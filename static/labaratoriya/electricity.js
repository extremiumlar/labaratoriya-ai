const scene = document.getElementById("electricLab");
const statusText = document.getElementById("electricStatus");
const rubInfo = document.getElementById("rubInfo");
const material = document.getElementById("rodMaterial");
const chargeLevelText = document.getElementById("chargeLevel");
const ballStateText = document.getElementById("ballState");
const fieldStrengthText = document.getElementById("fieldStrength");

const desk = document.createElement("div");
desk.className = "electric-desk";
const cloth = document.createElement("div");
cloth.className = "cloth";
const rod = document.createElement("div");
rod.className = "rod";
const pendulumWrap = document.createElement("div");
pendulumWrap.className = "pendulum-wrap";
const string = document.createElement("div");
string.className = "string";
const ball = document.createElement("div");
ball.className = "metal-ball";
pendulumWrap.appendChild(string);
pendulumWrap.appendChild(ball);
const electroscope = document.createElement("div");
electroscope.className = "electroscope";
const hud = document.createElement("div");
hud.className = "hud";
hud.innerHTML = `
    <div class="hud-title">Elektrostatik ko'rsatkich</div>
    <div class="meter">
        <div class="meter-label">Zaryad darajasi</div>
        <div class="meter-track"><div id="elecChargeBar" class="meter-fill"></div></div>
    </div>
    <div class="meter">
        <div class="meter-label">Maydon kuchi</div>
        <div class="meter-track"><div id="elecFieldBar" class="meter-fill"></div></div>
    </div>
    <div class="meter">
        <div class="meter-label">Shar og'ishi</div>
        <div class="meter-track"><div id="elecDeflectBar" class="meter-fill"></div></div>
    </div>
`;
const leafL = document.createElement("div");
leafL.className = "leaf left";
const leafR = document.createElement("div");
leafR.className = "leaf right";

electroscope.appendChild(leafL);
electroscope.appendChild(leafR);
scene.appendChild(desk);
scene.appendChild(cloth);
scene.appendChild(pendulumWrap);
scene.appendChild(electroscope);
scene.appendChild(rod);
scene.appendChild(hud);
const chargeBar = document.getElementById("elecChargeBar");
const fieldBar = document.getElementById("elecFieldBar");
const deflectBar = document.getElementById("elecDeflectBar");

const papers = [];
const paperStates = [];
for (let i = 0; i < 24; i += 1) {
    const bit = document.createElement("div");
    bit.className = "paper-bit";
    const bx = 230 + (i % 8) * 24;
    const by = 360 + Math.floor(i / 8) * 24;
    bit.style.left = `${bx}px`;
    bit.style.top = `${by}px`;
    scene.appendChild(bit);
    papers.push(bit);
    paperStates.push({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        rot: 0,
        rv: 0,
        phase: Math.random() * Math.PI * 2,
        phase2: Math.random() * Math.PI * 2,
        baseX: bx + 11 / 2,
        baseY: by + 14 / 2,
    });
}

let rubCount = 0;
let charged = false;
let drag = false;
let shiftX = 0;
let shiftY = 0;
let lastRodX = 50;
let lastRubDir = 0;
let strokeDistance = 0;
let rodCharge = 0;
let ballCharge = 0;
let theta = 0;
let omega = 0;
let touchLatched = false;
let rodVelX = 0;
let rodVelY = 0;
let prevRodCx = 0;
let prevRodCy = 0;
let rodVelReady = false;
let maxField = 0;
let maxDeflect = 0;

const session = initLabSession({
    labSlug: "electricity",
    stepDoneId: "elecStepsDone",
    selfInputId: "elecAnswer",
    selfCheckBtnId: "elecCheckBtn",
    selfResultId: "elecCheckResult",
    studentNameId: "elecStudentName",
    notesId: "elecNote",
    saveBtnId: "elecSaveBtn",
    saveResultId: "elecSaveResult",
    expectedValue: -1,
    tolerance: 0.1,
    collectMetrics: () => ({
        rub_count: rubCount,
        max_field: Number(maxField.toFixed(2)),
        max_theta_rad: Number(maxDeflect.toFixed(3)),
    }),
});

function setStatus(msg) {
    statusText.textContent = msg;
}

function setLeaves(open) {
    leafL.style.transform = `rotate(${-open}deg)`;
    leafR.style.transform = `rotate(${open}deg)`;
}

function stepPapersSettle() {
    papers.forEach((p, i) => {
        const st = paperStates[i];
        st.vx *= 0.9;
        st.vy *= 0.9;
        st.x += st.vx;
        st.y += st.vy;
        st.x *= 0.94;
        st.y *= 0.94;
        st.rv = (st.rv - st.rot * 0.08) * 0.85;
        st.rot += st.rv;
        p.style.transform = `translate(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px) rotate(${st.rot.toFixed(2)}deg)`;
    });
}

function resetElectric() {
    rubCount = 0;
    charged = false;
    rubInfo.textContent = "Ishqalash: 0 / 8";
    rod.style.left = "50px";
    rod.style.top = "180px";
    rod.style.background = "#64748b";
    rodCharge = 0;
    ballCharge = 0;
    theta = 0;
    omega = 0;
    touchLatched = false;
    pendulumWrap.style.transform = "rotate(0rad)";
    setLeaves(6);
    papers.forEach((p, i) => {
        const st = paperStates[i];
        st.x = 0;
        st.y = 0;
        st.vx = 0;
        st.vy = 0;
        st.rot = 0;
        st.rv = 0;
        p.style.transform = "translate(0px, 0px) rotate(0deg)";
    });
    rodVelX = 0;
    rodVelY = 0;
    rodVelReady = false;
    maxField = 0;
    maxDeflect = 0;
    lastRodX = 50;
    lastRubDir = 0;
    strokeDistance = 0;
    chargeLevelText.textContent = "Tayoqcha zaryadi: 0%";
    ballStateText.textContent = "Shar holati: neytral";
    fieldStrengthText.textContent = "Maydon kuchi: 0.00 (nisbiy)";
    setStatus("Tayoqchani mato ustida oldinga-orqaga ishqalang, keyin zaryad ta'sirini tekshiring.");
}

rod.addEventListener("pointerdown", (e) => {
    drag = true;
    const rect = rod.getBoundingClientRect();
    shiftX = e.clientX - rect.left;
    shiftY = e.clientY - rect.top;
    rod.style.cursor = "grabbing";
});

scene.addEventListener("pointermove", (e) => {
    if (!drag) {
        return;
    }
    const box = scene.getBoundingClientRect();
    const x = Math.max(0, Math.min(box.width - 150, e.clientX - box.left - shiftX));
    const y = Math.max(0, Math.min(box.height - 16, e.clientY - box.top - shiftY));
    rod.style.left = `${x}px`;
    rod.style.top = `${y}px`;
    const dx = x - lastRodX;
    lastRodX = x;

    const clothRect = cloth.getBoundingClientRect();
    const rodRect = rod.getBoundingClientRect();
    const inClothZone =
        rodRect.left < clothRect.right &&
        rodRect.right > clothRect.left &&
        rodRect.top < clothRect.bottom + 24 &&
        rodRect.bottom > clothRect.top - 24;

    if (inClothZone) {
        const dir = Math.sign(dx);
        strokeDistance += Math.abs(dx);
        if (dir !== 0 && dir !== lastRubDir && strokeDistance > 28) {
            rubCount += 1;
            rubInfo.textContent = `Ishqalash: ${rubCount} / 8`;
            strokeDistance = 0;
            lastRubDir = dir;
            if (rubCount >= 8 && !charged) {
                charged = true;
                session.markStep(0);
                rodCharge = material.value === "ebonite" ? -1 : 1;
                rod.style.background = rodCharge < 0 ? "#111827" : "#f59e0b";
                setStatus("Tayoqcha zaryadlandi. Endi qog'ozlar va metall shar tomon olib boring.");
            }
        }
    }

    if (!charged) {
        setStatus("Ishqalanish davom etmoqda. Mato ustida oldinga-orqaga harakat qiling.");
        return;
    }

    const rr = rod.getBoundingClientRect();
    const rcx = rr.left + rr.width / 2;
    const rcy = rr.top + rr.height / 2;
    const sbox = scene.getBoundingClientRect();
    let paperHit = false;

    papers.forEach((p, i) => {
        const st = paperStates[i];
        const pcx = sbox.left + st.baseX + st.x;
        const pcy = sbox.top + st.baseY + st.y;
        const d = Math.hypot(rcx - pcx, rcy - pcy);
        if (d < 120) {
            paperHit = true;
        }
    });

    if (paperHit) {
        session.markStep(1);
        setStatus("Ishqalanish orqali zaryadlangan tayoqcha qog'oz bo'lakchalarini tortmoqda.");
    }
});

scene.addEventListener("pointerup", () => {
    drag = false;
    rod.style.cursor = "grab";
});
scene.addEventListener("pointerleave", () => {
    drag = false;
    rod.style.cursor = "grab";
});

function animate() {
    const sceneRect = scene.getBoundingClientRect();
    const rr = rod.getBoundingClientRect();
    const rcx = rr.left + rr.width / 2;
    const rcy = rr.top + rr.height / 2;
    const rcxLocal = rcx - sceneRect.left;
    const rcyLocal = rcy - sceneRect.top;

    if (rodVelReady) {
        rodVelX = rodVelX * 0.82 + (rcx - prevRodCx) * 0.18;
        rodVelY = rodVelY * 0.82 + (rcy - prevRodCy) * 0.18;
    } else {
        rodVelReady = true;
    }
    prevRodCx = rcx;
    prevRodCy = rcy;

    const ballRect = ball.getBoundingClientRect();
    const ballX = ballRect.left + ballRect.width / 2;
    const ballY = ballRect.top + ballRect.height / 2;

    const d = Math.max(18, Math.hypot(rcx - ballX, rcy - ballY));
    const eField = charged ? Math.min(3.4, 220 / (d * d / 20)) : 0;
    maxField = Math.max(maxField, eField);
    fieldStrengthText.textContent = `Maydon kuchi: ${eField.toFixed(2)} (nisbiy)`;
    fieldBar.style.width = `${Math.min(100, (eField / 3.4) * 100)}%`;

    let electroForce = 0;
    if (charged) {
        const signed = ballCharge === 0 ? -Math.sign(rodCharge) : Math.sign(rodCharge * ballCharge);
        electroForce = signed * eField * 0.024;
    }

    if (charged && d < 34 && !touchLatched) {
        ballCharge = rodCharge;
        touchLatched = true;
        const push = rodVelX * 0.00055 + rodVelY * 0.00018;
        omega += Math.max(-0.06, Math.min(0.06, push));
        setStatus("Tegish sodir bo'ldi: shar ham xuddi shu ishorali zaryad oldi.");
    }
    if (d > 52) {
        touchLatched = false;
    }

    const gravity = -0.024 * Math.sin(theta);
    const damping = -0.032 * omega - 0.006 * Math.sign(omega) * omega * omega;
    const torqueFromField = electroForce * Math.cos(theta);
    const alpha = gravity + damping + torqueFromField;
    omega += alpha;
    omega = Math.max(-0.18, Math.min(0.18, omega));
    theta += omega;
    theta = Math.max(-0.62, Math.min(0.62, theta));
    maxDeflect = Math.max(maxDeflect, Math.abs(theta));

    pendulumWrap.style.transform = `rotate(${theta}rad)`;
    setLeaves(6 + Math.abs(theta) * 45 + eField * 2);

    const paperInfluenceR = 120;
    let minRodToPaper = Infinity;
    paperStates.forEach((st) => {
        const px = st.baseX + st.x;
        const py = st.baseY + st.y;
        const dd = Math.hypot(rcxLocal - px, rcyLocal - py);
        if (dd < minRodToPaper) {
            minRodToPaper = dd;
        }
    });

    if (charged && minRodToPaper < paperInfluenceR) {
        const attractR = paperInfluenceR;
        papers.forEach((p, i) => {
            const st = paperStates[i];
            const pcx = st.baseX + st.x;
            const pcy = st.baseY + st.y;
            const dx = rcxLocal - pcx;
            const dy = rcyLocal - pcy;
            const dist = Math.max(8, Math.hypot(dx, dy));
            let ax = 0;
            let ay = 0;
            if (dist < attractR) {
                const pull = ((attractR - dist) / attractR) * 0.38;
                ax += (dx / dist) * pull;
                ay += (dy / dist) * pull;
            }
            ay -= st.y * 0.026;
            ax -= st.x * 0.018;
            st.vx = (st.vx + ax) * 0.9;
            st.vy = (st.vy + ay) * 0.9;
            st.x += st.vx;
            st.y += st.vy;
            const maxOff = 18;
            st.x = Math.max(-maxOff, Math.min(maxOff, st.x));
            st.y = Math.max(-maxOff, Math.min(maxOff, st.y));
            const targetRot = Math.atan2(st.vy, st.vx + 0.001) * (180 / Math.PI) * 0.18;
            st.rv = (st.rv + (targetRot - st.rot) * 0.16) * 0.84;
            st.rot += st.rv;
            p.style.transform = `translate(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px) rotate(${st.rot.toFixed(2)}deg)`;
        });
    } else {
        stepPapersSettle();
    }

    const chargePct = Math.min(100, Math.round((rubCount / 8) * 100));
    chargeLevelText.textContent = `Tayoqcha zaryadi: ${chargePct}%`;
    chargeBar.style.width = `${chargePct}%`;
    deflectBar.style.width = `${Math.min(100, (Math.abs(theta) / 0.6) * 100)}%`;
    if (ballCharge === 0) {
        ballStateText.textContent = "Shar holati: neytral";
    } else if (ballCharge > 0) {
        ballStateText.textContent = "Shar holati: musbat zaryadlangan";
    } else {
        ballStateText.textContent = "Shar holati: manfiy zaryadlangan";
    }

    if (charged && Math.abs(theta) > 0.2) {
        session.markStep(2);
        setStatus("Shar mayatnik kabi og'moqda: elektrostatik kuch va gravitatsiya birga ta'sir qilmoqda.");
    }

    requestAnimationFrame(animate);
}

document.getElementById("discharge").addEventListener("click", resetElectric);
resetElectric();
animate();
