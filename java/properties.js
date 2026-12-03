let properties = window.lodhaProperties;

const grid = document.getElementById("propertyGrid");
const count = document.getElementById("propertyCount");
const locationFilter = document.getElementById("locationFilter");
const typeFilter = document.getElementById("typeFilter");
const sortProperties = document.getElementById("sortProperties");

function formatPrice(value) {
  if (!Number.isFinite(value) || value <= 0) return "Price on request";
  if (value >= 100) {
    const crores = value / 100;
    return `₹${crores % 1 ? crores.toFixed(2) : crores} Cr`;
  }
  return `₹${value} L`;
}

function getPropertyFacts(property) {
  return [
    property.beds ? `${property.beds} Beds` : null,
    property.baths ? `${property.baths} Baths` : null,
    property.area ? `${property.area.toLocaleString()} sq ft` : null
  ].filter(Boolean);
}

function updateLocationOptions() {
  const locations = [...new Set(properties.map((property) => property.location))].sort();
  locationFilter.innerHTML = '<option value="">All locations</option>' +
    locations.map((location) => `<option>${location}</option>`).join("");
}

function renderProperties() {
  const location = locationFilter.value;
  const type = typeFilter.value;
  let shown = properties.filter((property) =>
    (!location || property.location === location) &&
    (!type || property.type === type)
  );

  if (sortProperties.value === "price-low") shown.sort((a, b) => a.price - b.price);
  if (sortProperties.value === "price-high") shown.sort((a, b) => b.price - a.price);
  if (sortProperties.value === "location") shown.sort((a, b) => a.location.localeCompare(b.location));
  if (sortProperties.value === "name") shown.sort((a, b) => a.name.localeCompare(b.name));

  count.textContent = `${shown.length} ${shown.length === 1 ? "property" : "properties"}`;
  grid.innerHTML = shown.map((property) => `
    <article class="property-card reveal-card" data-id="${property.id}">
      <button class="property-image property-image-button" type="button" data-view="${property.id}" aria-label="View ${property.name}"
        style="background-image:url('${property.image}')"></button>
      <div class="property-info">
        <p>${property.location} · ${property.type}</p>
        <h2>${property.name}</h2>
        <strong>${formatPrice(property.price)}</strong>
        <div class="property-card-meta">${getPropertyFacts(property).join(" · ") || "Details on request"}</div>
        <button class="property-view-button" type="button" data-view="${property.id}">View details <span>↗</span></button>
      </div>
    </article>
  `).join("");
}

updateLocationOptions();
renderProperties();

[locationFilter, typeFilter, sortProperties].forEach((control) =>
  control.addEventListener("change", renderProperties)
);

grid.addEventListener("click", (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) openPropertyModal(Number(viewButton.dataset.view));
});

const modal = document.getElementById("propertyModal");
const modalImage = document.getElementById("modalImage");
const galleryCounter = document.getElementById("galleryCounter");
const galleryPrevious = document.getElementById("galleryPrevious");
const galleryNext = document.getElementById("galleryNext");
let activeModalProperty = null;
let modalImageIndex = 0;

function showModalImage() {
  const images = activeModalProperty.images || [activeModalProperty.image];
  modalImage.style.backgroundImage = `url("${images[modalImageIndex]}")`;
  galleryCounter.textContent = `${modalImageIndex + 1} / ${images.length}`;
  galleryCounter.hidden = images.length < 2;
  galleryPrevious.hidden = images.length < 2;
  galleryNext.hidden = images.length < 2;
}

function openPropertyModal(id) {
  const property = properties.find((item) => item.id === id);
  if (!property) return;
  activeModalProperty = property;
  modalImageIndex = 0;
  showModalImage();
  document.getElementById("modalLocation").textContent = `${property.location} · ${property.type}`;
  document.getElementById("modalTitle").textContent = property.name;
  document.getElementById("modalPrice").textContent = formatPrice(property.price);
  const facts = getPropertyFacts(property);
  document.getElementById("modalMeta").innerHTML = facts.length
    ? facts.map((fact) => `<span>${fact}</span>`).join("")
    : "<span>Details on request</span>";
  document.getElementById("modalDescription").textContent = property.description;
  document.getElementById("modalWhatsApp").href =
    `https://wa.me/919536030323?text=${encodeURIComponent(`Hello Lodha Estates, I am interested in ${property.name}.`)}`;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closePropertyModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.getElementById("closePropertyModal").addEventListener("click", closePropertyModal);
document.getElementById("modalCloseIcon").addEventListener("click", closePropertyModal);
galleryPrevious.addEventListener("click", () => {
  const images = activeModalProperty.images || [activeModalProperty.image];
  modalImageIndex = (modalImageIndex - 1 + images.length) % images.length;
  showModalImage();
});
galleryNext.addEventListener("click", () => {
  const images = activeModalProperty.images || [activeModalProperty.image];
  modalImageIndex = (modalImageIndex + 1) % images.length;
  showModalImage();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closePropertyModal();
  }
});

const mappedProperties = properties.filter(
  (property) => Number.isFinite(property.latitude) && Number.isFinite(property.longitude)
);

if (mappedProperties.length && window.L) {
  const map = L.map("propertyMap", {
    scrollWheelZoom: false,
    maxBoundsViscosity: 1
  });
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ',
    maxZoom: 20
  }).addTo(map);

  const markers = mappedProperties.map((property) =>
    L.marker([property.latitude, property.longitude])
      .addTo(map)
      .bindTooltip(property.name)
      .on("click", () => openPropertyModal(property.id))
  );

  const markerBounds = L.featureGroup(markers).getBounds();
  const allowedCityBounds = L.latLngBounds([
    [28.5355, 77.3910], // Noida
    [28.4595, 77.0266], // Gurgaon
    [28.6139, 77.2090], // Delhi NCR
    [28.9845, 77.7064], // Meerut
    [30.7333, 76.7794], // Chandigarh
    [29.9457, 78.1642], // Haridwar
    [30.3165, 78.0322]  // Dehradun
  ]).pad(0.08);

  map.setMaxBounds(allowedCityBounds);
  map.setMinZoom(9);
  map.fitBounds(markerBounds, { padding: [24, 24], maxZoom: 14 });
}
