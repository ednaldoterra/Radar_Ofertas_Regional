// ============================================================================
// OnTáBaratto — supabase-stores.js
// Integração completa com Supabase, planos, limites e solicitação via WhatsApp
// ============================================================================

const SUPABASE_URL = window.ONTABARATTO_SUPABASE_URL || "https://SEU-PROJETO.supabase.co";
const SUPABASE_ANON_KEY = window.ONTABARATTO_SUPABASE_ANON_KEY || "SUA-ANON-KEY";
const SUPPORT_WHATSAPP_NUMBER = "5543999341218";

const supabaseClient =
    window.supabase && typeof window.supabase.createClient === "function" && !SUPABASE_URL.includes("SEU-PROJETO")
        ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
        : null;

const PLAN_CONFIG = {
    free: {
        id: "free",
        label: "Plano Free (90 dias)",
        priceLabel: "Grátis",
        maxActiveOffers: 1,
        dailyLimit: 1,
        requiresActivation: false,
        allowsFeatured: false
    },
    basic: {
        id: "basic",
        label: "Plano Básico (R$ 39,90/mês)",
        priceLabel: "R$ 39,90/mês",
        maxActiveOffers: 5,
        dailyLimit: null,
        requiresActivation: true,
        allowsFeatured: true
    },
    master_2: {
        id: "master_2",
        label: "Plano Master 2 (R$ 59,90/mês)",
        priceLabel: "R$ 59,90/mês",
        maxActiveOffers: 10,
        dailyLimit: null,
        requiresActivation: true,
        allowsFeatured: true
    },
    master_1: {
        id: "master_1",
        label: "Plano Master 1 (R$ 89,90/mês)",
        priceLabel: "R$ 89,90/mês",
        maxActiveOffers: 15,
        dailyLimit: null,
        requiresActivation: true,
        allowsFeatured: true
    }
};

const CATEGORIES = [
    { id: "todas", label: "Todas", icon: "🔥" },
    { id: "acougue", label: "Açougue", icon: "🥩" },
    { id: "mercado", label: "Mercado", icon: "🛒" },
    { id: "hortifruti", label: "Hortifruti", icon: "🥦" },
    { id: "padaria", label: "Padaria", icon: "🥖" },
    { id: "alimentacao", label: "Alimentação", icon: "🍕" },
    { id: "gas_agua", label: "Gás e Água", icon: "🔥" },
    { id: "farmacia", label: "Farmácia", icon: "💊" },
    { id: "construcao", label: "Construção", icon: "🧱" },
    { id: "servicos", label: "Serviços", icon: "🛠️" }
];

const CATEGORY_EMOJI = {
    acougue: "🥩",
    mercado: "🛒",
    hortifruti: "🥦",
    padaria: "🥖",
    alimentacao: "🍕",
    gas_agua: "🔥",
    farmacia: "💊",
    construcao: "🧱",
    servicos: "🛠️"
};

const PRODUCT_SUGGESTIONS = [
    { product: "Picanha Bovina", category: "acougue", unit: "kg" },
    { product: "Costela Gaúcha", category: "acougue", unit: "kg" },
    { product: "Frango Inteiro Resfriado", category: "acougue", unit: "kg" },
    { product: "Arroz Branco 5kg", category: "mercado", unit: "pct" },
    { product: "Feijão Carioca 1kg", category: "mercado", unit: "pct" },
    { product: "Óleo de Soja 900ml", category: "mercado", unit: "un" },
    { product: "Tomate Italiano", category: "hortifruti", unit: "kg" },
    { product: "Banana Nanica", category: "hortifruti", unit: "kg" },
    { product: "Pão Francês", category: "padaria", unit: "kg" },
    { product: "Pizza Grande", category: "alimentacao", unit: "un" },
    { product: "Botijão de Gás P13", category: "gas_agua", unit: "un" },
    { product: "Galão de Água Mineral 20L", category: "gas_agua", unit: "un" }
];

let cities = [
    { id: "centenario-do-sul", name: "Centenário do Sul", lat: -22.8206, lng: -51.5925 }
];

let stores = [];
let activeCityId = "centenario-do-sul";
let activeCategory = "todas";
let searchQuery = "";
let viewMode = "map";
let selectedStoreId = null;
let identifiedMerchantStore = null;
let lastCreatedStore = null;

let map = null;
let markersLayer = null;
let pickerMap = null;
let pickerMarker = null;

function formatBRL(value) {
    const num = Number(value || 0);
    return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function showToast(message) {
    const toast = document.getElementById("toastNotification");
    const msgEl = document.getElementById("toastMessage");
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    toast.classList.remove("opacity-0", "pointer-events-none");
    toast.classList.add("opacity-100");
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => {
        toast.classList.remove("opacity-100");
        toast.classList.add("opacity-0", "pointer-events-none");
    }, 3000);
}

function getPlanConfig(planId) {
    return PLAN_CONFIG[planId] || PLAN_CONFIG.free;
}

function hasPaidPlan(store) {
    if (!store) return false;
    return ["basic", "master_2", "master_1"].includes(store.plan);
}

function isStorePendingActivation(store) {
    if (!store) return false;
    const cfg = getPlanConfig(store.plan);
    return cfg.requiresActivation && store.status !== "active";
}

function generateStorePin() {
    return String(Math.floor(1000 + Math.random() * 9000));
}

