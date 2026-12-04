const KAUSHAL_WHATSAPP = "94742984116"; // 0742984116

const searchInput = document.getElementById("search-input");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const sizeChips = document.querySelectorAll(".size-chip");
const teeCards = document.querySelectorAll(".tee-card");
const resultsCountEl = document.getElementById("results-count");
const activeSizeBadge = document.getElementById("active-size-badge");
const noResultsMsg = document.getElementById("no-results-msg");

const orderTextarea = document.getElementById("order-summary-textarea");
const buyerDetailsInput = document.getElementById("buyer-details-input");
const orderForm = document.getElementById("whatsapp-order-form");
const orderStatusMsg = document.getElementById("order-status-msg");
const clearOrderBtn = document.getElementById("clear-order-btn");

const floatingCartBar = document.getElementById("floating-cart-bar");
const cartCountLabel = document.getElementById("cart-count-label");
const cartItemsPreview = document.getElementById("cart-items-preview");
const floatingClearBtn = document.getElementById("floating-clear-btn");
const floatingBuyWaBtn = document.getElementById("floating-buy-wa-btn");

let selectedSizeFilter = "ALL";
const selectedTees = new Map();

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  teeCards.forEach((card) => {
    const name = card.dataset.name.toLowerCase();
    const desc = card.dataset.desc.toLowerCase();
    const sizes = card.dataset.sizes.toUpperCase().split(",").map((s) => s.trim());

    const sizeMatch = selectedSizeFilter === "ALL" || sizes.includes(selectedSizeFilter);
    const searchMatch =
      !query ||
      name.includes(query) ||
      desc.includes(query) ||
      card.dataset.sizes.toLowerCase().includes(query);

    const show = sizeMatch && searchMatch;
    card.style.display = show ? "flex" : "none";
    if (show) visibleCount++;
  });

  resultsCountEl.textContent = `Showing ${visibleCount} printed t-shirt${visibleCount === 1 ? "" : "s"}`;
  activeSizeBadge.textContent = `Size: ${selectedSizeFilter}`;
  noResultsMsg.hidden = visibleCount > 0;
}

searchInput.addEventListener("input", applyFilters);

sizeChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    sizeChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    selectedSizeFilter = chip.dataset.size;

    if (selectedSizeFilter !== "ALL") {
      teeCards.forEach((card) => {
        const select = card.querySelector(".item-size-select");
        if (select && [...select.options].some((opt) => opt.value === selectedSizeFilter)) {
          select.value = selectedSizeFilter;
          if (selectedTees.has(card.dataset.name)) {
            selectedTees.set(card.dataset.name, selectedSizeFilter);
          }
        }
      });
      syncSelectionState();
    }

    applyFilters();
  });
});

resetFiltersBtn.addEventListener("click", () => {
  searchInput.value = "";
  selectedSizeFilter = "ALL";
  sizeChips.forEach((c) => c.classList.toggle("active", c.dataset.size === "ALL"));
  applyFilters();
});

function syncSelectionState() {
  teeCards.forEach((card) => {
    const name = card.dataset.name;
    const isPicked = selectedTees.has(name);
    const btn = card.querySelector(".select-tee-btn");

    card.classList.toggle("is-picked", isPicked);
    if (btn) {
      btn.classList.toggle("active", isPicked);
      btn.textContent = isPicked ? "✓ Selected" : "Select Tee";
    }
  });

  const entries = [...selectedTees.entries()];
  if (entries.length > 0) {
    floatingCartBar.hidden = false;
    cartCountLabel.textContent = `${entries.length} tee${entries.length > 1 ? "s" : ""} selected`;
    cartItemsPreview.textContent = entries.map(([n, sz]) => `${n} (${sz})`).join(" • ");
    orderTextarea.value = entries
      .map(([n, sz], idx) => `${idx + 1}. ${n} — Size: ${sz}`)
      .join("\n");
  } else {
    floatingCartBar.hidden = true;
    cartItemsPreview.textContent = "";
    if (!orderTextarea.dataset.manual) {
      orderTextarea.value = "";
    }
  }
}

teeCards.forEach((card) => {
  const name = card.dataset.name;
  const selectBtn = card.querySelector(".select-tee-btn");
  const sizeSelect = card.querySelector(".item-size-select");

  selectBtn.addEventListener("click", () => {
    const chosenSize = sizeSelect ? sizeSelect.value : "XL";
    if (selectedTees.has(name)) {
      selectedTees.delete(name);
    } else {
      selectedTees.set(name, chosenSize);
    }
    orderTextarea.dataset.manual = "";
    syncSelectionState();
  });

  if (sizeSelect) {
    sizeSelect.addEventListener("change", () => {
      if (selectedTees.has(name)) {
        selectedTees.set(name, sizeSelect.value);
        orderTextarea.dataset.manual = "";
        syncSelectionState();
      }
    });
  }
});

