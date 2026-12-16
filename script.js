
const ADMIN_WHATSAPP = "60175150809";

let selectedPackage = "";
let selectedPrice = "";

// MOBILE MENU
const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");

if (menuBtn && navMenu) {
    menuBtn.addEventListener("click", () => {
        navMenu.classList.toggle("active");
    });

    document.querySelectorAll("#navMenu a").forEach(link => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("active");
        });
    });
}

// SELECT PACKAGE
document.querySelectorAll(".buy-btn").forEach(button => {
    button.addEventListener("click", () => {

        selectedPackage = button.dataset.package;
        selectedPrice = button.dataset.price;

        document.getElementById("selectedPackage").textContent =
            selectedPackage;

        document.getElementById("selectedPrice").textContent =
            "RM" + Number(selectedPrice).toFixed(2);

        document.getElementById("paymentPanel").hidden = true;

        document.getElementById("paymentStartBtn").hidden = false;

        document.getElementById("order").scrollIntoView({
            behavior: "smooth"
        });
    });
});

// GET CUSTOMER DETAILS
function getOrderDetails() {

    return {
        playerId: document.getElementById("playerId").value.trim(),
        zoneId: document.getElementById("zoneId").value.trim(),
        name: document.getElementById("customerName").value.trim(),
        phone: document.getElementById("customerPhone").value.trim()
    };
}

// VALIDATE ORDER
function validateOrder() {

    if (!selectedPackage) {
        alert("Sila pilih pakej Diamond!");
        return false;
    }

    const details = getOrderDetails();

    if (!/^\d+$/.test(details.playerId) ||
        !/^\d+$/.test(details.zoneId)) {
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

// SHOW PAYMENT QR
const orderForm = document.getElementById("orderForm");

orderForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!validateOrder()) return;

    document.getElementById("paymentAmount").textContent =
        "RM" + Number(selectedPrice).toFixed(2);

    document.getElementById("paymentPanel").hidden = false;

    document.getElementById("paymentStartBtn").hidden = true;

    document.getElementById("paymentPanel").scrollIntoView({
        behavior: "smooth"
    });
});

// PREVIEW PAYMENT PROOF
const paymentProof = document.getElementById("paymentProof");
const proofPreview = document.getElementById("proofPreview");

paymentProof.addEventListener("change", function() {

    const file = this.files[0];

    if (!file) {
        proofPreview.hidden = true;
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

    proofPreview.src = URL.createObjectURL(file);
    proofPreview.hidden = false;
});

// SEND ORDER TO WHATSAPP
document.getElementById("sendOrderBtn").addEventListener("click", function() {

    if (!validateOrder()) return;

    const file = paymentProof.files[0];

    if (!file) {
        alert("Sila pilih bukti pembayaran dahulu.");
        return;
    }

    const details = getOrderDetails();

    const message =
`🟠 ATOKIESTORE - PAYMENT ORDER

📦 Package: ${selectedPackage}
💰 Amount: RM${Number(selectedPrice).toFixed(2)}

🎮 PLAYER DETAILS
Player ID: ${details.playerId}
Zone ID: ${details.zoneId}

👤 CUSTOMER
Name: ${details.name}
WhatsApp: ${details.phone}

💳 PAYMENT
Method: DuitNow QR
Proof: Customer will attach image in WhatsApp

Status: PENDING VERIFICATION

Please verify payment before processing topup.`;

    const whatsappURL =
        "https://wa.me/" +
        ADMIN_WHATSAPP +
        "?text=" +
        encodeURIComponent(message);

    window.location.assign(whatsappURL);

    alert("Sila lampirkan gambar bukti pembayaran dalam WhatsApp sebelum menghantar mesej.");

});