function onlyDigits(value) {
    return String(value || "").replace(/\D+/g, "");
}

function buildMerchantActivationMessage(store) {
    if (!store) return "";
    const cfg = getPlanConfig(store.plan);
    const cityObj = cities.find((c) => c.id === store.cityId);
    const cityName = cityObj ? cityObj.name : store.cityId || "Centenário do Sul";
    const addressLine = `${store.address || ""}${store.number ? ", " + store.number : ""}`.trim();

    const lines = [
        "Olá, equipe do OnTáBaratto! Acabei de cadastrar minha loja e solicito a ativação do plano:",
        "",
        `• Loja: ${store.name}`,
        `• Responsável: ${store.owner || "-"}`,
        `• CPF/CNPJ: ${store.document || "-"}`,
        `• WhatsApp da loja: ${store.whatsapp || "-"}`,
        `• Cidade: ${cityName}`,
        `• Endereço: ${addressLine || "-"}`,
        `• Plano escolhido: ${cfg.label} (limite: ${cfg.maxActiveOffers} ofertas ativas)`,
        `• PIN da loja: ${store.pin}`,
        "",
        "Seguem os dados da minha loja para confirmação. Enviarei o comprovante de pagamento aqui mesmo nesta conversa para ativarem a loja e liberarem as publicações!"
    ];

    return lines.join("\n");
}