orderTextarea.addEventListener("input", () => {
  orderTextarea.dataset.manual = "true";
});

function clearAllSelections() {
  selectedTees.clear();
  orderTextarea.dataset.manual = "";
  orderTextarea.value = "";
  syncSelectionState();
}

clearOrderBtn.addEventListener("click", clearAllSelections);
floatingClearBtn.addEventListener("click", clearAllSelections);

function buildWhatsAppOrderLink(itemsText, detailsText) {
  const cleanItems = (itemsText || "").trim() || "KAUSHAL Printed T-Shirt Inquiry";
  const cleanDetails = (detailsText || "").trim();
  const message = `Hello KAUSHAL (0742984116), I would like to buy:\n${cleanItems}${
    cleanDetails ? `\n\nCustomer / Delivery Details: ${cleanDetails}` : ""
  }`;
  return `https://wa.me/${KAUSHAL_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

function openWhatsAppCheckout() {
  const url = buildWhatsAppOrderLink(orderTextarea.value, buyerDetailsInput.value);
  orderStatusMsg.innerHTML = `Opening WhatsApp (0742984116)... <a href="${url}" target="_blank" rel="noopener noreferrer" style="color:#15803d;text-decoration:underline;">Click here if not opened</a>`;
  window.open(url, "_blank", "noopener,noreferrer");
}

floatingBuyWaBtn.addEventListener("click", openWhatsAppCheckout);

orderForm.addEventListener("submit", (e) => {
  e.preventDefault();
  openWhatsAppCheckout();
});

// 3D Tilt Effect
function attach3DTilt(el, maxTilt = 10) {
  el.addEventListener("mousemove", (e) => {
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = x * maxTilt * 2;
    const rotateX = -y * maxTilt * 2;
    el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
  });

  el.addEventListener("mouseleave", () => {
    el.style.transform = "";
  });
}

const hero3DTee = document.getElementById("hero-3d-tee");
if (hero3DTee) attach3DTilt(hero3DTee, 12);
document.querySelectorAll(".tilt-card").forEach((card) => attach3DTilt(card, 6));

// 3D Preview Modal
const modal = document.getElementById("tee-modal");
const closeModalBtn = document.getElementById("close-tee-modal");
const modalTag = document.getElementById("modal-tee-tag");
const modalTitle = document.getElementById("modal-tee-title");
const modalPrice = document.getElementById("modal-tee-price");
const modalSizes = document.getElementById("modal-tee-sizes");
const modalDesc = document.getElementById("modal-tee-desc");
const modalSelectBtn = document.getElementById("modal-select-btn");
const modalBuyWaBtn = document.getElementById("modal-buy-wa-btn");

let currentModalCard = null;

document.querySelectorAll(".preview-tee-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const card = e.target.closest(".tee-card");
    currentModalCard = card;
    const name = card.dataset.name;
    const sizeSelect = card.querySelector(".item-size-select");
    const chosenSize = sizeSelect ? sizeSelect.value : "XL";

    modalTag.textContent = card.querySelector(".green-tag").textContent;
    modalTitle.textContent = name;
    modalPrice.textContent = `Price: ${card.dataset.price}`;
    modalSizes.textContent = `Available Sizes: ${card.dataset.sizes} (Selected: ${chosenSize})`;
    modalDesc.textContent = card.dataset.desc;

    modalSelectBtn.textContent = selectedTees.has(name) ? "✓ Selected" : "Select Tee";
    modal.hidden = false;
  });
});

modalSelectBtn.addEventListener("click", () => {
  if (!currentModalCard) return;
  const name = currentModalCard.dataset.name;
  const sizeSelect = currentModalCard.querySelector(".item-size-select");
  const chosenSize = sizeSelect ? sizeSelect.value : "XL";

  if (selectedTees.has(name)) {
    selectedTees.delete(name);
  } else {
    selectedTees.set(name, chosenSize);
  }
  orderTextarea.dataset.manual = "";
  syncSelectionState();
  modalSelectBtn.textContent = selectedTees.has(name) ? "✓ Selected" : "Select Tee";
});

modalBuyWaBtn.addEventListener("click", () => {
  if (!currentModalCard) return;
  const name = currentModalCard.dataset.name;
  const sizeSelect = currentModalCard.querySelector(".item-size-select");
  const chosenSize = sizeSelect ? sizeSelect.value : "XL";
  const url = buildWhatsAppOrderLink(`${name} — Size: ${chosenSize}`, buyerDetailsInput.value);
  window.open(url, "_blank", "noopener,noreferrer");
});

function closeModal() {
  modal.hidden = true;
}

closeModalBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

document.getElementById("year").textContent = new Date().getFullYear();
