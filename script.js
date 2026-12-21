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

// ===== Writing page filters =====
const typeBtns = document.querySelectorAll(".type-btn");
const writingItems = document.querySelectorAll(".writing-item");

if (writingItems.length) {
    const panel = document.querySelector(".subfilter-panel");
    const subRow = document.querySelector(".sub-filters");
    const cards = document.querySelectorAll(".collection-card");
    const writingEmpty = document.querySelector(".writing-empty");
    const plurals = { blog: "Posts", essay: "Essays", story: "Stories", poetry: "Poems" };

    // type = main filter, series = "" (all), "none" (standalone), or a collection slug
    let state = { type: "all", series: "" };

    function render() {
        typeBtns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.type === state.type));

        // Collections that belong to the selected type
        const typeCards = [...cards].filter((c) => c.dataset.category === state.type);
        const hasStandalone = [...writingItems].some(
            (i) => i.dataset.category === state.type && !i.dataset.series
        );

        if (typeCards.length) {
            panel.hidden = false;

            // Rebuild the small buttons
            subRow.innerHTML = "";
            const addSub = (value, label) => {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "sub-btn";
                b.dataset.series = value;
                b.textContent = label;
                b.setAttribute("aria-pressed", state.series === value);
                subRow.append(b);
            };
            addSub("", "All " + (plurals[state.type] || ""));
            typeCards.forEach((c) => addSub(c.dataset.series, c.dataset.name));
            if (hasStandalone) addSub("none", "Standalone");

            // Show all of this type's cards, or only the selected one
            cards.forEach((c) => {
                const inType = c.dataset.category === state.type;
                c.hidden = !(inType && (state.series === "" || state.series === c.dataset.series));
                c.classList.toggle("is-selected", c.dataset.series === state.series);
            });
        } else {
            panel.hidden = true;
        }

        // Filter the list
        let shown = 0;
        writingItems.forEach((item) => {
            const typeOk = state.type === "all" || item.dataset.category === state.type;
            const seriesOk =
                state.series === "" ||
                (state.series === "none" ? !item.dataset.series : item.dataset.series === state.series);
            item.hidden = !(typeOk && seriesOk);
            if (!item.hidden) shown++;
        });
        if (writingEmpty) writingEmpty.hidden = shown > 0;

        // Keep the address shareable: /writing/#story or /writing/#chained
        const hash = state.series && state.series !== "none" ? state.series
                   : state.type !== "all" ? state.type : "";
        history.replaceState(null, "", location.pathname + (hash ? "#" + hash : ""));
    }

    typeBtns.forEach((btn) =>
        btn.addEventListener("click", () => {
            state = { type: btn.dataset.type, series: "" };
            render();
        })
    );

    // Small buttons are created by render(), so listen on their container
    subRow.addEventListener("click", (e) => {
        const btn = e.target.closest(".sub-btn");
        if (!btn) return;
        state.series = btn.dataset.series;
        render();
    });

    document.querySelectorAll(".series-jump").forEach((btn) =>
        btn.addEventListener("click", () => {
            state.series = btn.dataset.series;
            render();
            document.getElementById("writing-list").scrollIntoView({ behavior: "smooth" });
        })
    );

    // Open pre-filtered from a link like /writing/#chained or /writing/#essay
    const hash = location.hash.slice(1);
    const card = hash && document.querySelector(`.collection-card[data-series="${hash}"]`);
    if (card) state = { type: card.dataset.category, series: hash };
    else if (hash && document.querySelector(`.type-btn[data-type="${hash}"]`)) state.type = hash;

    render();
}

// ===== Mobile nav menu =====
const siteNav = document.querySelector(".nav");
const navToggle = document.querySelector(".nav-toggle");

if (siteNav && navToggle) {
    const toggleIcon = navToggle.querySelector("i");

    function setMenu(open) {
        siteNav.classList.toggle("is-open", open);
        navToggle.setAttribute("aria-expanded", open);
        navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        toggleIcon.className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";   // ☰ becomes ✕
    }

    navToggle.addEventListener("click", () => setMenu(!siteNav.classList.contains("is-open")));

    // Close the menu after picking a link, pressing Escape, or tapping anywhere else
    siteNav.querySelectorAll(".nav-links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", (e) => { if (!siteNav.contains(e.target)) setMenu(false); });
}