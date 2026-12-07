const featuredProperties = document.getElementById("featuredProperties");

function formatFeaturedPrice(price) {
  if (!Number.isFinite(price) || price <= 0) return "Price on request";
  if (price >= 100) {
    const crores = price / 100;
    return `₹${crores % 1 ? crores.toFixed(2) : crores} Cr`;
  }
  return `₹${price} L`;
}

featuredProperties.innerHTML = window.lodhaProperties.map((property) => {
  const facts = [
    property.beds ? `${property.beds} Beds` : null,
    property.baths ? `${property.baths} Baths` : null,
    property.area ? `${property.area.toLocaleString()} sq ft` : null
  ].filter(Boolean);

  return `
    <article class="listing-card reveal-card">
      <div class="listing-image" role="img" aria-label="${property.name}"
        style="background-image:url('${property.image}')">
        <span class="listing-tag">${property.type}</span>
        <button class="favorite" type="button" aria-label="Add ${property.name} to favorites">♡</button>
      </div>
      <div class="listing-content">
        <p class="listing-price">${formatFeaturedPrice(property.price)}</p>
        <h3>${property.name}</h3>
        <p class="listing-location">${property.location}</p>
        <p class="listing-description">${property.description}</p>
        <div class="listing-meta">${facts.length ? facts.map((fact) => `<span>${fact}</span>`).join("") : "<span>Details on request</span>"}</div>
        <div class="listing-footer"><span>${property.type}</span><a href="properties.html">View details →</a></div>
      </div>
    </article>
  `;
}).join("");
