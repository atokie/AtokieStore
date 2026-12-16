const ADMIN_WHATSAPP = "60175150809";
const CURRENCY = "RM";

let products = [];
let selectedPackage = "";
let selectedPrice = 0;

const $ = (id) => document.getElementById(id);
const money = (value) => `${CURRENCY}${Number(value).toFixed(2)}`;

// MOBILE MENU
const menuBtn = $("menuBtn");
const navMenu = $("navMenu");
if (menuBtn && navMenu) {
    menuBtn.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("active");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
    document.querySelectorAll("#navMenu a").forEach(link => {
        link.addEventListener("click", () => navMenu.classList.remove("active"));
    });
}

// LOAD PRODUCTS FROM THE CUSTOMIZABLE products.json FILE
async function loadProducts() {
    const grid = $("productGrid");
    try {
        let data;
        const locallyManaged = localStorage.getItem("atokie_products_v2");
        if (locallyManaged) {
            data = JSON.parse(locallyManaged);
        } else {
            const response = await fetch(`products.json?v=${Date.now()}`, { cache: "no-store" });
            if (!response.ok) throw new Error("products.json could not be loaded");
            data = await response.json();
        }
        if (!Array.isArray(data)) throw new Error("Product data must be a list");

        products = data.filter(item =>
            item && typeof item.name === "string" && item.name.trim() &&
            Number.isFinite(Number(item.price)) && Number(item.price) >= 0
        );
        if (!products.length) throw new Error("No valid products found");

        grid.replaceChildren();
        products.forEach(product => {
            const card = document.createElement("article");
            card.className = `product-card${product.popular ? " popular" : ""}`;

            if (product.popular) {
                const label = document.createElement("div");
                label.className = "popular-label";
                label.textContent = "POPULAR";
                card.appendChild(label);
            }

            const icon = document.createElement("div");
            icon.className = "product-icon";
            icon.textContent = product.icon || "💎";
            const title = document.createElement("h3");
            title.textContent = product.name;
            const description = document.createElement("p");
            description.textContent = product.description || "";
            const price = document.createElement("div");
            price.className = "price";
            price.textContent = money(product.price);
            const button = document.createElement("button");
            button.className = "buy-btn";
            button.type = "button";
            button.textContent = "BUY NOW";
            button.addEventListener("click", () => selectProduct(product));

            card.append(icon, title, description, price, button);
            grid.appendChild(card);
        });
    } catch (error) {
        grid.textContent = "Produk tidak dapat dimuatkan. Pastikan products.json berada dalam folder yang sama dan website dibuka melalui hosting (contohnya Netlify).";
        console.error(error);
    }
}

function selectProduct(product) {
    selectedPackage = product.name.trim();
    selectedPrice = Number(product.price);
    $("selectedPackage").textContent = selectedPackage;
    $("selectedPrice").textContent = money(selectedPrice);
    $("paymentPanel").hidden = true;
    $("paymentStartBtn").hidden = false;
    $("order").scrollIntoView({ behavior: "smooth" });
}

function getOrderDetails() {
    return {
        playerId: $("playerId").value.trim(),
        zoneId: $("zoneId").value.trim(),
        name: $("customerName").value.trim(),
        phone: $("customerPhone").value.trim()
    };
}

function validateOrder() {
    if (!selectedPackage) {
        alert("Sila pilih pakej terlebih dahulu.");
        return false;
    }
    const details = getOrderDetails();
    if (!/^\d+$/.test(details.playerId) || !/^\d+$/.test(details.zoneId)) {
        alert("Player ID dan Zone ID mestilah nombor sahaja.");
        return false;
    }
    if (!details.name || details.name.length > 80) {
        alert("Sila masukkan nama yang sah.");
        return false;
    }
    if (!/^[0-9+\-\s()]{8,20}$/.test(details.phone)) {
        alert("Sila masukkan nombor WhatsApp yang sah.");
        return false;
    }
    return true;
}

// CONTINUE TO PAYMENT
$("orderForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!validateOrder()) return;
    $("paymentAmount").textContent = money(selectedPrice);
    $("paymentPanel").hidden = false;
    $("paymentStartBtn").hidden = true;
    $("paymentPanel").scrollIntoView({ behavior: "smooth", block: "start" });
});

// PAYMENT PROOF PREVIEW
const paymentProof = $("paymentProof");
const proofPreview = $("proofPreview");
let proofObjectUrl = null;
paymentProof.addEventListener("change", function () {
    const file = this.files[0];
    if (proofObjectUrl) URL.revokeObjectURL(proofObjectUrl);
    proofObjectUrl = null;
    if (!file) {
        proofPreview.hidden = true;
        proofPreview.removeAttribute("src");
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        alert("Saiz gambar mestilah tidak melebihi 5MB.");
        this.value = "";
        proofPreview.hidden = true;
        return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        alert("Sila pilih gambar JPG, PNG atau WEBP.");
        this.value = "";
        proofPreview.hidden = true;
        return;
    }
    proofObjectUrl = URL.createObjectURL(file);
    proofPreview.src = proofObjectUrl;
    proofPreview.hidden = false;
});

// SEND ORDER TO WHATSAPP (CUSTOMER MUST ATTACH THE PROOF IMAGE MANUALLY)
$("sendOrderBtn").addEventListener("click", () => {
    if (!validateOrder()) return;
    if (!paymentProof.files[0]) {
        alert("Sila pilih bukti pembayaran dahulu.");
        return;
    }
    const details = getOrderDetails();
    const orderId = `ATK-${Date.now().toString().slice(-8)}`;
    const order = {
        id: orderId, package: selectedPackage, price: selectedPrice,
        playerId: details.playerId, zoneId: details.zoneId,
        name: details.name, phone: details.phone,
        status: "pending", createdAt: Date.now()
    };
    // Static/localStorage mode: this order is visible only in this browser/device.
    const savedOrders = JSON.parse(localStorage.getItem("atokie_orders_v2") || "[]");
    savedOrders.push(order);
    localStorage.setItem("atokie_orders_v2", JSON.stringify(savedOrders));
    const message = `🟠 ATOKIESTORE - PAYMENT ORDER\nOrder ID: ${orderId}\n\n📦 Package: ${selectedPackage}\n💰 Amount: ${money(selectedPrice)}\n\n🎮 PLAYER DETAILS\nPlayer ID: ${details.playerId}\nZone ID: ${details.zoneId}\n\n👤 CUSTOMER\nName: ${details.name}\nWhatsApp: ${details.phone}\n\n💳 PAYMENT\nMethod: DuitNow QR\nProof: I will attach the payment screenshot in this chat.\n\nStatus: PENDING VERIFICATION\n\nPlease verify payment before processing topup.`;
    const whatsappURL = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`;
    window.open(whatsappURL, "_blank", "noopener,noreferrer");
    alert("WhatsApp dibuka. Lampirkan gambar bukti pembayaran dalam chat sebelum menghantar mesej.");
});

loadProducts();
