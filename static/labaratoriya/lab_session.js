function getCsrfToken() {
    const m = document.cookie.match(/(?:^|;)\s*csrftoken=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : "";
}

function initLabSession(options) {
    const stepItems = Array.from(document.querySelectorAll("[data-step]"));
    const stepDoneText = document.getElementById(options.stepDoneId);
    const selfInput = document.getElementById(options.selfInputId);
    const selfCheckBtn = document.getElementById(options.selfCheckBtnId);
    const selfResult = document.getElementById(options.selfResultId);
    const studentName = document.getElementById(options.studentNameId);
    const notes = document.getElementById(options.notesId);
    const saveBtn = document.getElementById(options.saveBtnId);
    const saveResult = document.getElementById(options.saveResultId);

    let stepDone = 0;
    let quizScore = 0;

    function markStep(i) {
        if (i + 1 > stepDone) {
            stepDone = i + 1;
            stepItems.forEach((el, idx) => {
                if (idx <= i) el.classList.add("is-done");
            });
            if (stepDoneText) stepDoneText.textContent = `${stepDone}/${stepItems.length}`;
        }
    }

    function evaluateSelf() {
        if (!selfInput || !selfResult) return;
        const value = Number((selfInput.value || "").trim());
        if (!Number.isFinite(value)) {
            selfResult.textContent = "Raqam kiriting.";
            return;
        }
        const isOk = Math.abs(value - options.expectedValue) <= options.tolerance;
        quizScore = isOk ? 100 : 55;
        selfResult.textContent = isOk
            ? `To'g'ri. Kutilgan qiymat ${options.expectedValue} atrofida.`
            : `Yaqin emas. Taxminan ${options.expectedValue} ga yaqin bo'lishi kerak.`;
    }

    async function saveAttempt(metrics) {
        if (!saveResult) return;
        saveResult.textContent = "Saqlanmoqda...";
        try {
            const response = await fetch("/labs/save-experiment/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCsrfToken(),
                },
                body: JSON.stringify({
                    lab_slug: options.labSlug,
                    student_name: studentName ? studentName.value.trim() : "",
                    notes: notes ? notes.value.trim() : "",
                    score: quizScore,
                    steps_completed: stepDone,
                    total_steps: stepItems.length,
                    metrics,
                }),
            });
            if (!response.ok) {
                saveResult.textContent = "Saqlashda xatolik yuz berdi.";
                return;
            }
            saveResult.textContent = "Natija saqlandi. O'qituvchi panelida ko'rinadi.";
        } catch (_e) {
            saveResult.textContent = "Serverga ulanib bo'lmadi.";
        }
    }

    if (selfCheckBtn) selfCheckBtn.addEventListener("click", evaluateSelf);
    if (saveBtn) saveBtn.addEventListener("click", () => saveAttempt(options.collectMetrics()));

    return { markStep };
}