function buildWhatsappUrl(phone, text) {
    const cleanPhone = onlyDigits(phone) || SUPPORT_WHATSAPP_NUMBER;
    const formattedPhone = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;
    return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`;
}

function requestMasterPlanFromSupport(planId) {
    const cfg = getPlanConfig(planId);
    const store = identifiedMerchantStore || lastCreatedStore;

    let msg = "";
    if (store) {
        const updatedStore = { ...store, plan: planId };
        msg = buildMerchantActivationMessage(updatedStore);
    } else {
        msg = [
            `Olá, equipe do OnTáBaratto! Tenho interesse no ${cfg.label} (até ${cfg.maxActiveOffers} ofertas ativas).`,
            "Vou informar os dados da minha loja e enviar o comprovante de pagamento aqui mesmo nesta conversa para ativação e liberação das publicações!"
        ].join("\n");
    }

    const url = buildWhatsappUrl(SUPPORT_WHATSAPP_NUMBER, msg);
    window.open(url, "_blank", "noopener,noreferrer");
}

function populatePlanSelectOptions() {
    const select = document.getElementById("newStorePlan");
    if (!select) return;
    select.innerHTML = [
        `<option value="free">Plano Free (1 oferta/dia — 90 dias • Grátis)</option>`,
        `<option value="basic">Plano Básico (até 5 ofertas ativas — R$ 39,90/mês)</option>`,
        `<option value="master_2">Plano Master 2 (até 10 ofertas ativas — R$ 59,90/mês)</option>`,
        `<option value="master_1">Plano Master 1 (até 15 ofertas ativas — R$ 89,90/mês)</option>`
    ].join("");
}

function populateCitySelectOptions() {
    const select = document.getElementById("newStoreCity");
    if (!select) return;
    select.innerHTML = cities
        .map((c) => `<option value="${c.id}" ${c.id === activeCityId ? "selected" : ""}>${c.name}</option>`)
        .join("");
}

function populateCategorySelectOptions() {
    const select = document.getElementById("formCategory");
    if (!select) return;
    select.innerHTML = CATEGORIES.filter((c) => c.id !== "todas")
        .map((c) => `<option value="${c.id}">${c.icon} ${c.label}</option>`)
        .join("");
}

function renderTopCategoryBar() {
    const bar = document.getElementById("topCategoryBar");
    if (!bar) return;
    bar.innerHTML = CATEGORIES.map((cat) => {
        const active = activeCategory === cat.id;
        return `
            <button
                type="button"
                onclick="selectCategory('${cat.id}')"
                class="shrink-0 px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition ${
                    active
                        ? "bg-gray-900 text-white"
                        : "bg-white/95 text-gray-800 border border-gray-200 hover:bg-gray-100"
                }"
            >
                <span>${cat.icon}</span>
                <span>${cat.label}</span>
            </button>
        `;
    }).join("");
}

function renderDrawerCategories() {
    const list = document.getElementById("drawerCategoriesList");
    if (!list) return;
    list.innerHTML = CATEGORIES.filter((c) => c.id !== "todas")
        .map((cat) => {
            const active = activeCategory === cat.id;
            return `
                <button
                    type="button"
                    onclick="selectCategoryFromDrawer('${cat.id}')"
                    class="w-full px-3.5 py-2.5 rounded-xl text-left text-sm font-bold flex items-center justify-between transition ${
                        active ? "bg-amber-50 text-amber-900 border border-amber-300" : "hover:bg-gray-100 text-gray-800"
                    }"
                >
                    <span class="flex items-center gap-2.5">
                        <span class="text-lg">${cat.icon}</span>
                        <span>${cat.label}</span>
                    </span>
                    <i class="fa-solid fa-chevron-right text-xs text-gray-400"></i>
                </button>
            `;
        })
        .join("");
}

function selectCategory(catId) {
    activeCategory = catId;
    updateAppUI();
}

function selectCategoryFromDrawer(catId) {
    activeCategory = catId;
    closeCategoryDrawer();
    updateAppUI();
}

function openCategoryDrawer() {
    const drawer = document.getElementById("categoryDrawer");
    const backdrop = document.getElementById("categoryDrawerBackdrop");
    if (drawer) {
        drawer.classList.remove("closed");
        drawer.classList.add("open");
    }
    if (backdrop) backdrop.classList.remove("hidden");
}

function closeCategoryDrawer() {
    const drawer = document.getElementById("categoryDrawer");
    const backdrop = document.getElementById("categoryDrawerBackdrop");
    if (drawer) {
        drawer.classList.remove("open");
        drawer.classList.add("closed");
    }
    if (backdrop) backdrop.classList.add("hidden");
}

function getFilteredStores() {
    const q = (searchQuery || "").trim().toLowerCase();
    return stores
        .filter((s) => !activeCityId || s.cityId === activeCityId)
        .map((s) => {
            const offers = (s.offers || []).filter((o) => {
                const matchCat = activeCategory === "todas" || o.category === activeCategory;
                const matchText =
                    !q ||
                    String(o.product || "").toLowerCase().includes(q) ||
                    String(s.name || "").toLowerCase().includes(q);
                return matchCat && matchText;
            });
            return { ...s, filteredOffers: offers };
        })
        .filter((s) => s.filteredOffers.length > 0);
}

function isStoreHighlighted(store, offer) {
    return Boolean(offer && offer.featured && hasPaidPlan(store) && !isStorePendingActivation(store));
}

function renderMapMarkers(filteredStores) {
    if (!map || !markersLayer) return;
    markersLayer.clearLayers();

    filteredStores.forEach((store) => {
        if (typeof store.lat !== "number" || typeof store.lng !== "number") return;
        const bestOffer = store.filteredOffers[0];
        if (!bestOffer) return;

        const emoji = CATEGORY_EMOJI[bestOffer.category] || "🏷️";
        const featured = isStoreHighlighted(store, bestOffer);
        const priceLabel = formatBRL(bestOffer.price);

        const iconHtml = `
            <div class="offer-pin ${featured ? "featured" : ""}" onclick="openStoreBottomSheet('${store.id}')">
                <span class="text-base leading-none">${emoji}</span>
                <span class="text-xs font-black text-gray-900">${priceLabel}</span>
            </div>
        `;

        const marker = L.marker([store.lat, store.lng], {
            icon: L.divIcon({
                className: "custom-pin-wrapper",
                html: iconHtml,
                iconSize: [0, 0]
            })
        });

        marker.addTo(markersLayer);
    });
}

function renderListView(filteredStores) {
    const container = document.getElementById("listViewCards");
    const titleEl = document.getElementById("listViewTitle");
    const cityObj = cities.find((c) => c.id === activeCityId);
    if (titleEl && cityObj) {
        titleEl.textContent = `Ofertas em ${cityObj.name}`;
    }
    if (!container) return;

    const cards = [];
    filteredStores.forEach((store) => {
        store.filteredOffers.forEach((offer) => {
            const emoji = CATEGORY_EMOJI[offer.category] || "🏷️";
            const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`;
            cards.push(`
                <div class="rounded-2xl bg-[#1b1f29] border border-white/10 p-4 flex flex-col justify-between gap-3 shadow">
                    <div class="flex items-start gap-3">
                        <div class="w-12 h-12 rounded-xl bg-[#252b3a] flex items-center justify-center text-2xl shrink-0">${emoji}</div>
                        <div class="min-w-0 flex-1">
                            <div class="text-sm font-extrabold text-white truncate">${offer.product}</div>
                            <div class="text-xs text-gray-400 truncate">${store.name}</div>
                            <div class="flex items-baseline gap-2 mt-1">
                                <span class="text-base font-black text-emerald-400">${formatBRL(offer.price)}</span>
                                <span class="text-xs text-gray-400">/ ${offer.unit || "un"}</span>
                            </div>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 pt-2 border-t border-white/10">
                        <button type="button" onclick="openStoreFromShowcase('${store.id}')" class="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-extrabold transition">
                            Ver no Mapa
                        </button>
                        <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition">
                            Rota
                        </a>
                    </div>
                </div>
            `);
        });
    });

    container.innerHTML =
        cards.join("") ||
        `<div class="col-span-full rounded-2xl bg-[#1b1f29] border border-white/10 p-6 text-center text-sm text-gray-400">Nenhuma oferta encontrada.</div>`;
}

function updateAppUI() {
    const filteredStores = getFilteredStores();
    let totalOffers = 0;
    filteredStores.forEach((s) => {
        totalOffers += (s.filteredOffers || []).length;
    });

    const badge = document.getElementById("totalOffersBadge");
    if (badge) badge.textContent = String(totalOffers);

    renderTopCategoryBar();
    renderDrawerCategories();
    renderMapMarkers(filteredStores);
    renderListView(filteredStores);
}

