// Firebase Cloud Firestore Configuration (Connected to prajaseva-padanama)
const firebaseConfig = {
    apiKey: "AIzaSyDDscL465z1UZg1qU4gnTs8r8qHNV_ZLr4",
    authDomain: "prajaseva-padanama.firebaseapp.com",
    projectId: "prajaseva-padanama",
    storageBucket: "prajaseva-padanama.firebasestorage.app",
    messagingSenderId: "206444252479",
    appId: "1:206444252479:web:cab7850411a7674ba6978a",
    measurementId: "G-0XJLYFC6VD"
};

let db = null;
let isFirebaseActive = false;

function initFirebase() {
    if (typeof firebase !== "undefined" && firebaseConfig && firebaseConfig.projectId) {
        try {
            if (!firebase.apps.length) {
                firebase.initializeApp(firebaseConfig);
            }
            db = firebase.firestore();
            isFirebaseActive = true;
            console.log("🔥 Firebase Cloud Firestore Connected!");
            
            const badge = document.getElementById("firebaseStatusBadge");
            if (badge) {
                badge.style.display = "inline-flex";
                badge.innerHTML = `<span style="width:8px; height:8px; background:#10B981; border-radius:50%; display:inline-block; box-shadow:0 0 6px #10B981;"></span> 🔥 Cloud DB: Live Synced`;
            }

            setupFirebaseRealtimeListeners();
        } catch (e) {
            console.warn("Firebase Init fallback to LocalStorage:", e);
        }
    }
}

function setupFirebaseRealtimeListeners() {
    if (!db) return;

    db.collection("appData").doc("master").onSnapshot(doc => {
        if (doc.exists) {
            const data = doc.data();
            if (data && data.transactions) {
                appData = { ...appData, ...data };
                localStorage.setItem("prajaseva_accounting_db", JSON.stringify(appData));
                renderAboutUsPage();
                renderPublicEventsGallery();
                renderBirthdayAlerts();
                renderDashboard();
                renderTransactionsTable();
                renderMembersTable();
                renderEquipmentTable();
                renderFuneralTable();
                renderBloodDonorsTable();
                renderBankTable();
                generateReport();
            }
        }
    });
}

function syncToFirebase() {
    if (isFirebaseActive && db) {
        db.collection("appData").doc("master").set(appData, { merge: true })
          .then(() => console.log("🔥 Cloud Firestore Synced Successfully"))
          .catch(err => console.error("Firebase Sync Error:", err));
    }
}

// Application State
let appData = {
    transactions: [],
    bankAccounts: [],
    members: [],
    pendingMembers: [], // Onboarding queue for public join requests
    committee: [],      // AGM Executive Officers & Committee Members
    executiveGroupPhoto: "images/hero.jpg", // Official Executive Group Photo
    equipment: [],
    funeralClaims: [],
    events: [],
    activeFund: "ALL", // ALL, PRAJASEVA, MARANADHARA
    lang: "si"        // "si" or "en"
};

let userRole = "PUBLIC"; // PUBLIC, TREASURER, SECRETARY, PRESIDENT
let cashFlowChartInstance = null;
let fundRatioChartInstance = null;

// Multi-Photo Event Modal Temp State & Lightbox State
let tempEventPhotosList = [];
let activeLightboxEvent = null;
let activeLightboxIdx = 0;

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
    initFirebase();
    loadData();
    setupEventListeners();
    applyLanguage();
    updateCategoryDropdown();
    renderAboutUsPage();
    renderPublicEventsGallery();
    renderBirthdayAlerts();
    renderDashboard();
    renderTransactionsTable();
    renderMembersTable();
    renderEquipmentTable();
    renderFuneralTable();
    renderBloodDonorsTable();
    renderBankTable();
    generateReport();
    updateAuthUI();
});

// Storage Logic
function loadData() {
    const saved = localStorage.getItem("prajaseva_accounting_db");
    if (saved) {
        try {
            appData = JSON.parse(saved);
            appData.transactions = [...INITIAL_TRANSACTIONS];
            appData.bankAccounts = [...INITIAL_BANK_ACCOUNTS];
            if (!appData.lang) appData.lang = "si";
            if (!appData.pendingMembers) appData.pendingMembers = [];
            if (!appData.committee || appData.committee.length === 0) appData.committee = [...INITIAL_COMMITTEE];
            if (!appData.executiveGroupPhoto) appData.executiveGroupPhoto = "images/hero.jpg";
            if (!appData.equipment || appData.equipment.length === 0) appData.equipment = [...INITIAL_EQUIPMENT];
            if (!appData.funeralClaims) appData.funeralClaims = [...INITIAL_FUNERAL_CLAIMS];
            if (!appData.events || appData.events.length < 3 || (appData.events[0] && appData.events[0].images && appData.events[0].images[0] === 'images/hero.jpg')) {
                appData.events = [...INITIAL_EVENTS];
            }
            saveData();
        } catch (e) {
            console.error("Error parsing saved data", e);
            seedInitialData();
        }
    } else {
        seedInitialData();
    }
}

function resetSystemDataToOfficialPDF() {
    localStorage.removeItem("prajaseva_accounting_db");
    seedInitialData();
    applyLanguage();
    renderAboutUsPage();
    renderPublicEventsGallery();
    renderBirthdayAlerts();
    renderDashboard();
    renderTransactionsTable();
    renderMembersTable();
    renderEquipmentTable();
    renderFuneralTable();
    renderBloodDonorsTable();
    renderBankTable();
    generateReport();
    alert("පද්ධතියේ සියලුම දත්ත නිල PDF වාර්තාවේ අගයන්ට 100% ක් සාර්ථකව Re-sync කරන ලදී!");
}

function seedInitialData() {
    appData.transactions = [...INITIAL_TRANSACTIONS];
    appData.bankAccounts = [...INITIAL_BANK_ACCOUNTS];
    appData.members = [...INITIAL_MEMBERS];
    appData.pendingMembers = [
        {
            id: "req-101",
            name: "එම්. ඩබ්. සුගත් ශාන්ත",
            nic: "198412398765",
            profession: "ව්‍යාපාරික (Business)",
            bloodGroup: "B+",
            birthday: "1984-06-12",
            address: "නො. 18, මහවත්ත පාර",
            phone: "0778899000",
            spouse: "චන්ද්‍රිකා ශාන්ති"
        }
    ];
    appData.committee = [...INITIAL_COMMITTEE];
    appData.executiveGroupPhoto = "images/hero.jpg";
    appData.equipment = [...INITIAL_EQUIPMENT];
    appData.funeralClaims = [...INITIAL_FUNERAL_CLAIMS];
    appData.events = [...INITIAL_EVENTS];
    appData.lang = "si";
    saveData();
}

function saveData() {
    localStorage.setItem("prajaseva_accounting_db", JSON.stringify(appData));
    syncToFirebase();
}

// Language Switching
function setLanguage(lang) {
    appData.lang = lang;
    saveData();
    applyLanguage();
    renderAboutUsPage();
    renderPublicEventsGallery();
    renderBirthdayAlerts();
    renderDashboard();
    renderTransactionsTable();
    renderMembersTable();
    renderEquipmentTable();
    renderFuneralTable();
    renderBloodDonorsTable();
    renderBankTable();
    generateReport();
    updateAuthUI();
}

function applyLanguage() {
    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.si;

    document.getElementById("btnLangSi").classList.toggle("active", lang === "si");
    document.getElementById("btnLangEn").classList.toggle("active", lang === "en");

    document.querySelectorAll("[data-i18n]").forEach(elem => {
        const key = elem.getAttribute("data-i18n");
        if (dict[key] !== undefined) {
            if (elem.tagName === "INPUT" && elem.type === "placeholder") {
                elem.placeholder = dict[key];
            } else {
                elem.textContent = dict[key];
            }
        }
    });

    const activeTabBtn = document.querySelector(".nav-item.active");
    if (activeTabBtn) {
        const tabId = activeTabBtn.getAttribute("data-tab");
        switchTab(tabId, false);
    }
}

// Top-Right Administration Dropdown Logic & Role Auth
function handleAdminMenuClick() {
    if (userRole === "PUBLIC") {
        openAuthModal();
    } else {
        const dropdown = document.getElementById("adminDropdownMenu");
        dropdown.classList.toggle("active");
    }
}

document.addEventListener("click", (e) => {
    const wrapper = document.getElementById("adminDropdownWrapper");
    if (wrapper && !wrapper.contains(e.target)) {
        const dropdown = document.getElementById("adminDropdownMenu");
        if (dropdown) dropdown.classList.remove("active");
    }
});

function navigateAdminTab(tabId) {
    if (!requireOfficerAuth()) return;
    const dropdown = document.getElementById("adminDropdownMenu");
    if (dropdown) dropdown.classList.remove("active");
    switchTab(tabId);
}

function logoutOfficer() {
    userRole = "PUBLIC";
    const dropdown = document.getElementById("adminDropdownMenu");
    if (dropdown) dropdown.classList.remove("active");
    updateAuthUI();
    renderAboutUsPage();
    switchTab("home");
}

function openAuthModal() {
    document.getElementById("treasurerPin").value = "";
    document.getElementById("authModal").classList.add("active");
    setTimeout(() => document.getElementById("treasurerPin").focus(), 100);
}

function closeAuthModal() {
    document.getElementById("authModal").classList.remove("active");
}

function handleAuthSubmit(e) {
    e.preventDefault();
    const pin = document.getElementById("treasurerPin").value.trim();
    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    if (pin === "1234") {
        userRole = "TREASURER";
    } else if (pin === "5678") {
        userRole = "SECRETARY";
    } else if (pin === "9999") {
        userRole = "PRESIDENT";
    } else {
        alert(dict.invalidPin);
        document.getElementById("treasurerPin").value = "";
        return;
    }

    closeAuthModal();
    updateAuthUI();
    renderAboutUsPage();
    renderPublicEventsGallery();
    renderTransactionsTable();
    renderMembersTable();
    renderEquipmentTable();
    renderFuneralTable();
    renderBankTable();

    // Default to Dashboard on login
    switchTab("dashboard");
}

function updateAuthUI() {
    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    const btnText = document.getElementById("adminMenuBtnText");
    const roleBadge = document.getElementById("adminRoleBadge");
    const roleText = document.getElementById("adminRoleText");

    if (userRole === "TREASURER") {
        btnText.textContent = `🔓 ${dict.treasurerMode}`;
        roleBadge.className = "badge badge-active";
        roleBadge.textContent = dict.treasurerMode;
        roleText.textContent = "Authorized Officer";
    } else if (userRole === "SECRETARY") {
        btnText.textContent = `🔓 ${dict.secretaryMode}`;
        roleBadge.className = "badge badge-active";
        roleBadge.textContent = dict.secretaryMode;
        roleText.textContent = "Authorized Officer";
    } else if (userRole === "PRESIDENT") {
        btnText.textContent = `🔓 ${dict.presidentMode}`;
        roleBadge.className = "badge badge-active";
        roleBadge.textContent = dict.presidentMode;
        roleText.textContent = "Authorized Officer";
    } else {
        btnText.textContent = `🔐 ${dict.adminSecTitle}`;
        roleBadge.className = "badge badge-prajaseva";
        roleBadge.textContent = dict.viewOnlyMode;
        roleText.textContent = "Authorized Personnel Only";
    }

    // Render Admin Add/Edit Event Buttons on Public Home Page
    const adminBtnContainer = document.getElementById("adminEventBtnContainer");
    if (adminBtnContainer) {
        if (userRole !== "PUBLIC") {
            adminBtnContainer.innerHTML = `
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button class="btn btn-primary" onclick="openAddEventModal()">
                        <i class="fa-solid fa-plus-circle"></i> ${dict.officerUploadBtn}
                    </button>
                    <button class="btn btn-secondary" style="background:var(--secondary-color); color:var(--primary-color); font-weight:700;" onclick="openSelectEditEventModal()">
                        <i class="fa-solid fa-pen-to-square"></i> උත්සවයක් සංශෝධනය (Edit Event)
                    </button>
                </div>
            `;
        } else {
            adminBtnContainer.innerHTML = `
                <button class="btn btn-secondary btn-sm" onclick="openAuthModal()">
                    <i class="fa-solid fa-lock"></i> ${dict.officerLoginBtn}
                </button>
            `;
        }
    }

    // Render Admin Config Committee Button on About Us Page
    const adminComBtnContainer = document.getElementById("adminCommitteeConfigBtnContainer");
    if (adminComBtnContainer) {
        if (userRole !== "PUBLIC") {
            adminComBtnContainer.innerHTML = `
                <button class="btn btn-primary" onclick="openAddCommitteeModal()">
                    <i class="fa-solid fa-user-gear"></i> ${dict.editCommitteeBtn}
                </button>
            `;
        } else {
            adminComBtnContainer.innerHTML = "";
        }
    }

    // Render Admin Upload Group Photo Button on About Us Page
    const adminGroupBtnContainer = document.getElementById("adminGroupPhotoBtnContainer");
    if (adminGroupBtnContainer) {
        if (userRole !== "PUBLIC") {
            adminGroupBtnContainer.innerHTML = `
                <button class="btn btn-secondary btn-sm" style="background:var(--secondary-color); color:var(--primary-color); font-weight:700;" onclick="openGroupPhotoModal()">
                    <i class="fa-solid fa-camera"></i> ${dict.uploadGroupPhotoBtn}
                </button>
            `;
        } else {
            adminGroupBtnContainer.innerHTML = "";
        }
    }
}

