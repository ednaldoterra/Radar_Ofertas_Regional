supabase_stores_js = """// supabase-stores.js — Integração de Lojas, Planos, PIN Único, Ativação e Ofertas no Supabase
// Mantém compatibilidade total com o mapa, lista, categorias, busca, autocomplete e painel de gestão.

const SUPABASE_URL = "https://dtxhxyovfmbmqhndyshs.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0eGh4eW92ZmJtbXFobmR5c2hzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUwMTA0OTMsImV4cCI6MjA5MDU4NjQ5M30.tG4t8L9T7l846e_7Q9J0w3Y2v1m5k8R4z6X9p2L7n0w";

const ADMIN_PIN = "2026";
const SUPPORT_WHATSAPP_NUMBER = "5543996215583";

const PLAN_CONFIG = {
    free: {
        id: "free",
        label: "Free (90d)",
        shortName: "Free (90d)",
        priceLabel: "Grátis",
        days: 90,
        maxOffers: 1,
        period: "day",
        canHighlight: false,
        canEditPrice: false,
        hasWhatsappButton: false,
        hasRouteButton: false,
        requiresManualActivation: false
    },
    master_1: {
        id: "master_1",
        label: "Master 1 (15 ofertas • R$ 89,90)",
        shortName: "Master 1",
        priceLabel: "R$ 89,90",
        days: 30,
        maxOffers: 15,
        period: "active",
        canHighlight: true,
        canEditPrice: true,
        hasWhatsappButton: true,
        hasRouteButton: true,
        requiresManualActivation: true
    },
    master_2: {
        id: "master_2",
        label: "Master 2 (10 ofertas • R$ 59,90)",
        shortName: "Master 2",
        priceLabel: "R$ 59,90",
        days: 30,
        maxOffers: 10,
        period: "active",
        canHighlight: true,
        canEditPrice: true,
        hasWhatsappButton: true,
        hasRouteButton: true,
        requiresManualActivation: true
    },
    basico: {
        id: "basico",
        label: "Básico (05 ofertas • R$ 39,90)",
        shortName: "Básico",
        priceLabel: "R$ 39,90",
        days: 30,
        maxOffers: 5,
        period: "active",
        canHighlight: true,
        canEditPrice: true,
        hasWhatsappButton: true,
        hasRouteButton: true,
        requiresManualActivation: true
    }
};

const CITIES = {
    centenario: {
        id: "centenario",
        name: "Centenário do Sul",
        lat: -22.8205,
        lng: -51.5922,
        zoom: 15
    }
};

const CATEGORIES = [
    { id: "todas", label: "Todas", icon: "🔥" },
    { id: "acougue", label: "Açougue", icon: "🥩" },
    { id: "mercado", label: "Mercado", icon: "🛒" },
    { id: "hortifruti", label: "Hortifruti", icon: "🥬" },
    { id: "padaria", label: "Padaria & Café", icon: "🥐" },
    { id: "lanches", label: "Lanches & Pizza", icon: "🍕" },
    { id: "marmitas", label: "Marmitas & Refeições", icon: "🍱" },
    { id: "bebidas", label: "Bebidas & Distribuidora", icon: "🍻" },
    { id: "farmacia", label: "Farmácia", icon: "💊" },
    { id: "gas_agua", label: "Gás & Água", icon: "🔥" },
    { id: "petshop", label: "Pet Shop", icon: "🐾" },
    { id: "construcao", label: "Construção & Ferragens", icon: "🧱" },
    { id: "pecas_oficina", label: "Auto Peças & Oficina", icon: "🔧" },
    { id: "moda_calcados", label: "Moda & Calçados", icon: "👟" },
    { id: "servicos_gerais", label: "Serviços Gerais", icon: "🛠️" },
    { id: "outros", label: "Outros", icon: "🏷️" }
];

const CATEGORY_EMOJI = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.icon]));

const PRODUCT_CATALOG = [
    { name: "Picanha Bovina", category: "acougue", unit: "kg" },
    { name: "Contrafilé", category: "acougue", unit: "kg" },
    { name: "Alcatra / Maminha", category: "acougue", unit: "kg" },
    { name: "Costela Bovina", category: "acougue", unit: "kg" },
    { name: "Carne Moída (Patinho / Acém)", category: "acougue", unit: "kg" },
    { name: "Frango Inteiro Resfriado", category: "acougue", unit: "kg" },
    { name: "Filé de Peito de Frango", category: "acougue", unit: "kg" },
    { name: "Coxa e Sobrecoxa", category: "acougue", unit: "kg" },
    { name: "Linguiça Toscana / Churrasco", category: "acougue", unit: "kg" },
    { name: "Arroz Branco 5kg", category: "mercado", unit: "pct" },
    { name: "Feijão Carioca 1kg", category: "mercado", unit: "pct" },
    { name: "Óleo de Soja 900ml", category: "mercado", unit: "un" },
    { name: "Açúcar Cristal 5kg", category: "mercado", unit: "pct" },
    { name: "Café Torrado e Moído 500g", category: "mercado", unit: "pct" },
    { name: "Leite Integral 1L", category: "mercado", unit: "L" },
    { name: "Macarrão Espaguete 500g", category: "mercado", unit: "pct" },
    { name: "Molho de Tomate Sachê", category: "mercado", unit: "un" },
    { name: "Sabão em Pó 1,6kg", category: "mercado", unit: "cx" },
    { name: "Papel Higiênico (12 rolos)", category: "mercado", unit: "pct" },
    { name: "Detergente Líquido 500ml", category: "mercado", unit: "un" },
    { name: "Tomate Italiano", category: "hortifruti", unit: "kg" },
    { name: "Batata Lavada", category: "hortifruti", unit: "kg" },
    { name: "Cebola", category: "hortifruti", unit: "kg" },
    { name: "Banana Nanica / Prata", category: "hortifruti", unit: "kg" },
    { name: "Maçã Gala / Fuji", category: "hortifruti", unit: "kg" },
    { name: "Laranja Pera", category: "hortifruti", unit: "kg" },
    { name: "Ovos Brancos (Dúzia)", category: "hortifruti", unit: "dz" },
    { name: "Pão Francês", category: "padaria", unit: "kg" },
    { name: "Bolo Caseiro", category: "padaria", unit: "un" },
    { name: "Salgados Assados / Fritos", category: "padaria", unit: "cx" },
    { name: "Pizza Grande Tradicional", category: "lanches", unit: "un" },
    { name: "X-Salada / Hambúrguer Artesanal", category: "lanches", unit: "un" },
    { name: "Marmitex Executiva", category: "marmitas", unit: "un" },
    { name: "Cerveja Lata 350ml (Fardo/Caixa)", category: "bebidas", unit: "cx" },
    { name: "Refrigerante 2L", category: "bebidas", unit: "un" },
    { name: "Água Mineral 20L (Galão)", category: "gas_agua", unit: "un" },
    { name: "Botijão de Gás P13", category: "gas_agua", unit: "un" },
    { name: "Ração Cães / Gatos", category: "petshop", unit: "kg" },
    { name: "Cimento 50kg", category: "construcao", unit: "un" },
    { name: "Troca de Óleo + Filtro", category: "pecas_oficina", unit: "serv" }
];

const INITIAL_DEMO_STORES = [
    {
        id: "store_demo_1",
        cityId: "centenario",
        name: "Mercado & Açougue Boa Vista",
        owner: "Carlos Silva",
        document: "12345678000190",
        pin: "4821",
        address: "Av. Vanderlei Antunes de Moraes, 540",
        whatsapp: "5543999001122",
        lat: -22.8208,
        lng: -51.5926,
        plan: "master_2",
        status: "active",
        planStartedAt: new Date().toISOString(),
        planExpiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
        offers: [
            {
                id: "off_demo_1",
                category: "acougue",
                product: "Contrafilé Bovino",
                unit: "kg",
                oldPrice: 46.9,
                price: 37.9,
                validity: "Só hoje!",
                featured: true,
                createdAt: new Date().toISOString()
            },
            {
                id: "off_demo_2",
                category: "mercado",
                product: "Arroz Branco 5kg",
                unit: "pct",
                oldPrice: 27.9,
                price: 22.4,
                validity: "Enquanto durar o estoque",
                featured: false,
                createdAt: new Date().toISOString()
            }
        ]
    }
];

const STORAGE_KEY_STORES = "ontabaratto_stores_v1";
const STORAGE_KEY_CITIES = "ontabaratto_cities_v1";
const STORAGE_KEY_SESSION_PIN = "ontabaratto_session_pin_v1";

let supabaseClient = null;
let supabaseReady = false;
let stores = [];
let customCities = {};
let currentCityId = "centenario";
let activeCategory = "todas";
let searchQuery = "";
let viewMode = "map";
let selectedStoreId = null;

let map = null;
let markersLayer = null;
let pickerMap = null;
let pickerMarker = null;
let lastCreatedStoreInfo = null;
let adminUnlocked = false;
let toastTimeout = null;

function initSupabase() {
    try {
        if (window.supabase && typeof window.supabase.createClient === "function") {
            supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            supabaseReady = true;
        }
    } catch (err) {
        console.warn("Supabase indisponível, usando armazenamento local:", err);
        supabaseReady = false;
    }
}

function normalizeDigits(val) {
    return String(val || "").replace(/\D+/g, "");
}

function formatBRL(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return "R$ 0,00";
    return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function generateUniqueStorePin() {
    const existingPins = new Set(stores.map((s) => String(s.pin || "")));
    let pin = "";
    let attempts = 0;
    do {
        pin = String(Math.floor(1000 + Math.random() * 9000));
        attempts += 1;
    } while (existingPins.has(pin) && attempts < 200);
    return pin;
}

function getPlanConfig(planId) {
    return PLAN_CONFIG[planId] || PLAN_CONFIG.free;
}

function isPlanExpired(store) {
    if (!store || !store.planExpiresAt) return false;
    const exp = new Date(store.planExpiresAt).getTime();
    return Number.isFinite(exp) && Date.now() > exp;
}

function isStorePendingActivation(store) {
    if (!store) return false;
    const plan = getPlanConfig(store.plan);
    return plan.requiresManualActivation && store.status !== "active";
}

function hasPaidPlan(store) {
    if (!store) return false;
    const plan = getPlanConfig(store.plan);
    return plan.id !== "free" && store.status === "active" && !isPlanExpired(store);
}

function isStoreHighlighted(store, offer) {
    if (!store) return false;
    if (!hasPaidPlan(store)) return false;
    return Boolean(offer && offer.featured) || store.plan === "master_1" || store.plan === "master_2";
}

function getAllCities() {
    return { ...CITIES, ...customCities };
}

function getCurrentCity() {
    const all = getAllCities();
    return all[currentCityId] || CITIES.centenario;
}

function showToast(message) {
    const toast = document.getElementById("toastNotification");
    const msgEl = document.getElementById("toastMessage");
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    toast.classList.remove("opacity-0", "pointer-events-none");
    toast.classList.add("opacity-100");

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove("opacity-100");
        toast.classList.add("opacity-0", "pointer-events-none");
    }, 3200);
}

function saveLocalState() {
    try {
        localStorage.setItem(STORAGE_KEY_STORES, JSON.stringify(stores));
        localStorage.setItem(STORAGE_KEY_CITIES, JSON.stringify(customCities));
    } catch (err) {
        console.warn("Erro ao salvar localStorage:", err);
    }
}

function loadLocalState() {
    try {
        const rawStores = localStorage.getItem(STORAGE_KEY_STORES);
        if (rawStores) {
            const parsed = JSON.parse(rawStores);
            if (Array.isArray(parsed) && parsed.length > 0) {
                stores = parsed;
            }
        }
        const rawCities = localStorage.getItem(STORAGE_KEY_CITIES);
        if (rawCities) {
            const parsedCities = JSON.parse(rawCities);
            if (parsedCities && typeof parsedCities === "object") {
                customCities = parsedCities;
            }
        }
    } catch (err) {
        console.warn("Erro ao carregar localStorage:", err);
    }

    if (!Array.isArray(stores) || stores.length === 0) {
        stores = JSON.parse(JSON.stringify(INITIAL_DEMO_STORES));
    }
}

function mapRowToStore(row) {
    return {
        id: String(row.id),
        cityId: row.city_id || "centenario",
        name: row.name || "Comércio Local",
        owner: row.owner || "",
        document: normalizeDigits(row.document || ""),
        pin: String(row.pin || ""),
        address: row.address || "",
        whatsapp: normalizeDigits(row.whatsapp || ""),
        lat: Number(row.lat) || CITIES.centenario.lat,
        lng: Number(row.lng) || CITIES.centenario.lng,
        plan: row.plan || "free",
        status: row.status || "active",
        planStartedAt: row.plan_started_at || row.created_at || new Date().toISOString(),
        planExpiresAt: row.plan_expires_at || null,
        offers: Array.isArray(row.offers) ? row.offers : []
    };
}

function mapStoreToRow(store) {
    return {
        id: store.id,
        city_id: store.cityId || "centenario",
        name: store.name,
        owner: store.owner || "",
        document: normalizeDigits(store.document || ""),
        pin: String(store.pin || ""),
        address: store.address || "",
        whatsapp: normalizeDigits(store.whatsapp || ""),
        lat: Number(store.lat),
        lng: Number(store.lng),
        plan: store.plan || "free",
        status: store.status || "active",
        plan_started_at: store.planStartedAt || new Date().toISOString(),
        plan_expires_at: store.planExpiresAt || null,
        offers: Array.isArray(store.offers) ? store.offers : []
    };
}

async function syncFromSupabase(showFeedback = false) {
    if (!supabaseReady || !supabaseClient) {
        if (showFeedback) showToast("Dados locais sincronizados.");
        return;
    }

    try {
        const [storesRes, citiesRes] = await Promise.all([
            supabaseClient.from("stores").select("*"),
            supabaseClient.from("cities").select("*")
        ]);

        if (!storesRes.error && Array.isArray(storesRes.data)) {
            if (storesRes.data.length > 0) {
                stores = storesRes.data.map(mapRowToStore);
            }
        }

        if (!citiesRes.error && Array.isArray(citiesRes.data)) {
            const nextCities = {};
            citiesRes.data.forEach((c) => {
                if (c && c.id && c.name) {
                    nextCities[c.id] = {
                        id: c.id,
                        name: c.name,
                        lat: Number(c.lat) || CITIES.centenario.lat,
                        lng: Number(c.lng) || CITIES.centenario.lng,
                        zoom: Number(c.zoom) || 15
                    };
                }
            });
            customCities = nextCities;
        }

        saveLocalState();
        updateAppUI();
        if (showFeedback) showToast("Ofertas atualizadas!");
    } catch (err) {
        console.warn("Falha ao sincronizar com Supabase:", err);
        if (showFeedback) showToast("Sincronização local concluída.");
    }
}

async function upsertStoreToSupabase(store) {
    saveLocalState();
    if (!supabaseReady || !supabaseClient) return;
    try {
        const row = mapStoreToRow(store);
        await supabaseClient.from("stores").upsert(row, { onConflict: "id" });
    } catch (err) {
        console.warn("Erro ao salvar loja no Supabase:", err);
    }
}

async function deleteStoreFromSupabase(storeId) {
    saveLocalState();
    if (!supabaseReady || !supabaseClient) return;
    try {
        await supabaseClient.from("stores").delete().eq("id", storeId);
    } catch (err) {
        console.warn("Erro ao excluir loja no Supabase:", err);
    }
}

function resetDemoData() {
    syncFromSupabase(true);
}

function initMainMap() {
    const city = getCurrentCity();
    map = L.map("map", {
        zoomControl: false,
        attributionControl: false
    }).setView([city.lat, city.lng], city.zoom);

    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        maxZoom: 19
    }).addTo(map);

    markersLayer = L.layerGroup().addTo(map);

    map.on("click", () => {
        closeBottomSheet();
    });
}

function recenterCity() {
    const city = getCurrentCity();
    if (map) {
        map.setView([city.lat, city.lng], city.zoom, { animate: true });
    }
}

function getFilteredStores() {
    const query = (searchQuery || "").trim().toLowerCase();

    return stores
        .filter((store) => {
            if (store.cityId !== currentCityId) return false;
            if (isStorePendingActivation(store)) return false;
            return true;
        })
        .map((store) => {
            const offers = Array.isArray(store.offers) ? store.offers : [];
            const matchingOffers = offers.filter((offer) => {
                const catOk = activeCategory === "todas" || offer.category === activeCategory;
                if (!catOk) return false;
                if (!query) return true;

                const hay = [
                    offer.product || "",
                    offer.category || "",
                    offer.validity || "",
                    store.name || "",
                    store.address || ""
                ]
                    .join(" ")
                    .toLowerCase();

                return hay.includes(query);
            });

            return {
                ...store,
                filteredOffers: matchingOffers
            };
        })
        .filter((store) => store.filteredOffers.length > 0);
}

function renderMapMarkers(filteredStores) {
    if (!map || !markersLayer) return;
    markersLayer.clearLayers();

    filteredStores.forEach((store) => {
        const sortedOffers = [...store.filteredOffers].sort((a, b) => a.price - b.price);
        const bestOffer = sortedOffers[0];
        if (!bestOffer) return;

        const emoji = CATEGORY_EMOJI[bestOffer.category] || "🏷️";
        const highlighted = isStoreHighlighted(store, bestOffer);
        const isSelected = selectedStoreId === store.id;
        const priceLabel = formatBRL(bestOffer.price);
        const extraCount = sortedOffers.length > 1 ? ` +${sortedOffers.length - 1}` : "";

        const html = `
            <div class="offer-pin ${highlighted ? "featured" : ""} ${isSelected ? "active" : ""}">
                <span style="font-size:18px;line-height:1;">${emoji}</span>
                <div style="display:flex;flex-direction:column;line-height:1.15;text-align:left;">
                    <span style="font-size:12px;font-weight:900;color:#065f46;">${priceLabel}<span style="font-size:10px;color:#047857;">/${bestOffer.unit || "un"}${extraCount}</span></span>
                    <span style="font-size:10px;font-weight:700;color:#374151;max-width:110px;overflow:hidden;text-overflow:ellipsis;">${store.name}</span>
                </div>
            </div>
        `;

        const icon = L.divIcon({
            html,
            className: "custom-pin-wrapper",
            iconSize: [0, 0],
            iconAnchor: [0, 0]
        });

        const marker = L.marker([store.lat, store.lng], { icon });
        marker.on("click", (e) => {
            if (e && e.originalEvent) e.originalEvent.stopPropagation();
            openStoreBottomSheet(store.id);
        });
        marker.addTo(markersLayer);
    });
}

function renderListView(filteredStores) {
    const container = document.getElementById("listViewCards");
    const titleEl = document.getElementById("listViewTitle");
    if (!container) return;

    const city = getCurrentCity();
    if (titleEl) {
        titleEl.textContent = `Ofertas em ${city.name}`;
    }

    const cards = [];
    filteredStores.forEach((store) => {
        store.filteredOffers.forEach((offer) => {
            cards.push({ store, offer });
        });
    });

    cards.sort((a, b) => {
        const ha = isStoreHighlighted(a.store, a.offer);
        const hb = isStoreHighlighted(b.store, b.offer);
        if (ha !== hb) return ha ? -1 : 1;
        return a.offer.price - b.offer.price;
    });

    if (cards.length === 0) {
        container.innerHTML = `
            <div class="col-span-full rounded-3xl bg-[#1b1f29] border border-white/10 p-8 text-center space-y-2">
                <div class="text-4xl">🛒</div>
                <div class="text-base font-extrabold text-white">Nenhuma oferta encontrada</div>
                <p class="text-xs text-gray-400">Altere a categoria ou o termo de busca.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = cards
        .map(({ store, offer }) => {
            const emoji = CATEGORY_EMOJI[offer.category] || "🏷️";
            const paid = hasPaidPlan(store);
            const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`;
            const whatsappUrl =
                paid && store.whatsapp
                    ? `https://wa.me/${normalizeDigits(store.whatsapp)}?text=${encodeURIComponent(
                          `Olá! Vi a oferta de ${offer.product} (${formatBRL(offer.price)}) no OnTáBaratto.`
                      )}`
                    : "";

            return `
                <div class="rounded-3xl bg-[#1b1f29] border border-white/10 p-4 flex flex-col justify-between gap-3 shadow-lg">
                    <div class="space-y-2">
                        <div class="flex items-start justify-between gap-2">
                            <span class="text-2xl">${emoji}</span>
                            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300">${offer.validity || "Hoje"}</span>
                        </div>
                        <div class="text-base font-extrabold text-white leading-snug">${offer.product}</div>
                        <div class="text-xs text-gray-400"><i class="fa-solid fa-store mr-1 text-amber-400"></i>${store.name}</div>
                        <div class="flex items-baseline gap-2 pt-1">
                            <span class="text-xl font-black text-emerald-400">${formatBRL(offer.price)}</span>
                            <span class="text-xs text-gray-400">/ ${offer.unit || "un"}</span>
                            ${offer.oldPrice ? `<span class="text-xs text-gray-500 line-through">${formatBRL(offer.oldPrice)}</span>` : ""}
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                        <button
                            type="button"
                            onclick="openStoreFromShowcase('${store.id}')"
                            class="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs transition"
                        >
                            Ver no Mapa
                        </button>
                        ${
                            paid && whatsappUrl
                                ? `<a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs text-center transition">WhatsApp</a>`
                                : paid
                                ? `<a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs text-center transition">Rota</a>`
                                : `<button type="button" onclick="openStoreFromShowcase('${store.id}')" class="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-gray-200 font-bold text-xs transition">Detalhes</button>`
                        }
                    </div>
                </div>
            `;
        })
        .join("");
}

function openStoreBottomSheet(storeId) {
    const store = stores.find((s) => String(s.id) === String(storeId));
    if (!store) return;

    selectedStoreId = store.id;
    const sheet = document.getElementById("storeBottomSheet");
    const headerEl = document.getElementById("sheetStoreHeader");
    const carouselEl = document.getElementById("sheetOffersCarousel");
    const actionsEl = document.getElementById("sheetActionButtons");

    const paid = hasPaidPlan(store);
    const planCfg = getPlanConfig(store.plan);

    if (headerEl) {
        headerEl.innerHTML = `
            <div class="flex items-center gap-2 flex-wrap">
                <h3 class="text-lg font-extrabold text-gray-900">${store.name}</h3>
                <span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full ${paid ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-700"}">${planCfg.shortName}</span>
            </div>
            <p class="text-xs text-gray-500 mt-0.5"><i class="fa-solid fa-location-dot mr-1 text-emerald-600"></i>${store.address || "Endereço local"}</p>
        `;
    }

    const offersList = Array.isArray(store.offers) ? store.offers : [];
    if (carouselEl) {
        carouselEl.innerHTML = offersList
            .map((offer) => {
                const emoji = CATEGORY_EMOJI[offer.category] || "🏷️";
                return `
                    <div class="min-w-[210px] rounded-2xl border border-gray-200 bg-gray-50 p-3 shrink-0 space-y-1.5">
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-xl">${emoji}</span>
                            <span class="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">${offer.validity || "Hoje"}</span>
                        </div>
                        <div class="text-sm font-extrabold text-gray-900 truncate">${offer.product}</div>
                        <div class="flex items-baseline gap-1.5">
                            <span class="text-lg font-black text-emerald-700">${formatBRL(offer.price)}</span>
                            <span class="text-xs text-gray-500">/ ${offer.unit || "un"}</span>
                            ${offer.oldPrice ? `<span class="text-xs text-gray-400 line-through">${formatBRL(offer.oldPrice)}</span>` : ""}
                        </div>
                    </div>
                `;
            })
            .join("");
    }

    if (actionsEl) {
        const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`;
        const firstOffer = offersList[0];
        const waUrl =
            paid && store.whatsapp
                ? `https://wa.me/${normalizeDigits(store.whatsapp)}?text=${encodeURIComponent(
                      `Olá! Vi ${store.name} no OnTáBaratto${firstOffer ? ` com ${firstOffer.product} por ${formatBRL(firstOffer.price)}` : ""}.`
                  )}`
                : "";

        actionsEl.innerHTML = `
            <div class="grid grid-cols-2 gap-2.5">
                <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="py-3 px-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition">
                    <i class="fa-solid fa-route"></i>
                    <span>Traçar Rota</span>
                </a>
                ${
                    paid && waUrl
                        ? `<a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition"><i class="fa-brands fa-whatsapp text-sm"></i><span>Chamar no WhatsApp</span></a>`
                        : `<button type="button" onclick="openMerchantModal('offer')" class="py-3 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-xs font-extrabold transition">Publicar Oferta</button>`
                }
            </div>
        `;
    }

    if (sheet) {
        sheet.classList.remove("closed");
        sheet.classList.add("open");
    }
    renderMapMarkers(getFilteredStores());
}

function closeBottomSheet() {
    const sheet = document.getElementById("storeBottomSheet");
    selectedStoreId = null;
    if (sheet) {
        sheet.classList.remove("open");
        sheet.classList.add("closed");
    }
}

function renderCategoryBarAndDrawer() {
    const topBar = document.getElementById("topCategoryBar");
    const drawerList = document.getElementById("drawerCategoriesList");
    const formCatSelect = document.getElementById("formCategory");

    if (topBar) {
        topBar.innerHTML = CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return `
                <button
                    type="button"
                    onclick="selectCategory('${cat.id}')"
                    class="shrink-0 px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-sm border transition ${
                        active
                            ? "bg-orange-600 text-white border-orange-500"
                            : "bg-white/95 text-gray-800 border-gray-200 hover:bg-gray-50"
                    }"
                >
                    <span>${cat.icon}</span>
                    <span>${cat.label}</span>
                </button>
            `;
        }).join("");
    }

    if (drawerList) {
        drawerList.innerHTML = CATEGORIES.filter((c) => c.id !== "todas")
            .map((cat) => {
                const active = activeCategory === cat.id;
                return `
                    <button
                        type="button"
                        onclick="selectCategoryFromDrawer('${cat.id}')"
                        class="w-full py-2.5 px-3 rounded-xl text-left text-sm font-bold flex items-center justify-between transition ${
                            active ? "bg-orange-50 text-orange-700 border border-orange-200" : "text-gray-700 hover:bg-gray-100"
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

    if (formCatSelect) {
        const currentVal = formCatSelect.value;
        formCatSelect.innerHTML = CATEGORIES.filter((c) => c.id !== "todas")
            .map((c) => `<option value="${c.id}">${c.icon} ${c.label}</option>`)
            .join("");
        if (currentVal) formCatSelect.value = currentVal;
    }
}

function selectCategory(catId) {
    activeCategory = catId || "todas";
    updateAppUI();
}

function selectCategoryFromDrawer(catId) {
    activeCategory = catId || "todas";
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

function renderCityTabs() {
    const container = document.getElementById("cityTabsContainer");
    const citySelect = document.getElementById("newStoreCity");
    const allCities = Object.values(getAllCities());

    if (citySelect) {
        citySelect.innerHTML = allCities
            .map((c) => `<option value="${c.id}" ${c.id === currentCityId ? "selected" : ""}>${c.name}</option>`)
            .join("");
    }

    if (!container) return;
    if (allCities.length <= 1) {
        container.classList.add("hidden");
        return;
    }

    container.classList.remove("hidden");
    container.classList.add("flex");
    container.innerHTML = allCities
        .map((c) => {
            const active = c.id === currentCityId;
            return `
                <button
                    type="button"
                    onclick="selectCity('${c.id}')"
                    class="shrink-0 px-3 py-1 rounded-full text-xs font-extrabold transition ${
                        active ? "bg-gray-900 text-white" : "bg-white/90 text-gray-700 border border-gray-200"
                    }"
                >
                    ${c.name}
                </button>
            `;
        })
        .join("");
}

function selectCity(cityId) {
    const all = getAllCities();
    if (!all[cityId]) return;
    currentCityId = cityId;
    const city = all[cityId];
    if (map) {
        map.setView([city.lat, city.lng], city.zoom || 15, { animate: true });
    }
    updateAppUI();
}

function updateAppUI() {
    renderCityTabs();
    renderCategoryBarAndDrawer();

    const filteredStores = getFilteredStores();
    let totalOffersCount = 0;
    filteredStores.forEach((s) => {
        totalOffersCount += (s.filteredOffers || []).length;
    });

    const badge = document.getElementById("totalOffersBadge");
    if (badge) badge.textContent = String(totalOffersCount);

    renderMapMarkers(filteredStores);
    renderListView(filteredStores);
}

function handleProductInput(query) {
    const dropdown = document.getElementById("productSuggestionsDropdown");
    if (!dropdown) return;

    const q = String(query || "").trim().toLowerCase();
    const catSelect = document.getElementById("formCategory");
    const selectedCat = catSelect ? catSelect.value : "";

    const matches = PRODUCT_CATALOG.filter((item) => {
        if (!q) return !selectedCat || item.category === selectedCat;
        return item.name.toLowerCase().includes(q);
    }).slice(0, 8);

    if (matches.length === 0) {
        dropdown.classList.add("hidden");
        return;
    }

    dropdown.innerHTML = matches
        .map(
            (m) => `
            <button
                type="button"
                onclick="applyProductSuggestion('${m.name.replace(/'/g, "\\'")}', '${m.category}', '${m.unit}')"
                class="w-full px-3.5 py-2.5 text-left hover:bg-emerald-50 flex items-center justify-between gap-2 transition"
            >
                <span class="font-bold text-gray-900 text-xs sm:text-sm">${m.name}</span>
                <span class="text-[11px] font-semibold text-gray-500">${(CATEGORY_EMOJI[m.category] || "")} / ${m.unit}</span>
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

function applyProductSuggestion(name, category, unit) {
    const prodInput = document.getElementById("formProduct");
    const catSelect = document.getElementById("formCategory");
    const unitSelect = document.getElementById("formUnit");
    const dropdown = document.getElementById("productSuggestionsDropdown");

    if (prodInput) prodInput.value = name;
    if (catSelect && category) catSelect.value = category;
    if (unitSelect && unit) unitSelect.value = unit;
    if (dropdown) dropdown.classList.add("hidden");
}

function buildSupportActivationUrl(storeLike) {
    const name = (storeLike && storeLike.name) || "Minha Loja";
    const doc = normalizeDigits(storeLike && storeLike.document) || "";
    const pin = (storeLike && storeLike.pin) || "";
    const planCfg = getPlanConfig(storeLike && storeLike.plan);
    const text = `Olá! Solicito a ativação do plano *${planCfg.label}* no *OnTáBaratto*.\n• Loja: ${name}\n• CPF/CNPJ: ${doc}\n• PIN da Loja: ${pin}\nSeguirei enviando o comprovante de pagamento.`;
    return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function requestMasterPlanFromSupport(planId) {
    const planCfg = getPlanConfig(planId);
    const identifiedId = document.getElementById("identifiedStoreId")?.value;
    const store = stores.find((s) => s.id === identifiedId) || lastCreatedStoreInfo || {
        name: "Loja interessada",
        document: "",
        pin: "",
        plan: planCfg.id
    };

    const url = buildSupportActivationUrl({ ...store, plan: planCfg.id });
    window.open(url, "_blank", "noopener,noreferrer");
}

function updateMerchantPlanUI(store) {
    const limitText = document.getElementById("storeLimitText");
    const pendingBtn = document.getElementById("pendingActivationWhatsappBtn");
    const freeNotice = document.getElementById("freePlanNoEditNotice");
    const submitBtn = document.getElementById("publishOfferSubmitBtn");
    const featuredCheckbox = document.getElementById("formFeatured");

    if (!store) {
        if (limitText) {
            limitText.textContent = "Informe o CPF/CNPJ e o PIN da sua loja acima para liberar a publicação.";
        }
        if (pendingBtn) pendingBtn.classList.add("hidden");
        if (freeNotice) freeNotice.classList.add("hidden");
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.classList.remove("opacity-50", "cursor-not-allowed");
        }
        return;
    }

    const planCfg = getPlanConfig(store.plan);

    if (featuredCheckbox) {
        featuredCheckbox.disabled = !planCfg.canHighlight;
        if (!planCfg.canHighlight) featuredCheckbox.checked = false;
    }

    if (freeNotice) {
        freeNotice.classList.toggle("hidden", planCfg.id !== "free");
    }

    if (isStorePendingActivation(store)) {
        if (limitText) {
            limitText.innerHTML = `<strong class="text-amber-900">Ativação pendente (${planCfg.label}):</strong> envie a solicitação no WhatsApp do suporte e o comprovante para liberar suas ofertas.`;
        }
        if (pendingBtn) {
            pendingBtn.href = buildSupportActivationUrl(store);
            pendingBtn.classList.remove("hidden");
            pendingBtn.classList.add("flex");
        }
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.classList.add("opacity-50", "cursor-not-allowed");
        }
        return;
    }

    if (pendingBtn) {
        pendingBtn.classList.add("hidden");
        pendingBtn.classList.remove("flex");
    }

    const offers = Array.isArray(store.offers) ? store.offers : [];
    const todayStr = new Date().toISOString().slice(0, 10);

    let usedCount = 0;
    if (planCfg.period === "day") {
        usedCount = offers.filter((o) => String(o.createdAt || "").slice(0, 10) === todayStr).length;
    } else {
        usedCount = offers.length;
    }

    const reachedLimit = usedCount >= planCfg.maxOffers;
    if (limitText) {
        const periodLabel = planCfg.period === "day" ? "hoje" : "ativas";
        limitText.innerHTML = `Plano <strong>${planCfg.label}</strong>: <strong>${usedCount}/${planCfg.maxOffers}</strong> ofertas ${periodLabel}.`;
    }

    if (submitBtn) {
        submitBtn.disabled = reachedLimit;
        submitBtn.classList.toggle("opacity-50", reachedLimit);
        submitBtn.classList.toggle("cursor-not-allowed", reachedLimit);
    }
}

function setIdentifiedStore(store) {
    const hiddenId = document.getElementById("identifiedStoreId");
    const verifyBox = document.getElementById("merchantVerifyBox");
    const card = document.getElementById("identifiedStoreCard");
    const nameEl = document.getElementById("identifiedStoreNameDisplay");
    const metaEl = document.getElementById("identifiedStoreMetaDisplay");

    if (!store) {
        if (hiddenId) hiddenId.value = "";
        if (verifyBox) verifyBox.classList.remove("hidden");
        if (card) card.classList.add("hidden");
        updateMerchantPlanUI(null);
        return;
    }

    if (hiddenId) hiddenId.value = store.id;
    if (verifyBox) verifyBox.classList.add("hidden");
    if (card) card.classList.remove("hidden");
    if (nameEl) nameEl.textContent = store.name;
    if (metaEl) {
        const planCfg = getPlanConfig(store.plan);
        metaEl.textContent = `${planCfg.label} • ${store.address || "Centenário do Sul"}`;
    }

    try {
        sessionStorage.setItem(STORAGE_KEY_SESSION_PIN, JSON.stringify({ storeId: store.id, pin: store.pin }));
    } catch (_) {}

    updateMerchantPlanUI(store);
}

function clearIdentifiedMerchant() {
    try {
        sessionStorage.removeItem(STORAGE_KEY_SESSION_PIN);
    } catch (_) {}
    setIdentifiedStore(null);
}

function identifyMerchantStoreByDoc() {
    const docInput = document.getElementById("merchantDocLookupInput");
    const pinInput = document.getElementById("merchantPinLookupInput");
    const docDigits = normalizeDigits(docInput && docInput.value);
    const pinVal = String((pinInput && pinInput.value) || "").trim();

    if (!docDigits || docDigits.length < 11) {
        showToast("Digite um CPF (11 dígitos) ou CNPJ (14 dígitos).");
        return;
    }
    if (!pinVal || pinVal.length < 4) {
        showToast("Digite o PIN de 4 dígitos da sua loja.");
        return;
    }

    const found = stores.find(
        (s) => normalizeDigits(s.document) === docDigits && String(s.pin || "").trim() === pinVal
    );

    if (!found) {
        showToast("CPF/CNPJ ou PIN não conferem.");
        return;
    }

    setIdentifiedStore(found);
    showToast(`Loja ${found.name} autenticada!`);
}

function switchMerchantTab(tabName) {
    const titleEl = document.getElementById("merchantModalTitle");
    const tabOfferBtn = document.getElementById("tabOfferBtn");
    const tabStoreBtn = document.getElementById("tabStoreBtn");
    const tabSupportBtn = document.getElementById("tabSupportBtn");

    const offerForm = document.getElementById("offerForm");
    const storeForm = document.getElementById("storeForm");
    const createdPinBox = document.getElementById("createdStorePinBox");
    const supportBox = document.getElementById("supportTabBox");

    const activeClasses = ["bg-white", "text-emerald-700", "shadow-sm", "font-extrabold"];
    const inactiveClasses = ["text-gray-600", "hover:text-gray-900", "font-bold"];

    [tabOfferBtn, tabStoreBtn, tabSupportBtn].forEach((btn) => {
        if (!btn) return;
        btn.classList.remove(...activeClasses);
        btn.classList.add(...inactiveClasses);
    });

    if (offerForm) offerForm.classList.add("hidden");
    if (storeForm) storeForm.classList.add("hidden");
    if (createdPinBox) createdPinBox.classList.add("hidden");
    if (supportBox) supportBox.classList.add("hidden");

    if (tabName === "store") {
        if (titleEl) titleEl.textContent = "Cadastrar Loja no Mapa";
        if (tabStoreBtn) {
            tabStoreBtn.classList.remove(...inactiveClasses);
            tabStoreBtn.classList.add(...activeClasses);
        }
        if (storeForm) storeForm.classList.remove("hidden");
        setTimeout(() => initPickerMap(), 120);
        return;
    }

    if (tabName === "support") {
        if (titleEl) titleEl.textContent = "Suporte & Planos";
        if (tabSupportBtn) {
            tabSupportBtn.classList.remove(...inactiveClasses);
            tabSupportBtn.classList.add(...activeClasses);
        }
        if (supportBox) supportBox.classList.remove("hidden");
        return;
    }

    if (titleEl) titleEl.textContent = "Publicar Oferta no Mapa";
    if (tabOfferBtn) {
        tabOfferBtn.classList.remove(...inactiveClasses);
        tabOfferBtn.classList.add(...activeClasses);
    }
    if (offerForm) offerForm.classList.remove("hidden");
}

function openMerchantModal(initialTab = "offer") {
    const modal = document.getElementById("merchantModal");
    renderCategoryBarAndDrawer();
    renderCityTabs();

    try {
        const savedSession = JSON.parse(sessionStorage.getItem(STORAGE_KEY_SESSION_PIN) || "null");
        if (savedSession && savedSession.storeId) {
            const matched = stores.find(
                (s) => s.id === savedSession.storeId && String(s.pin) === String(savedSession.pin)
            );
            if (matched) setIdentifiedStore(matched);
        }
    } catch (_) {}

    if (modal) modal.classList.remove("hidden");
    switchMerchantTab(initialTab);
}

function closeMerchantModal() {
    const modal = document.getElementById("merchantModal");
    const dropdown = document.getElementById("productSuggestionsDropdown");
    if (dropdown) dropdown.classList.add("hidden");
    if (modal) modal.classList.add("hidden");
}

function initPickerMap() {
    const container = document.getElementById("pickerMap");
    if (!container || typeof L === "undefined") return;

    const citySelect = document.getElementById("newStoreCity");
    const city = getAllCities()[(citySelect && citySelect.value) || currentCityId] || getCurrentCity();

    const latInput = document.getElementById("newStoreLat");
    const lngInput = document.getElementById("newStoreLng");

    const curLat = parseFloat(latInput && latInput.value);
    const curLng = parseFloat(lngInput && lngInput.value);
    const startLat = Number.isFinite(curLat) ? curLat : city.lat;
    const startLng = Number.isFinite(curLng) ? curLng : city.lng;

    if (!pickerMap) {
        pickerMap = L.map("pickerMap", {
            zoomControl: true,
            attributionControl: false
        }).setView([startLat, startLng], 16);

        L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
            maxZoom: 19
        }).addTo(pickerMap);

        pickerMarker = L.marker([startLat, startLng], { draggable: true }).addTo(pickerMap);

        const syncCoords = (latlng) => {
            if (latInput) latInput.value = Number(latlng.lat).toFixed(6);
            if (lngInput) lngInput.value = Number(latlng.lng).toFixed(6);
        };

        syncCoords({ lat: startLat, lng: startLng });

        pickerMarker.on("dragend", () => {
            syncCoords(pickerMarker.getLatLng());
        });

        pickerMap.on("click", (e) => {
            pickerMarker.setLatLng(e.latlng);
            syncCoords(e.latlng);
        });
    } else {
        pickerMap.setView([startLat, startLng], 16);
        if (pickerMarker) pickerMarker.setLatLng([startLat, startLng]);
        if (latInput) latInput.value = Number(startLat).toFixed(6);
        if (lngInput) lngInput.value = Number(startLng).toFixed(6);
        pickerMap.invalidateSize();
    }
}

function centerPickerOnSelectedCity() {
    const citySelect = document.getElementById("newStoreCity");
    const city = getAllCities()[(citySelect && citySelect.value) || currentCityId] || getCurrentCity();
    if (pickerMap && pickerMarker) {
        pickerMap.setView([city.lat, city.lng], 15);
        pickerMarker.setLatLng([city.lat, city.lng]);
    }
    const latInput = document.getElementById("newStoreLat");
    const lngInput = document.getElementById("newStoreLng");
    if (latInput) latInput.value = Number(city.lat).toFixed(6);
    if (lngInput) lngInput.value = Number(city.lng).toFixed(6);
}

function useGpsInPicker() {
    if (!navigator.geolocation) {
        showToast("GPS não disponível neste dispositivo.");
        return;
    }
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude } = pos.coords;
            if (pickerMap && pickerMarker) {
                pickerMap.setView([latitude, longitude], 17);
                pickerMarker.setLatLng([latitude, longitude]);
            }
            const latInput = document.getElementById("newStoreLat");
            const lngInput = document.getElementById("newStoreLng");
            if (latInput) latInput.value = Number(latitude).toFixed(6);
            if (lngInput) lngInput.value = Number(longitude).toFixed(6);
            showToast("Localização GPS aplicada!");
        },
        () => {
            showToast("Não foi possível obter sua localização GPS.");
        }
    );
}

async function geocodeStoreAddress(silent = false) {
    const addrInput = document.getElementById("newStoreAddress");
    const numInput = document.getElementById("newStoreNumber");
    const citySelect = document.getElementById("newStoreCity");

    const street = String((addrInput && addrInput.value) || "").trim();
    const num = String((numInput && numInput.value) || "").trim();
    const city = getAllCities()[(citySelect && citySelect.value) || currentCityId] || getCurrentCity();

    if (!street) {
        if (!silent) showToast("Informe a rua ou avenida.");
        return;
    }

    const query = `${street}${num ? ", " + num : ""}, ${city.name}, Paraná, Brasil`;
    try {
        const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
        );
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);
            if (Number.isFinite(lat) && Number.isFinite(lon)) {
                if (pickerMap && pickerMarker) {
                    pickerMap.setView([lat, lon], 17);
                    pickerMarker.setLatLng([lat, lon]);
                }
                const latInput = document.getElementById("newStoreLat");
                const lngInput = document.getElementById("newStoreLng");
                if (latInput) latInput.value = lat.toFixed(6);
                if (lngInput) lngInput.value = lon.toFixed(6);
                if (!silent) showToast("Endereço localizado no mapa!");
                return;
            }
        }
        if (!silent) showToast("Endereço não encontrado. Ajuste o pino manualmente.");
    } catch (_) {
        if (!silent) showToast("Falha ao buscar endereço. Arraste o pino no mapa.");
    }
}

async function handleCreateStore(event) {
    event.preventDefault();

    const cityId = (document.getElementById("newStoreCity") && document.getElementById("newStoreCity").value) || currentCityId;
    const planId = (document.getElementById("newStorePlan") && document.getElementById("newStorePlan").value) || "free";
    const name = String(document.getElementById("newStoreName").value || "").trim();
    const owner = String(document.getElementById("newStoreOwner").value || "").trim();
    const docDigits = normalizeDigits(document.getElementById("newStoreDocument").value);
    const street = String(document.getElementById("newStoreAddress").value || "").trim();
    const number = String(document.getElementById("newStoreNumber").value || "").trim();
    const whatsapp = normalizeDigits(document.getElementById("newStoreWhatsapp").value);
    const termsAccepted = Boolean(document.getElementById("newStoreAcceptTerms").checked);

    const city = getAllCities()[cityId] || getCurrentCity();
    const lat = parseFloat(document.getElementById("newStoreLat").value) || city.lat;
    const lng = parseFloat(document.getElementById("newStoreLng").value) || city.lng;

    if (!name || !owner || docDigits.length < 11 || !whatsapp || !termsAccepted) {
        showToast("Preencha todos os campos obrigatórios corretamente.");
        return;
    }

    const planCfg = getPlanConfig(planId);
    const pin = generateUniqueStorePin();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + (planCfg.days || 30) * 86400000);

    const newStore = {
        id: `store_${Date.now()}`,
        cityId,
        name,
        owner,
        document: docDigits,
        pin,
        address: `${street}${number ? ", " + number : ""}`,
        whatsapp,
        lat,
        lng,
        plan: planCfg.id,
        status: planCfg.requiresManualActivation ? "pending" : "active",
        planStartedAt: now.toISOString(),
        planExpiresAt: expiresAt.toISOString(),
        offers: []
    };

    stores.unshift(newStore);
    await upsertStoreToSupabase(newStore);
    lastCreatedStoreInfo = newStore;

    document.getElementById("storeForm").classList.add("hidden");
    const pinBox = document.getElementById("createdStorePinBox");
    const summaryEl = document.getElementById("createdStoreSummaryText");
    const pinValueEl = document.getElementById("createdStorePinValue");
    const masterBox = document.getElementById("createdStoreMasterActivationBox");
    const masterTitleEl = document.getElementById("createdStoreMasterTitle");
    const reqMasterLink = document.getElementById("requestMasterWhatsappLink");
    const savePinLink = document.getElementById("sendPinWhatsappLink");

    if (summaryEl) {
        summaryEl.textContent = `${newStore.name} • Plano ${planCfg.label} • CPF/CNPJ ${docDigits}`;
    }
    if (pinValueEl) {
        pinValueEl.textContent = pin;
    }

    if (masterBox) {
        if (planCfg.requiresManualActivation) {
            masterBox.classList.remove("hidden");
            if (masterTitleEl) {
                masterTitleEl.textContent = `Ativação Pendente • Plano ${planCfg.label}`;
            }
            if (reqMasterLink) {
                reqMasterLink.href = buildSupportActivationUrl(newStore);
            }
        } else {
            masterBox.classList.add("hidden");
        }
    }

    if (savePinLink) {
        const waDigits = whatsapp.startsWith("55") ? whatsapp : `55${whatsapp}`;
        const msg = `OnTáBaratto — Cadastro de Loja\nLoja: ${newStore.name}\nPlano: ${planCfg.label}\nPIN da Loja: *${pin}*`;
        savePinLink.href = `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`;
    }

    if (pinBox) pinBox.classList.remove("hidden");
    updateAppUI();
    showToast("Loja cadastrada e PIN gerado!");
}

function continueToOfferAfterPin() {
    if (lastCreatedStoreInfo) {
        setIdentifiedStore(lastCreatedStoreInfo);
    }
    switchMerchantTab("offer");
}

async function handlePublishOffer(event) {
    event.preventDefault();

    const storeId = document.getElementById("identifiedStoreId")?.value;
    const store = stores.find((s) => s.id === storeId);
    if (!store) {
        showToast("Identifique sua loja com CPF/CNPJ e PIN primeiro.");
        return;
    }

    if (isStorePendingActivation(store)) {
        showToast("Plano pendente de ativação. Solicite no WhatsApp do suporte.");
        return;
    }

    const planCfg = getPlanConfig(store.plan);
    const offers = Array.isArray(store.offers) ? store.offers : [];
    const todayStr = new Date().toISOString().slice(0, 10);

    const usedCount =
        planCfg.period === "day"
            ? offers.filter((o) => String(o.createdAt || "").slice(0, 10) === todayStr).length
            : offers.length;

    if (usedCount >= planCfg.maxOffers) {
        showToast("Limite de ofertas do plano atingido.");
        return;
    }

    const product = String(document.getElementById("formProduct").value || "").trim();
    const category = document.getElementById("formCategory").value || "outros";
    const unit = document.getElementById("formUnit").value || "un";
    const oldPriceRaw = parseFloat(document.getElementById("formOldPrice").value);
    const price = parseFloat(document.getElementById("formPrice").value);
    const validity = document.getElementById("formValidity").value || "Só hoje!";
    const featured = Boolean(planCfg.canHighlight && document.getElementById("formFeatured").checked);

    if (!product || !Number.isFinite(price) || price <= 0) {
        showToast("Informe o produto e um preço válido.");
        return;
    }

    const newOffer = {
        id: `off_${Date.now()}`,
        category,
        product,
        unit,
        oldPrice: Number.isFinite(oldPriceRaw) && oldPriceRaw > price ? oldPriceRaw : null,
        price,
        validity,
        featured,
        createdAt: new Date().toISOString()
    };

    store.offers = [newOffer, ...offers];
    await upsertStoreToSupabase(store);

    document.getElementById("offerForm").reset();
    setIdentifiedStore(store);
    closeMerchantModal();
    updateAppUI();
    showToast("Oferta publicada no mapa!");
}

function openAdminFromDrawer() {
    closeCategoryDrawer();
    const modal = document.getElementById("adminModal");
    if (modal) modal.classList.remove("hidden");
    if (adminUnlocked) {
        renderAdminStoresList();
    }
}

function closeAdminModal() {
    const modal = document.getElementById("adminModal");
    if (modal) modal.classList.add("hidden");
}

function unlockAdminPanel() {
    const pinInput = document.getElementById("adminPinInput");
    const entered = String((pinInput && pinInput.value) || "").trim();
    if (entered !== ADMIN_PIN) {
        showToast("PIN administrativo incorreto.");
        return;
    }

    adminUnlocked = true;
    document.getElementById("adminLoginBox")?.classList.add("hidden");
    document.getElementById("adminUnlockedBox")?.classList.remove("hidden");
    renderAdminStoresList();
}

async function adminActivateStorePlan(storeId, planId) {
    const store = stores.find((s) => s.id === storeId);
    if (!store) return;

    const targetPlan = planId || store.plan || "master_2";
    const planCfg = getPlanConfig(targetPlan);
    const now = new Date();
    store.plan = planCfg.id;
    store.status = "active";
    store.planStartedAt = now.toISOString();
    store.planExpiresAt = new Date(now.getTime() + (planCfg.days || 30) * 86400000).toISOString();

    await upsertStoreToSupabase(store);
    renderAdminStoresList();
    updateAppUI();
    showToast(`${store.name} ativada no plano ${planCfg.shortName}!`);
}

async function adminChangeStorePlan(storeId, nextPlanId) {
    const store = stores.find((s) => s.id === storeId);
    if (!store) return;

    const planCfg = getPlanConfig(nextPlanId);
    const now = new Date();
    store.plan = planCfg.id;
    store.status = planCfg.requiresManualActivation ? "active" : "active";
    store.planStartedAt = now.toISOString();
    store.planExpiresAt = new Date(now.getTime() + (planCfg.days || 30) * 86400000).toISOString();

    await upsertStoreToSupabase(store);
    renderAdminStoresList();
    updateAppUI();
    showToast(`Plano alterado para ${planCfg.shortName}.`);
}

async function adminDeleteStore(storeId) {
    stores = stores.filter((s) => s.id !== storeId);
    await deleteStoreFromSupabase(storeId);
    renderAdminStoresList();
    updateAppUI();
    showToast("Loja removida.");
}

function renderAdminStoresList() {
    const pendingBox = document.getElementById("adminPendingActivationBox");
    const pendingList = document.getElementById("adminPendingActivationList");
    const pendingBadge = document.getElementById("adminPendingCountBadge");
    const storesListEl = document.getElementById("adminStoresList");

    const pendingStores = stores.filter((s) => isStorePendingActivation(s));

    if (pendingBadge) {
        pendingBadge.textContent = String(pendingStores.length);
    }

    if (pendingBox && pendingList) {
        if (pendingStores.length === 0) {
            pendingBox.classList.add("hidden");
            pendingList.innerHTML = "";
        } else {
            pendingBox.classList.remove("hidden");
            pendingList.innerHTML = pendingStores
                .map((st) => {
                    const pCfg = getPlanConfig(st.plan);
                    const waDigits = normalizeDigits(st.whatsapp);
                    const waHref = waDigits
                        ? `https://wa.me/${waDigits.startsWith("55") ? waDigits : "55" + waDigits}?text=${encodeURIComponent(
                              `Olá ${st.owner || st.name}, seu plano *${pCfg.label}* no OnTáBaratto foi ativado! PIN da loja: *${st.pin}*.`
                          )}`
                        : "";

                    return `
                        <div class="rounded-xl bg-white border border-amber-200 p-3 space-y-2">
                            <div class="flex items-start justify-between gap-2">
                                <div class="min-w-0">
                                    <div class="text-xs font-extrabold text-gray-900 truncate">${st.name}</div>
                                    <div class="text-[11px] text-gray-600">${pCfg.label} • PIN: <strong>${st.pin}</strong> • Doc: ${st.document || "-"}</div>
                                </div>
                                <span class="shrink-0 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">Pendente</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <button
                                    type="button"
                                    onclick="adminActivateStorePlan('${st.id}', '${pCfg.id}')"
                                    class="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"
                                >
                                    Ativar Agora
                                </button>
                                ${
                                    waHref
                                        ? `<a href="${waHref}" target="_blank" rel="noopener noreferrer" class="py-2 px-3 rounded-lg bg-gray-100 hover:bg-gray-200 text-emerald-700 text-xs font-extrabold flex items-center justify-center transition" title="Chamar no WhatsApp"><i class="fa-brands fa-whatsapp text-sm"></i></a>`
                                        : ""
                                }
                            </div>
                        </div>
                    `;
                })
                .join("");
        }
    }

    if (!storesListEl) return;

    if (stores.length === 0) {
        storesListEl.innerHTML = `<p class="text-xs text-gray-500 py-3">Nenhuma loja cadastrada.</p>`;
        return;
    }

    storesListEl.innerHTML = stores
        .map((st) => {
            const pCfg = getPlanConfig(st.plan);
            const isPending = isStorePendingActivation(st);

            return `
                <div class="py-2.5 flex items-center justify-between gap-2">
                    <div class="min-w-0">
                        <div class="text-xs font-extrabold text-gray-900 truncate">${st.name}</div>
                        <div class="text-[11px] text-gray-500">
                            PIN: <strong>${st.pin}</strong> • ${isPending ? '<span class="text-amber-700 font-bold">Pendente</span>' : '<span class="text-emerald-700 font-bold">Ativa</span>'} • ${(st.offers || []).length} ofertas
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <select
                            onchange="adminChangeStorePlan('${st.id}', this.value)"
                            class="rounded-lg border border-gray-300 bg-white px-2 py-1 text-[11px] font-bold text-gray-800"
                        >
                            <option value="free" ${st.plan === "free" ? "selected" : ""}>Free (90d)</option>
                            <option value="basico" ${st.plan === "basico" ? "selected" : ""}>Básico</option>
                            <option value="master_2" ${st.plan === "master_2" ? "selected" : ""}>Master 2</option>
                            <option value="master_1" ${st.plan === "master_1" ? "selected" : ""}>Master 1</option>
                        </select>
                        <button
                            type="button"
                            onclick="adminDeleteStore('${st.id}')"
                            class="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                            title="Excluir loja"
                        >
                            <i class="fa-solid fa-trash text-xs"></i>
                        </button>
                    </div>
                </div>
            `;
        })
        .join("");
}

async function handleAddCity(event) {
    event.preventDefault();
    const nameInput = document.getElementById("newCityName");
    const latInput = document.getElementById("newCityLat");
    const lngInput = document.getElementById("newCityLng");

    const name = String((nameInput && nameInput.value) || "").trim();
    const lat = parseFloat(latInput && latInput.value);
    const lng = parseFloat(lngInput && lngInput.value);

    if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) {
        showToast("Informe nome, latitude e longitude válidos.");
        return;
    }

    const id = name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "");

    const cityObj = { id: id || `city_${Date.now()}`, name, lat, lng, zoom: 15 };
    customCities[cityObj.id] = cityObj;
    currentCityId = cityObj.id;

    saveLocalState();
    if (supabaseReady && supabaseClient) {
        try {
            await supabaseClient.from("cities").upsert(cityObj, { onConflict: "id" });
        } catch (_) {}
    }

    if (nameInput) nameInput.value = "";
    if (latInput) latInput.value = "";
    if (lngInput) lngInput.value = "";

    if (map) {
        map.setView([cityObj.lat, cityObj.lng], cityObj.zoom, { animate: true });
    }
    updateAppUI();
    showToast(`Cidade ${cityObj.name} adicionada!`);
}

function bindSearchControls() {
    const input = document.getElementById("searchInput");
    const clearBtn = document.getElementById("clearSearchBtn");

    if (input) {
        input.addEventListener("input", (e) => {
            searchQuery = e.target.value || "";
            if (clearBtn) {
                clearBtn.classList.toggle("hidden", !searchQuery.trim());
            }
            updateAppUI();
        });
    }

    if (clearBtn && input) {
        clearBtn.addEventListener("click", () => {
            input.value = "";
            searchQuery = "";
            clearBtn.classList.add("hidden");
            updateAppUI();
            input.focus();
        });
    }

    document.addEventListener("click", (e) => {
        const box = document.getElementById("productAutocompleteBox");
        const dropdown = document.getElementById("productSuggestionsDropdown");
        if (box && dropdown && !box.contains(e.target)) {
            dropdown.classList.add("hidden");
        }
    });
}

window.addEventListener("DOMContentLoaded", () => {
    initSupabase();
    loadLocalState();
    initMainMap();
    bindSearchControls();
    updateAppUI();
    syncFromSupabase(false);
});
"""

with open("supabase-stores.js", "w", encoding="utf-8") as f:
    f.write(supabase_stores_js)

print("supabase-stores.js salvo com sucesso:", len(supabase_stores_js), "bytes")