function openStoreBottomSheet(storeId) {
    const store = stores.find((s) => s.id === storeId);
    const sheet = document.getElementById("storeBottomSheet");
    const header = document.getElementById("sheetStoreHeader");
    const carousel = document.getElementById("sheetOffersCarousel");
    const actions = document.getElementById("sheetActionButtons");
    if (!store || !sheet || !header || !carousel || !actions) return;

    selectedStoreId = storeId;
    const addressLine = `${store.address || ""}${store.number ? ", " + store.number : ""}`.trim();

    header.innerHTML = `
        <div class="text-base font-black text-gray-900 truncate">${store.name}</div>
        <div class="text-xs text-gray-500 truncate">${addressLine || "Endereço não informado"}</div>
    `;

    carousel.innerHTML = (store.offers || [])
        .map((offer) => {
            const emoji = CATEGORY_EMOJI[offer.category] || "🏷️";
            return `
                <div class="shrink-0 w-52 rounded-2xl border border-gray-200 bg-gray-50 p-3 space-y-1">
                    <div class="flex items-center justify-between">
                        <span class="text-lg">${emoji}</span>
                        <span class="text-[11px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">${offer.validity || "Hoje"}</span>
                    </div>
                    <div class="text-sm font-extrabold text-gray-900 truncate">${offer.product}</div>
                    <div class="flex items-baseline gap-1.5">
                        <span class="text-base font-black text-emerald-700">${formatBRL(offer.price)}</span>
                        <span class="text-xs text-gray-500">/ ${offer.unit || "un"}</span>
                    </div>
                </div>
            `;
        })
        .join("");

    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`;
    const waUrl = store.whatsapp ? buildWhatsappUrl(store.whatsapp, `Olá ${store.name}! Vi sua oferta no OnTáBaratto.`) : "";

    actions.innerHTML = `
        <div class="grid grid-cols-2 gap-2">
            <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="py-2.5 px-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5">
                <i class="fa-solid fa-route"></i>
                <span>Traçar Rota</span>
            </a>
            ${
                waUrl
                    ? `<a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5">
                        <i class="fa-brands fa-whatsapp text-sm"></i>
                        <span>Chamar no WhatsApp</span>
                    </a>`
                    : `<button type="button" onclick="openMerchantModal('offer')" class="py-2.5 px-3 rounded-xl bg-amber-500 text-black text-xs font-extrabold">Publicar Oferta</button>`
            }
        </div>
    `;

    sheet.classList.remove("closed");
    sheet.classList.add("open");
}

function closeBottomSheet() {
    const sheet = document.getElementById("storeBottomSheet");
    if (sheet) {
        sheet.classList.remove("open");
        sheet.classList.add("closed");
    }
    selectedStoreId = null;
}

function recenterCity() {
    const cityObj = cities.find((c) => c.id === activeCityId) || cities[0];
    if (map && cityObj) {
        map.setView([cityObj.lat, cityObj.lng], 15);
    }
}

function initPickerMap(lat, lng) {
    const container = document.getElementById("pickerMap");
    if (!container || typeof L === "undefined") return;

    const targetLat = typeof lat === "number" ? lat : -22.8206;
    const targetLng = typeof lng === "number" ? lng : -51.5925;

    if (!pickerMap) {
        pickerMap = L.map("pickerMap", { zoomControl: true }).setView([targetLat, targetLng], 15);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap"
        }).addTo(pickerMap);

        pickerMarker = L.marker([targetLat, targetLng], { draggable: true }).addTo(pickerMap);
        pickerMarker.on("dragend", () => {
            const pos = pickerMarker.getLatLng();
            setPickerCoordinates(pos.lat, pos.lng);
        });

        pickerMap.on("click", (e) => {
            pickerMarker.setLatLng(e.latlng);
            setPickerCoordinates(e.latlng.lat, e.latlng.lng);
        });
    } else {
        pickerMap.setView([targetLat, targetLng], 15);
        if (pickerMarker) pickerMarker.setLatLng([targetLat, targetLng]);
    }

    setPickerCoordinates(targetLat, targetLng);
    setTimeout(() => pickerMap.invalidateSize(), 180);
}

function setPickerCoordinates(lat, lng) {
    const latInput = document.getElementById("newStoreLat");
    const lngInput = document.getElementById("newStoreLng");
    if (latInput) latInput.value = Number(lat).toFixed(6);
    if (lngInput) lngInput.value = Number(lng).toFixed(6);
}

function centerPickerOnSelectedCity() {
    const select = document.getElementById("newStoreCity");
    const cityObj = cities.find((c) => c.id === (select ? select.value : activeCityId)) || cities[0];
    if (cityObj) {
        initPickerMap(cityObj.lat, cityObj.lng);
    }
}

function useGpsInPicker() {
    if (!navigator.geolocation) {
        showToast("GPS não disponível neste dispositivo.");
        return;
    }
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            initPickerMap(pos.coords.latitude, pos.coords.longitude);
            showToast("Localização atual obtida pelo GPS.");
        },
        () => showToast("Não foi possível obter sua localização via GPS.")
    );
}

async function geocodeStoreAddress(silent) {
    const street = (document.getElementById("newStoreAddress")?.value || "").trim();
    const number = (document.getElementById("newStoreNumber")?.value || "").trim();
    const cityId = document.getElementById("newStoreCity")?.value || activeCityId;
    const cityObj = cities.find((c) => c.id === cityId);
    const cityName = cityObj ? cityObj.name : "Centenário do Sul";

    if (!street) {
        if (!silent) showToast("Informe a rua ou avenida.");
        return;
    }

    const query = `${street}${number ? ", " + number : ""}, ${cityName}, Paraná, Brasil`;
    try {
        const resp = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`);
        const data = await resp.json();
        if (Array.isArray(data) && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lng = parseFloat(data[0].lon);
            initPickerMap(lat, lng);
            if (!silent) showToast("Endereço localizado no mapa.");
        } else if (!silent) {
            showToast("Endereço não encontrado. Ajuste o pino manualmente no mapa.");
        }
    } catch (_) {
        if (!silent) showToast("Erro ao buscar endereço no mapa.");
    }
}