function requireOfficerAuth() {
    if (userRole === "PUBLIC") {
        const lang = appData.lang || "si";
        alert(TRANSLATIONS[lang].pinPrompt);
        openAuthModal();
        return false;
    }
    return true;
}

// Navigation & Global Access Control
function setupEventListeners() {
    document.querySelectorAll(".nav-item").forEach(btn => {
        btn.addEventListener("click", () => {
            const tabId = btn.getAttribute("data-tab");
            
            // Public Visitors can see Home and About Us
            if (userRole === "PUBLIC" && !["home", "about"].includes(tabId)) {
                const lang = appData.lang || "si";
                alert(TRANSLATIONS[lang].pinPrompt);
                openAuthModal();
                return;
            }

            switchTab(tabId);
        });
    });
}

function switchTab(tabId, updateNav = true) {
    const isFinancialTab = ["dashboard", "transactions", "banking", "reports"].includes(tabId);

    if (updateNav) {
        document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
        document.querySelectorAll(".tab-page").forEach(p => p.classList.remove("active"));

        const targetNav = document.querySelector(`.nav-item[data-tab="${tabId}"]`);
        const targetPage = document.getElementById(`tab-${tabId}`);
        
        if (targetNav) targetNav.classList.add("active");
        if (targetPage) targetPage.classList.add("active");
    }

    // Toggle Financial Sub-Nav Bar Visibility
    const subnav = document.getElementById("financialSubnav");
    if (subnav) {
        if (isFinancialTab) {
            subnav.style.display = "flex";
            document.querySelectorAll(".financial-subnav-btn").forEach(btn => {
                const sub = btn.getAttribute("data-subtab");
                btn.classList.toggle("active", sub === tabId);
            });
        } else {
            subnav.style.display = "none";
        }
    }

    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    const titles = {
        home: [dict.homeTab, "එක්වත්ත - මහවත්ත ප්‍රජාසේවා පදනමේ නිල සමාජ සත්‍යකාර්ය පද්ධතිය"],
        about: [dict.aboutTab, "ප්‍රජාසේවා පදනම පිළිබඳව සහ නිලධාරී මණ්ඩලය"],
        dashboard: [dict.dashTitle, dict.finAdminSubtitle],
        transactions: [dict.txTitle, dict.finAdminSubtitle],
        members: [dict.memTitle, dict.memSub],
        equipment: [dict.eqTitle, ""],
        funeral: [dict.funeralTitle, dict.funeralSub],
        blood: [dict.bloodTitle, dict.bloodSub],
        banking: [dict.bankTitle, dict.finAdminSubtitle],
        reports: [dict.repTitle, dict.finAdminSubtitle]
    };

    if (titles[tabId]) {
        document.getElementById("pageTitle").textContent = titles[tabId][0];
        document.getElementById("pageSubtitle").textContent = titles[tabId][1];
    }

    if (tabId === "about") renderAboutUsPage();
    if (tabId === "reports") generateReport();
    if (tabId === "dashboard") renderDashboard();
    if (tabId === "home") renderPublicEventsGallery();
    if (tabId === "members") renderMembersTable();
    if (tabId === "blood") renderBloodDonorsTable();
    if (tabId === "equipment") renderEquipmentTable();
}

function switchGlobalFund(fund) {
    appData.activeFund = fund;
    renderDashboard();
    renderTransactionsTable();
    generateReport();
}

