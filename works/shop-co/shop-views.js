window.shopViews = (() => {
  const ui = () => window.shopUI;

  function breadcrumb(...items) {
    const { escape, icon } = ui();
    const links = [["Home", "#home"], ...items];
    return `<nav class="store-breadcrumb" aria-label="Breadcrumb">${links.map(([label, href], index) => {
      const separator = index ? icon("chevronRight", 14) : "";
      return separator + (href
        ? `<a href="${escape(href)}">${escape(label)}</a>`
        : `<span aria-current="page">${escape(label)}</span>`);
    }).join("")}</nav>`;
  }

  function filterGroup(label, contents) {
    return `<details class="filter-group" open>
      <summary>${label}${ui().icon("chevronDown", 16)}</summary>
      ${contents}
    </details>`;
  }

  function filterList(key, options, selection) {
    const { escape, icon } = ui();
    return `<div class="filter-options filter-list">${options.map(option => `
      <button type="button" data-filter="${key}" data-value="${escape(option)}" aria-pressed="${option === selection}">
        ${escape(option)}${icon("chevronRight", 16)}
      </button>`).join("")}</div>`;
  }

  function colorOptions(options, colors, selection, hook) {
    const { escape, icon } = ui();
    return options.map(color => `<button type="button" class="color-chip" style="--swatch:${escape(colors[color])}${color === "White" || color === "Yellow" ? ";--check:#000" : ""}"
        ${hook}="color" data-value="${escape(color)}" aria-label="${escape(color)}" title="${escape(color)}" aria-pressed="${selection === color}">${icon("check", 17)}</button>`).join("");
  }

  function sizeOptions(options, selection, hook) {
    const { escape } = ui();
    return options.map(size => `<button type="button" class="size-chip" ${hook}="size" data-value="${escape(size)}"
        aria-pressed="${selection === size}">${escape(size)}</button>`).join("");
  }

  function sortOptions(sort) {
    const options = [["popular", "Most Popular"], ["price-low", "Price: Low to High"], ["price-high", "Price: High to Low"], ["newest", "Newest"]];
    return options.map(([name, label]) => `<option value="${name}"${sort === name ? " selected" : ""}>${label}</option>`).join("");
  }

  function catalogFilters({ filters, categories, colors, sizes, styles }, mobile = false) {
    const { icon, money } = ui();
    const max = Math.min(300, Math.max(0, Number(filters.max)));
    const filterColors = Object.keys(colors).slice(0, 10);
    const price = `<div class="filter-options filter-price">
      <input type="range" min="0" max="300" step="5" value="${max}" data-change="max" aria-label="Maximum price">
      <span>${money(0)}</span><output>${money(max)}</output>
    </div>`;
    const filterHeader = mobile
      ? `<button type="button" class="store-icon-button filter-close" data-action="close-filters" aria-label="Close filters">${icon("close", 22)}</button>`
      : icon("filter", 22);
    return `<aside class="catalog-filters" aria-label="Product filters">
      <div class="catalog-filter-head"><h2${mobile ? ' id="catalog-filters-title"' : ""}>Filters</h2>${filterHeader}</div>
      <div class="filter-group filter-categories">${filterList("category", categories, filters.category)}</div>
      ${filterGroup("Price", price)}
      ${filterGroup("Colors", `<div class="filter-options filter-colors">${colorOptions(filterColors, colors, filters.color, "data-filter")}</div>`)}
      ${filterGroup("Size", `<div class="filter-options">${sizeOptions(sizes, filters.size, "data-filter")}</div>`)}
      ${filterGroup("Dress Style", filterList("style", styles, filters.style))}
      ${mobile ? `<label class="filter-mobile-sort">Sort by <select data-change="sort">${sortOptions(filters.sort)}</select></label>` : ""}
      <button type="button" class="store-pill store-pill--black store-pill--wide" data-action="${mobile ? "close-filters" : "apply-filters"}">Apply Filter</button>
      <button type="button" class="filter-reset" data-action="clear-filters">Clear filters</button>
    </aside>`;
  }

  function catalog(context) {
    const { products, filters, total, pageCount } = context;
    const { card, escape, icon } = ui();
    const collections = { "New Arrivals": "New Arrivals", "Top Selling": "Top Selling", Sale: "On Sale" };
    const collection = Object.hasOwn(collections, filters.collection) ? collections[filters.collection] : "";
    const title = filters.query ? "Search Results" : collection || filters.style || filters.category || "Shop";
    const count = total > 0 ? `Showing ${(filters.page - 1) * 9 + 1}–${(filters.page - 1) * 9 + products.length} of ${total} Products` : "0 Products";
    const availablePages = Array.from({ length: pageCount }, (_, index) => index + 1);
    const pageButton = (page, label, name, disabled) => `<button type="button" class="store-pill store-pill--outline" data-page="${page}"${disabled ? " disabled" : ""}>
      ${name === "arrowLeft" ? icon(name, 16) : ""}${label}${name === "arrowRight" ? icon(name, 16) : ""}
    </button>`;
    return `<div class="store-page"><div class="container">
      ${breadcrumb([title])}
      <div class="catalog-layout">
        ${catalogFilters(context)}
        <section id="catalog-results" aria-labelledby="catalog-title" tabindex="-1">
          <div class="catalog-header">
            <h1 class="catalog-title" id="catalog-title">${escape(title)}</h1>
            <div class="catalog-meta">
              <p>${count}</p>
              <label>Sort by: <select data-change="sort">${sortOptions(filters.sort)}</select></label>
              <button type="button" class="store-icon-button catalog-mobile-filter" data-action="open-filters" aria-label="Open filters">${icon("filter", 20)}</button>
            </div>
          </div>
          ${filters.query ? `<p class="catalog-query">Results for “${escape(filters.query)}”</p>` : ""}
          ${products.length ? `<div class="catalog-grid">${products.map(card).join("")}</div>` : `<div class="store-empty">
            <h2>No products found</h2><p>Try a different search or clear the filters.</p>
            <button type="button" class="store-pill store-pill--black" data-action="clear-filters">Clear filters</button>
          </div>`}
          ${products.length ? `<nav class="catalog-pages" aria-label="Pages">
            ${pageButton(filters.page - 1, "Previous", "arrowLeft", filters.page <= 1)}
            <div class="catalog-page-list">${availablePages.map(page => `<button type="button" data-page="${page}" aria-label="Page ${page}"${page === filters.page ? ' aria-current="page"' : ""}>${page}</button>`).join("")}</div>
            ${pageButton(filters.page + 1, "Next", "arrowRight", filters.page >= pageCount)}
          </nav>` : ""}
        </section>
      </div>
      ${context.filterOpen ? `<dialog class="catalog-filter-dialog" id="catalog-filters-dialog" aria-labelledby="catalog-filters-title">${catalogFilters(context, true)}</dialog>` : ""}
    </div></div>`;
  }

  function priceDisplay(product) {
    const { money } = ui();
    const oldPrice = product.oldPrice > product.price ? product.oldPrice : null;
    const discount = oldPrice ? Math.round((1 - product.price / oldPrice) * 100) : 0;
    return `<div class="detail-prices">
      <span>${money(product.price)}</span>
      ${oldPrice ? `<del>${money(oldPrice)}</del><span class="detail-discount">−${discount}%</span>` : ""}
    </div>`;
  }

  function quantityControls(quantity, prefix, key = "") {
    const { escape, icon } = ui();
    const itemKey = key ? ` data-key="${escape(key)}"` : "";
    return `<div class="qty-control" role="group" aria-label="Quantity">
      <button type="button" data-action="${prefix}-minus"${itemKey} aria-label="Decrease quantity"${quantity <= 1 ? " disabled" : ""}>${icon("minus", 18)}</button>
      <span aria-live="polite">${quantity}</span>
      <button type="button" data-action="${prefix}-plus"${itemKey} aria-label="Increase quantity"${quantity >= 99 ? " disabled" : ""}>${icon("plus", 18)}</button>
    </div>`;
  }

  function reviewPanel(reviews, state) {
    const { escape, icon, stars } = ui();
    const sorted = [...reviews];
    if (state.reviewSort === "latest") sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    return `<div class="review-head">
      <h2>All Reviews <span>(${reviews.length})</span></h2>
      <div class="review-tools">
        <select data-change="reviewSort" aria-label="Sort reviews">
          <option value="latest"${state.reviewSort === "latest" ? " selected" : ""}>Latest</option>
          <option value="highest"${state.reviewSort === "highest" ? " selected" : ""}>Highest rated</option>
          <option value="lowest"${state.reviewSort === "lowest" ? " selected" : ""}>Lowest rated</option>
        </select>
        <button type="button" class="store-pill store-pill--black" data-action="write-review">Write a Review</button>
      </div>
    </div>
    ${reviews.length ? `<div class="review-cards">${sorted.slice(0, state.reviewCount).map(review => `<article class="shop-review">
      ${stars(review.rating)}
      <h3>${escape(review.name)} ${review.verified === false ? "" : icon("verified", 20)}</h3>
      <p>“${escape(review.text)}”</p>
      <span class="review-date">Posted on ${escape(review.date)}</span>
    </article>`).join("")}</div>` : "<p>There are no reviews for this product yet.</p>"}
    ${reviews.length > state.reviewCount ? '<div class="review-more"><button type="button" class="store-pill store-pill--outline" data-action="more-reviews">Load More Reviews</button></div>' : ""}`;
  }

  function product({ product, related, reviews, productState: state, colors }) {
    const { asset, card, escape, stars } = ui();
    const images = product.images?.length ? product.images : [product.image];
    const mainImage = images[state.image] || images[0];
    const title = escape(product.name);
    const tabs = [["details", "Product Details"], ["reviews", "Rating & Reviews"], ["faq", "FAQs"]];
    const otherPanels = {
      details: `<p>${escape(product.description)}</p><p><strong>Category</strong> ${escape(product.category)}<br><strong>Style</strong> ${escape(product.style)}<br><strong>Sizes</strong> ${escape(product.sizes.join(", "))}</p>`,
      faq: `<details class="detail-faq"><summary>How do I choose a size?</summary><p>Start with your usual size and check the options above for availability.</p></details>
        <details class="detail-faq"><summary>How do I care for this item?</summary><p>Check the garment’s care label before washing.</p></details>`,
    };
    return `<div class="store-page"><div class="container">
      ${breadcrumb(["Shop", "#catalog"], [product.category, `#catalog?category=${encodeURIComponent(product.category)}`], [product.name])}
      <section class="detail-grid" aria-labelledby="detail-title">
        <div class="detail-gallery${images.length > 1 ? "" : " detail-gallery--single"}">
          ${images.length > 1 ? `<div class="detail-thumbs" aria-label="Product images">${images.map((image, index) => `
            <button class="detail-thumb" type="button" data-pick="image" data-value="${index}" aria-label="Show product image ${index + 1}" aria-pressed="${index === Number(state.image)}">
              <img src="${escape(asset(image))}" alt="" decoding="async">
            </button>`).join("")}</div>` : ""}
          <div class="detail-main-photo"><img src="${escape(asset(mainImage))}" alt="${title}${images.length > 1 ? `, view ${Number(state.image) + 1}` : ""}" decoding="async"></div>
        </div>
        <div class="detail-content">
          <h1 class="store-heading" id="detail-title">${escape(product.name.toUpperCase())}</h1>
          <div class="detail-rating">${stars(product.rating)} <small aria-hidden="true">${product.rating}/<span>5</span></small></div>
          ${priceDisplay(product)}
          <p class="detail-description">${escape(product.description)}</p>
          <div class="detail-options" role="group" aria-labelledby="detail-color-label">
            <span class="detail-option-label" id="detail-color-label">Select Colors</span>
            <div>${colorOptions(product.colors, colors, state.color, "data-pick")}</div>
          </div>
          <div class="detail-options" role="group" aria-labelledby="detail-size-label">
            <span class="detail-option-label" id="detail-size-label">Choose Size</span>
            <div>${sizeOptions(product.sizes, state.size, "data-pick")}</div>
          </div>
          <div class="detail-buy">
            ${quantityControls(state.quantity, "product")}
            <button type="button" class="store-pill store-pill--black" data-action="add-to-cart">Add to Cart</button>
          </div>
        </div>
      </section>
      <div class="detail-tabs" role="tablist" aria-label="Product information">${tabs.map(([key, text]) => `
        <button type="button" id="detail-tab-${key}" role="tab" aria-selected="${state.tab === key}" aria-controls="detail-tab-panel" tabindex="${state.tab === key ? 0 : -1}"
          data-pick="tab" data-value="${key}">${text}</button>`).join("")}</div>
      <section class="detail-tab-content" id="detail-tab-panel" role="tabpanel" aria-labelledby="detail-tab-${escape(state.tab)}" tabindex="0">
        ${state.tab === "reviews" ? reviewPanel(reviews, state) : otherPanels[state.tab] || otherPanels.details}
      </section>
      ${related.length ? `<section class="recommendations" aria-labelledby="recommendation-title">
        <h2 class="store-heading" id="recommendation-title">YOU MIGHT ALSO LIKE</h2>
        <div class="recommendation-grid">${related.map(card).join("")}</div>
      </section>` : ""}
    </div></div>`;
  }

  function cartRow({ key, product, color, size, quantity }) {
    const { asset, escape, icon, money } = ui();
    const href = `#product/${encodeURIComponent(product.id)}`;
    return `<article class="cart-row">
      <a href="${href}" class="cart-photo" tabindex="-1" aria-hidden="true"><img src="${escape(asset(product.image))}" alt="" decoding="async"></a>
      <div class="cart-item-content">
        <h2><a href="${href}">${escape(product.name)}</a></h2>
        <p>Size: <span>${escape(size)}</span></p>
        <p>Color: <span>${escape(color)}</span></p>
        <strong>${money(product.price * quantity)}</strong>
      </div>
      <div class="cart-actions">
        <button type="button" class="store-icon-button cart-remove" data-action="cart-remove" data-key="${escape(key)}" aria-label="Remove ${escape(product.name)}">${icon("trash", 20)}</button>
        ${quantityControls(quantity, "cart", key)}
      </div>
    </article>`;
  }

  function cart({ items, subtotal, discount, delivery, total, promo }) {
    const { escape, icon, money } = ui();
    const discountAmount = Math.abs(discount);
    const percentage = subtotal ? Math.round(discountAmount / subtotal * 100) : 0;
    const promoStatus = typeof promo === "string" && promo ? `Code ${promo} applied.` : promo?.message || "";
    return `<div class="store-page"><div class="container">
      ${breadcrumb(["Cart"])}
      <h1 class="store-heading cart-heading">YOUR CART</h1>
      ${items.length ? `<div class="cart-layout">
        <section aria-label="Cart items" class="cart-items">${items.map(cartRow).join("")}</section>
        <aside class="cart-summary" aria-labelledby="cart-summary-title">
          <h2 id="cart-summary-title">Order Summary</h2>
          <dl>
            <div><dt>Subtotal</dt><dd>${money(subtotal)}</dd></div>
            <div><dt>Discount${percentage ? ` (−${percentage}%)` : ""}</dt><dd class="cart-discount">${discountAmount ? "−" : ""}${money(discountAmount)}</dd></div>
            <div><dt>Delivery Fee</dt><dd>${money(delivery)}</dd></div>
            <div class="cart-total"><dt>Total</dt><dd>${money(total)}</dd></div>
          </dl>
          <form class="cart-promo" data-form="promo">
            <label class="promo-field">${icon("tag", 20)}<span class="store-label-hidden">Promo code</span><input name="code" type="text" placeholder="Add promo code" autocomplete="off" required></label>
            <button type="submit" class="store-pill store-pill--black">Apply</button>
          </form>
          ${promoStatus ? `<div class="cart-promo-message"><span role="status">${escape(promoStatus)}</span>
            <button type="button" data-action="remove-promo">Remove</button></div>` : ""}
          <button type="button" class="store-pill store-pill--black store-pill--wide cart-checkout" data-action="checkout">Go to Checkout ${icon("arrowRight", 20)}</button>
        </aside>
      </div>` : `<div class="store-empty">
        <h2>Your cart is empty</h2><p>Find something that fits your style.</p>
        <a href="#catalog" class="store-pill store-pill--black">Shop Now</a>
      </div>`}
    </div></div>`;
  }

  return { catalog, product, cart };
})();