function openMerchantModal(initialTab) {
    populatePlanSelectOptions();
    populateCitySelectOptions();
    populateCategorySelectOptions();

    const modal = document.getElementById("merchantModal");
    if (!modal) return;
    modal.classList.remove("hidden");
    switchMerchantTab(initialTab || "offer");
}

function closeMerchantModal() {
    const modal = document.getElementById("merchantModal");
    if (modal) modal.classList.add("hidden");
}

function switchMerchantTab(tabName) {
    const offerForm = document.getElementById("offerForm");
    const storeForm = document.getElementById("storeForm");
    const supportBox = document.getElementById("supportTabBox");
    const pinBox = document.getElementById("createdStorePinBox");
    const titleEl = document.getElementById("merchantModalTitle");

    const tabOfferBtn = document.getElementById("tabOfferBtn");
    const tabStoreBtn = document.getElementById("tabStoreBtn");
    const tabSupportBtn = document.getElementById("tabSupportBtn");

    [offerForm, storeForm, supportBox, pinBox].forEach((el) => {
        if (el) el.classList.add("hidden");
    });

    [tabOfferBtn, tabStoreBtn, tabSupportBtn].forEach((btn) => {
        if (!btn) return;
        btn.className = "py-2.5 rounded-lg text-xs font-bold text-gray-600 hover:text-gray-900 transition";
    });

    if (tabName === "store") {
        if (storeForm) storeForm.classList.remove("hidden");
        if (titleEl) titleEl.textContent = "Cadastrar Loja no Mapa";
        if (tabStoreBtn) tabStoreBtn.className = "py-2.5 rounded-lg text-xs font-extrabold bg-white text-emerald-700 shadow-sm transition";
        centerPickerOnSelectedCity();
        updateMerchantLimitBanner();
        return;
    }

    if (tabName === "support") {
        if (supportBox) supportBox.classList.remove("hidden");
        if (titleEl) titleEl.textContent = "Suporte & Planos";
        if (tabSupportBtn) tabSupportBtn.className = "py-2.5 rounded-lg text-xs font-extrabold bg-white text-emerald-700 shadow-sm transition";
        return;
    }

    if (offerForm) offerForm.classList.remove("hidden");
    if (titleEl) titleEl.textContent = "Publicar Oferta no Mapa";
    if (tabOfferBtn) tabOfferBtn.className = "py-2.5 rounded-lg text-xs font-extrabold bg-white text-emerald-700 shadow-sm transition";
    updateMerchantLimitBanner();
}

function identifyMerchantStoreByDoc() {
    const docVal = onlyDigits(document.getElementById("merchantDocLookupInput")?.value);
    const pinVal = String(document.getElementById("merchantPinLookupInput")?.value || "").trim();

    if (!docVal || !pinVal) {
        showToast("Informe o CPF/CNPJ e o PIN da loja.");
        return;
    }

    const found = stores.find(
        (s) => onlyDigits(s.document) === docVal && String(s.pin || "").trim() === pinVal
    );

    if (!found) {
        showToast("CPF/CNPJ ou PIN não encontrado.");
        return;
    }

    identifiedMerchantStore = found;
    const idInput = document.getElementById("identifiedStoreId");
    const verifyBox = document.getElementById("merchantVerifyBox");
    const card = document.getElementById("identifiedStoreCard");
    const nameDisp = document.getElementById("identifiedStoreNameDisplay");
    const metaDisp = document.getElementById("identifiedStoreMetaDisplay");

    if (idInput) idInput.value = found.id;
    if (verifyBox) verifyBox.classList.add("hidden");
    if (card) card.classList.remove("hidden");
    if (nameDisp) nameDisp.textContent = found.name;
    const cfg = getPlanConfig(found.plan);
    if (metaDisp) metaDisp.textContent = `${cfg.label} • Limite: ${cfg.maxActiveOffers} ofertas`;

    updateMerchantLimitBanner();
    showToast(`Loja "${found.name}" autenticada.`);
}

function clearIdentifiedMerchant() {
    identifiedMerchantStore = null;
    const idInput = document.getElementById("identifiedStoreId");
    const verifyBox = document.getElementById("merchantVerifyBox");
    const card = document.getElementById("identifiedStoreCard");
    if (idInput) idInput.value = "";
    if (verifyBox) verifyBox.classList.remove("hidden");
    if (card) card.classList.add("hidden");
    updateMerchantLimitBanner();
}