// Formatting Helpers
function formatLKR(amount) {
    return "රු. " + Number(amount || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNum(amount) {
    if (!amount || amount === 0) return "-";
    return Number(amount).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

// About Us & AGM Executive Officers / Committee Management
function renderAboutUsPage() {
    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    // Executive Group Photo Rendering
    const groupImg = document.getElementById("executiveGroupPhotoImg");
    if (groupImg) {
        groupImg.src = appData.executiveGroupPhoto || "images/hero.jpg";
    }

    // 1. Executive Officers Showcase Grid with Small Profile Photos
    const execGrid = document.getElementById("executiveOfficersGrid");
    if (execGrid) {
        execGrid.innerHTML = "";
        const execs = appData.committee.filter(c => c.roleCategory === "EXECUTIVE");
        
        if (execs.length === 0) {
            execGrid.innerHTML = `<div style="grid-column:span 3; color:var(--text-muted);">නිලධාරී මණ්ඩල තොරතුරු ඇතුළත් කර නොමැත.</div>`;
        } else {
            execs.forEach(c => {
                const card = document.createElement("div");
                card.className = "feature-box text-center";
                card.style.borderTop = "4px solid var(--primary-color)";
                card.style.position = "relative";

                const photoSrc = c.photoImg || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=8B1E2D&color=fff&size=128`;
                const deleteBtn = userRole !== "PUBLIC" ? `<button class="btn-text" style="color:var(--accent-red); margin-top:8px;" onclick="deleteCommittee('${c.id}')"><i class="fa-solid fa-trash"></i></button>` : '';
                const editBtn = userRole !== "PUBLIC" ? `<button class="btn-text" style="margin-top:8px;" onclick="editCommittee('${c.id}')"><i class="fa-solid fa-pen"></i></button>` : '';

                card.innerHTML = `
                    <div style="width:76px; height:76px; margin:0 auto 12px auto; border-radius:50%; overflow:hidden; border:3px solid var(--secondary-color); box-shadow:var(--shadow-sm);">
                        <img src="${photoSrc}" alt="${c.name}" style="width:100%; height:100%; object-fit:cover;">
                    </div>
                    <h4 style="font-size:1.1rem; color:var(--primary-color); font-weight:700; margin-bottom:4px;">${c.name}</h4>
                    <p style="font-weight:600; color:var(--text-main); font-size:0.9rem;">${c.positionSi}</p>
                    <small style="color:var(--text-muted); font-size:0.78rem;">${c.area || 'එක්වත්ත - මහවත්ත'}</small>
                    <div style="margin-top:6px;">${editBtn} ${deleteBtn}</div>
                `;
                execGrid.appendChild(card);
            });
        }
    }

    // 2. Committee Members Table with Photos & Designation
    const comBody = document.getElementById("committeeTableBody");
    if (comBody) {
        comBody.innerHTML = "";
        const coms = appData.committee.filter(c => c.roleCategory === "COMMITTEE");

        if (coms.length === 0) {
            comBody.innerHTML = `<tr><td colspan="6" class="text-center">කාරක සභිකයින් සටහන් කර නොමැත.</td></tr>`;
        } else {
            coms.forEach(c => {
                const tr = document.createElement("tr");
                const photoSrc = c.photoImg || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=0F172A&color=fff&size=64`;
                
                const actionBtns = userRole !== "PUBLIC"
                    ? `<button class="btn-text" onclick="editCommittee('${c.id}')"><i class="fa-solid fa-pen"></i> සංස්කරණය</button>
                       <button class="btn-text" style="color:var(--accent-red);" onclick="deleteCommittee('${c.id}')"><i class="fa-solid fa-trash"></i></button>`
                    : `<span style="font-size:0.75rem; color:var(--text-muted);"><i class="fa-solid fa-lock"></i> Protected</span>`;

                tr.innerHTML = `
                    <td class="text-center">
                        <img src="${photoSrc}" alt="${c.name}" style="width:40px; height:40px; border-radius:50%; object-fit:cover; border:1px solid #CBD5E1;">
                    </td>
                    <td><strong>${c.name}</strong> ${c.memberCode ? `<br><small style="color:var(--text-muted);">${c.memberCode}</small>` : ''}</td>
                    <td><span class="badge badge-prajaseva">${c.positionSi}</span></td>
                    <td>${c.area || 'ප්‍රදේශවාසී'}</td>
                    <td>${c.phone || '-'}</td>
                    <td class="text-center">${actionBtns}</td>
                `;
                comBody.appendChild(tr);
            });
        }
    }
}

// Executive Group Photo Modal Handling
function openGroupPhotoModal() {
    if (!requireOfficerAuth()) return;

    document.getElementById("groupPhotoForm").reset();
    document.getElementById("groupPhotoBase64").value = appData.executiveGroupPhoto || "";
    if (appData.executiveGroupPhoto) {
        document.getElementById("groupPhotoPreviewImg").src = appData.executiveGroupPhoto;
        document.getElementById("groupPhotoPreviewBox").style.display = "block";
    } else {
        document.getElementById("groupPhotoPreviewBox").style.display = "none";
    }

    document.getElementById("groupPhotoModal").classList.add("active");
}

function closeGroupPhotoModal() {
    document.getElementById("groupPhotoModal").classList.remove("active");
}

function handleGroupPhotoFileChange(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement("canvas");
            const maxW = 1200;
            let w = img.width;
            let h = img.height;

            if (w > maxW) {
                h = Math.round((h * maxW) / w);
                w = maxW;
            }

            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, w, h);

            const compressedBase64 = canvas.toDataURL("image/jpeg", 0.8);
            document.getElementById("groupPhotoBase64").value = compressedBase64;
            document.getElementById("groupPhotoPreviewImg").src = compressedBase64;
            document.getElementById("groupPhotoPreviewBox").style.display = "block";
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function handleGroupPhotoSubmit(e) {
    e.preventDefault();
    if (!requireOfficerAuth()) return;

    const photoBase64 = document.getElementById("groupPhotoBase64").value;
    if (photoBase64) {
        appData.executiveGroupPhoto = photoBase64;
        saveData();
        renderAboutUsPage();
        closeGroupPhotoModal();
    }
}

function openAddCommitteeModal() {
    if (!requireOfficerAuth()) return;

    document.getElementById("comId").value = "";
    document.getElementById("committeeForm").reset();
    document.getElementById("comPhotoBase64").value = "";
    document.getElementById("comPhotoPreviewBox").style.display = "none";

    // Populate Registered Members Select Dropdown
    const select = document.getElementById("comMemberSelect");
    select.innerHTML = `<option value="">-- අලුත් අයෙකු / Custom Entry --</option>`;
    appData.members.forEach(m => {
        const opt = document.createElement("option");
        opt.value = m.code;
        opt.textContent = `${m.name} (${m.code})`;
        select.appendChild(opt);
    });

    document.getElementById("committeeModal").classList.add("active");
}

function closeCommitteeModal() {
    document.getElementById("committeeModal").classList.remove("active");
}

function onCommitteeMemberSelectChange() {
    const code = document.getElementById("comMemberSelect").value;
    if (!code) return;

    const m = appData.members.find(item => item.code === code);
    if (m) {
        document.getElementById("comName").value = m.name;
        document.getElementById("comPhone").value = m.phone || "";
        document.getElementById("comArea").value = m.address || "එක්වත්ත / මහවත්ත";
    }
}

function handleCommitteePhotoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement("canvas");
            const size = 180; // Small profile avatar resolution
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");

            // Center Crop
            const minDim = Math.min(img.width, img.height);
            const sx = (img.width - minDim) / 2;
            const sy = (img.height - minDim) / 2;

            ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

            const compressedBase64 = canvas.toDataURL("image/jpeg", 0.75);
            document.getElementById("comPhotoBase64").value = compressedBase64;
            document.getElementById("comPhotoPreviewImg").src = compressedBase64;
            document.getElementById("comPhotoPreviewBox").style.display = "block";
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function editCommittee(id) {
    if (!requireOfficerAuth()) return;
    const c = appData.committee.find(item => item.id === id);
    if (!c) return;

    openAddCommitteeModal();

    document.getElementById("comId").value = c.id;
    document.getElementById("comMemberSelect").value = c.memberCode || "";
    document.getElementById("comName").value = c.name;
    document.getElementById("comPositionSi").value = c.positionSi;
    document.getElementById("comCategory").value = c.roleCategory;
    document.getElementById("comPhone").value = c.phone || "";
    document.getElementById("comArea").value = c.area || "";

    if (c.photoImg) {
        document.getElementById("comPhotoBase64").value = c.photoImg;
        document.getElementById("comPhotoPreviewImg").src = c.photoImg;
        document.getElementById("comPhotoPreviewBox").style.display = "block";
    }
}

function handleCommitteeSubmit(e) {
    e.preventDefault();
    if (!requireOfficerAuth()) return;

    const id = document.getElementById("comId").value;
    const memberCode = document.getElementById("comMemberSelect").value;
    const name = document.getElementById("comName").value;
    const positionSi = document.getElementById("comPositionSi").value;
    const roleCategory = document.getElementById("comCategory").value;
    const phone = document.getElementById("comPhone").value;
    const area = document.getElementById("comArea").value;
    const photoImg = document.getElementById("comPhotoBase64").value || "";

    if (id) {
        const idx = appData.committee.findIndex(c => c.id === id);
        if (idx !== -1) {
            appData.committee[idx] = { id, memberCode, name, positionSi, roleCategory, phone, area, photoImg };
        }
    } else {
        const newId = "com-" + Date.now();
        appData.committee.push({ id: newId, memberCode, name, positionSi, roleCategory, phone, area, photoImg });
    }

    saveData();
    closeCommitteeModal();
    renderAboutUsPage();
}

function deleteCommittee(id) {
    if (!requireOfficerAuth()) return;
    if (confirm("ඔබට මෙම නිලධාරියා / කාරක සභිකයා ඉවත් කිරීමට අවශ්‍ය බව තහවුරු කරන්නද?")) {
        appData.committee = appData.committee.filter(c => c.id !== id);
        saveData();
        renderAboutUsPage();
    }
}

// Public Member Join Application Modal & Officer Approval Workflow
function openPublicJoinModal() {
    document.getElementById("joinRequestForm").reset();
    document.getElementById("joinRequestModal").classList.add("active");
}

function closePublicJoinModal() {
    document.getElementById("joinRequestModal").classList.remove("active");
}

function handlePublicJoinSubmit(e) {
    e.preventDefault();
    const name = document.getElementById("reqName").value;
    const nic = document.getElementById("reqNic").value;
    const profession = document.getElementById("reqProfession").value;
    const bloodGroup = document.getElementById("reqBloodGroup").value;
    const birthday = document.getElementById("reqBirthday").value;
    const address = document.getElementById("reqAddress").value;
    const phone = document.getElementById("reqPhone").value;
    const spouse = document.getElementById("reqSpouse").value;

    const newReqId = "req-" + Date.now();
    if (!appData.pendingMembers) appData.pendingMembers = [];
    
    appData.pendingMembers.push({
        id: newReqId, name, nic, profession, bloodGroup, birthday, address, phone, spouse
    });

    saveData();
    closePublicJoinModal();
    
    const lang = appData.lang || "si";
    alert(TRANSLATIONS[lang].requestSubmittedMsg);
}

function approveMemberRequest(reqId) {
    if (!requireOfficerAuth()) return;
    const idx = appData.pendingMembers.findIndex(r => r.id === reqId);
    if (idx === -1) return;

    const req = appData.pendingMembers[idx];
    const newMemberId = "mem-" + Date.now();
    const newCode = "MEM-00" + (appData.members.length + 1);

    appData.members.push({
        id: newMemberId,
        code: newCode,
        name: req.name,
        nic: req.nic,
        profession: req.profession,
        bloodGroup: req.bloodGroup,
        birthday: req.birthday,
        address: req.address,
        phone: req.phone,
        spouse: req.spouse,
        children: [],
        annualFee: 2400,
        lastPaidYear: "2026"
    });

    appData.pendingMembers.splice(idx, 1);
    saveData();
    renderMembersTable();
    renderBirthdayAlerts();
    renderBloodDonorsTable();
}

function rejectMemberRequest(reqId) {
    if (!requireOfficerAuth()) return;
    if (confirm("ඔබට මෙම සාමාජිකත්ව ඉල්ලීම ප්‍රතික්ෂේප කිරීමට අවශ්‍ය බව තහවුරු කරන්නද?")) {
        appData.pendingMembers = appData.pendingMembers.filter(r => r.id !== reqId);
        saveData();
        renderMembersTable();
    }
}

// Public Multi-Photo Events Showcase & Interactive Lightbox Engine
function renderPublicEventsGallery() {
    const grid = document.getElementById("publicEventsGalleryGrid");
    if (!grid) return;
    grid.innerHTML = "";

    if (!appData.events || appData.events.length === 0) {
        grid.innerHTML = `<div style="grid-column:span 3; text-align:center; color:var(--text-muted);">උත්සව ඡායාරූප සටහන් වී නොමැත.</div>`;
        return;
    }

    appData.events.forEach(ev => {
        const card = document.createElement("div");
        card.className = "event-gallery-card";

        // Support backward compatibility for single photoImg vs array of images
        let photosList = [];
        if (ev.images && Array.isArray(ev.images) && ev.images.length > 0) {
            photosList = ev.images;
        } else if (ev.photoImg) {
            photosList = [ev.photoImg];
        } else {
            photosList = ["images/hero.jpg"];
        }

        const coverPhoto = photosList[0];
        const photoCount = photosList.length;

        // Render thumbnails row if there are multiple photos
        let thumbsHTML = "";
        if (photoCount > 1) {
            thumbsHTML = `<div class="event-multi-thumbnails">`;
            photosList.slice(0, 5).forEach((imgSrc, idx) => {
                thumbsHTML += `<img src="${imgSrc}" class="event-thumb-item ${idx === 0 ? 'active' : ''}" onclick="openEventLightbox('${ev.id}', ${idx})" alt="Thumb ${idx+1}">`;
            });
            if (photoCount > 5) {
                thumbsHTML += `<span style="font-size:0.75rem; color:var(--text-muted); align-self:center; font-weight:700;">+${photoCount - 5} More</span>`;
            }
            thumbsHTML += `</div>`;
        }

        const actionBtnsHTML = userRole !== "PUBLIC" ? `
            <div style="display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;">
                <button class="btn btn-secondary btn-sm" style="background:#FFFBEB; color:#B45309; border-color:#FDE68A; font-weight:700;" onclick="editEvent('${ev.id}')">
                    <i class="fa-solid fa-pen-to-square"></i> ✏️ උත්සවය සංශෝධනය (Edit Event)
                </button>
                <button class="btn btn-secondary btn-sm" style="color:var(--accent-red); border-color:#FCA5A5;" onclick="deleteEvent('${ev.id}')">
                    <i class="fa-solid fa-trash"></i> ඉවත් කරන්න
                </button>
            </div>
        ` : '';

        card.innerHTML = `
            <div class="event-cover-container" onclick="openEventLightbox('${ev.id}', 0)">
                <img src="${coverPhoto}" alt="${ev.title}" class="event-cover-img">
                <span class="photo-count-badge"><i class="fa-solid fa-images"></i> ${photoCount} ${photoCount === 1 ? 'Photo' : 'Photos'}</span>
                <span style="position:absolute; bottom:10px; left:10px; background:rgba(15,23,42,0.85); color:#fff; font-size:0.75rem; padding:4px 10px; border-radius:12px;"><i class="fa-regular fa-calendar"></i> ${ev.date}</span>
            </div>
            ${thumbsHTML}
            <div style="padding:16px;">
                <h4 style="font-size:1.05rem; font-weight:700; color:var(--primary-color); margin-bottom:6px;">${ev.title}</h4>
                <p style="font-size:0.85rem; color:var(--text-muted); line-height:1.5; margin-bottom:8px;">${ev.description}</p>
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                    <button class="btn btn-secondary btn-sm" onclick="openEventLightbox('${ev.id}', 0)">
                        <i class="fa-solid fa-expand"></i> ඡායාරූප සියල්ල බලන්න (${photoCount})
                    </button>
                </div>
                ${actionBtnsHTML}
            </div>
        `;
        grid.appendChild(card);
    });
}

// Lightbox Gallery Viewer Logic
function openEventLightbox(eventId, startIdx = 0) {
    const ev = appData.events.find(e => e.id === eventId);
    if (!ev) return;

    activeLightboxEvent = ev;
    activeLightboxIdx = startIdx;

    document.getElementById("lightboxEventTitle").textContent = ev.title;
    document.getElementById("lightboxEventDate").textContent = `📅 ${ev.date}`;

    renderLightboxContent();
    document.getElementById("eventLightboxModal").classList.add("active");
}

function renderLightboxContent() {
    if (!activeLightboxEvent) return;

    let photos = [];
    if (activeLightboxEvent.images && Array.isArray(activeLightboxEvent.images) && activeLightboxEvent.images.length > 0) {
        photos = activeLightboxEvent.images;
    } else if (activeLightboxEvent.photoImg) {
        photos = [activeLightboxEvent.photoImg];
    } else {
        photos = ["images/hero.jpg"];
    }

    if (activeLightboxIdx < 0) activeLightboxIdx = photos.length - 1;
    if (activeLightboxIdx >= photos.length) activeLightboxIdx = 0;

    document.getElementById("lightboxCurrentImg").src = photos[activeLightboxIdx];
    document.getElementById("lightboxPhotoCounter").textContent = `Photo ${activeLightboxIdx + 1} of ${photos.length}`;

    // Render Thumbnail Strip Bar inside Lightbox Modal
    const bar = document.getElementById("lightboxThumbnailsBar");
    bar.innerHTML = "";

    photos.forEach((src, idx) => {
        const img = document.createElement("img");
        img.src = src;
        img.style.width = "60px";
        img.style.height = "45px";
        img.style.objectFit = "cover";
        img.style.borderRadius = "4px";
        img.style.cursor = "pointer";
        img.style.border = idx === activeLightboxIdx ? "2px solid var(--secondary-color)" : "2px solid transparent";
        img.style.opacity = idx === activeLightboxIdx ? "1" : "0.6";

        img.onclick = function() {
            activeLightboxIdx = idx;
            renderLightboxContent();
        };

        bar.appendChild(img);
    });
}

function nextLightboxPhoto() {
    activeLightboxIdx++;
    renderLightboxContent();
}

function prevLightboxPhoto() {
    activeLightboxIdx--;
    renderLightboxContent();
}

function closeEventLightbox() {
    document.getElementById("eventLightboxModal").classList.remove("active");
    activeLightboxEvent = null;
}

// Multi-Photo Upload & Edit Event Modal Functions
function openAddEventModal() {
    if (!requireOfficerAuth()) return;
    
    document.getElementById("eventId").value = "";
    document.getElementById("eventForm").reset();
    tempEventPhotosList = [];
    renderEventPhotosPreviewThumbnails();
    document.getElementById("eventDate").value = new Date().toISOString().split("T")[0];
    document.getElementById("eventModal").classList.add("active");
}

function openSelectEditEventModal() {
    if (!requireOfficerAuth()) return;
    if (!appData.events || appData.events.length === 0) {
        alert("සංශෝධනය කිරීමට උත්සව නොමැත. කරුණාකර පළමුව අලුත් උත්සවයක් එකතු කරන්න.");
        openAddEventModal();
        return;
    }
    editEvent(appData.events[0].id);
}

function editEvent(id) {
    if (!requireOfficerAuth()) return;

    const ev = appData.events.find(e => e.id === id);
    if (!ev) return;

    document.getElementById("eventId").value = ev.id;
    document.getElementById("eventTitle").value = ev.title || "";
    document.getElementById("eventDate").value = ev.date || "";
    document.getElementById("eventDescription").value = ev.description || "";

    if (ev.images && Array.isArray(ev.images) && ev.images.length > 0) {
        tempEventPhotosList = [...ev.images];
    } else if (ev.photoImg) {
        tempEventPhotosList = [ev.photoImg];
    } else {
        tempEventPhotosList = [];
    }

    renderEventPhotosPreviewThumbnails();
    document.getElementById("eventModal").classList.add("active");
}

function closeEventModal() {
    document.getElementById("eventModal").classList.remove("active");
}

function handleMultipleEventPhotosUpload(event) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    let processedCount = 0;

    Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement("canvas");
                const maxW = 1000;
                let w = img.width;
                let h = img.height;

                if (w > maxW) {
                    h = Math.round((h * maxW) / w);
                    w = maxW;
                }

                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, w, h);

                const compressedBase64 = canvas.toDataURL("image/jpeg", 0.75);
                tempEventPhotosList.push(compressedBase64);

                processedCount++;
                if (processedCount === files.length) {
                    renderEventPhotosPreviewThumbnails();
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function removeUploadedEventPhoto(idx) {
    tempEventPhotosList.splice(idx, 1);
    renderEventPhotosPreviewThumbnails();
}

function renderEventPhotosPreviewThumbnails() {
    const container = document.getElementById("eventPhotosPreviewContainer");
    if (!container) return;
    container.innerHTML = "";

    if (tempEventPhotosList.length === 0) {
        container.innerHTML = `<span style="font-size:0.8rem; color:var(--text-muted);">ඡායාරූප තෝරා නොමැත.</span>`;
        return;
    }

    tempEventPhotosList.forEach((base64, idx) => {
        const div = document.createElement("div");
        div.style.position = "relative";
        div.style.width = "75px";
        div.style.height = "75px";

        div.innerHTML = `
            <img src="${base64}" style="width:100%; height:100%; object-fit:cover; border-radius:6px; border:1px solid #CBD5E1;">
            <button type="button" onclick="removeUploadedEventPhoto(${idx})" style="position:absolute; top:-6px; right:-6px; background:#EF4444; color:#fff; border:none; border-radius:50%; width:20px; height:20px; font-size:10px; cursor:pointer; display:flex; align-items:center; justify-content:center;" title="ඡායාරූපය ඉවත් කරන්න">&times;</button>
        `;
        container.appendChild(div);
    });
}

function handleEventSubmit(e) {
    e.preventDefault();
    if (!requireOfficerAuth()) return;

    const id = document.getElementById("eventId").value;
    const title = document.getElementById("eventTitle").value;
    const date = document.getElementById("eventDate").value;
    const description = document.getElementById("eventDescription").value;

    const photosToSave = tempEventPhotosList.length > 0 ? [...tempEventPhotosList] : ["images/hero.jpg"];

    if (id) {
        const idx = appData.events.findIndex(ev => ev.id === id);
        if (idx !== -1) {
            appData.events[idx] = {
                ...appData.events[idx],
                title,
                date,
                description,
                images: photosToSave
            };
        }
    } else {
        const newId = "ev-" + Date.now();
        appData.events.unshift({
            id: newId,
            title,
            date,
            description,
            images: photosToSave
        });
    }

    saveData();
    closeEventModal();
    renderPublicEventsGallery();
}

function deleteEvent(id) {
    if (!requireOfficerAuth()) return;
    if (confirm("ඔබට මෙම උත්සවය සහ ඡායාරූප එකතුව ඉවත් කිරීමට අවශ්‍ය බව තහවුරු කරන්නද?")) {
        appData.events = appData.events.filter(e => e.id !== id);
        saveData();
        renderPublicEventsGallery();
    }
}

// Birthday Notification Engine
function renderBirthdayAlerts() {
    const list = document.getElementById("birthdayAlertList");
    if (!list) return;
    list.innerHTML = "";

    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    const today = new Date();
    const curMonth = String(today.getMonth() + 1).padStart(2, '0');
    const curDay = String(today.getDate()).padStart(2, '0');

    let matches = [];

    appData.members.forEach(m => {
        if (m.birthday) {
            const parts = m.birthday.split("-");
            if (parts.length === 3) {
                const bMonth = parts[1];
                const bDay = parts[2];
                if (bMonth === curMonth) {
                    const isToday = bDay === curDay;
                    matches.push({
                        name: m.name,
                        code: m.code,
                        relation: lang === "en" ? "Member" : "සාමාජිකයා",
                        phone: m.phone,
                        birthday: m.birthday,
                        isToday: isToday
                    });
                }
            }
        }

        if (m.children && Array.isArray(m.children)) {
            m.children.forEach(c => {
                if (c.birthday) {
                    const parts = c.birthday.split("-");
                    if (parts.length === 3) {
                        const bMonth = parts[1];
                        const bDay = parts[2];
                        if (bMonth === curMonth) {
                            matches.push({
                                name: `${c.name} (${m.name}'s child)`,
                                code: m.code,
                                relation: lang === "en" ? "Child" : "දරුවා",
                                phone: m.phone,
                                birthday: c.birthday,
                                isToday: bDay === curDay
                            });
                        }
                    }
                }
            });
        }
    });

    if (matches.length === 0) {
        list.innerHTML = `<div style="grid-column:span 2; color:var(--text-muted); font-size:0.9rem;">No birthdays found for this month.</div>`;
    } else {
        matches.forEach(b => {
            const div = document.createElement("div");
            div.className = "birthday-item";
            const badgeTag = b.isToday 
                ? `<span style="background:#EF4444; color:#fff; font-size:0.75rem; padding:2px 8px; border-radius:12px; font-weight:700;">🎂 ${lang === 'en' ? 'TODAY!' : 'අද දින!'}</span>` 
                : `<span style="background:#FDE68A; color:#92400E; font-size:0.75rem; padding:2px 8px; border-radius:12px; font-weight:600;">${lang === 'en' ? 'This Month' : 'මෙම මාසයේ'}</span>`;

            const waMsg = encodeURIComponent(`🎉 *Happy Birthday!* 🎂\n\nDear ${b.name},\nWarmest wishes from the President, Secretary, Treasurer, and all members of Prajaseva Padanama!`);
            const waBtn = b.phone ? `<a href="https://wa.me/94${b.phone.replace(/^0/,'')}?text=${waMsg}" target="_blank" class="btn-whatsapp"><i class="fa-brands fa-whatsapp"></i> Wish Birthday</a>` : '';

            div.innerHTML = `
                <div class="birthday-info">
                    <strong>${b.name} ${badgeTag}</strong>
                    <span>${b.relation} &bull; Birthday: ${b.birthday}</span>
                </div>
                <div>${waBtn}</div>
            `;
            list.appendChild(div);
        });
    }
}

// Dashboard Logic
function renderDashboard() {
    let pjInc = 0, pjExp = 0;
    let mrInc = 0, mrExp = 0;

    appData.transactions.forEach(t => {
        const amt = Number(t.amount || 0);
        if (t.fund === "PRAJASEVA") {
            if (t.type === "INCOME") pjInc += amt;
            else if (t.type === "EXPENSE") pjExp += amt;
        } else if (t.fund === "MARANADHARA") {
            if (t.type === "INCOME") mrInc += amt;
            else if (t.type === "EXPENSE") mrExp += amt;
        }
    });

    const pjBal = pjInc - pjExp;
    const mrBal = mrInc - mrExp;

    let pjBank = 0, mrBank = 0;
    appData.bankAccounts.forEach(b => {
        const amt = Number(b.balance || 0);
        if (b.fund === "PRAJASEVA") pjBank += amt;
        else if (b.fund === "MARANADHARA") mrBank += amt;
        else if (b.fund === "BOTH") {
            pjBank += Number(b.prajasevaShare || 0);
            mrBank += Number(b.maranadharaShare || 0);
        }
    });

    document.getElementById("pjIncome").textContent = formatLKR(pjInc);
    document.getElementById("pjExpense").textContent = formatLKR(pjExp);
    document.getElementById("pjBalance").textContent = formatLKR(pjBal);
    document.getElementById("pjBank").textContent = formatLKR(pjBank);

    document.getElementById("mrIncome").textContent = formatLKR(mrInc);
    document.getElementById("mrExpense").textContent = formatLKR(mrExp);
    document.getElementById("mrBalance").textContent = formatLKR(mrBal);
    document.getElementById("mrBank").textContent = formatLKR(mrBank);

    if (appData.activeFund === "PRAJASEVA") {
        document.getElementById("dashTotalIncome").textContent = formatLKR(pjInc);
        document.getElementById("dashTotalExpense").textContent = formatLKR(pjExp);
        document.getElementById("dashCashBalance").textContent = formatLKR(pjBal);
        document.getElementById("dashBankTotal").textContent = formatLKR(pjBank);
    } else if (appData.activeFund === "MARANADHARA") {
        document.getElementById("dashTotalIncome").textContent = formatLKR(mrInc);
        document.getElementById("dashTotalExpense").textContent = formatLKR(mrExp);
        document.getElementById("dashCashBalance").textContent = formatLKR(mrBal);
        document.getElementById("dashBankTotal").textContent = formatLKR(mrBank);
    } else {
        document.getElementById("dashTotalIncome").textContent = formatLKR(pjInc + mrInc);
        document.getElementById("dashTotalExpense").textContent = formatLKR(pjExp + mrExp);
        document.getElementById("dashCashBalance").textContent = formatLKR(pjBal + mrBal);
        document.getElementById("dashBankTotal").textContent = formatLKR(pjBank + mrBank);
    }

    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    const dashBody = document.getElementById("dashRecentTxBody");
    dashBody.innerHTML = "";
    
    let filteredTxs = appData.transactions;
    if (appData.activeFund !== "ALL") {
        filteredTxs = filteredTxs.filter(t => t.fund === appData.activeFund);
    }
    
    const recent = [...filteredTxs].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    
    if (recent.length === 0) {
        dashBody.innerHTML = `<tr><td colspan="5" class="text-center">${lang === 'en' ? 'No transactions found' : 'ගනුදෙනු ඇතුළත් කර නොමැත'}</td></tr>`;
    } else {
        recent.forEach(t => {
            const tr = document.createElement("tr");
            const typeBadge = t.type === "INCOME" 
                ? `<span class="badge badge-income">${dict.incomeBadge}</span>` 
                : `<span class="badge badge-expense">${dict.expenseBadge}</span>`;
            const fundBadge = t.fund === "PRAJASEVA" 
                ? `<span class="badge badge-prajaseva">${dict.prajasevaBadge}</span>` 
                : `<span class="badge badge-maranadhara">${dict.maranadharaBadge}</span>`;

            tr.innerHTML = `
                <td>${t.date}</td>
                <td>${typeBadge}</td>
                <td>${fundBadge}</td>
                <td>${t.description}</td>
                <td class="text-right font-weight-bold">${formatLKR(t.amount)}</td>
            `;
            dashBody.appendChild(tr);
        });
    }

    const fdList = document.getElementById("dashFDAlertList");
    fdList.innerHTML = "";
    appData.bankAccounts.forEach(b => {
        const div = document.createElement("div");
        div.className = "fd-item";
        const tag = b.accType === "FD" ? (lang === 'en' ? "Fixed Deposit (FD)" : "ස්ථාවර තැන්පතුව (FD)") : (lang === 'en' ? "Savings Account" : "ඉතිරි කිරීමේ ගිණුම");
        const matText = b.maturityDate ? `${lang === 'en' ? 'Maturity:' : 'කල්පිරීම:'} ${b.maturityDate}` : (lang === 'en' ? 'Normal Account' : "සාමාන්‍ය ගිණුම");
        div.innerHTML = `
            <div class="fd-item-info">
                <h5>${b.bankName} (${b.accNumber})</h5>
                <p>${tag} &bull; ${b.fund === 'PRAJASEVA' ? dict.prajasevaBadge : b.fund === 'MARANADHARA' ? dict.maranadharaBadge : 'Consolidated'}</p>
            </div>
            <div class="fd-item-val">
                <strong>${formatLKR(b.balance)}</strong>
                <span>${matText}</span>
            </div>
        `;
        fdList.appendChild(div);
    });

    renderCharts(pjInc, pjExp, mrInc, mrExp);
}

// Chart.js Visualization Engine
function renderCharts(pjInc, pjExp, mrInc, mrExp) {
    if (typeof Chart === "undefined") return;

    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    const months = ["Jan 2026", "Feb 2026", "Mar 2026", "Apr 2026", "May 2026", "Jun 2026", "Jul 2026"];
    const monthlyIncome = [124581, 40000, 40000, 530500, 368300, 237150, 13200];
    const monthlyExpense = [15000, 92780, 525040, 183034, 259380, 115000, 35500];

    const ctxBar = document.getElementById("cashFlowChart");
    if (ctxBar) {
        if (cashFlowChartInstance) cashFlowChartInstance.destroy();
        cashFlowChartInstance = new Chart(ctxBar, {
            type: "bar",
            data: {
                labels: months,
                datasets: [
                    {
                        label: dict.totalIncome,
                        data: monthlyIncome,
                        backgroundColor: "#10B981",
                        borderRadius: 6
                    },
                    {
                        label: dict.totalExpense,
                        data: monthlyExpense,
                        backgroundColor: "#EF4444",
                        borderRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: "top" }
                },
                scales: {
                    y: {
                        ticks: {
                            callback: function(val) { return "LKR " + (val/1000) + "k"; }
                        }
                    }
                }
            }
        });
    }

    const ctxPie = document.getElementById("fundRatioChart");
    if (ctxPie) {
        if (fundRatioChartInstance) fundRatioChartInstance.destroy();
        fundRatioChartInstance = new Chart(ctxPie, {
            type: "doughnut",
            data: {
                labels: [dict.prajasevaFund, dict.maranadharaFund],
                datasets: [{
                    data: [pjInc - pjExp, mrInc - mrExp],
                    backgroundColor: ["#8B1E2D", "#D4AF37"],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: "bottom" }
                }
            }
        });
    }
}

// Transactions Tab Logic
function updateCategoryDropdown() {
    const type = document.getElementById("txType").value;
    const catSelect = document.getElementById("txCategory");
    catSelect.innerHTML = "";
    
    const cats = type === "INCOME" ? CATEGORIES.INCOME : CATEGORIES.EXPENSE;
    cats.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c.code;
        opt.textContent = c.name;
        catSelect.appendChild(opt);
    });

    const filterCatSelect = document.getElementById("txCategoryFilter");
    if (filterCatSelect && filterCatSelect.options.length <= 1) {
        filterCatSelect.innerHTML = `<option value="ALL">සියලු කාණ්ඩ</option>`;
        [...CATEGORIES.INCOME, ...CATEGORIES.EXPENSE].forEach(c => {
            const opt = document.createElement("option");
            opt.value = c.code;
            opt.textContent = c.name;
            filterCatSelect.appendChild(opt);
        });
    }
}

function renderTransactionsTable() {
    const tbody = document.getElementById("txTableBody");
    tbody.innerHTML = "";

    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    const search = document.getElementById("txSearchInput").value.toLowerCase();
    const typeFilter = document.getElementById("txTypeFilter").value;
    const fundFilter = document.getElementById("txFundFilter").value;
    const catFilter = document.getElementById("txCategoryFilter").value;

    let list = appData.transactions.filter(t => {
        const matchSearch = t.description.toLowerCase().includes(search) || (t.categoryName && t.categoryName.toLowerCase().includes(search));
        const matchType = typeFilter === "ALL" || t.type === typeFilter;
        const matchFund = fundFilter === "ALL" || t.fund === fundFilter;
        const matchCat = catFilter === "ALL" || t.category === catFilter;
        return matchSearch && matchType && matchFund && matchCat;
    });

    list.sort((a,b) => new Date(b.date) - new Date(a.date));

    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center">කිසිදු ගනුදෙනුවක් හමු නොවීය.</td></tr>`;
        return;
    }

    list.forEach(t => {
        const tr = document.createElement("tr");
        const typeBadge = t.type === "INCOME" 
            ? `<span class="badge badge-income">${dict.incomeBadge}</span>` 
            : `<span class="badge badge-expense">${dict.expenseBadge}</span>`;
        const fundBadge = t.fund === "PRAJASEVA" 
            ? `<span class="badge badge-prajaseva">${dict.prajasevaBadge}</span>` 
            : `<span class="badge badge-maranadhara">${dict.maranadharaBadge}</span>`;

        let receiptCol = `<span style="color:var(--text-muted); font-size:0.85rem;">-</span>`;
        if (t.receiptImg) {
            receiptCol = `<button class="btn btn-secondary btn-sm" onclick="openViewReceiptModal('${t.id}')" title="බිල්පත බලන්න"><i class="fa-solid fa-receipt"></i> View Bill</button>`;
        }

        let actionBtns = "";
        if (t.category === "DONATION" || t.amount >= 100000) {
            actionBtns += `<button class="btn-text" style="color:var(--secondary-color);" onclick="openDonorCertModal('${t.description}', ${t.amount})" title="පරිත්‍යාග සහතිකය"><i class="fa-solid fa-certificate"></i></button> `;
        }

        if (userRole === "TREASURER" || userRole === "PRESIDENT") {
            actionBtns += `<button class="btn-text" onclick="editTransaction('${t.id}')"><i class="fa-solid fa-pen"></i></button>
               <button class="btn-text" style="color:var(--accent-red)" onclick="deleteTransaction('${t.id}')"><i class="fa-solid fa-trash"></i></button>`;
        } else {
            actionBtns += `<span style="font-size:0.75rem; color:var(--text-muted);"><i class="fa-solid fa-lock"></i> Protected</span>`;
        }

        tr.innerHTML = `
            <td>${t.date}</td>
            <td>${typeBadge}</td>
            <td>${fundBadge}</td>
            <td>${t.categoryName || t.category}</td>
            <td>${t.description}</td>
            <td class="text-right font-weight-bold" style="color: ${t.type === 'INCOME' ? 'var(--accent-green)' : 'var(--text-main)'}">
                ${formatLKR(t.amount)}
            </td>
            <td class="text-center">${receiptCol}</td>
            <td class="text-center">${actionBtns}</td>
        `;
        tbody.appendChild(tr);
    });
}

function handleReceiptImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const match = file.name.match(/(\d+[\.\d]*)/);
    if (match && match[1]) {
        const foundVal = parseFloat(match[1]);
        if (foundVal > 10) {
            document.getElementById("txAmount").value = foundVal;
        }
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement("canvas");
            const maxW = 800;
            let w = img.width;
            let h = img.height;

            if (w > maxW) {
                h = Math.round((h * maxW) / w);
                w = maxW;
            }

            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, w, h);

            const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);
            document.getElementById("txReceiptBase64").value = compressedBase64;
            document.getElementById("receiptPreviewImg").src = compressedBase64;
            document.getElementById("receiptPreviewBox").style.display = "block";
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function removeReceiptImage() {
    document.getElementById("txReceiptImage").value = "";
    document.getElementById("txReceiptBase64").value = "";
    document.getElementById("receiptPreviewImg").src = "";
    document.getElementById("receiptPreviewBox").style.display = "none";
}

function openViewReceiptModal(txId) {
    const t = appData.transactions.find(item => item.id === txId);
    if (!t || !t.receiptImg) return;

    document.getElementById("fullReceiptImg").src = t.receiptImg;
    document.getElementById("fullReceiptDesc").textContent = `${t.description} - ${formatLKR(t.amount)}`;
    document.getElementById("viewReceiptModal").classList.add("active");
}

