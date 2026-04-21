function initMechanics() {
    const scene = document.getElementById("mechanicsScene");
    const result = document.getElementById("mechanicsResult");
    const makeBoatBtn = document.getElementById("makeBoatBtn");
    const fillWaterBtn = document.getElementById("fillWaterBtn");
    const startBtn = document.getElementById("startMechanicsBtn");
    const resetBtn = document.getElementById("resetMechanicsBtn");

    scene.innerHTML = "";
    const tip = document.createElement("div");
    tip.className = "drag-tip";
    tip.textContent = "Tajriba boshlangach bu joyni sichqoncha bilan sudrang";
    const wall = document.createElement("div");
    wall.className = "container-wall";
    const water = document.createElement("div");
    water.className = "mechanics-water";
    const boat = document.createElement("div");
    boat.className = "boat-paper";

    scene.appendChild(tip);
    scene.appendChild(wall);
    scene.appendChild(water);
    scene.appendChild(boat);

    let hasBoat = false;
    let hasWater = false;
    let started = false;
    let dragging = false;
    let prevX = 0;
    let containerOffset = 0;

    function reset() {
        hasBoat = false;
        hasWater = false;
        started = false;
        dragging = false;
        water.classList.remove("show");
        boat.classList.remove("show");
        wall.style.transform = "translateX(0px)";
        water.style.transform = "translateX(0px)";
        boat.style.transform = "translateX(0px)";
        result.textContent = "1-qadamdan boshlang: qayiqcha yasang.";
    }

    makeBoatBtn.addEventListener("click", () => {
        hasBoat = true;
        boat.classList.add("show");
        result.textContent = "Qayiqcha tayyor. Endi kantenerga suv quying.";
    });

    fillWaterBtn.addEventListener("click", () => {
        if (!hasBoat) {
            result.textContent = "Avval oq qog'ozdan qayiqcha yasang.";
            return;
        }
        hasWater = true;
        water.classList.add("show");
        result.textContent = "Suv tayyor. Endi tajribani boshlang va kantenerni qo'lda chayqating.";
    });

    startBtn.addEventListener("click", () => {
        if (!hasBoat || !hasWater) {
            result.textContent = "Avval qayiqcha va suvni tayyorlang.";
            return;
        }
        started = true;
        result.textContent = "Endi sahna ichida sichqonchani bosib o'ng-chapga sudrang.";
    });

    resetBtn.addEventListener("click", reset);

    scene.addEventListener("pointerdown", (e) => {
        if (!started) {
            return;
        }
        dragging = true;
        prevX = e.clientX;
    });

    scene.addEventListener("pointerup", () => {
        dragging = false;
    });

    scene.addEventListener("pointerleave", () => {
        dragging = false;
    });

    scene.addEventListener("pointermove", (e) => {
        if (!dragging) {
            return;
        }
        const dx = e.clientX - prevX;
        prevX = e.clientX;
        containerOffset = Math.max(-32, Math.min(32, containerOffset + dx));
        wall.style.transform = `translateX(${containerOffset}px)`;
        water.style.transform = `translateX(${containerOffset}px)`;
        boat.style.transform = `translateX(${-containerOffset * 0.8}px)`;
        result.textContent = "Kuzatuv: kantener siljiganda qayiqcha qarama-qarshi tomonga siljidi (inersiya).";
    });

    reset();
}