function updateMerchantLimitBanner() {
    const textEl = document.getElementById("storeLimitText");
    const pendingBtn = document.getElementById("pendingActivationWhatsappBtn");
    const freeNotice = document.getElementById("freePlanNoEditNotice");
    const submitBtn = document.getElementById("publishOfferSubmitBtn");

    if (!textEl || !pendingBtn) return;

    if (!identifiedMerchantStore) {
        textEl.textContent = "Informe o CPF/CNPJ e o PIN da sua loja acima para liberar a publicação.";
        pendingBtn.classList.add("hidden");
        pendingBtn.classList.remove("flex");
        if (freeNotice) freeNotice.classList.add("hidden");
        if (submitBtn) submitBtn.disabled = false;
        return;
    }

    const cfg = getPlanConfig(identifiedMerchantStore.plan);
    const currentOffersCount = (identifiedMerchantStore.offers || []).length;

    if (isStorePendingActivation(identifiedMerchantStore)) {
        textEl.innerHTML = `<strong>Ativação pendente (${cfg.label}):</strong> envie a solicitação e o comprovante no WhatsApp para liberar suas publicações.`;
        pendingBtn.href = buildWhatsappUrl(SUPPORT_WHATSAPP_NUMBER, buildMerchantActivationMessage(identifiedMerchantStore));
        pendingBtn.classList.remove("hidden");
        pendingBtn.classList.add("flex");
        if (submitBtn) submitBtn.disabled = true;
    } else {
        textEl.textContent = `${cfg.label}: ${currentOffersCount} de ${cfg.maxActiveOffers} ofertas ativas utilizadas.`;
        pendingBtn.classList.add("hidden");
        pendingBtn.classList.remove("flex");
        if (submitBtn) submitBtn.disabled = currentOffersCount >= cfg.maxActiveOffers;
    }

    if (freeNotice) {
        freeNotice.classList.toggle("hidden", identifiedMerchantStore.plan !== "free");
    }
}

function handleProductInput(value) {
    const q = String(value || "").trim().toLowerCase();
    const catSelect = document.getElementById("formCategory");
    const selectedCat = catSelect ? catSelect.value : "";
    const dropdown = document.getElementById("productSuggestionsDropdown");
    if (!dropdown) return;

    const matches = PRODUCT_SUGGESTIONS.filter((item) => {
        const matchText = !q || item.product.toLowerCase().includes(q);
        const matchCat = !selectedCat || item.category === selectedCat || !q;
        return matchText && matchCat;
    }).slice(0, 6);

    if (matches.length === 0) {
        dropdown.classList.add("hidden");
        return;
    }

    dropdown.innerHTML = matches
        .map(
            (m) => `
            <button
                type="button"
                onclick="applyProductSuggestion('${m.product.replace(/'/g, "\'")}', '${m.category}', '${m.unit}')"
                class="w-full px-3.5 py-2.5 text-left hover:bg-emerald-50 flex items-center justify-between text-xs"
            >
                <span class="font-bold text-gray-900">${m.product}</span>
                <span class="text-gray-500 uppercase">${m.unit}</span>
            </button>
        `
        )
        .join("");
    dropdown.classList.remove("hidden");
}

function refreshProductSuggestions() {
    const input = document.getElementById("formProduct");
    if (input && document.activeElement === input) {
        handleProductInput(input.value);
    }
}

function applyProductSuggestion(product, category, unit) {
    const prodInput = document.getElementById("formProduct");
    const catInput = document.getElementById("formCategory");
    const unitInput = document.getElementById("formUnit");
    const dropdown = document.getElementById("productSuggestionsDropdown");

    if (prodInput) prodInput.value = product;
    if (catInput && category) catInput.value = category;
    if (unitInput && unit) unitInput.value = unit;
    if (dropdown) dropdown.classList.add("hidden");
}

async function handlePublishOffer(event) {
    event.preventDefault();

    if (!identifiedMerchantStore) {
        showToast("Identifique sua loja com CPF/CNPJ e PIN antes de publicar.");
        return;
    }

    if (isStorePendingActivation(identifiedMerchantStore)) {
        showToast("Ativação pendente. Envie a solicitação e o comprovante no WhatsApp.");
        return;
    }

    const cfg = getPlanConfig(identifiedMerchantStore.plan);
    const existingOffers = identifiedMerchantStore.offers || [];
    if (existingOffers.length >= cfg.maxActiveOffers) {
        showToast(`Limite de ${cfg.maxActiveOffers} ofertas atingido para o ${cfg.label}.`);
        return;
    }

    const product = (document.getElementById("formProduct")?.value || "").trim();
    const category = document.getElementById("formCategory")?.value || "mercado";
    const unit = document.getElementById("formUnit")?.value || "un";
    const oldPriceRaw = document.getElementById("formOldPrice")?.value;
    const priceRaw = document.getElementById("formPrice")?.value;
    const validity = document.getElementById("formValidity")?.value || "Só hoje!";
    const featured = Boolean(document.getElementById("formFeatured")?.checked) && cfg.allowsFeatured;

    const price = Number(priceRaw);
    const oldPrice = oldPriceRaw ? Number(oldPriceRaw) : null;

    if (!product || !Number.isFinite(price) || price <= 0) {
        showToast("Preencha o produto e um preço de oferta válido.");
        return;
    }

    const newOffer = {
        id: `offer_${Date.now()}`,
        product,
        category,
        unit,
        oldPrice: oldPrice && Number.isFinite(oldPrice) && oldPrice > 0 ? oldPrice : null,
        price,
        validity,
        featured,
        createdAt: new Date().toISOString()
    };

    identifiedMerchantStore.offers = [newOffer, ...existingOffers];

    if (supabaseClient) {
        try {
            await supabaseClient.from("offers").insert({
                store_id: identifiedMerchantStore.id,
                product,
                category,
                unit,
                old_price: newOffer.oldPrice,
                price,
                validity,
                featured
            });
        } catch (err) {
            console.warn("Falha ao salvar oferta no Supabase:", err);
        }
    }

    event.target.reset();
    updateMerchantLimitBanner();
    updateAppUI();
    closeMerchantModal();
    showToast("Oferta publicada com sucesso!");
}