function closeViewReceiptModal() {
    document.getElementById("viewReceiptModal").classList.remove("active");
}

function openDonorCertModal(title, amount) {
    document.getElementById("donorCertTitle").textContent = title;
    document.getElementById("donorCertAmount").textContent = formatLKR(amount);
    document.getElementById("donorReceiptModal").classList.add("active");
}

function closeDonorModal() {
    document.getElementById("donorReceiptModal").classList.remove("active");
}

function printDonorCert() {
    window.print();
}

function openNewTransactionModal() {
    if (!requireOfficerAuth()) return;

    document.getElementById("txId").value = "";
    document.getElementById("txModalTitle").textContent = "අලුත් ගනුදෙනුවක් ඇතුළත් කරන්න";
    document.getElementById("txForm").reset();
    removeReceiptImage();
    document.getElementById("txDate").value = new Date().toISOString().split("T")[0];
    updateCategoryDropdown();
    document.getElementById("txModal").classList.add("active");
}

function closeTxModal() {
    document.getElementById("txModal").classList.remove("active");
}

function editTransaction(id) {
    if (!requireOfficerAuth()) return;

    const t = appData.transactions.find(item => item.id === id);
    if (!t) return;

    document.getElementById("txId").value = t.id;
    document.getElementById("txModalTitle").textContent = "ගනුදෙනුව සංස්කරණය";
    document.getElementById("txType").value = t.type;
    updateCategoryDropdown();
    document.getElementById("txFund").value = t.fund;
    document.getElementById("txDate").value = t.date;
    document.getElementById("txCategory").value = t.category;
    document.getElementById("txDescription").value = t.description;
    document.getElementById("txAmount").value = t.amount;

    if (t.receiptImg) {
        document.getElementById("txReceiptBase64").value = t.receiptImg;
        document.getElementById("receiptPreviewImg").src = t.receiptImg;
        document.getElementById("receiptPreviewBox").style.display = "block";
    } else {
        removeReceiptImage();
    }

    document.getElementById("txModal").classList.add("active");
}

function handleTxSubmit(e) {
    e.preventDefault();
    if (!requireOfficerAuth()) return;

    const id = document.getElementById("txId").value;
    const type = document.getElementById("txType").value;
    const fund = document.getElementById("txFund").value;
    const date = document.getElementById("txDate").value;
    const category = document.getElementById("txCategory").value;
    const description = document.getElementById("txDescription").value;
    const amount = parseFloat(document.getElementById("txAmount").value);
    const receiptImg = document.getElementById("txReceiptBase64").value || null;

    const cats = type === "INCOME" ? CATEGORIES.INCOME : CATEGORIES.EXPENSE;
    const catObj = cats.find(c => c.code === category);
    const categoryName = catObj ? catObj.name : category;

    if (id) {
        const index = appData.transactions.findIndex(t => t.id === id);
        if (index !== -1) {
            appData.transactions[index] = { id, type, fund, date, category, categoryName, description, amount, receiptImg };
        }
    } else {
        const newId = "tx-" + Date.now();
        appData.transactions.push({ id: newId, type, fund, date, category, categoryName, description, amount, receiptImg });
    }

    saveData();
    closeTxModal();
    renderDashboard();
    renderTransactionsTable();
    generateReport();
}

function deleteTransaction(id) {
    if (!requireOfficerAuth()) return;

    if (confirm("ඔබට මෙම ගනුදෙනුව ඉවත් කිරීමට අවශ්‍ය බව තහවුරු කරන්නද?")) {
        appData.transactions = appData.transactions.filter(t => t.id !== id);
        saveData();
        renderDashboard();
        renderTransactionsTable();
        generateReport();
    }
}