function initElectricity() {
    const scene = document.getElementById("electricScene");
    const rodType = document.getElementById("rodType");
    const rubBtn = document.getElementById("rubBtn");
    const resetBtn = document.getElementById("resetElectricBtn");
    const result = document.getElementById("electricResult");

    scene.innerHTML = "";
    const cloth = document.createElement("div");
    cloth.className = "cloth";
    const rubCount = document.createElement("div");
    rubCount.className = "rub-count";
    const rod = document.createElement("div");
    rod.className = "rod";
    const ball = document.createElement("div");
    ball.className = "metal-ball";

    scene.appendChild(cloth);
    scene.appendChild(rubCount);
    scene.appendChild(rod);
    scene.appendChild(ball);

    const papers = [];
    for (let i = 0; i < 20; i += 1) {
        const p = document.createElement("div");
        p.className = "paper";
        p.style.left = `${150 + (i % 10) * 18}px`;
        p.style.top = `${145 + Math.floor(i / 10) * 18}px`;
        scene.appendChild(p);
        papers.push(p);
    }

    let rubs = 0;
    let charged = false;
    let drag = false;
    let shiftX = 0;
    let shiftY = 0;

    function reset() {
        rubs = 0;
        charged = false;
        rod.style.left = "12px";
        rod.style.top = "20px";
        rod.style.background = "#64748b";
        ball.style.transform = "translateX(0px)";
        papers.forEach((p) => {
            p.style.transform = "translate(0,0)";
        });
        rubCount.textContent = "Ishqalash soni: 0 / 6";
        result.textContent = "Tayoqchani kamida 6 marta ishqalang, keyin qo'lda sudrab obyektlarga yaqinlashtiring.";
    }

    rubBtn.addEventListener("click", () => {
        rubs += 1;
        rubCount.textContent = `Ishqalash soni: ${rubs} / 6`;
        if (rubs >= 6) {
            charged = true;
            rod.style.background = rodType.value === "ebonite" ? "#111827" : "#f59e0b";
            result.textContent = "Tayoqcha zaryadlandi. Endi tayoqchani sichqoncha bilan sudrang.";
        }
    });

    rod.addEventListener("pointerdown", (e) => {
        drag = true;
        shiftX = e.clientX - rod.getBoundingClientRect().left;
        shiftY = e.clientY - rod.getBoundingClientRect().top;
        rod.style.cursor = "grabbing";
    });

    scene.addEventListener("pointermove", (e) => {
        if (!drag) {
            return;
        }
        const box = scene.getBoundingClientRect();
        const x = Math.max(0, Math.min(box.width - 96, e.clientX - box.left - shiftX));
        const y = Math.max(0, Math.min(box.height - 12, e.clientY - box.top - shiftY));
        rod.style.left = `${x}px`;
        rod.style.top = `${y}px`;

        if (!charged) {
            result.textContent = "Hali zaryadlanmagan. Avval ishqalashni tugating.";
            return;
        }

        const rodRect = rod.getBoundingClientRect();
        const rodCx = rodRect.left + rodRect.width / 2;
        const rodCy = rodRect.top + rodRect.height / 2;

        let nearPaper = false;
        papers.forEach((p) => {
            const pr = p.getBoundingClientRect();
            const pcx = pr.left + pr.width / 2;
            const pcy = pr.top + pr.height / 2;
            const dist = Math.hypot(rodCx - pcx, rodCy - pcy);
            if (dist < 95) {
                nearPaper = true;
                const dx = (rodCx - pcx) / 9;
                const dy = (rodCy - pcy) / 9;
                p.style.transform = `translate(${dx}px, ${dy}px)`;
            } else {
                p.style.transform = "translate(0,0)";
            }
        });

        const br = ball.getBoundingClientRect();
        const bcx = br.left + br.width / 2;
        const bcy = br.top + br.height / 2;
        const ballDist = Math.hypot(rodCx - bcx, rodCy - bcy);

        if (ballDist < 70) {
            ball.style.transform = "translateX(-24px)";
            result.textContent = "Tegish/yaqinlashishda shar zaryadlanib avval tortilish, keyin itarilishga o'tadi.";
        } else if (ballDist < 130) {
            ball.style.transform = "translateX(-10px)";
            result.textContent = nearPaper
                ? "Qog'ozlar tortilmoqda. Zaryadlar o'zaro ta'sirda."
                : "Sharga elektrostatik tortilish kuzatilmoqda.";
        } else {
            ball.style.transform = "translateX(0px)";
            if (nearPaper) {
                result.textContent = "Qog'oz bo'lakchalari tayoqchaga tortildi.";
            }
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

    resetBtn.addEventListener("click", reset);
    reset();
}

function initOptics() {
    const scene = document.getElementById("opticsScene");
    const lensRange = document.getElementById("lensRange");
    const screenRange = document.getElementById("screenRange");
    const lightBtn = document.getElementById("lightCandleBtn");
    const resetBtn = document.getElementById("resetOpticsBtn");
    const result = document.getElementById("opticsResult");

    scene.innerHTML = "";
    const lamp = document.createElement("div");
    lamp.className = "lamp";
    const flame = document.createElement("div");
    flame.className = "flame";
    const lens = document.createElement("div");
    lens.className = "lens";
    const screen = document.createElement("div");
    screen.className = "screen";
    const rays = [document.createElement("div"), document.createElement("div"), document.createElement("div")];

    rays.forEach((ray) => {
        ray.className = "ray";
        scene.appendChild(ray);
    });

    scene.appendChild(lamp);
    scene.appendChild(flame);
    scene.appendChild(lens);
    scene.appendChild(screen);

    let lit = false;

    function draw() {
        const lensX = Number(lensRange.value);
        const screenX = Number(screenRange.value);
        lens.style.left = `${lensX}px`;
        screen.style.left = `${screenX}px`;

        rays.forEach((ray, idx) => {
            ray.style.left = "40px";
            ray.style.top = `${49 + idx * 6}%`;
            ray.style.width = `${screenX - 40}px`;
        });

        if (!lit) {
            result.textContent = "Avval shamni yoqing.";
            screen.style.boxShadow = "none";
            return;
        }

        const focusX = lensX + 120;
        const focusErr = Math.abs(screenX - focusX);
        const spread = Math.min(24, focusErr / 5 + 2);

        rays.forEach((ray, idx) => {
            ray.classList.add("on");
            const angle = (idx - 1) * spread;
            ray.style.transform = `rotate(${angle}deg)`;
        });

        if (focusErr < 14) {
            screen.style.boxShadow = "0 0 24px #fde047";
            result.textContent = "Ajoyib: lupa va ekran bir chiziqda, fokus nuqta aniq topildi.";
        } else {
            screen.style.boxShadow = "none";
            result.textContent = "Fokus hali topilmadi. Lupa va ekran masofasini qo'lda moslang.";
        }
    }

    function reset() {
        lit = false;
        flame.classList.remove("on");
        rays.forEach((ray) => {
            ray.classList.remove("on");
        });
        lensRange.value = "130";
        screenRange.value = "360";
        draw();
    }

    lightBtn.addEventListener("click", () => {
        lit = true;
        flame.classList.add("on");
        draw();
    });
    lensRange.addEventListener("input", draw);
    screenRange.addEventListener("input", draw);
    resetBtn.addEventListener("click", reset);
    reset();
}

initMechanics();
initElectricity();
initOptics();