async function handleCreateStore(event) {
    event.preventDefault();

    const cityId = document.getElementById("newStoreCity")?.value || activeCityId;
    const plan = document.getElementById("newStorePlan")?.value || "free";
    const name = (document.getElementById("newStoreName")?.value || "").trim();
    const owner = (document.getElementById("newStoreOwner")?.value || "").trim();
    const documentNum = onlyDigits(document.getElementById("newStoreDocument")?.value);
    const address = (document.getElementById("newStoreAddress")?.value || "").trim();
    const number = (document.getElementById("newStoreNumber")?.value || "").trim();
    const whatsapp = onlyDigits(document.getElementById("newStoreWhatsapp")?.value);
    const lat = parseFloat(document.getElementById("newStoreLat")?.value);
    const lng = parseFloat(document.getElementById("newStoreLng")?.value);

    if (!name || !owner || !documentNum || !address || !number || !whatsapp) {
        showToast("Preencha todos os campos obrigatórios da loja.");
        return;
    }

    const cityObj = cities.find((c) => c.id === cityId) || cities[0];
    const finalLat = Number.isFinite(lat) ? lat : cityObj.lat;
    const finalLng = Number.isFinite(lng) ? lng : cityObj.lng;

    const cfg = getPlanConfig(plan);
    const pin = generateStorePin();
    const status = cfg.requiresActivation ? "pending" : "active";

    const newStore = {
        id: `store_${Date.now()}`,
        cityId,
        plan,
        status,
        pin,
        name,
        owner,
        document: documentNum,
        address,
        number,
        whatsapp,
        lat: finalLat,
        lng: finalLng,
        offers: []
    };

    stores.unshift(newStore);
    lastCreatedStore = newStore;
    identifiedMerchantStore = newStore;

    if (supabaseClient) {
        try {
            await supabaseClient.from("stores").insert({
                id: newStore.id,
                city_id: cityId,
                plan,
                status,
                pin,
                name,
                owner,
                document: documentNum,
                address,
                number,
                whatsapp,
                lat: finalLat,
                lng: finalLng
            });
        } catch (err) {
            console.warn("Falha ao salvar loja no Supabase:", err);
        }
    }

    const storeForm = document.getElementById("storeForm");
    const pinBox = document.getElementById("createdStorePinBox");
    const summaryText = document.getElementById("createdStoreSummaryText");
    const pinValEl = document.getElementById("createdStorePinValue");
    const savePinLink = document.getElementById("sendPinWhatsappLink");
    const masterBox = document.getElementById("createdStoreMasterActivationBox");
    const masterTitle = document.getElementById("createdStoreMasterTitle");
    const requestMasterLink = document.getElementById("requestMasterWhatsappLink");

    if (storeForm) storeForm.classList.add("hidden");
    if (pinBox) pinBox.classList.remove("hidden");
    if (summaryText) {
        summaryText.textContent = `${name} (${cfg.label}) — CPF/CNPJ: ${documentNum}. Guarde seu PIN para publicar ofertas.`;
    }
    if (pinValEl) pinValEl.textContent = pin;

    if (savePinLink) {
        const saveText = `OnTáBaratto — Dados da minha loja "${name}": PIN ${pin} | Plano: ${cfg.label}.`;
        savePinLink.href = buildWhatsappUrl(whatsapp, saveText);
    }

    if (cfg.requiresActivation) {
        if (masterBox) masterBox.classList.remove("hidden");
        if (masterTitle) masterTitle.textContent = `Ativação do ${cfg.label} Pendente`;
        if (requestMasterLink) {
            requestMasterLink.href = buildWhatsappUrl(SUPPORT_WHATSAPP_NUMBER, buildMerchantActivationMessage(newStore));
        }
    } else if (masterBox) {
        masterBox.classList.add("hidden");
    }

    updateAppUI();
    showToast("Loja cadastrada e PIN gerado!");
}

function continueToOfferAfterPin() {
    switchMerchantTab("offer");
    if (identifiedMerchantStore) {
        const verifyBox = document.getElementById("merchantVerifyBox");
        const card = document.getElementById("identifiedStoreCard");
        const nameDisp = document.getElementById("identifiedStoreNameDisplay");
        const metaDisp = document.getElementById("identifiedStoreMetaDisplay");
        const cfg = getPlanConfig(identifiedMerchantStore.plan);
        if (verifyBox) verifyBox.classList.add("hidden");
        if (card) card.classList.remove("hidden");
        if (nameDisp) nameDisp.textContent = identifiedMerchantStore.name;
        if (metaDisp) metaDisp.textContent = `${cfg.label} • Limite: ${cfg.maxActiveOffers} ofertas`;
        updateMerchantLimitBanner();
    }
}

function openAdminFromDrawer() {
    closeCategoryDrawer();
    const modal = document.getElementById("adminModal");
    if (modal) modal.classList.remove("hidden");
}

function closeAdminModal() {
    const modal = document.getElementById("adminModal");
    if (modal) modal.classList.add("hidden");
}

function unlockAdminPanel() {
    const pin = (document.getElementById("adminPinInput")?.value || "").trim();
    if (!pin) {
        showToast("Digite o PIN administrativo.");
        return;
    }
    const loginBox = document.getElementById("adminLoginBox");
    const unlockedBox = document.getElementById("adminUnlockedBox");
    if (loginBox) loginBox.classList.add("hidden");
    if (unlockedBox) unlockedBox.classList.remove("hidden");
    renderAdminLists();
}