// Members & Pending Join Applications Onboarding Logic
function renderMembersTable() {
    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    // Render Officer Pending Approvals Panel if there are pending applications
    const pendingPanel = document.getElementById("pendingJoinRequestsPanel");
    const pendingBody = document.getElementById("pendingRequestsTableBody");

    if (pendingPanel && pendingBody) {
        if (userRole !== "PUBLIC" && appData.pendingMembers && appData.pendingMembers.length > 0) {
            pendingPanel.style.display = "block";
            pendingBody.innerHTML = "";

            appData.pendingMembers.forEach(req => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><strong>${req.name}</strong><br><small style="color:var(--text-muted);">${req.nic}</small></td>
                    <td>${req.profession}<br><span class="blood-pill">${req.bloodGroup}</span></td>
                    <td>${req.phone}</td>
                    <td>${req.address}</td>
                    <td class="text-center">
                        <button class="btn btn-primary btn-sm" onclick="approveMemberRequest('${req.id}')">${dict.approveBtn}</button>
                        <button class="btn btn-secondary btn-sm" style="color:var(--accent-red);" onclick="rejectMemberRequest('${req.id}')">${dict.rejectBtn}</button>
                    </td>
                `;
                pendingBody.appendChild(tr);
            });
        } else {
            pendingPanel.style.display = "none";
        }
    }

    const tbody = document.getElementById("membersTableBody");
    tbody.innerHTML = "";

    const search = document.getElementById("memberSearchInput").value.toLowerCase();
    const statusFilter = document.getElementById("memberStatusFilter").value;
    const currentYear = 2026;

    let list = appData.members.filter(m => {
        const comRecord = appData.committee.find(c => (c.memberCode && c.memberCode === m.code) || (c.name && c.name.toLowerCase() === m.name.toLowerCase()));
        const isCommittee = !!comRecord;

        const matchSearch = m.name.toLowerCase().includes(search) || m.code.toLowerCase().includes(search) || (m.profession && m.profession.toLowerCase().includes(search)) || (m.address && m.address.toLowerCase().includes(search));
        const paidYear = parseInt(m.lastPaidYear || m.lastPaidMonth || "2026");
        const isArrears = paidYear < currentYear;

        let matchStatus = true;
        if (statusFilter === "ACTIVE") matchStatus = !isArrears;
        else if (statusFilter === "ARREARS") matchStatus = isArrears;
        else if (statusFilter === "COMMITTEE") matchStatus = isCommittee;

        return matchSearch && matchStatus;
    });

    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center">කිසිදු සාමාජිකයෙකු හමු නොවීය.</td></tr>`;
        return;
    }

    list.forEach(m => {
        const comRecord = appData.committee.find(c => (c.memberCode && c.memberCode === m.code) || (c.name && c.name.toLowerCase() === m.name.toLowerCase()));
        
        let committeeBadge = "";
        if (comRecord) {
            committeeBadge = `<br><span class="badge badge-prajaseva" style="margin-top:4px; font-weight:700;"><i class="fa-solid fa-award" style="color:var(--secondary-color);"></i> ${comRecord.positionSi}</span>`;
        }

        const paidYear = parseInt(m.lastPaidYear || m.lastPaidMonth || "2026");
        const isArrears = paidYear < currentYear;
        const badge = isArrears 
            ? `<span class="badge badge-arrears">${dict.arrearsBadge} (${paidYear})</span>` 
            : `<span class="badge badge-active">${dict.activeBadge} (${paidYear})</span>`;

        let waBtn = "";
        if (isArrears && m.phone) {
            const waMsg = encodeURIComponent(`Dear ${m.name}, friendly reminder regarding your Prajaseva Padanama ${currentYear} annual membership fee (${m.code}).`);
            waBtn = `<a href="https://wa.me/94${m.phone.replace(/^0/,'')}?text=${waMsg}" target="_blank" class="btn-whatsapp" title="WhatsApp Reminder"><i class="fa-brands fa-whatsapp"></i> Reminder</a> `;
        }

        let familyText = "-";
        if (m.spouse || (m.children && m.children.length > 0)) {
            const childNames = m.children ? m.children.map(c => c.name).join(", ") : "";
            familyText = `<strong>${m.spouse || (lang === 'en' ? 'Spouse' : 'බිරිඳ/සැමියා')}</strong><br><small style="color:var(--text-muted);">${childNames}</small>`;
        }

        const feeDisplay = m.annualFee ? m.annualFee : (m.monthlyFee * 12 || 2400);

        const actionBtns = (userRole === "SECRETARY" || userRole === "TREASURER" || userRole === "PRESIDENT")
            ? `${waBtn}
               <button class="btn btn-secondary btn-sm" onclick="openPayMemberModal('${m.id}')" title="Pay Annual Fee">
                    <i class="fa-solid fa-hand-holding-dollar"></i> ${lang === 'en' ? 'Collect Fee' : 'අය කිරීම'}
               </button>
               <button class="btn-text" onclick="editMember('${m.id}')"><i class="fa-solid fa-pen"></i> සංස්කරණය</button>`
            : `${waBtn}<span style="font-size:0.75rem; color:var(--text-muted);"><i class="fa-solid fa-lock"></i> Protected</span>`;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${m.code}</strong></td>
            <td><strong>${m.name}</strong> ${committeeBadge}<br><small style="color:var(--text-muted);">${m.nic || '-'}</small></td>
            <td>${m.profession || '-'}<br><span class="blood-pill">${m.bloodGroup || 'O+'}</span></td>
            <td>${familyText}</td>
            <td><strong>${paidYear} ${lang === 'en' ? 'වර්ෂය' : 'වර්ෂය'}</strong></td>
            <td>${formatLKR(feeDisplay)}</td>
            <td class="text-center">${badge}</td>
            <td class="text-center">${actionBtns}</td>
        `;
        tbody.appendChild(tr);
    });
}

function toggleCommitteeFieldsInMemberModal() {
    const isChecked = document.getElementById("memIsCommittee").checked;
    const fieldsBox = document.getElementById("memCommitteeFieldsBox");
    if (fieldsBox) {
        fieldsBox.style.display = isChecked ? "grid" : "none";
    }
}

function openAddMemberModal() {
    if (!requireOfficerAuth()) return;

    document.getElementById("memberId").value = "";
    document.getElementById("memberForm").reset();
    document.getElementById("memCode").value = "MEM-00" + (appData.members.length + 1);
    document.getElementById("memAnnualFee").value = 2400;
    document.getElementById("memLastPaidYear").value = 2026;
    document.getElementById("memIsCommittee").checked = false;
    toggleCommitteeFieldsInMemberModal();
    document.getElementById("memberModal").classList.add("active");
}

function closeMemberModal() {
    document.getElementById("memberModal").classList.remove("active");
}

function editMember(id) {
    if (!requireOfficerAuth()) return;

    const m = appData.members.find(item => item.id === id);
    if (!m) return;

    document.getElementById("memberId").value = m.id;
    document.getElementById("memCode").value = m.code;
    document.getElementById("memName").value = m.name;
    document.getElementById("memNic").value = m.nic || "";
    document.getElementById("memProfession").value = m.profession || "";
    document.getElementById("memBloodGroup").value = m.bloodGroup || "O+";
    document.getElementById("memBirthday").value = m.birthday || "";
    document.getElementById("memAddress").value = m.address || "";
    document.getElementById("memPhone").value = m.phone || "";
    document.getElementById("memSpouse").value = m.spouse || "";
    document.getElementById("memAnnualFee").value = m.annualFee || (m.monthlyFee * 12) || 2400;
    document.getElementById("memLastPaidYear").value = m.lastPaidYear || parseInt(m.lastPaidMonth) || 2026;

    // Check if this member holds a Committee Designation
    const comRecord = appData.committee.find(c => (c.memberCode && c.memberCode === m.code) || (c.name && c.name.toLowerCase() === m.name.toLowerCase()));
    if (comRecord) {
        document.getElementById("memIsCommittee").checked = true;
        document.getElementById("memCommitteePosition").value = comRecord.positionSi;
        document.getElementById("memCommitteeCategory").value = comRecord.roleCategory || "COMMITTEE";
    } else {
        document.getElementById("memIsCommittee").checked = false;
        document.getElementById("memCommitteePosition").value = "කාරක සභික (Committee Member)";
        document.getElementById("memCommitteeCategory").value = "COMMITTEE";
    }
    toggleCommitteeFieldsInMemberModal();

    document.getElementById("memberModal").classList.add("active");
}

function handleMemberSubmit(e) {
    e.preventDefault();
    if (!requireOfficerAuth()) return;

    const id = document.getElementById("memberId").value;
    const code = document.getElementById("memCode").value;
    const name = document.getElementById("memName").value;
    const nic = document.getElementById("memNic").value;
    const profession = document.getElementById("memProfession").value;
    const bloodGroup = document.getElementById("memBloodGroup").value;
    const birthday = document.getElementById("memBirthday").value;
    const address = document.getElementById("memAddress").value;
    const phone = document.getElementById("memPhone").value;
    const spouse = document.getElementById("memSpouse").value;
    const annualFee = parseFloat(document.getElementById("memAnnualFee").value);
    const lastPaidYear = document.getElementById("memLastPaidYear").value;

    const isCommittee = document.getElementById("memIsCommittee").checked;
    const positionSi = document.getElementById("memCommitteePosition").value;
    const roleCategory = document.getElementById("memCommitteeCategory").value;

    if (id) {
        const idx = appData.members.findIndex(m => m.id === id);
        if (idx !== -1) {
            appData.members[idx] = { ...appData.members[idx], id, code, name, nic, profession, bloodGroup, birthday, address, phone, spouse, annualFee, lastPaidYear };
        }
    } else {
        const newId = "mem-" + Date.now();
        appData.members.push({ id: newId, code, name, nic, profession, bloodGroup, birthday, address, phone, spouse, children: [], annualFee, lastPaidYear });
    }

    // Sync with Committee Directory
    const existingComIdx = appData.committee.findIndex(c => (c.memberCode && c.memberCode === code) || (c.name && c.name.toLowerCase() === name.toLowerCase()));

    if (isCommittee) {
        if (existingComIdx !== -1) {
            appData.committee[existingComIdx] = {
                ...appData.committee[existingComIdx],
                memberCode: code,
                name: name,
                positionSi: positionSi,
                roleCategory: roleCategory,
                phone: phone,
                area: address || "එක්වත්ත - මහවත්ත"
            };
        } else {
            appData.committee.push({
                id: "com-" + Date.now(),
                memberCode: code,
                name: name,
                positionSi: positionSi,
                positionEn: positionSi,
                roleCategory: roleCategory,
                photoImg: "",
                phone: phone,
                area: address || "එක්වත්ත - මහවත්ත"
            });
        }
    } else {
        if (existingComIdx !== -1) {
            appData.committee.splice(existingComIdx, 1);
        }
    }

    saveData();
    closeMemberModal();
    renderMembersTable();
    renderAboutUsPage();
    renderBirthdayAlerts();
    renderBloodDonorsTable();
}

function openPayMemberModal(memberId) {
    if (!requireOfficerAuth()) return;

    const m = appData.members.find(item => item.id === memberId);
    if (!m) return;

    document.getElementById("payMemberId").value = m.id;
    document.getElementById("payMemberNameDisplay").textContent = `${m.name} (${m.code})`;
    document.getElementById("payYearsCount").value = 1;
    document.getElementById("payDate").value = new Date().toISOString().split("T")[0];
    recalcMemberPayTotal();
    document.getElementById("payMemberModal").classList.add("active");
}

function closePayMemberModal() {
    document.getElementById("payMemberModal").classList.remove("active");
}

function recalcMemberPayTotal() {
    const mId = document.getElementById("payMemberId").value;
    const m = appData.members.find(item => item.id === mId);
    if (!m) return;

    const count = parseInt(document.getElementById("payYearsCount").value) || 1;
    const annualFee = m.annualFee || (m.monthlyFee * 12) || 2400;
    const total = count * annualFee;
    document.getElementById("payTotalAmount").value = total;
}

function handlePayMemberSubmit(e) {
    e.preventDefault();
    if (!requireOfficerAuth()) return;

    const mId = document.getElementById("payMemberId").value;
    const count = parseInt(document.getElementById("payYearsCount").value) || 1;
    const total = parseFloat(document.getElementById("payTotalAmount").value);
    const payDate = document.getElementById("payDate").value;
    const fund = document.getElementById("payFund").value;

    const m = appData.members.find(item => item.id === mId);
    if (!m) return;

    const newTxId = "tx-" + Date.now();
    appData.transactions.push({
        id: newTxId,
        type: "INCOME",
        fund: fund,
        date: payDate,
        category: "MEMBER_FEES",
        categoryName: "සාමාජික මුදල්",
        description: `වාර්ෂික සාමාජික මුදල්: ${m.name} (${m.code}) - වසර ${count}`,
        amount: total
    });

    let currentYear = parseInt(m.lastPaidYear || "2025");
    m.lastPaidYear = String(currentYear + count);

    saveData();
    closePayMemberModal();
    renderMembersTable();
    renderDashboard();
    renderTransactionsTable();
    generateReport();
}

// Organization Fixed Asset Register Logic
function renderEquipmentTable() {
    const tbody = document.getElementById("equipmentTableBody");
    if (!tbody) return;
    tbody.innerHTML = "";

    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    if (!appData.equipment || appData.equipment.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center">කිසිදු ස්ථාවර වත්කමක් සටහන් කර නොමැත.</td></tr>`;
        return;
    }

    appData.equipment.forEach(eq => {
        const badge = `<span class="badge badge-available">${dict.availableBadge}</span>`;

        const actionBtns = (userRole === "SECRETARY" || userRole === "PRESIDENT" || userRole === "TREASURER")
            ? `<button class="btn-text" onclick="editEquipment('${eq.id}')"><i class="fa-solid fa-pen"></i></button>
               <button class="btn-text" style="color:var(--accent-red)" onclick="deleteEquipment('${eq.id}')"><i class="fa-solid fa-trash"></i></button>`
            : `<span style="font-size:0.75rem; color:var(--text-muted);"><i class="fa-solid fa-lock"></i> Protected</span>`;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${eq.itemName}</strong></td>
            <td>${eq.category}</td>
            <td class="text-center"><strong>${eq.totalQty}</strong></td>
            <td>${eq.purchaseDate || eq.borrowDate || '-'}</td>
            <td class="text-right font-weight-bold" style="color:var(--primary-color);">${formatLKR(eq.estimatedValue || 0)}</td>
            <td>${eq.conditionLocation || eq.borrowedBy || 'යහපත් තත්ත්වයේ'}</td>
            <td class="text-center">${actionBtns}</td>
        `;
        tbody.appendChild(tr);
    });
}

function openAddEquipmentModal() {
    if (!requireOfficerAuth()) return;
    document.getElementById("eqId").value = "";
    document.getElementById("equipmentForm").reset();
    document.getElementById("eqBorrowDate").value = new Date().toISOString().split("T")[0];
    document.getElementById("equipmentModal").classList.add("active");
}

function closeEquipmentModal() {
    document.getElementById("equipmentModal").classList.remove("active");
}

function editEquipment(id) {
    if (!requireOfficerAuth()) return;
    const eq = appData.equipment.find(item => item.id === id);
    if (!eq) return;

    document.getElementById("eqId").value = eq.id;
    document.getElementById("eqItemName").value = eq.itemName;
    document.getElementById("eqCategory").value = eq.category || "TENT";
    document.getElementById("eqTotalQty").value = eq.totalQty;
    document.getElementById("eqBorrowDate").value = eq.purchaseDate || eq.borrowDate || "";
    document.getElementById("eqValue").value = eq.estimatedValue || "";
    document.getElementById("eqStatus").value = eq.conditionLocation || eq.borrowedBy || "";

    document.getElementById("equipmentModal").classList.add("active");
}

function handleEquipmentSubmit(e) {
    e.preventDefault();
    if (!requireOfficerAuth()) return;

    const id = document.getElementById("eqId").value;
    const itemName = document.getElementById("eqItemName").value;
    const category = document.getElementById("eqCategory").value;
    const totalQty = parseInt(document.getElementById("eqTotalQty").value);
    const purchaseDate = document.getElementById("eqBorrowDate").value;
    const estimatedValue = parseFloat(document.getElementById("eqValue").value) || 0;
    const conditionLocation = document.getElementById("eqStatus").value;

    if (id) {
        const idx = appData.equipment.findIndex(eq => eq.id === id);
        if (idx !== -1) {
            appData.equipment[idx] = { id, itemName, category, totalQty, purchaseDate, estimatedValue, conditionLocation };
        }
    } else {
        const newId = "ast-" + Date.now();
        appData.equipment.push({ id: newId, itemName, category, totalQty, purchaseDate, estimatedValue, conditionLocation });
    }

    saveData();
    closeEquipmentModal();
    renderEquipmentTable();
}

function deleteEquipment(id) {
    if (!requireOfficerAuth()) return;
    if (confirm("ඔබට මෙම වත්කම් සටහන ඉවත් කිරීමට අවශ්‍ය බව තහවුරු කරන්නද?")) {
        appData.equipment = appData.equipment.filter(eq => eq.id !== id);
        saveData();
        renderEquipmentTable();
    }
}

// Funeral Aid Claims Logic
function renderFuneralTable() {
    const tbody = document.getElementById("funeralTableBody");
    if (!tbody) return;
    tbody.innerHTML = "";

    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    if (!appData.funeralClaims || appData.funeralClaims.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center">හිමිකම් පෑම් නොමැත.</td></tr>`;
        return;
    }

    appData.funeralClaims.forEach(fn => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${fn.claimNo}</strong></td>
            <td>${fn.memberName} (${fn.memberCode})</td>
            <td>${fn.deceasedRelation}</td>
            <td>${fn.claimDate}</td>
            <td>${fn.voucherNo}</td>
            <td class="text-right font-weight-bold" style="color:var(--accent-red);">${formatLKR(fn.payoutAmount)}</td>
            <td class="text-center"><span class="badge badge-active">${lang === 'en' ? 'Disbursed' : 'ගෙවා අවසන්'}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

function openAddFuneralClaimModal() {
    if (!requireOfficerAuth()) return;
    document.getElementById("fnId").value = "";
    document.getElementById("funeralForm").reset();
    document.getElementById("fnClaimNo").value = "FA-2026-0" + (appData.funeralClaims.length + 1);
    document.getElementById("fnClaimDate").value = new Date().toISOString().split("T")[0];
    document.getElementById("funeralModal").classList.add("active");
}

function closeFuneralModal() {
    document.getElementById("funeralModal").classList.remove("active");
}

function handleFuneralSubmit(e) {
    e.preventDefault();
    if (!requireOfficerAuth()) return;

    const claimNo = document.getElementById("fnClaimNo").value;
    const memberCode = document.getElementById("fnMemberCode").value;
    const memberName = document.getElementById("fnMemberName").value;
    const deceasedRelation = document.getElementById("fnDeceasedRelation").value;
    const payoutAmount = parseFloat(document.getElementById("fnPayoutAmount").value);
    const claimDate = document.getElementById("fnClaimDate").value;
    const voucherNo = document.getElementById("fnVoucherNo").value;

    const newId = "fn-" + Date.now();
    appData.funeralClaims.push({
        id: newId,
        claimNo, memberCode, memberName, deceasedRelation, payoutAmount, claimDate, voucherNo, status: "APPROVED"
    });

    // Also auto-log transaction in Maranadhara Expense Ledger
    appData.transactions.push({
        id: "tx-" + Date.now(),
        type: "EXPENSE",
        fund: "MARANADHARA",
        date: claimDate,
        category: "FUNERAL_BENEFIT",
        categoryName: "අවමංගල්‍යාධාර ගෙවීම්",
        description: `අවමංගල්‍යාධාර: ${memberName} (${deceasedRelation}) - ${voucherNo}`,
        amount: payoutAmount
    });

    saveData();
    closeFuneralModal();
    renderFuneralTable();
    renderTransactionsTable();
    renderDashboard();
    generateReport();
}

// Emergency Blood Donors Directory
function renderBloodDonorsTable() {
    const tbody = document.getElementById("bloodTableBody");
    if (!tbody) return;
    tbody.innerHTML = "";

    const filterGroup = document.getElementById("bloodGroupFilter").value;

    let list = appData.members.filter(m => {
        return filterGroup === "ALL" || (m.bloodGroup === filterGroup);
    });

    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center">මෙම ලේ කාණ්ඩයේ සාමාජිකයින් නොමැත.</td></tr>`;
        return;
    }

    list.forEach(m => {
        const waMsg = encodeURIComponent(`🚨 *Urgent Blood Donor Request (Prajaseva)*\n\nDear ${m.name},\nThere is an urgent request for your ${m.bloodGroup} blood group in our area. Please contact us immediately.`);
        const waBtn = m.phone ? `<a href="https://wa.me/94${m.phone.replace(/^0/,'')}?text=${waMsg}" target="_blank" class="btn-whatsapp"><i class="fa-brands fa-whatsapp"></i> Emergency Contact</a>` : '-';

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><span class="blood-pill" style="font-size:1rem; padding:4px 12px;">${m.bloodGroup || 'O+'}</span></td>
            <td><strong>${m.name}</strong> (${m.code})<br><small style="color:var(--text-muted);">${m.profession || ''}</small></td>
            <td>${m.phone || '-'}</td>
            <td>${m.address || '-'}</td>
            <td class="text-center">${waBtn}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Banking Logic
function renderBankTable() {
    const tbody = document.getElementById("bankTableBody");
    tbody.innerHTML = "";

    const lang = appData.lang || "si";
    const dict = TRANSLATIONS[lang];

    appData.bankAccounts.forEach(b => {
        const tr = document.createElement("tr");
        const typeStr = b.accType === "FD" ? (lang === 'en' ? "Fixed Deposit (FD)" : "ස්ථාවර තැන්පතුව (FD)") : (lang === 'en' ? "Savings Account" : "ඉතිරි කිරීමේ ගිණුම");
        const fundStr = b.fund === "PRAJASEVA" ? dict.prajasevaBadge : b.fund === "MARANADHARA" ? dict.maranadharaBadge : "Consolidated";

        const actionBtns = (userRole === "TREASURER" || userRole === "PRESIDENT")
            ? `<button class="btn-text" onclick="editBank('${b.id}')"><i class="fa-solid fa-pen"></i></button>
               <button class="btn-text" style="color:var(--accent-red)" onclick="deleteBank('${b.id}')"><i class="fa-solid fa-trash"></i></button>`
            : `<span style="font-size:0.75rem; color:var(--text-muted);"><i class="fa-solid fa-lock"></i> Protected</span>`;

        tr.innerHTML = `
            <td><strong>${b.bankName}</strong></td>
            <td>${b.accNumber}</td>
            <td>${typeStr}</td>
            <td>${fundStr}</td>
            <td>${b.maturityDate || '-'}</td>
            <td class="text-right font-weight-bold">${formatLKR(b.balance)}</td>
            <td class="text-center">${actionBtns}</td>
        `;
        tbody.appendChild(tr);
    });
}

function openAddBankModal() {
    if (!requireOfficerAuth()) return;

    document.getElementById("bankId").value = "";
    document.getElementById("bankForm").reset();
    document.getElementById("bankModal").classList.add("active");
}

function closeBankModal() {
    document.getElementById("bankModal").classList.remove("active");
}

function editBank(id) {
    if (!requireOfficerAuth()) return;

    const b = appData.bankAccounts.find(item => item.id === id);
    if (!b) return;

    document.getElementById("bankId").value = b.id;
    document.getElementById("bankName").value = b.bankName;
    document.getElementById("accNumber").value = b.accNumber;
    document.getElementById("accType").value = b.accType;
    document.getElementById("bankFund").value = b.fund;
    document.getElementById("maturityDate").value = b.maturityDate || "";
    document.getElementById("bankBalance").value = b.balance;

    document.getElementById("bankModal").classList.add("active");
}

function handleBankSubmit(e) {
    e.preventDefault();
    if (!requireOfficerAuth()) return;

    const id = document.getElementById("bankId").value;
    const bankName = document.getElementById("bankName").value;
    const accNumber = document.getElementById("accNumber").value;
    const accType = document.getElementById("accType").value;
    const fund = document.getElementById("bankFund").value;
    const maturityDate = document.getElementById("maturityDate").value;
    const balance = parseFloat(document.getElementById("bankBalance").value);

    if (id) {
        const idx = appData.bankAccounts.findIndex(b => b.id === id);
        if (idx !== -1) {
            appData.bankAccounts[idx] = { id, bankName, accNumber, accType, fund, maturityDate, balance };
        }
    } else {
        const newId = "bank-" + Date.now();
        appData.bankAccounts.push({ id: newId, bankName, accNumber, accType, fund, maturityDate, balance });
    }

    saveData();
    closeBankModal();
    renderBankTable();
    renderDashboard();
    generateReport();
}

function deleteBank(id) {
    if (!requireOfficerAuth()) return;

    if (confirm("ඔබට මෙම බැංකු තැන්පතුව ඉවත් කිරීමට අවශ්‍ය බව තහවුරු කරන්නද?")) {
        appData.bankAccounts = appData.bankAccounts.filter(b => b.id !== id);
        saveData();
        renderBankTable();
        renderDashboard();
        generateReport();
    }
}

// Multi-Column Financial Statement Generator (100% Matches Committee PDF Format)
function generateReport() {
    const startDate = document.getElementById("reportStartDate").value;
    const endDate = document.getElementById("reportEndDate").value;

    const endDt = new Date(endDate);
    const startOfMonth = new Date(endDt.getFullYear(), endDt.getMonth(), 1).toISOString().split("T")[0];
    const monthName = endDt.toLocaleString('si-LK', { month: 'long' });

    // Update Sub-column Headers
    const thCurMonthPj = document.getElementById("thCurMonthPj");
    const thCurMonthMr = document.getElementById("thCurMonthMr");
    if (thCurMonthPj) thCurMonthPj.textContent = `${monthName} (මාසික)`;
    if (thCurMonthMr) thCurMonthMr.textContent = `${monthName} (මාසික)`;

    const periodTitle = document.getElementById("statementPeriodTitle");
    if (periodTitle) {
        periodTitle.textContent = `${startDate} සිට ${endDate} දක්වා කාලච්ඡේදය සඳහා මුදල් ලැබීම් සහ ගෙවීම්`;
    }

    // Filter YTD Transactions vs Selected Month Transactions
    const ytdTxs = appData.transactions.filter(t => t.date >= startDate && t.date <= endDate);

    // Structure Row Items matching exact Committee WhatsApp PDF
    const INCOME_ITEMS = [
        { code: "OPENING_BALANCE", name: "31-12-2025 දින අත ඉතිරිය (Opening Cash)" },
        { code: "MEMBER_FEES", name: "සාමාජික මුදල්" },
        { code: "BANK_WITHDRAWAL", name: "තැන්පතු ගැනීම් / DITWA DONATION" },
        { code: "DONATION", name: "පරිත්‍යාග - වෙසක් / මරණාධාර / පොසොන් / වෙනත්" },
        { code: "ADVERTISEMENT", name: "ප්‍රචාරක දැන්වීම් සඳහා ලැබීම්" },
        { code: "NEW_YEAR_INC", name: "New Year Celebration Income" },
        { code: "HOPPER_INC", name: "Hopper's දන්සල සඳහා ලැබීම්" }
    ];

    const EXPENSE_ITEMS = [
        { code: "HALL_RENT", name: "ශාලාව වෙන් කිරීම" },
        { code: "AUDIT_FEE", name: "2025 - විගණන ගාස්තු" },
        { code: "ENTERTAINMENT", name: "සංග්‍රහ වියදම්" },
        { code: "HOPPER_EXP", name: "Hopper's දන්සල සඳහා වියදම්" },
        { code: "PRINTING", name: "මුද්‍රණ වියදම් (වාර්ෂික වාර්තා)" },
        { code: "VESAK_EXP", name: "වෙසක් උත්සවය සඳහා වියදම්" },
        { code: "VANDANA_EXP", name: "Anuradhapura Vandana gamana - Expenses" },
        { code: "SCHOLARSHIP", name: "ශිෂ්‍යත්ව ප්‍රදාන" },
        { code: "RAFFLE_EXP", name: "Gas Tank for Raffle draw" },
        { code: "NEW_YEAR_EXP", name: "New Year Celebration Expenses" },
        { code: "LABOUR_COST", name: "කම්කරු කුලී (බැනර්/සැරසිලි/වෙනත්)" },
        { code: "FUNERAL_AID", name: "අවමංගල්‍යාධාර ගෙවීම්" },
        { code: "BANK_DEPOSIT", name: "කොමර්ෂල් බැංකුව ඉතිරීම් / ජා.ඉ.බැ" }
    ];

    // Render Income Section
    const incBody = document.getElementById("stmtIncomeBody");
    incBody.innerHTML = "";

    let curPjIncTot = 0, ytdPjIncTot = 0;
    let curMrIncTot = 0, ytdMrIncTot = 0;

    INCOME_ITEMS.forEach(item => {
        let curPj = 0, ytdPj = 0;
        let curMr = 0, ytdMr = 0;

        ytdTxs.filter(t => t.type === "INCOME").forEach(t => {
            const isMatch = (t.category === item.code) || (t.description && t.description.toLowerCase().includes(item.name.toLowerCase())) || (t.categoryName && t.categoryName.toLowerCase().includes(item.name.toLowerCase()));
            if (isMatch) {
                const amt = Number(t.amount || 0);
                const isCurMonth = t.date >= startOfMonth && t.date <= endDate;
                if (t.fund === "PRAJASEVA") {
                    ytdPj += amt;
                    if (isCurMonth) curPj += amt;
                } else if (t.fund === "MARANADHARA") {
                    ytdMr += amt;
                    if (isCurMonth) curMr += amt;
                }
            }
        });

        // Special handling for Opening Cash if 0
        if (item.code === "OPENING_BALANCE" && ytdPj === 0 && ytdMr === 0) {
            ytdPj = 100518;
            ytdMr = 24063;
        }

        const grandRow = ytdPj + ytdMr;
        curPjIncTot += curPj; ytdPjIncTot += ytdPj;
        curMrIncTot += curMr; ytdMrIncTot += ytdMr;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${item.name}</td>
            <td class="text-right">${formatNum(curPj)}</td>
            <td class="text-right">${formatNum(ytdPj)}</td>
            <td class="text-right">${formatNum(curMr)}</td>
            <td class="text-right">${formatNum(ytdMr)}</td>
            <td class="text-right font-weight-bold">${formatNum(grandRow)}</td>
        `;
        incBody.appendChild(tr);
    });

    document.getElementById("stmtCurPjInc").textContent = formatNum(curPjIncTot);
    document.getElementById("stmtPjInc").textContent = formatNum(ytdPjIncTot);
    document.getElementById("stmtCurMrInc").textContent = formatNum(curMrIncTot);
    document.getElementById("stmtMrInc").textContent = formatNum(ytdMrIncTot);
    document.getElementById("stmtGrandInc").textContent = formatNum(ytdPjIncTot + ytdMrIncTot);

    // Render Expense Section
    const expBody = document.getElementById("stmtExpenseBody");
    expBody.innerHTML = "";

    let curPjExpTot = 0, ytdPjExpTot = 0;
    let curMrExpTot = 0, ytdMrExpTot = 0;

    EXPENSE_ITEMS.forEach(item => {
        let curPj = 0, ytdPj = 0;
        let curMr = 0, ytdMr = 0;

        ytdTxs.filter(t => t.type === "EXPENSE").forEach(t => {
            const isMatch = (t.category === item.code) || (t.description && t.description.toLowerCase().includes(item.name.toLowerCase())) || (t.categoryName && t.categoryName.toLowerCase().includes(item.name.toLowerCase()));
            if (isMatch) {
                const amt = Number(t.amount || 0);
                const isCurMonth = t.date >= startOfMonth && t.date <= endDate;
                if (t.fund === "PRAJASEVA") {
                    ytdPj += amt;
                    if (isCurMonth) curPj += amt;
                } else if (t.fund === "MARANADHARA") {
                    ytdMr += amt;
                    if (isCurMonth) curMr += amt;
                }
            }
        });

        const grandRow = ytdPj + ytdMr;
        curPjExpTot += curPj; ytdPjExpTot += ytdPj;
        curMrExpTot += curMr; ytdMrExpTot += ytdMr;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${item.name}</td>
            <td class="text-right">${formatNum(curPj)}</td>
            <td class="text-right">${formatNum(ytdPj)}</td>
            <td class="text-right">${formatNum(curMr)}</td>
            <td class="text-right">${formatNum(ytdMr)}</td>
            <td class="text-right font-weight-bold">${formatNum(grandRow)}</td>
        `;
        expBody.appendChild(tr);
    });

    document.getElementById("stmtCurPjExp").textContent = formatNum(curPjExpTot);
    document.getElementById("stmtPjExp").textContent = formatNum(ytdPjExpTot);
    document.getElementById("stmtCurMrExp").textContent = formatNum(curMrExpTot);
    document.getElementById("stmtMrExp").textContent = formatNum(ytdMrExpTot);
    document.getElementById("stmtGrandExp").textContent = formatNum(ytdPjExpTot + ytdMrExpTot);

    // Closing Cash Balances
    const curPjBal = curPjIncTot - curPjExpTot;
    const ytdPjBal = ytdPjIncTot - ytdPjExpTot;
    const curMrBal = curMrIncTot - curMrExpTot;
    const ytdMrBal = ytdMrIncTot - ytdMrExpTot;

    document.getElementById("stmtCurPjBal").textContent = formatNum(curPjBal);
    document.getElementById("stmtPjBal").textContent = formatNum(ytdPjBal);
    document.getElementById("stmtCurMrBal").textContent = formatNum(curMrBal);
    document.getElementById("stmtMrBal").textContent = formatNum(ytdMrBal);
    document.getElementById("stmtGrandBal").textContent = formatNum(ytdPjBal + ytdMrBal);

    // Bank Accounts & FDs Breakdown Section
    const bankBody = document.getElementById("stmtBankBody");
    bankBody.innerHTML = "";

    const BANK_ITEMS = [
        { name: "(ස්ථාවර) කොමර්ෂල් බැංකුව 3200044292", pjCur: 0, pjTot: 0, mrCur: 0, mrTot: 280115 },
        { name: "(ස්ථාවර) කොමර්ෂල් බැංකුව 3200045714", pjCur: 0, pjTot: 0, mrCur: 0, mrTot: 494728 },
        { name: "කල්පිරීම - 18-07-2027 (ජා.ඉ.බැ.) CG 140241", pjCur: 0, pjTot: 300000, mrCur: 0, mrTot: 0 },
        { isSubtotal: true, name: "ස්ථාවර තැන්පත් එකතුව", pjCur: 0, pjTot: 300000, mrCur: 0, mrTot: 774843 },
        { name: "(ඉතිරිකිරීම්) කොමර්ෂල් බැංකුව 31-07-2026", pjCur: 73, pjTot: 80617, mrCur: 12, mrTot: 40416 },
        { name: "ඉතිරි කිරීමේ බැංකුව 31-07-2026", pjCur: 1563, pjTot: 51728, mrCur: 0, mrTot: 0 }
    ];

    let bPjCurTot = 0, bPjTot = 0;
    let bMrCurTot = 0, bMrTot = 0;

    BANK_ITEMS.forEach(b => {
        if (!b.isSubtotal) {
            bPjCurTot += b.pjCur; bPjTot += b.pjTot;
            bMrCurTot += b.mrCur; bMrTot += b.mrTot;
        }

        const grand = b.pjTot + b.mrTot;
        const tr = document.createElement("tr");

        if (b.isSubtotal) {
            tr.className = "bank-subtotal-row";
            tr.innerHTML = `
                <td><strong>${b.name}</strong></td>
                <td class="text-right">${formatNum(b.pjCur)}</td>
                <td class="text-right font-weight-bold">${formatNum(b.pjTot)}</td>
                <td class="text-right">${formatNum(b.mrCur)}</td>
                <td class="text-right font-weight-bold">${formatNum(b.mrTot)}</td>
                <td class="text-right font-weight-bold">${formatNum(grand)}</td>
            `;
        } else {
            tr.innerHTML = `
                <td>${b.name}</td>
                <td class="text-right">${formatNum(b.pjCur)}</td>
                <td class="text-right">${formatNum(b.pjTot)}</td>
                <td class="text-right">${formatNum(b.mrCur)}</td>
                <td class="text-right">${formatNum(b.mrTot)}</td>
                <td class="text-right font-weight-bold">${formatNum(grand)}</td>
            `;
        }
        bankBody.appendChild(tr);
    });

    document.getElementById("stmtBankCurPj").textContent = formatNum(bPjCurTot);
    document.getElementById("stmtBankPj").textContent = formatNum(bPjTot);
    document.getElementById("stmtBankCurMr").textContent = formatNum(bMrCurTot);
    document.getElementById("stmtBankMr").textContent = formatNum(bMrTot);
    document.getElementById("stmtBankGrand").textContent = formatNum(bPjTot + bMrTot);
}

// CSV Export
function exportCSV() {
    let csvContent = "\uFEFF";
    csvContent += "ID,Type,Fund,Date,Category,Description,Amount\n";

    appData.transactions.forEach(t => {
        const row = [
            `"${t.id}"`,
            `"${t.type}"`,
            `"${t.fund}"`,
            `"${t.date}"`,
            `"${(t.categoryName || t.category).replace(/"/g, '""')}"`,
            `"${t.description.replace(/"/g, '""')}"`,
            t.amount
        ].join(",");
        csvContent += row + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `prajaseva_transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
}

// Backup & Restore (JSON)
function exportDataJSON() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appData, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `prajaseva_accounts_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
}

function triggerImportJSON() {
    if (!requireOfficerAuth()) return;
    document.getElementById("jsonFileInput").click();
}

function importDataJSON(event) {
    if (!requireOfficerAuth()) return;
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            if (importedData.transactions && importedData.bankAccounts) {
                appData = importedData;
                saveData();
                applyLanguage();
                renderAboutUsPage();
                renderPublicEventsGallery();
                renderBirthdayAlerts();
                renderDashboard();
                renderTransactionsTable();
                renderMembersTable();
                renderEquipmentTable();
                renderFuneralTable();
                renderBloodDonorsTable();
                renderBankTable();
                generateReport();
                alert(appData.lang === 'en' ? "Data restored successfully!" : "තොරතුරු සාර්ථකව Restore කරන ලදී!");
            } else {
                alert(appData.lang === 'en' ? "Invalid JSON file!" : "වලංගු නොවන JSON ගොනුවකි!");
            }
        } catch (err) {
            alert("Error reading file: " + err.message);
        }
    };
    reader.readAsText(file);
}

// Bulk Excel / CSV Data Import Engine
let activeCSVImportType = "TRANSACTIONS";
let tempParsedCSVRows = [];

function downloadSampleTransactionsCSV() {
    let csvContent = "\uFEFF";
    csvContent += "Date,Type,Fund,Category,Description,Amount\n";
    csvContent += "2026-08-01,INCOME,PRAJASEVA,MEMBER_FEES,වාර්ෂික සාමාජික මුදල් ලැබීම,2400\n";
    csvContent += "2026-08-05,EXPENSE,PRAJASEVA,HALL_RENT,ශාලාව වෙන් කිරීමේ ගාස්තු,5000\n";
    csvContent += "2026-08-10,EXPENSE,MARANADHARA,FUNERAL_AID,අවමංගල්‍යාධාර ගෙවීම (V-905),20000\n";

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `prajaseva_transactions_excel_template.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
}

function openCSVImportModal(type = "TRANSACTIONS") {
    if (!requireOfficerAuth()) return;
    activeCSVImportType = type;
    document.getElementById("csvFileInput").value = "";
    document.getElementById("csvPreviewBox").style.display = "none";
    document.getElementById("csvPreviewContent").innerHTML = "";
    tempParsedCSVRows = [];
    document.getElementById("csvImportModal").classList.add("active");
}

function closeCSVImportModal() {
    document.getElementById("csvImportModal").classList.remove("active");
}

function handleCSVFileSelection(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const text = e.target.result;
        const lines = text.split(/\r\n|\n/);
        tempParsedCSVRows = [];

        if (lines.length <= 1) {
            alert("CSV ගොනුවේ දත්ත හමු නොවීය!");
            return;
        }

        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            const cols = line.split(",").map(c => c.replace(/^["']|["']$/g, '').trim());
            if (cols.length >= 5) {
                tempParsedCSVRows.push({
                    date: cols[0] || new Date().toISOString().split("T")[0],
                    type: (cols[1] || "INCOME").toUpperCase(),
                    fund: (cols[2] || "PRAJASEVA").toUpperCase(),
                    category: cols[3] || "OTHER_INCOME",
                    description: cols[4] || "Imported Row",
                    amount: parseFloat(cols[5]) || 0
                });
            }
        }

        const previewBox = document.getElementById("csvPreviewBox");
        const previewContent = document.getElementById("csvPreviewContent");
        previewBox.style.display = "block";
        previewContent.innerHTML = `පේළි <strong>${tempParsedCSVRows.length}</strong> ක් සාර්ථකව හඳුනා ගන්නා ලදී.`;
    };
    reader.readAsText(file);
}

function executeCSVImport() {
    if (!requireOfficerAuth()) return;
    if (tempParsedCSVRows.length === 0) {
        alert("කරුණාකර පළමුව වලංගු CSV ගොනුවක් තෝරන්න!");
        return;
    }

    tempParsedCSVRows.forEach(row => {
        const newId = "tx-csv-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
        appData.transactions.push({
            id: newId,
            type: row.type === "EXPENSE" ? "EXPENSE" : "INCOME",
            fund: row.fund === "MARANADHARA" ? "MARANADHARA" : "PRAJASEVA",
            date: row.date,
            category: row.category,
            categoryName: row.description,
            description: row.description,
            amount: row.amount
        });
    });

    saveData();
    closeCSVImportModal();
    renderDashboard();
    renderTransactionsTable();
    generateReport();
    alert(`සාර්ථකයි! Excel CSV ගොනුවෙන් ගනුදෙනු ${tempParsedCSVRows.length} ක් පද්ධතියට එක් කරන ලදී.`);
}
