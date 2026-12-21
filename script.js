const button = document.querySelector(".d20-btn");
const result = document.querySelector(".d20-result");
const root = document.documentElement;

function setTheme(theme) {
    root.classList.remove("theme-gold", "theme-teal");
    if (theme) root.classList.add(theme);
}

if (button && result) {
    button.addEventListener("click", () => {
        const roll = Math.floor(Math.random() * 20) + 1;

        //restart spin anim
        button.classList.remove("rolling");
        void button.offsetWidth;
        button.classList.add("rolling");

        if (roll === 20) {
            result.textContent = "NAT 20! Critical Success!";
            setTheme("theme-gold");
        } else if (roll === 1) {
            result.textContent = "NAT 1... critical failure :(";
            setTheme("theme-teal");
        } else {
            result.textContent = `You Rolled a ${roll}.`;
            setTheme(null);
        }
    });
}

const copyBtn = document.querySelector(".copy-btn");
const copyStatus = document.querySelector(".copy-status");

if (copyBtn && copyStatus) {
    copyBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText("jakeamcnu@gmail.com");
            copyStatus.textContent = "Copied to clipboard!";
        } catch {
            copyStatus.textContent = "Couldn't copy, but you can select the address above.";
        }
        setTimeout(() => { copyStatus.textContent = ""; }, 2500);   //clears message after 2.5s
    })
}

const filterBtns = document.querySelectorAll(".filter-btn");
const writingItems = document.querySelectorAll(".writing-item");
const writingEmpty = document.querySelector(".writing-empty");

if (writingEmpty) writingEmpty.hidden = writingItems.length > 0;

filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        let shown = 0;

        filterBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));

        writingItems.forEach((item) => {
            const match = filter === "all" || item.dataset.category === filter;
            item.hidden = !match;
            if (match) shown++;
        });

        if (writingEmpty) writingEmpty.hidden = shown > 0;
    });
});