function renderAdminLists() {
    const pendingSection = document.getElementById("adminPendingMasterSection");
    const pendingCount = document.getElementById("adminPendingMasterCount");
    const pendingList = document.getElementById("adminPendingMasterList");
    const storesList = document.getElementById("adminStoresList");

    const pendingStores = stores.filter((s) => isStorePendingActivation(s));
    if (pendingSection && pendingCount && pendingList) {
        pendingSection.classList.toggle("hidden", pendingStores.length === 0);
        pendingCount.textContent = String(pendingStores.length);
        pendingList.innerHTML = pendingStores
            .map((s) => {
                const cfg = getPlanConfig(s.plan);
                return `
                    <div class="rounded-xl bg-white border border-amber-200 p-2.5 flex items-center justify-between gap-2">
                        <div class="min-w-0">
                            <div class="text-xs font-extrabold text-gray-900 truncate">${s.name}</div>
                            <div class="text-[11px] text-gray-600">${cfg.label} • PIN: ${s.pin}</div>
                        </div>
                        <button type="button" onclick="activateStorePlan('${s.id}')" class="shrink-0 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">
                            Ativar
                        </button>
                    </div>
                `;
            })
            .join("");
    }

    if (storesList) {
        storesList.innerHTML = stores
            .map((s) => {
                const cfg = getPlanConfig(s.plan);
                return `
                    <div class="py-2 flex items-center justify-between gap-2">
                        <div class="min-w-0">
                            <div class="text-xs font-bold text-gray-900 truncate">${s.name}</div>
                            <div class="text-[11px] text-gray-500">${cfg.label} • PIN: ${s.pin} • Status: ${s.status}</div>
                        </div>
                        ${
                            s.status !== "active"
                                ? `<button type="button" onclick="activateStorePlan('${s.id}')" class="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-bold">Ativar</button>`
                                : `<span class="text-[11px] font-bold text-emerald-700">Ativa</span>`
                        }
                    </div>
                `;
            })
            .join("");
    }
}

function activateStorePlan(storeId) {
    const store = stores.find((s) => s.id === storeId);
    if (!store) return;
    store.status = "active";
    renderAdminLists();
    updateMerchantLimitBanner();
    updateAppUI();
    showToast(`Loja "${store.name}" ativada.`);
}

function handleAddCity(event) {
    event.preventDefault();
    const name = (document.getElementById("newCityName")?.value || "").trim();
    const lat = parseFloat(document.getElementById("newCityLat")?.value);
    const lng = parseFloat(document.getElementById("newCityLng")?.value);
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) {
        showToast("Informe nome, latitude e longitude válidos.");
        return;
    }
    const id = name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    cities.push({ id, name, lat, lng });
    activeCityId = id;
    event.target.reset();
    populateCitySelectOptions();
    recenterCity();
    updateAppUI();
    showToast(`Cidade "${name}" adicionada.`);
}

async function resetDemoData() {
    if (supabaseClient) {
        try {
            const { data: dbStores, error } = await supabaseClient.from("stores").select("*, offers(*)");
            if (!error && Array.isArray(dbStores)) {
                stores = dbStores.map((s) => ({
                    id: s.id,
                    cityId: s.city_id || "centenario-do-sul",
                    plan: s.plan || "free",
                    status: s.status || "active",
                    pin: s.pin || "0000",
                    name: s.name,
                    owner: s.owner || "",
                    document: s.document || "",
                    address: s.address || "",
                    number: s.number || "",
                    whatsapp: s.whatsapp || "",
                    lat: Number(s.lat),
                    lng: Number(s.lng),
                    offers: Array.isArray(s.offers)
                        ? s.offers.map((o) => ({
                              id: o.id,
                              product: o.product,
                              category: o.category,
                              unit: o.unit,
                              oldPrice: o.old_price,
                              price: Number(o.price),
                              validity: o.validity,
                              featured: Boolean(o.featured)
                          }))
                        : []
                }));
                updateAppUI();
                showToast("Dados sincronizados com o Supabase.");
                return;
            }
        } catch (err) {
            console.warn("Erro ao sincronizar com Supabase:", err);
        }
    }

    updateAppUI();
    showToast("Dados atualizados.");
}

function initMainMap() {
    if (typeof L === "undefined" || map) return;
    const cityObj = cities.find((c) => c.id === activeCityId) || cities[0];
    map = L.map("map", { zoomControl: false }).setView([cityObj.lat, cityObj.lng], 15);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap"
    }).addTo(map);
    markersLayer = L.layerGroup().addTo(map);
}

function bindSearchEvents() {
    const input = document.getElementById("searchInput");
    const clearBtn = document.getElementById("clearSearchBtn");
    if (!input) return;

    input.addEventListener("input", (e) => {
        searchQuery = e.target.value || "";
        if (clearBtn) clearBtn.classList.toggle("hidden", !searchQuery.trim());
        updateAppUI();
    });

    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            input.value = "";
            searchQuery = "";
            clearBtn.classList.add("hidden");
            updateAppUI();
        });
    }
}

window.addEventListener("DOMContentLoaded", () => {
    populatePlanSelectOptions();
    populateCitySelectOptions();
    populateCategorySelectOptions();
    initMainMap();
    bindSearchEvents();
    resetDemoData();
});
