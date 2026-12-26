document.addEventListener("DOMContentLoaded", () => {
    const formatTaka = (n) => `৳${Math.round(Number(n)).toLocaleString("en-US")}`;

    /* ======================================================================
       1. SILKY DAY (PLUM & GOLD) / NIGHT (NOIR & ROSE GOLD) TRANSITION
       ====================================================================== */
    const themeToggle = document.getElementById("themeToggle");
    const themeIcon = document.getElementById("themeIcon");

    const applyTheme = (mode) => {
        document.documentElement.setAttribute("data-theme", mode);
        localStorage.setItem("maeeshaBlissMode", mode);
        const isNight = mode === "night";
        themeIcon.className = isNight ? "fa-solid fa-sun" : "fa-solid fa-moon";
        themeToggle.setAttribute("aria-label", isNight ? "Switch to Day Mode" : "Switch to Night Mode");
    };

    applyTheme(localStorage.getItem("maeeshaBlissMode") || "day");

    themeToggle.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "day" ? "night" : "day";
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (document.startViewTransition && !prefersReduced) {
            const rect = themeToggle.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            const endRadius = Math.hypot(
                Math.max(x, window.innerWidth - x),
                Math.max(y, window.innerHeight - y)
            );

            const transition = document.startViewTransition(() => applyTheme(next));
            transition.ready.then(() => {
                document.documentElement.animate(
                    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
                    { duration: 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
                );
            });
        } else {
            document.documentElement.classList.add("theme-fading");
            applyTheme(next);
            setTimeout(() => document.documentElement.classList.remove("theme-fading"), 500);
        }
    });

    /* ======================================================================
       2. STUDIO HOURS, NAVBAR, SCROLL PROGRESS & MOBILE MENU
       ====================================================================== */
    const statusEl = document.getElementById("studioStatus");
    const now = new Date();
    const isFriday = now.getDay() === 5;
    const hr = now.getHours();
    const isOpen = isFriday ? (hr >= 15 && hr < 21) : (hr >= 10 && hr < 20);
    statusEl.classList.toggle("closed", !isOpen);
    statusEl.querySelector(".status-text").textContent = isOpen
        ? `Open today until ${isFriday ? "9:00 PM" : "8:00 PM"}`
        : `Closed now · Opens at ${isFriday ? "3:00 PM" : "10:00 AM"}`;

    const navbar = document.getElementById("navbar");
    const scrollProgress = document.getElementById("scrollProgress");
    const backToTop = document.getElementById("backToTop");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("section[id]");

    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        scrollProgress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
        navbar.classList.toggle("scrolled", y > 45);
        backToTop.classList.toggle("show", y > 440);

        let current = "home";
        sections.forEach((sec) => { if (y >= sec.offsetTop - 160) current = sec.id; });
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navLinks");
    const navBackdrop = document.getElementById("navBackdrop");
    const toggleMenu = (forceClose = false) => {
        const open = forceClose ? false : !navMenu.classList.contains("open");
        navMenu.classList.toggle("open", open);
        navBackdrop.classList.toggle("open", open);
        menuToggle.classList.toggle("open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
        document.body.style.overflow = open ? "hidden" : "";
    };
    menuToggle.addEventListener("click", () => toggleMenu());
    navBackdrop.addEventListener("click", () => toggleMenu(true));
    navMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggleMenu(true)));

    const revealObserver = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    obs.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.08 }
    );
    document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

    /* ======================================================================
       3. SERVICE FILTER & PACKAGES TOGGLE
       ====================================================================== */
    const filterBtns = document.querySelectorAll(".filter-btn");
    const serviceCards = document.querySelectorAll(".service-card");
    filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const cat = btn.dataset.filter;
            filterBtns.forEach((b) => {
                b.classList.toggle("active", b === btn);
                b.setAttribute("aria-selected", String(b === btn));
            });
            serviceCards.forEach((card) => {
                const show = cat === "all" || card.dataset.category === cat;
                card.classList.toggle("is-hidden", !show);
                if (show) card.classList.add("visible");
            });
        });
    });

    const pricingSwitch = document.getElementById("pricingSwitch");
    const singleLabel = document.getElementById("singleLabel");
    const memberLabel = document.getElementById("memberLabel");
    const amounts = document.querySelectorAll(".price-display .amount");
    let memberMode = false;
    pricingSwitch.addEventListener("click", () => {
        memberMode = !memberMode;
        pricingSwitch.setAttribute("aria-checked", String(memberMode));
        singleLabel.classList.toggle("active", !memberMode);
        memberLabel.classList.toggle("active", memberMode);
        amounts.forEach((el) => { el.textContent = memberMode ? el.dataset.member : el.dataset.single; });
    });

    /* ======================================================================
       4. INTERACTIVE COLOR STORY & FINISH SWATCHER
       ====================================================================== */
    const moods = {
        maroon: {
            title: "Sylheti Maroon & Antique Gold",
            finish: "Velvet Satin Finish",
            occasion: "Biye & Traditional Bridal",
            desc: "Rich crimson lip depth balanced with antique bronze-gold shimmer on the lids and a softly diffused warm terracotta cheek—formulated to stay crisp under stage lights.",
            base: "Humidity-Lock Satin Matte",
            wear: "12–14 Hours",
            pair: "Benarasi, Jamdani & Gold Jewelry",
            swatches: [
                { role: "Base", name: "Warm Honey Silk", hex: "#D6A884", shimmer: false, note: "Skin-like velvet base with zero flashback under photography lights." },
                { role: "Crease", name: "Spiced Cinnamon", hex: "#8B523E", shimmer: false, note: "Soft warm brown contour shade to sculpt depth around the eye." },
                { role: "Lid Pop", name: "Antique Zari Gold", hex: "#C89B46", shimmer: true, note: "Finely milled metallic gold pigment for luminous lid dimension." },
                { role: "Cheek", name: "Baked Terracotta", hex: "#B56254", shimmer: false, note: "Sun-warmed flush blended seamlessly into the cheekbones." },
                { role: "Lip", name: "Royal Sindoor Velvet", hex: "#6E1C2B", shimmer: false, note: "Deep blue-toned maroon lip pigment that brightens every undertone." }
            ]
        },
        rose: {
            title: "Soft Rose Dew",
            finish: "Glass-Skin Dewy Finish",
            occasion: "Nikah, Mehendi & Daytime Glam",
            desc: "Fresh petal-pink cheeks, weightless serum foundation, and a muted rosewood lip—made for sunlight, candid portraits, and brides who want to look effortlessly themselves.",
            base: "Breathable Serum Glow",
            wear: "10–12 Hours",
            pair: "Pastel Tissue, Pearl Sets & Floral Hair",
            swatches: [
                { role: "Base", name: "Petal Dew Tint", hex: "#E4C0A6", shimmer: false, note: "Hydrating light-to-medium veil that lets natural skin texture breathe." },
                { role: "Crease", name: "Dusty Mauve", hex: "#9E707A", shimmer: false, note: "Feather-soft rose taupe shadow for gentle eye definition." },
                { role: "Lid Pop", name: "Rose Quartz Shimmer", hex: "#E2B5BA", shimmer: true, note: "Wet-look pink pearl sheen across the center of the lid." },
                { role: "Cheek", name: "Crushed Rosewater", hex: "#C97D84", shimmer: false, note: "Cream-to-powder blush giving a healthy, lit-from-within flush." },
                { role: "Lip", name: "Muted Rosewood Satin", hex: "#A35661", shimmer: false, note: "Comfortable satin mauve-pink that wears down evenly." }
            ]
        },
        pearl: {
            title: "Champagne Pearl",
            finish: "Luminous Soft-Focus Finish",
            occasion: "Reception & Cocktail Evenings",
            desc: "Sculpted neutral taupe eyes lit with champagne pearl reflection, paired with soft peach-nude cheeks and a glazed caramel lip for modern evening poise.",
            base: "Soft-Focus Radiance",
            wear: "12–14 Hours",
            pair: "Ivory, Silver, Champagne & Diamond Sets",
            swatches: [
                { role: "Base", name: "Cashmere Veil", hex: "#D9B393", shimmer: false, note: "Blurred-pore satin foundation with subtle pearl luminosity." },
                { role: "Crease", name: "Cool Cocoa Mist", hex: "#7B6156", shimmer: false, note: "Balanced neutral taupe to lift the outer corner." },
                { role: "Lid Pop", name: "Champagne Foil", hex: "#E6D2B5", shimmer: true, note: "High-clarity champagne shimmer that catches evening candlelight." },
                { role: "Cheek", name: "Apricot Nude", hex: "#D1937C", shimmer: false, note: "Silky peach-beige tint for refined, sculpted warmth." },
                { role: "Lip", name: "Spiced Caramel Glaze", hex: "#9E6655", shimmer: false, note: "Polished brown-rose nude lip lined with soft mocha." }
            ]
        },
        espresso: {
            title: "Smoky Espresso & Terracotta",
            finish: "Soft-Focus Matte Finish",
            occasion: "Evening Dawats & Winter Galas",
            desc: "Smudged espresso liner blended into warm toasted-almond shadow, anchored with bronzed skin and a velvety burnt-sienna lip.",
            base: "Cloud Matte Control",
            wear: "12+ Hours",
            pair: "Emerald, Deep Plum, Black & Brass Accents",
            swatches: [
                { role: "Base", name: "Toasted Almond Matte", hex: "#C99B78", shimmer: false, note: "Oil-balancing velvet matte finish built for long winter nights." },
                { role: "Smudge", name: "Dark Espresso Kohl", hex: "#3B231B", shimmer: false, note: "Rich coffee-bean liner diffused softly without harsh edges." },
                { role: "Lid Pop", name: "Burnished Bronze", hex: "#9C6B49", shimmer: true, note: "Reflective copper-bronze glaze tapped over the center lid." },
                { role: "Cheek", name: "Sunlit Bronze Clay", hex: "#A86950", shimmer: false, note: "Warm bronzing blush for sculpted evening dimension." },
                { role: "Lip", name: "Burnt Sienna Velvet", hex: "#7C392C", shimmer: false, note: "Plush terracotta-brown matte with a comfortable balm base." }
            ]
        }
    };

    const moodTabs = document.querySelectorAll(".mood-tab");
    const moodFinish = document.getElementById("moodFinish");
    const moodOccasion = document.getElementById("moodOccasion");
    const moodTitle = document.getElementById("moodTitle");
    const moodDesc = document.getElementById("moodDesc");
    const moodBase = document.getElementById("moodBase");
    const moodWear = document.getElementById("moodWear");
    const moodPair = document.getElementById("moodPair");
    const swatchStrip = document.getElementById("swatchStrip");
    const swatchDetailChip = document.getElementById("swatchDetailChip");
    const swatchDetailName = document.getElementById("swatchDetailName");
    const swatchDetailNote = document.getElementById("swatchDetailNote");
    let activeMoodKey = "maroon";

    const selectSwatch = (sw, btnEl) => {
        swatchStrip.querySelectorAll(".pigment-btn").forEach((b) => b.classList.remove("active"));
        if (btnEl) btnEl.classList.add("active");
        swatchDetailChip.style.background = sw.hex;
        swatchDetailName.textContent = `${sw.name} (${sw.role})`;
        swatchDetailNote.textContent = sw.note;
    };

    const renderMood = (key) => {
        activeMoodKey = key;
        const m = moods[key];
        moodFinish.textContent = m.finish;
        moodOccasion.textContent = m.occasion;
        moodTitle.textContent = m.title;
        moodDesc.textContent = m.desc;
        moodBase.textContent = m.base;
        moodWear.textContent = m.wear;
        moodPair.textContent = m.pair;

        swatchStrip.innerHTML = "";
        m.swatches.forEach((sw, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "pigment-btn";
            btn.innerHTML = `
                <span class="pigment-color${sw.shimmer ? " shimmer" : ""}" style="background:${sw.hex};"></span>
                <span class="pigment-role">${esc(sw.role)}</span>
            `;
            btn.addEventListener("click", () => selectSwatch(sw, btn));
            swatchStrip.appendChild(btn);
            if (idx === m.swatches.length - 1) selectSwatch(sw, btn);
        });
    };

    moodTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            moodTabs.forEach((t) => {
                t.classList.toggle("active", t === tab);
                t.setAttribute("aria-selected", String(t === tab));
            });
            renderMood(tab.dataset.mood);
        });
    });
    renderMood("maroon");

    document.getElementById("applyMoodBtn").addEventListener("click", () => {
        const m = moods[activeMoodKey];
        const notes = document.getElementById("bookingNotes");
        const moodLine = `Color Mood Preference: ${m.title} (${m.finish})`;
        notes.value = notes.value ? `${notes.value} | ${moodLine}` : moodLine;
        document.getElementById("appointment").scrollIntoView({ behavior: "smooth" });
        showToast(`Added "${m.title}" mood to your booking notes.`);
    });

    /* ======================================================================
       5. BRIDAL & EVENT PACKAGE CUSTOMIZER
       ====================================================================== */
    const customChecks = document.querySelectorAll(".custom-check");
    const bridesmaidCountEl = document.getElementById("bridesmaidCount");
    const bundleList = document.getElementById("bundleList");
    const bundleSubtotalEl = document.getElementById("bundleSubtotal");
    const bundleSavingsRow = document.getElementById("bundleSavingsRow");
    const bundleSavingsEl = document.getElementById("bundleSavings");
    const bundleFinalEl = document.getElementById("bundleFinalTotal");
    const tierStatusText = document.getElementById("tierStatusText");
    const tierDiscountBadge = document.getElementById("tierDiscountBadge");
    const tierProgressFill = document.getElementById("tierProgressFill");

    let bridesmaids = 0;
    let customBundleState = { items: [], finalTotal: 0, discountPct: 0 };

    const updateCustomizer = () => {
        const picked = Array.from(customChecks)
            .filter((c) => c.checked)
            .map((c) => ({ name: c.value, price: Number(c.dataset.price) }));

        if (bridesmaids > 0) {
            picked.push({ name: `Bridesmaids Soft Glam ×${bridesmaids}`, price: bridesmaids * 3200 });
        }

        const totalUnits = picked.length;
        const subtotal = picked.reduce((sum, item) => sum + item.price, 0);
        const discountPct = totalUnits >= 3 ? 15 : totalUnits === 2 ? 10 : 0;
        const savings = Math.round(subtotal * (discountPct / 100));
        const finalTotal = subtotal - savings;

        customBundleState = { items: picked, finalTotal, discountPct };

        bundleList.innerHTML = picked.length
            ? picked.map((i) => `<li><span>${esc(i.name)}</span><span>${formatTaka(i.price)}</span></li>`).join("")
            : `<li><span>Select at least one look to build your bundle</span><span>—</span></li>`;

        bundleSubtotalEl.textContent = formatTaka(subtotal);
        bundleSavingsRow.classList.toggle("hidden", savings === 0);
        bundleSavingsEl.textContent = `-${formatTaka(savings)}`;
        bundleFinalEl.textContent = formatTaka(finalTotal);

        tierDiscountBadge.textContent = `${discountPct}% OFF`;
        if (totalUnits === 0) {
            tierStatusText.textContent = "Pick 2+ items to unlock 10% off";
            tierProgressFill.style.width = "0%";
        } else if (totalUnits === 1) {
            tierStatusText.textContent = "Add 1 more item to unlock 10% off";
            tierProgressFill.style.width = "35%";
        } else if (totalUnits === 2) {
            tierStatusText.textContent = "10% unlocked! Add 1 more for 15% off";
            tierProgressFill.style.width = "70%";
        } else {
            tierStatusText.textContent = "Maximum 15% bridal bundle savings unlocked!";
            tierProgressFill.style.width = "100%";
        }
    };

    customChecks.forEach((cb) => cb.addEventListener("change", updateCustomizer));
    document.getElementById("bridesmaidMinus").addEventListener("click", () => {
        if (bridesmaids > 0) { bridesmaids--; bridesmaidCountEl.textContent = bridesmaids; updateCustomizer(); }
    });
    document.getElementById("bridesmaidPlus").addEventListener("click", () => {
        if (bridesmaids < 8) { bridesmaids++; bridesmaidCountEl.textContent = bridesmaids; updateCustomizer(); }
    });
    updateCustomizer();

    /* ======================================================================
       6. BRIDAL PREP TIMELINE GENERATOR (30-DAY COUNTDOWN)
       ====================================================================== */
    const weddingDateInput = document.getElementById("weddingDateInput");
    const timelineStepsEl = document.getElementById("timelineSteps");
    const timelineProgressText = document.getElementById("timelineProgressText");
    const timelineBarFill = document.getElementById("timelineBarFill");

    const timelineBlueprint = [
        { id: "t30", daysBefore: 30, label: "30 Days Before", title: "Skin Consultation & First Hydra Facial", note: "Assess skin barrier and begin calm hydration—never test new actives last minute.", service: "Botanical Hydra Facial" },
        { id: "t14", daysBefore: 14, label: "14 Days Before", title: "Precision Trim & Keratin Hair Spa", note: "Seals split ends and smooths frizz so bridal hairstyles hold without heavy sprays.", service: "Keratin & Hair Spa" },
        { id: "t5", daysBefore: 5, label: "5 Days Before", title: "Final Glow Facial & Brow Shaping", note: "Gives skin time to settle into a calm, luminous canvas before makeup.", service: "Botanical Hydra Facial" },
        { id: "t2", daysBefore: 2, label: "2 Days Before", title: "Bridal Gel Manicure & Spa Pedicure", note: "Fresh cuticles and glossy or halal polish right before mehendi night.", service: "Gel Manicure & Care" },
        { id: "t0", daysBefore: 0, label: "Wedding Day", title: "Quiet Prep & Full Bridal Makeover", note: "Arrive hydrated with clean, dry hair and a button-down top.", service: "Bridal Makeover" }
    ];

    const defaultWedding = new Date();
    defaultWedding.setDate(defaultWedding.getDate() + 30);
    const savedWeddingDate = localStorage.getItem("maeeshaBlissWeddingDate") || defaultWedding.toISOString().split("T")[0];
    weddingDateInput.value = savedWeddingDate;

    let checkedSteps = {};
    try { checkedSteps = JSON.parse(localStorage.getItem("maeeshaBlissTimelineChecks") || "{}"); } catch { checkedSteps = {}; }

    const toIso = (dateObj) => {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, "0");
        const d = String(dateObj.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    };

    const updateTimelineProgress = () => {
        const doneCount = timelineBlueprint.filter((s) => checkedSteps[s.id]).length;
        timelineProgressText.textContent = `${doneCount} of ${timelineBlueprint.length} Done`;
        timelineBarFill.style.width = `${(doneCount / timelineBlueprint.length) * 100}%`;
    };

    const renderTimeline = () => {
        const raw = weddingDateInput.value;
        if (!raw) return;
        localStorage.setItem("maeeshaBlissWeddingDate", raw);
        const [y, m, d] = raw.split("-").map(Number);
        const baseDate = new Date(y, m - 1, d);

        timelineStepsEl.innerHTML = "";
        timelineBlueprint.forEach((step) => {
            const target = new Date(baseDate);
            target.setDate(baseDate.getDate() - step.daysBefore);
            const targetIso = toIso(target);
            const formatted = target.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
            const isChecked = Boolean(checkedSteps[step.id]);

            const row = document.createElement("div");
            row.className = `timeline-row${isChecked ? " completed" : ""}`;
            row.innerHTML = `
                <input type="checkbox" class="timeline-check" ${isChecked ? "checked" : ""} aria-label="Mark ${esc(step.title)} done">
                <div class="timeline-when">
                    <span>${esc(step.label)}</span>
                    <strong>${esc(formatted)}</strong>
                </div>
                <div class="timeline-task">
                    <h4>${esc(step.title)}</h4>
                    <p>${esc(step.note)}</p>
                </div>
                <button type="button" class="btn btn-outline-dark timeline-book-btn">Book This Date</button>
            `;

            row.querySelector(".timeline-check").addEventListener("change", (e) => {
                checkedSteps[step.id] = e.target.checked;
                localStorage.setItem("maeeshaBlissTimelineChecks", JSON.stringify(checkedSteps));
                row.classList.toggle("completed", e.target.checked);
                updateTimelineProgress();
            });

            row.querySelector(".timeline-book-btn").addEventListener("click", () => {
                const todayIso = toIso(new Date());
                bookingDate.value = targetIso >= todayIso ? targetIso : bookingDate.min;
                pickAndScroll(step.service);
                updateSummary();
            });

            timelineStepsEl.appendChild(row);
        });
        updateTimelineProgress();
    };

    weddingDateInput.addEventListener("change", renderTimeline);

    /* ======================================================================
       7. LUXURY GIFT CARD STUDIO (3D FOIL TILT + CANVAS PNG DOWNLOAD)
       ====================================================================== */
    const voucherCard = document.getElementById("voucherCard");
    const voucherSheen = document.getElementById("voucherSheen");
    const previewRecipient = document.getElementById("previewRecipient");
    const previewMessage = document.getElementById("previewMessage");
    const previewSender = document.getElementById("previewSender");
    const previewCode = document.getElementById("previewCode");
    const previewAmount = document.getElementById("previewAmount");

    const giftRecipient = document.getElementById("giftRecipient");
    const giftSender = document.getElementById("giftSender");
    const giftNote = document.getElementById("giftNote");
    const customGiftAmount = document.getElementById("customGiftAmount");
    const finishBtns = document.querySelectorAll(".finish-btn");
    const amountPills = document.querySelectorAll(".amount-pill");

    const voucherCode = `MB-${Math.random().toString(36).substring(2, 6).toUpperCase()}-26`;
    previewCode.textContent = voucherCode;

    const giftState = {
        finish: "plum",
        amount: 5000,
        recipient: giftRecipient.value,
        sender: giftSender.value,
        note: giftNote.value,
        code: voucherCode
    };

    const syncGiftCard = () => {
        previewRecipient.textContent = giftState.recipient.trim() || "Valued Guest";
        previewSender.textContent = giftState.sender.trim() || "A Friend";
        previewMessage.textContent = giftState.note.trim() ? `“${giftState.note.trim()}”` : "“Wishing you a calm, glowing day.”";
        previewAmount.textContent = formatTaka(giftState.amount);
        voucherCard.className = `voucher-card finish-${giftState.finish}`;
    };

    finishBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            finishBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            giftState.finish = btn.dataset.finish;
            syncGiftCard();
        });
    });

    amountPills.forEach((pill) => {
        pill.addEventListener("click", () => {
            amountPills.forEach((p) => p.classList.remove("active"));
            pill.classList.add("active");
            customGiftAmount.value = "";
            giftState.amount = Number(pill.dataset.amount);
            syncGiftCard();
        });
    });

    customGiftAmount.addEventListener("input", () => {
        const val = Number(customGiftAmount.value);
        if (val >= 500 && val <= 50000) {
            amountPills.forEach((p) => p.classList.remove("active"));
            giftState.amount = val;
            syncGiftCard();
        }
    });

    giftRecipient.addEventListener("input", () => { giftState.recipient = giftRecipient.value; syncGiftCard(); });
    giftSender.addEventListener("input", () => { giftState.sender = giftSender.value; syncGiftCard(); });
    giftNote.addEventListener("input", () => { giftState.note = giftNote.value; syncGiftCard(); });

    voucherCard.addEventListener("mousemove", (e) => {
        const r = voucherCard.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        const rotY = (x - 0.5) * 14;
        const rotX = (0.5 - y) * 12;
        voucherCard.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        voucherSheen.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.28), transparent 58%)`;
    });
    voucherCard.addEventListener("mouseleave", () => {
        voucherCard.style.transform = "rotateX(0deg) rotateY(0deg)";
    });

    document.getElementById("copyCodeBtn").addEventListener("click", () => {
        navigator.clipboard?.writeText(giftState.code);
        showToast(`Voucher code ${giftState.code} copied!`);
    });

    const drawRoundRect = (ctx, x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    };

    const drawDiamond = (ctx, cx, cy, size, color) => {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(cx, cy - size);
        ctx.lineTo(cx + size, cy);
        ctx.lineTo(cx, cy + size);
        ctx.lineTo(cx - size, cy);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    };

    const wrapLines = (ctx, text, maxWidth, maxLines = 2) => {
        const words = text.split(" ");
        const lines = [];
        let current = "";
        for (const word of words) {
            const test = current ? `${current} ${word}` : word;
            if (ctx.measureText(test).width <= maxWidth) {
                current = test;
            } else {
                if (current) lines.push(current);
                current = word;
                if (lines.length === maxLines - 1) break;
            }
        }
        if (current && lines.length < maxLines) lines.push(current);
        return lines;
    };

    const renderVoucherDataUrl = async () => {
        if (document.fonts && document.fonts.ready) {
            await document.fonts.ready;
        }

        // 300 DPI luxury card (6in x 3.7in) with true rounded corners on transparent PNG
        const W = 1800;
        const H = 1110;
        const R = 68;
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");

        const themes = {
            plum: {
                text: "#ffffff",
                sub: "rgba(255, 255, 255, 0.78)",
                accent: "#e8c87e",
                brandItalic: "#e8c87e",
                outerBorder: "rgba(232, 200, 126, 0.45)",
                innerBorder: "rgba(255, 255, 255, 0.28)",
                innerBorder2: "rgba(232, 200, 126, 0.22)",
                pillFill: "rgba(255, 255, 255, 0.08)",
                pillStroke: "rgba(232, 200, 126, 0.65)",
                pillText: "#f6e6be"
            },
            gold: {
                text: "#241203",
                sub: "rgba(44, 24, 4, 0.78)",
                accent: "#3d2104",
                brandItalic: "#573207",
                outerBorder: "rgba(255, 246, 206, 0.85)",
                innerBorder: "rgba(74, 44, 6, 0.42)",
                innerBorder2: "rgba(255, 249, 220, 0.45)",
                pillFill: "rgba(44, 24, 4, 0.08)",
                pillStroke: "rgba(74, 44, 6, 0.55)",
                pillText: "#2b1603"
            },
            noir: {
                text: "#f7f0f3",
                sub: "rgba(247, 240, 243, 0.74)",
                accent: "#dca490",
                brandItalic: "#dca490",
                outerBorder: "rgba(220, 164, 144, 0.45)",
                innerBorder: "rgba(220, 164, 144, 0.3)",
                innerBorder2: "rgba(255, 255, 255, 0.14)",
                pillFill: "rgba(220, 164, 144, 0.1)",
                pillStroke: "rgba(220, 164, 144, 0.6)",
                pillText: "#f2d3c8"
            }
        };
        const t = themes[giftState.finish];

        // Clip entire card to true rounded silhouette
        ctx.save();
        drawRoundRect(ctx, 4, 4, W - 8, H - 8, R);
        ctx.clip();

        // Rich Metallic Background matching on-screen card
        if (giftState.finish === "plum") {
            const bg = ctx.createRadialGradient(W * 0.18, H * 0.16, 40, W * 0.52, H * 0.55, W * 0.95);
            bg.addColorStop(0, "#622878");
            bg.addColorStop(0.54, "#2d1036");
            bg.addColorStop(1, "#15051b");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);

            // Soft silk diagonal sheen
            const sheen = ctx.createLinearGradient(0, 0, W, H);
            sheen.addColorStop(0, "rgba(232, 200, 126, 0.12)");
            sheen.addColorStop(0.45, "rgba(255, 255, 255, 0.04)");
            sheen.addColorStop(0.55, "rgba(255, 255, 255, 0.09)");
            sheen.addColorStop(1, "rgba(0, 0, 0, 0.18)");
            ctx.fillStyle = sheen;
            ctx.fillRect(0, 0, W, H);
        } else if (giftState.finish === "gold") {
            const bg = ctx.createLinearGradient(0, 0, W, H * 0.92);
            bg.addColorStop(0, "#7e5614");
            bg.addColorStop(0.17, "#c69638");
            bg.addColorStop(0.34, "#fae7a6");
            bg.addColorStop(0.49, "#d7a846");
            bg.addColorStop(0.65, "#fff3c7");
            bg.addColorStop(0.82, "#c29132");
            bg.addColorStop(1, "#764f12");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);

            // Specular highlight & brushed metallic streaks
            const glint = ctx.createRadialGradient(W * 0.2, H * 0.15, 20, W * 0.2, H * 0.15, W * 0.55);
            glint.addColorStop(0, "rgba(255, 252, 230, 0.65)");
            glint.addColorStop(1, "rgba(255, 252, 230, 0)");
            ctx.fillStyle = glint;
            ctx.fillRect(0, 0, W, H);

            ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
            ctx.lineWidth = 3;
            for (let i = -H; i < W + H; i += 22) {
                ctx.beginPath();
                ctx.moveTo(i, 0);
                ctx.lineTo(i - H * 0.55, H);
                ctx.stroke();
            }
        } else {
            const bg = ctx.createRadialGradient(W * 0.82, H * 0.18, 40, W * 0.5, H * 0.55, W * 0.92);
            bg.addColorStop(0, "#382a42");
            bg.addColorStop(0.58, "#16121b");
            bg.addColorStop(1, "#09070c");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, H);

            const glow = ctx.createRadialGradient(W * 0.18, H * 0.85, 20, W * 0.18, H * 0.85, W * 0.5);
            glow.addColorStop(0, "rgba(220, 164, 144, 0.14)");
            glow.addColorStop(1, "rgba(220, 164, 144, 0)");
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, W, H);
        }

        // Ornamental Rounded Inner Double Frame + Diamond Accents
        drawRoundRect(ctx, 42, 42, W - 84, H - 84, 44);
        ctx.strokeStyle = t.innerBorder;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        drawRoundRect(ctx, 58, 58, W - 116, H - 116, 34);
        ctx.strokeStyle = t.innerBorder2;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        drawDiamond(ctx, W / 2, 42, 8, t.accent);
        drawDiamond(ctx, W / 2, H - 42, 8, t.accent);

        // Top-Left Exact Two-Tone Styled Logo: "Maeesha" + italic "Bliss"
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        const logoY = 186;
        ctx.font = "700 92px 'Cormorant Garamond', Georgia, serif";
        ctx.fillStyle = t.text;
        const firstWord = "Maeesha ";
        ctx.fillText(firstWord, 120, logoY);
        const firstW = ctx.measureText(firstWord).width;

        ctx.font = "italic 600 92px 'Cormorant Garamond', Georgia, serif";
        ctx.fillStyle = t.brandItalic;
        ctx.fillText("Bliss", 120 + firstW, logoY);

        // Studio Subtitle
        ctx.font = "600 23px 'Plus Jakarta Sans', -apple-system, sans-serif";
        ctx.fillStyle = t.sub;
        ctx.fillText("HAIR, SKIN & MAKEUP STUDIO  ·  SYLHET", 122, 232);

        // Top-Right Pill Badge ("GIFT VOUCHER")
        const pillW = 290;
        const pillH = 62;
        const pillX = W - 120 - pillW;
        const pillY = 122;
        drawRoundRect(ctx, pillX, pillY, pillW, pillH, 31);
        ctx.fillStyle = t.pillFill;
        ctx.fill();
        ctx.strokeStyle = t.pillStroke;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = "700 22px 'Plus Jakarta Sans', -apple-system, sans-serif";
        ctx.fillStyle = t.pillText;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("GIFT VOUCHER", pillX + pillW / 2, pillY + pillH / 2 + 1);

        // Center Recipient & Quote
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
        ctx.font = "600 24px 'Plus Jakarta Sans', -apple-system, sans-serif";
        ctx.fillStyle = t.sub;
        ctx.fillText("PREPARED FOR", 122, 425);

        const recipientText = previewRecipient.textContent;
        const nameSize = recipientText.length > 20 ? 94 : 112;
        ctx.font = `600 ${nameSize}px 'Cormorant Garamond', Georgia, serif`;
        ctx.fillStyle = t.text;
        ctx.fillText(recipientText, 118, 540);

        ctx.font = "italic 500 50px 'Cormorant Garamond', Georgia, serif";
        ctx.fillStyle = t.sub;
        const noteLines = wrapLines(ctx, previewMessage.textContent, W - 260, 2);
        noteLines.forEach((line, i) => {
            ctx.fillText(line, 122, 620 + i * 62);
        });

        // Subtle Divider Line above footer row
        ctx.strokeStyle = t.innerBorder2;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(122, 810);
        ctx.lineTo(W - 122, 810);
        ctx.stroke();

        // Bottom Left: Sender & Code
        ctx.font = "500 30px 'Plus Jakarta Sans', -apple-system, sans-serif";
        ctx.fillStyle = t.sub;
        ctx.fillText("From ", 122, 902);
        const fromW = ctx.measureText("From ").width;
        ctx.font = "700 30px 'Plus Jakarta Sans', -apple-system, sans-serif";
        ctx.fillStyle = t.text;
        ctx.fillText(previewSender.textContent, 122 + fromW, 902);

        ctx.font = "600 25px monospace";
        ctx.fillStyle = t.sub;
        ctx.fillText(`CODE: ${giftState.code}   ·   VALID 6 MONTHS`, 122, 956);

        // Bottom Right: Bold Serif Taka Value
        ctx.textAlign = "right";
        ctx.font = "700 132px 'Cormorant Garamond', Georgia, serif";
        ctx.fillStyle = t.accent;
        ctx.fillText(formatTaka(giftState.amount), W - 120, 956);

        ctx.restore();

        // Crisp Outer Card Bevel Stroke
        drawRoundRect(ctx, 4, 4, W - 8, H - 8, R);
        ctx.strokeStyle = t.outerBorder;
        ctx.lineWidth = 4;
        ctx.stroke();

        return canvas.toDataURL("image/png");
    };

    document.getElementById("downloadVoucherBtn").addEventListener("click", async () => {
        const dataUrl = await renderVoucherDataUrl();
        const link = document.createElement("a");
        link.download = `Maeesha-Bliss-Card-${giftState.code}.png`;
        link.href = dataUrl;
        link.click();
        showToast("Print-ready rounded card PNG downloaded!");
    });

    /* ======================================================================
       8. BOOKING STUDIO, LIVE SUMMARY & CUSTOM BUNDLE HANDOFF
       ====================================================================== */
    const bookingForm = document.getElementById("bookingForm");
    const bookingDate = document.getElementById("bookingDate");
    const bookingService = document.getElementById("bookingService");
    const bookingNotes = document.getElementById("bookingNotes");
    const slotPills = document.querySelectorAll(".slot-pill");
    const addonInputs = document.querySelectorAll(".addon-input");

    const summaryService = document.getElementById("summaryService");
    const summaryDate = document.getElementById("summaryDate");
    const summaryTime = document.getElementById("summaryTime");
    const summaryAddons = document.getElementById("summaryAddons");
    const summaryTotal = document.getElementById("summaryTotal");

    let selectedTime = "12:00 PM";
    const today = new Date();
    bookingDate.min = toIso(today);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    bookingDate.value = toIso(tomorrow);

    const readableDate = (iso) => {
        if (!iso) return "Select a date";
        const [y, m, d] = iso.split("-").map(Number);
        return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    };

    function updateSummary() {
        const opt = bookingService.options[bookingService.selectedIndex];
        const base = Number(opt.dataset.price || 0);
        const checked = Array.from(addonInputs).filter((c) => c.checked);
        const extra = checked.reduce((sum, c) => sum + Number(c.dataset.price || 0), 0);

        summaryService.textContent = opt.value;
        summaryDate.textContent = readableDate(bookingDate.value);
        summaryTime.textContent = selectedTime;
        summaryAddons.textContent = checked.length ? checked.map((c) => c.value).join(", ") : "None";
        summaryTotal.textContent = formatTaka(base + extra);
    }

    function pickAndScroll(name) {
        const match = Array.from(bookingService.options).find((o) => o.value === name);
        if (match) { bookingService.value = match.value; updateSummary(); }
        document.getElementById("appointment").scrollIntoView({ behavior: "smooth" });
        showToast(`Selected "${name}" in booking form.`);
    }

    bookingService.addEventListener("change", updateSummary);
    bookingDate.addEventListener("change", updateSummary);
    addonInputs.forEach((cb) => cb.addEventListener("change", updateSummary));
    slotPills.forEach((pill) => {
        pill.addEventListener("click", () => {
            slotPills.forEach((p) => p.classList.remove("active"));
            pill.classList.add("active");
            selectedTime = pill.dataset.time;
            updateSummary();
        });
    });

    document.querySelectorAll(".book-trigger").forEach((b) => b.addEventListener("click", () => pickAndScroll(b.dataset.service)));
    document.querySelectorAll(".package-trigger").forEach((b) => b.addEventListener("click", () => pickAndScroll(b.dataset.package)));

    document.getElementById("applyCustomBundle").addEventListener("click", () => {
        if (!customBundleState.items.length) {
            showToast("Pick at least one look in the customizer first.");
            return;
        }
        let customOpt = document.getElementById("customBundleOpt");
        if (!customOpt) {
            customOpt = document.createElement("option");
            customOpt.id = "customBundleOpt";
            bookingService.prepend(customOpt);
        }
        const label = `Custom Bridal Bundle (${customBundleState.items.length} items${customBundleState.discountPct ? `, ${customBundleState.discountPct}% off` : ""})`;
        customOpt.value = label;
        customOpt.dataset.price = customBundleState.finalTotal;
        customOpt.textContent = `${label} — ${formatTaka(customBundleState.finalTotal)}`;
        bookingService.value = label;

        bookingNotes.value = `Custom Bundle: ${customBundleState.items.map((i) => i.name).join(" + ")}`;
        updateSummary();
        document.getElementById("appointment").scrollIntoView({ behavior: "smooth" });
        showToast("Custom bundle added to your booking!");
    });

    renderTimeline();
    updateSummary();

    /* Wax-Sealed Appointment Envelope, QR Pass & .ics Calendar Export */
    const modal = document.getElementById("bookingModal");
    const envelopeStage = document.getElementById("envelopeStage");
    const waxEnvelope = document.getElementById("waxEnvelope");
    const waxSealBtn = document.getElementById("waxSealBtn");
    const passQrWrap = document.getElementById("passQrWrap");
    const modalRefCode = document.getElementById("modalRefCode");
    const modalDetails = document.getElementById("modalDetails");
    const savedPill = document.getElementById("savedBookingPill");
    const savedText = document.getElementById("savedBookingText");
    let latestBooking = null;

    const buildQrSvg = (seedStr) => {
        const size = 21;
        let hash = 2166136261;
        for (let i = 0; i < seedStr.length; i++) {
            hash ^= seedStr.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        const nextBit = () => {
            hash ^= hash << 13;
            hash ^= hash >>> 17;
            hash ^= hash << 5;
            return (hash >>> 0) % 2 === 0;
        };

        const isFinder = (r, c) =>
            (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

        const rects = [];
        const drawFinder = (r0, c0) => {
            for (let r = 0; r < 7; r++) {
                for (let c = 0; c < 7; c++) {
                    const edge = r === 0 || r === 6 || c === 0 || c === 6;
                    const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
                    if (edge || core) rects.push(`<rect x="${c0 + c}" y="${r0 + r}" width="1" height="1"/>`);
                }
            }
        };
        drawFinder(0, 0);
        drawFinder(0, size - 7);
        drawFinder(size - 7, 0);

        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (isFinder(r, c)) continue;
                if ((r === 7 && (c < 8 || c >= size - 8)) || (c === 7 && (r < 8 || r >= size - 8))) continue;
                if (nextBit()) rects.push(`<rect x="${c}" y="${r}" width="1" height="1"/>`);
            }
        }
        return `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" fill="#240c2c">${rects.join("")}</svg>`;
    };

    const downloadIcsFile = (b) => {
        if (!b || !b.isoDate) return;
        const [y, m, d] = b.isoDate.split("-").map(Number);
        const match = b.time.match(/(\d+):(\d+)\s*(AM|PM)/i);
        let hr24 = match ? Number(match[1]) : 12;
        const min = match ? Number(match[2]) : 0;
        if (match) {
            const mer = match[3].toUpperCase();
            if (mer === "PM" && hr24 !== 12) hr24 += 12;
            if (mer === "AM" && hr24 === 12) hr24 = 0;
        }
        const pad = (n) => String(n).padStart(2, "0");
        const start = `${y}${pad(m)}${pad(d)}T${pad(hr24)}${pad(min)}00`;
        const endDate = new Date(y, m - 1, d, hr24, min + 90);
        const end = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;

        const ics = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//Maeesha Bliss//Studio Booking//EN",
            "BEGIN:VEVENT",
            `UID:${b.ref}@maeeshabliss.com`,
            `DTSTART:${start}`,
            `DTEND:${end}`,
            `SUMMARY:Maeesha Bliss — ${b.service}`,
            `DESCRIPTION:Booking Reference: ${b.ref}\\nClient: ${b.name}\\nEstimated Total: ${b.total}`,
            "LOCATION:House 14, Zindabazar, Sylhet",
            "END:VEVENT",
            "END:VCALENDAR"
        ].join("\r\n");

        const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Maeesha-Bliss-${b.ref}.ics`;
        a.click();
        URL.revokeObjectURL(url);
        showToast("Calendar pass (.ics) downloaded!");
    };

    const openBookingPass = (b, skipEnvelope = false) => {
        latestBooking = b;
        modalRefCode.textContent = b.ref;
        passQrWrap.innerHTML = buildQrSvg(`${b.ref}|${b.name}|${b.isoDate}|${b.time}`);
        modalDetails.innerHTML = `
            <div><span>Client</span><strong>${esc(b.name)}</strong></div>
            <div><span>Phone</span><strong>${esc(b.phone)}</strong></div>
            <div><span>Selection</span><strong>${esc(b.service)}</strong></div>
            <div><span>When</span><strong>${esc(b.date)} · ${esc(b.time)}</strong></div>
            <div><span>Estimated Total</span><strong>${esc(b.total)}</strong></div>
        `;

        waxEnvelope.classList.remove("unsealing");
        envelopeStage.classList.toggle("opened", skipEnvelope);
        toggleModal(true);
    };

    const renderSaved = () => {
        const raw = localStorage.getItem("maeeshaBlissBooking");
        if (!raw) return savedPill.classList.add("hidden");
        try {
            const b = JSON.parse(raw);
            latestBooking = b;
            savedText.textContent = `Upcoming: ${b.service} · ${b.date}, ${b.time} (${b.ref})`;
            savedPill.classList.remove("hidden");
        } catch { localStorage.removeItem("maeeshaBlissBooking"); }
    };

    document.getElementById("viewSavedPassBtn").addEventListener("click", () => {
        const raw = localStorage.getItem("maeeshaBlissBooking");
        if (!raw) return;
        try {
            const b = JSON.parse(raw);
            openBookingPass({
                ref: b.ref || "MB-0000",
                name: b.name || "Studio Guest",
                phone: b.phone || "On file",
                service: b.service,
                date: b.date,
                isoDate: b.isoDate || toIso(tomorrow),
                time: b.time,
                total: b.total || "Pay at Studio"
            }, true);
        } catch { showToast("Could not load saved pass."); }
    });

    document.getElementById("previewPassBtn").addEventListener("click", () => {
        const name = document.getElementById("clientName").value.trim() || "Ilteza Rahman";
        const phone = document.getElementById("clientPhone").value.trim() || "+880 1711-000000";
        const isoDate = bookingDate.value || toIso(tomorrow);
        openBookingPass({
            ref: "MB-PREVIEW",
            name,
            phone,
            service: bookingService.value,
            date: readableDate(isoDate),
            isoDate,
            time: selectedTime,
            total: summaryTotal.textContent
        }, false);
    });

    document.getElementById("clearSavedBooking").addEventListener("click", () => {
        localStorage.removeItem("maeeshaBlissBooking");
        savedPill.classList.add("hidden");
    });

    const toggleModal = (open) => {
        modal.classList.toggle("open", open);
        modal.setAttribute("aria-hidden", String(!open));
        document.body.style.overflow = open ? "hidden" : "";
        if (!open) {
            setTimeout(() => {
                envelopeStage.classList.remove("opened");
                waxEnvelope.classList.remove("unsealing");
            }, 260);
        }
    };

    const unsealEnvelope = () => {
        if (waxEnvelope.classList.contains("unsealing")) return;
        waxEnvelope.classList.add("unsealing");
        setTimeout(() => {
            envelopeStage.classList.add("opened");
        }, 520);
    };

    waxSealBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        unsealEnvelope();
    });
    waxEnvelope.addEventListener("click", unsealEnvelope);

    document.getElementById("downloadIcsBtn").addEventListener("click", () => downloadIcsFile(latestBooking));
    document.getElementById("closeModal").addEventListener("click", () => toggleModal(false));
    document.getElementById("modalDoneBtn").addEventListener("click", () => toggleModal(false));
    modal.addEventListener("click", (e) => { if (e.target === modal) toggleModal(false); });

    bookingForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("clientName").value.trim();
        const phone = document.getElementById("clientPhone").value.trim();
        if (!name || !phone || !bookingDate.value) {
            showToast("Please enter your name, mobile number, and date.");
            return;
        }
        const ref = `MB-${Math.floor(1000 + Math.random() * 9000)}`;
        const isoDate = bookingDate.value;
        const dateStr = readableDate(isoDate);
        const bookingObj = {
            ref,
            name,
            phone,
            service: bookingService.value,
            date: dateStr,
            isoDate,
            time: selectedTime,
            total: summaryTotal.textContent
        };

        localStorage.setItem("maeeshaBlissBooking", JSON.stringify(bookingObj));
        renderSaved();
        openBookingPass(bookingObj, false);

        bookingForm.reset();
        bookingDate.value = toIso(tomorrow);
        updateSummary();
    });
    renderSaved();

    /* ======================================================================
       9. REVIEWS SLIDER, LIGHTBOX, FAQ & NEWSLETTER
       ====================================================================== */
    const track = document.getElementById("testimonialTrack");
    const slides = document.querySelectorAll(".testimonial-slide");
    const dotsBox = document.getElementById("sliderDots");
    let slideIdx = 0, timer;

    slides.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = `slider-dot${i === 0 ? " active" : ""}`;
        dot.setAttribute("aria-label", `Note ${i + 1}`);
        dot.addEventListener("click", () => goSlide(i));
        dotsBox.appendChild(dot);
    });
    const dots = dotsBox.querySelectorAll(".slider-dot");
    const goSlide = (i) => {
        slideIdx = (i + slides.length) % slides.length;
        track.style.transform = `translateX(-${slideIdx * 100}%)`;
        dots.forEach((d, idx) => d.classList.toggle("active", idx === slideIdx));
    };
    const startAuto = () => { clearInterval(timer); timer = setInterval(() => goSlide(slideIdx + 1), 6000); };
    document.getElementById("prevTestimonial").addEventListener("click", () => { goSlide(slideIdx - 1); startAuto(); });
    document.getElementById("nextTestimonial").addEventListener("click", () => { goSlide(slideIdx + 1); startAuto(); });
    document.getElementById("testimonialSlider").addEventListener("mouseenter", () => clearInterval(timer));
    document.getElementById("testimonialSlider").addEventListener("mouseleave", startAuto);
    startAuto();

    const items = Array.from(document.querySelectorAll(".gallery-item"));
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightboxImg");
    const lbCap = document.getElementById("lightboxCaption");
    let lbIdx = 0;

    const showLb = (i) => {
        lbIdx = (i + items.length) % items.length;
        const img = items[lbIdx].querySelector("img");
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = items[lbIdx].dataset.caption || img.alt;
    };
    const toggleLb = (open) => {
        lightbox.classList.toggle("open", open);
        lightbox.setAttribute("aria-hidden", String(!open));
        document.body.style.overflow = open ? "hidden" : "";
    };
    items.forEach((el, i) => el.addEventListener("click", () => { showLb(i); toggleLb(true); }));
    document.getElementById("lightboxClose").addEventListener("click", () => toggleLb(false));
    document.getElementById("lightboxPrev").addEventListener("click", () => showLb(lbIdx - 1));
    document.getElementById("lightboxNext").addEventListener("click", () => showLb(lbIdx + 1));
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) toggleLb(false); });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { toggleLb(false); toggleModal(false); }
        if (!lightbox.classList.contains("open")) return;
        if (e.key === "ArrowLeft") showLb(lbIdx - 1);
        if (e.key === "ArrowRight") showLb(lbIdx + 1);
    });

    const faqItems = document.querySelectorAll(".faq-item");
    faqItems.forEach((item) => {
        const btn = item.querySelector(".faq-question");
        const ans = item.querySelector(".faq-answer");
        btn.addEventListener("click", () => {
            const wasOpen = item.classList.contains("open");
            faqItems.forEach((o) => {
                o.classList.remove("open");
                o.querySelector(".faq-question").setAttribute("aria-expanded", "false");
                o.querySelector(".faq-answer").style.maxHeight = null;
            });
            if (!wasOpen) {
                item.classList.add("open");
                btn.setAttribute("aria-expanded", "true");
                ans.style.maxHeight = `${ans.scrollHeight}px`;
            }
        });
    });

    document.getElementById("newsletterForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("newsletterEmail");
        if (!input.value.trim()) return;
        showToast("Subscribed to seasonal slot alerts.");
        input.value = "";
    });

    /* ======================================================================
       10. BRIDAL LIGHTING LAB (KELVIN TEMPERATURE SIMULATOR)
       ====================================================================== */
    const kelvinSlider = document.getElementById("kelvinSlider");
    const kelvinReadout = document.getElementById("kelvinReadout");
    const lightingNote = document.getElementById("lightingNote");
    const swatchStage = document.getElementById("swatchStage");
    const lightingGlow = document.getElementById("lightingGlow");
    const kelvinPresets = document.querySelectorAll(".kelvin-preset");

    const applyLighting = (k) => {
        const val = Number(k);
        kelvinSlider.value = val;
        kelvinPresets.forEach((p) => p.classList.toggle("active", Math.abs(Number(p.dataset.kelvin) - val) <= 150));

        if (val < 4600) {
            const warm = (4600 - val) / (4600 - 2700);
            swatchStage.style.filter = `sepia(${(warm * 0.28).toFixed(2)}) saturate(${(1 + warm * 0.16).toFixed(2)}) brightness(${(1 - warm * 0.04).toFixed(2)})`;
            lightingGlow.style.background = `radial-gradient(circle at 50% 0%, rgba(255, 174, 82, ${(0.22 + warm * 0.25).toFixed(2)}), transparent 70%)`;
        } else if (val > 5600) {
            const cool = (val - 5600) / (6500 - 5600);
            swatchStage.style.filter = `hue-rotate(${(-cool * 7).toFixed(1)}deg) brightness(${(1 + cool * 0.07).toFixed(2)}) contrast(${(1 + cool * 0.06).toFixed(2)}) saturate(${(1 - cool * 0.05).toFixed(2)})`;
            lightingGlow.style.background = `radial-gradient(circle at 50% 0%, rgba(190, 224, 255, ${(0.18 + cool * 0.25).toFixed(2)}), transparent 70%)`;
        } else {
            swatchStage.style.filter = "none";
            lightingGlow.style.background = "radial-gradient(circle at 50% 0%, rgba(255, 248, 232, 0.2), transparent 70%)";
        }

        if (val <= 3300) {
            kelvinReadout.textContent = `${val}K · Candlelit Biye`;
            lightingNote.textContent = "Warm tungsten stage lights amplify antique gold shimmer and deepen velvet maroon lips.";
        } else if (val <= 4500) {
            kelvinReadout.textContent = `${val}K · Golden Hour Reception`;
            lightingNote.textContent = "Soft sunset warmth flatters champagne pearl lids and terracotta cheeks effortlessly.";
        } else if (val <= 5600) {
            kelvinReadout.textContent = `${val}K · Sunlight Nikah`;
            lightingNote.textContent = "True natural daylight — base and pigments read clean with zero harshness.";
        } else {
            kelvinReadout.textContent = `${val}K · Cool Camera Flash`;
            lightingNote.textContent = "Tested for direct LED & camera flash — zero chalky flashback or grey undertone cast.";
        }
    };

    kelvinSlider.addEventListener("input", () => applyLighting(kelvinSlider.value));
    kelvinPresets.forEach((btn) => btn.addEventListener("click", () => applyLighting(btn.dataset.kelvin)));
    applyLighting(5200);

    /* ======================================================================
       11. THE BRIDAL FABRIC DRAPE STUDIO
       ====================================================================== */
    const fabrics = [
        {
            key: "benarasi",
            shortName: "Benarasi",
            title: "Deep Benarasi Crimson",
            tag: "Woven Benarasi Silk",
            occasion: "Biye / Traditional Bridal",
            chipBg: "linear-gradient(135deg, #4a0a18, #8c172f)",
            moodKey: "maroon",
            lookTitle: "Velvet Maroon & Burnished Zari",
            desc: "Crimson silk reflects warm undertones onto the jawline. We keep the complexion softly matte with zero chalky powder, balancing the rich weave with a sculpted velvet lip.",
            eye: { gold: "Antique Zari Gold Shimmer", pearl: "Soft Champagne Satin", silver: "Smoked Plum Taupe" },
            eyeHex: { gold: "#C89B46", pearl: "#E6D2B5", silver: "#7B616E" },
            lip: { gold: "Royal Sindoor Velvet", pearl: "Deep Rose Crimson", silver: "Spiced Berry Matte" },
            lipHex: { gold: "#6E1C2B", pearl: "#87253B", silver: "#5E1D2F" },
            hair: "Sculpted Low Bun & Fresh Beli Mala",
            nail: "Sheer Almond Pearl Gloss",
            nailHex: "#EAD8CE",
            tip: {
                gold: "Antique gold jewelry pulls warmth forward—keeping blush diffused in baked terracotta keeps the frame regal, never heavy.",
                pearl: "Kundan pearls soften deep crimson beautifully; we tap a fine pearl inner-corner highlight to echo your necklace.",
                silver: "Oxidized silver adds an heirloom edge—we cool down the crease into dusty taupe so your metals look intentional."
            }
        },
        {
            key: "jamdani",
            shortName: "Jamdani",
            title: "Ivory & Gold Jamdani",
            tag: "Handloom Muslin Jamdani",
            occasion: "Nikah & Daytime Reception",
            chipBg: "linear-gradient(135deg, #dfd4c3, #f8f2e7)",
            moodKey: "rose",
            lookTitle: "Soft Rose Dew & Whisper Pearl",
            desc: "Airy ivory muslin asks for skin that looks like skin. We skip thick concealer layers and build serum-based radiance with crushed rosewater cheeks.",
            eye: { gold: "Warm Champagne Veil", pearl: "Rose Quartz Wet Sheen", silver: "Cool Misty Taupe" },
            eyeHex: { gold: "#DFC08E", pearl: "#E2B5BA", silver: "#A89FA8" },
            lip: { gold: "Muted Rosewood Satin", pearl: "Petal Mauve Tint", silver: "Soft Berry Stain" },
            lipHex: { gold: "#A35661", pearl: "#B86E79", silver: "#8F4F62" },
            hair: "Loose Half-Up Waves with Pearl Pins",
            nail: "Milky Rose Jelly (Halal Option)",
            nailHex: "#E8C9CE",
            tip: {
                gold: "Delicate gold jamdani motifs shine brightest against dewy rose cheeks and softly feathered brows.",
                pearl: "Ivory on pearl is timeless—we balance the pale palette with crisp lash-line definition so your eyes anchor every photo.",
                silver: "With oxidized silver on ivory, a cool rosewood lip keeps the whole look fresh and editorial."
            }
        },
        {
            key: "marigold",
            shortName: "Marigold",
            title: "Haldi Marigold Silk",
            tag: "Katan & Tissue Marigold",
            occasion: "Gaye Holud & Afternoon",
            chipBg: "linear-gradient(135deg, #a65708, #eb9c24)",
            moodKey: "rose",
            lookTitle: "Sunlit Apricot & Fresh Floral Glow",
            desc: "Bright marigold throws strong yellow bounce light. We neutralize excess warmth around the eyes and pair dewy apricot cheeks with fluttery lashes.",
            eye: { gold: "Sunlit Honey Bronze", pearl: "Peach Pearl Shimmer", silver: "Soft Cinnamon Wash" },
            eyeHex: { gold: "#C9893F", pearl: "#E8B79E", silver: "#9E6B52" },
            lip: { gold: "Warm Coral Terracotta", pearl: "Fresh Peach Rosewood", silver: "Spiced Cinnamon Nude" },
            lipHex: { gold: "#B85947", pearl: "#C46B64", silver: "#9B5242" },
            hair: "Textured Fishtail Braid & Fresh Flowers",
            nail: "Warm Apricot Nude Sheen",
            nailHex: "#E3B8A2",
            tip: {
                gold: "Gold jewelry blends seamlessly into Haldi silk—a warm coral-terracotta lip stops the look from feeling washed out in sun.",
                pearl: "Floral and pearl Haldi jewelry pairs best with weightless serum blush that stays fresh outdoors.",
                silver: "Oxidized jhumkas on marigold look effortlessly folk-chic with smudged brown kohl and peach nude lips."
            }
        },
        {
            key: "emerald",
            shortName: "Emerald",
            title: "Royal Emerald Velvet",
            tag: "Plush Silk Velvet",
            occasion: "Winter Evening & Walima",
            chipBg: "linear-gradient(135deg, #06281f, #11614b)",
            moodKey: "espresso",
            lookTitle: "Smoky Espresso & Burnished Bronze",
            desc: "Deep jewel-toned velvet thrives under winter evening lights. We anchor the eye with diffused espresso kohl and a bronze-lit lid so skin stays warm and luminous.",
            eye: { gold: "Burnished Copper Bronze", pearl: "Smoked Champagne Foil", silver: "Charcoal Espresso Smoke" },
            eyeHex: { gold: "#9C6B49", pearl: "#D4BEA6", silver: "#4F464D" },
            lip: { gold: "Burnt Sienna Velvet", pearl: "Spiced Caramel Nude", silver: "Deep Plum Berry" },
            lipHex: { gold: "#7C392C", pearl: "#9E6655", silver: "#5F243B" },
            hair: "Sleek Side-Parted Hollywood Waves",
            nail: "Champagne French Tip",
            nailHex: "#DFCBB5",
            tip: {
                gold: "Emerald and antique gold are a classic winter match—burnt sienna lips tie the green and gold together cleanly.",
                pearl: "Pearl chokers brighten deep emerald; keep the lip in warm caramel glaze so the eye stays the centerpiece.",
                silver: "Silver accents on emerald velvet love a smoky espresso eye and a plush plum-berry lip."
            }
        },
        {
            key: "organza",
            shortName: "Organza",
            title: "Champagne Tissue Organza",
            tag: "Sheer Metallic Organza",
            occasion: "Reception & Cocktail Gala",
            chipBg: "linear-gradient(135deg, #a6856c, #e5d1bc)",
            moodKey: "pearl",
            lookTitle: "Champagne Pearl & Sculpted Cashmere",
            desc: "Translucent metallic tissue catches every spotlight. We craft a soft-focus cashmere complexion with sculpted taupe eyes so you glow without competing with the shimmer.",
            eye: { gold: "Champagne Foil & Cocoa", pearl: "Liquid Pearl Satin", silver: "Cool Silver-Taupe Glaze" },
            eyeHex: { gold: "#E6D2B5", pearl: "#EFE3D4", silver: "#BFC3CC" },
            lip: { gold: "Spiced Caramel Glaze", pearl: "Soft Cashmere Rose", silver: "Cool Mauve Nude" },
            lipHex: { gold: "#9E6655", pearl: "#B07578", silver: "#936773" },
            hair: "Effortless Chignon with Wispy Tendrils",
            nail: "Glazed Champagne Pearl",
            nailHex: "#EADBC8",
            tip: {
                gold: "On champagne organza, gold sets look elevated when balanced by softly bronzed cheekbones and caramel-lined lips.",
                pearl: "Monochromatic champagne and pearl feels pure editorial—clean, blurred matte skin around the T-zone keeps it refined.",
                silver: "Silver or diamond sets on champagne organza shine brightest with cool taupe contour and a velvet mauve nude lip."
            }
        }
    ];

    const drapeCanvas = document.getElementById("drapeCanvas");
    const drapeSheen = document.getElementById("drapeSheen");
    const drapeFabricTag = document.getElementById("drapeFabricTag");
    const drapeDisplayTitle = document.getElementById("drapeDisplayTitle");
    const jewelryMedallion = document.getElementById("jewelryMedallion");
    const drapeMetalTag = document.getElementById("drapeMetalTag");
    const fabricSwatches = document.getElementById("fabricSwatches");
    const metalBtns = document.querySelectorAll(".metal-btn");

    const drapeComboLabel = document.getElementById("drapeComboLabel");
    const drapeOccasionTag = document.getElementById("drapeOccasionTag");
    const drapeLookTitle = document.getElementById("drapeLookTitle");
    const drapeLookDesc = document.getElementById("drapeLookDesc");
    const pairEyeSwatch = document.getElementById("pairEyeSwatch");
    const pairEyeText = document.getElementById("pairEyeText");
    const pairLipSwatch = document.getElementById("pairLipSwatch");
    const pairLipText = document.getElementById("pairLipText");
    const pairHairText = document.getElementById("pairHairText");
    const pairNailSwatch = document.getElementById("pairNailSwatch");
    const pairNailText = document.getElementById("pairNailText");
    const drapeStylistTip = document.getElementById("drapeStylistTip");

    const metalNames = { gold: "Antique Gold", pearl: "Kundan Pearl", silver: "Oxidized Silver" };
    let activeFabricIdx = 0;
    let activeMetal = "gold";

    const renderDrapeStudio = () => {
        const f = fabrics[activeFabricIdx];
        drapeCanvas.className = `drape-canvas fabric-${f.key} metal-view-${activeMetal}`;
        jewelryMedallion.className = `jewelry-medallion metal-${activeMetal}`;

        drapeFabricTag.textContent = f.tag;
        drapeDisplayTitle.textContent = f.title;
        drapeMetalTag.textContent = metalNames[activeMetal];

        drapeComboLabel.textContent = `${f.shortName.toUpperCase()} · ${metalNames[activeMetal].toUpperCase()}`;
        drapeOccasionTag.textContent = f.occasion;
        drapeLookTitle.textContent = f.lookTitle;
        drapeLookDesc.textContent = f.desc;

        pairEyeSwatch.style.background = f.eyeHex[activeMetal];
        pairEyeText.textContent = f.eye[activeMetal];
        pairLipSwatch.style.background = f.lipHex[activeMetal];
        pairLipText.textContent = f.lip[activeMetal];
        pairHairText.textContent = f.hair;
        pairNailSwatch.style.background = f.nailHex;
        pairNailText.textContent = f.nail;
        drapeStylistTip.textContent = f.tip[activeMetal];

        fabricSwatches.querySelectorAll(".fabric-btn").forEach((btn, idx) => {
            btn.classList.toggle("active", idx === activeFabricIdx);
            btn.setAttribute("aria-selected", String(idx === activeFabricIdx));
        });
    };

    fabrics.forEach((f, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "fabric-btn";
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(idx === 0));
        btn.innerHTML = `<span class="fabric-chip" style="background:${f.chipBg};"></span><span>${esc(f.shortName)}</span>`;
        btn.addEventListener("click", () => {
            activeFabricIdx = idx;
            renderDrapeStudio();
        });
        fabricSwatches.appendChild(btn);
    });

    metalBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            metalBtns.forEach((b) => {
                b.classList.toggle("active", b === btn);
                b.setAttribute("aria-selected", String(b === btn));
            });
            activeMetal = btn.dataset.metal;
            renderDrapeStudio();
        });
    });

    drapeCanvas.addEventListener("mousemove", (e) => {
        const r = drapeCanvas.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        drapeSheen.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(255, 246, 224, 0.34), transparent 55%)`;
    });

    document.getElementById("applyDrapeBtn").addEventListener("click", () => {
        const f = fabrics[activeFabricIdx];
        const note = `Outfit Pairing: ${f.title} + ${metalNames[activeMetal]} (${f.eye[activeMetal]}, ${f.lip[activeMetal]})`;
        bookingNotes.value = bookingNotes.value ? `${bookingNotes.value} | ${note}` : note;
        pickAndScroll(f.key === "jamdani" || f.key === "organza" ? "Party & Soft Glam" : "Bridal Makeover");
    });

    document.getElementById("previewDrapeMoodBtn").addEventListener("click", () => {
        const f = fabrics[activeFabricIdx];
        moodTabs.forEach((t) => {
            const match = t.dataset.mood === f.moodKey;
            t.classList.toggle("active", match);
            t.setAttribute("aria-selected", String(match));
        });
        renderMood(f.moodKey);
        document.getElementById("color-story").scrollIntoView({ behavior: "smooth" });
        showToast(`Loaded "${moods[f.moodKey].title}" in the Bridal Lighting Lab.`);
    });

    renderDrapeStudio();

    const toast = document.getElementById("toast");
    let toastTimer;
    function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
    }

    function esc(str) {
        return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }
});
