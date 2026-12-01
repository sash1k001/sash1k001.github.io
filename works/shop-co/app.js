(() => {
  "use strict";

  const { products, reviews, colors, sizes, styles, categories } = window.shopData;
  const views = window.shopViews;
  const byId = new Map(products.map(product => [product.id, product]));
  const catalogOrder = ["gradient-tee", "polo-tipping", "black-striped", "skinny-jeans", "checkered-shirt", "striped-tee", "vertical-shirt", "graphic-tee", "bermuda"];
  const relatedOrder = ["contrast-polo", "gradient-tee", "polo-tipping", "black-striped", "one-life"];
  const main = document.querySelector("#main");
  const header = document.querySelector("#site-header");
  const promotion = document.querySelector("#promotion");
  const dialog = document.querySelector("#site-dialog");
  const status = document.querySelector("#status");
  const iconPaths = {
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4 4"/>',
    cart: '<path d="M2.5 4h3l2.4 11h10.7l2.4-8H6.3"/><circle cx="9.5" cy="20" r="1"/><circle cx="17.5" cy="20" r="1"/>',
    user: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="9.3" r="2.9"/><path d="M5.5 18.1c1.8-4.9 11.2-4.9 13 0"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    right: '<path d="m9 6 6 6-6 6"/>',
    left: '<path d="m15 6-6 6 6 6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronUp: '<path d="m6 15 6-6 6 6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    chevronLeft: '<path d="m15 6-6 6 6 6"/>',
    arrowLeft: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    arrowRight: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    verified: '<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="m8 12 2.7 2.7 5.3-5.3" stroke="white" stroke-width="1.7"/>',
    star: '<path d="m12 2 3.02 6.12 6.75.98-4.89 4.77 1.15 6.73L12 17.42l-6.03 3.18 1.15-6.73-4.89-4.77 6.75-.98L12 2Z" fill="currentColor" stroke="none"/>',
    sparkle: '<path d="M12 0C11.3 7 7 11.4 0 12c7 .6 11.3 5.1 12 12 .7-6.9 5-11.4 12-12-7-.6-11.3-5-12-12Z" fill="currentColor" stroke="none"/>',
    filter: '<path d="M3 6h5m5 0h8M3 12h10m5 0h3M3 18h5m5 0h8"/><circle cx="10.5" cy="6" r="2"/><circle cx="15.5" cy="12" r="2"/><circle cx="10.5" cy="18" r="2"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/>',
    tag: '<path d="M20 13 13 20l-9-9V4h7z"/><circle cx="8.5" cy="8.5" r="1"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.6h.01"/>',
    facebook: '<path d="M14.5 3c-3 0-4.5 1.7-4.5 4.7V21m-3-10h8"/>',
    twitter: '<path d="M21 6.1c-.7.4-1.6.6-2.4.7a4 4 0 0 0-7 3.6C8.2 10.2 5.1 8.6 3.2 6c-1.1 2.1-.4 3.9 1.1 5-.7 0-1.3-.2-1.8-.5.2 2 1.4 3.2 3.2 3.6-.6.2-1.2.2-1.8.1.7 1.7 2 2.6 3.8 2.6A8.1 8.1 0 0 1 3 18.3c5.9 3.5 15.9.4 16.4-9.9.7-.7 1-1.2 1.6-2.3Z" fill="currentColor" stroke="none"/>',
    github: '<circle cx="12" cy="12" r="9"/><path d="M9 20v-3c-3 0-3-1.5-4-2m10 5v-3c0-1-.3-1.4-.7-1.9 2.4-.4 3.7-1.4 3.7-4.1 0-1.1-.4-2-1-2.7.1-.7.1-1.6-.4-2.3-1 0-2 .4-2.6 1-1.3-.3-2.7-.3-4 0-.6-.6-1.6-1-2.6-1-.5.7-.5 1.6-.4 2.3-.6.7-1 1.6-1 2.7 0 2.7 1.3 3.7 3.7 4.1-.4.5-.7.9-.7 1.9v3"/>'
  };

  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  function icon(name, size = 24) {
    const aliases = { "check-circle": "verified", sliders: "filter" };
    const key = aliases[name] || name.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[key] || ""}</svg>`;
  }
  const asset = filename => `assets/${encodeURIComponent(filename)}`;
  const money = value => `$${Number.isInteger(value) ? value : value.toFixed(2)}`;
  const sale = product => Math.round((1 - product.price / product.oldPrice) * 100);

  function stars(rating) {
    return `<span class="star-list" aria-label="${rating} out of 5 stars">${Array.from({ length: 5 }, (_, i) => {
      const progress = Math.round(Math.max(0, Math.min(1, rating - i)) * 100);
      return `<span class="star-unit" aria-hidden="true">${icon("star", 18)}<span class="star-fill" style="width:${progress}%">${icon("star", 18)}</span></span>`;
    }).join("")}</span>`;
  }

  function card(product) {
    return `<article class="product-card">
      <a href="#product/${product.id}">
        <img src="${asset(product.image)}" alt="" width="295" height="298" loading="lazy">
        <h3>${escape(product.name)}</h3>
      </a>
      <div class="card-rating">${stars(product.rating)} <small aria-hidden="true">${product.rating}/5</small></div>
      <p class="card-price">${money(product.price)}${product.oldPrice ? ` <s>${money(product.oldPrice)}</s> <span class="sale-badge">-${sale(product)}%</span>` : ""}</p>
    </article>`;
  }
  window.shopUI = { icon, money, escape, card, stars, asset };

  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(`shopco-${key}`)) ?? fallback; }
    catch { return fallback; }
  }

  function save(key, value) {
    try { localStorage.setItem(`shopco-${key}`, JSON.stringify(value)); }
    catch { /* The session remains usable when storage is disabled. */ }
  }

  const state = {
    cart: load("cart", []),
    promo: load("promo", ""),
    email: load("account", ""),
    subscribers: load("subscribers", []),
    extraReviews: load("reviews", {}),
    dismissed: load("announcement", false),
    filterOpen: false,
    mobilePanel: "",
    productId: "",
    product: null,
    route: null,
    filters: null
  };

  function catalogLink(fields = {}) {
    const params = new URLSearchParams(Object.entries(fields).filter(([, value]) => value !== ""));
    return `#catalog${params.size ? `?${params}` : ""}`;
  }

  function readRoute() {
    const [path, search = ""] = location.hash.slice(1).split("?");
    const [page, id] = path.split("/");
    return { page: page || "home", id, params: new URLSearchParams(search) };
  }

  function readFilters(params) {
    return {
      category: params.get("category") ?? "", style: params.get("style") ?? "", color: params.get("color") ?? "",
      size: params.get("size") ?? "", sort: params.get("sort") ?? "popular", query: params.get("query") ?? "",
      max: params.has("max") ? Math.max(0, Math.min(300, Number(params.get("max")) || 0)) : 300,
      page: Math.max(1, Number(params.get("page")) || 1), collection: params.get("collection") ?? ""
    };
  }

  function cartItems() {
    return state.cart.filter(item => byId.has(item.id)).map(item => ({ ...item, product: byId.get(item.id) }));
  }

  function searchForm(value) {
    return `<form class="search" role="search" data-form="search">
      <button type="submit" aria-label="Search">${icon("search", 23)}</button>
      <label class="sr-only" for="search-${value}">Search for products</label>
      <input id="search-${value}" name="query" type="search" placeholder="Search for products..." value="${escape(state.filters?.query)}">
    </form>`;
  }

  function renderHeader() {
    const count = cartItems().reduce((sum, item) => sum + item.quantity, 0);
    const isMenu = state.mobilePanel === "menu";
    const isSearch = state.mobilePanel === "search";
    promotion.innerHTML = state.dismissed ? "" : `<div class="announcement"><div class="container">
      <p>Sign up and get 20% off your first order. <a href="#account" data-action="offer">Sign Up Now</a></p>
      <button type="button" class="icon-button" data-action="dismiss-promotion" aria-label="Dismiss offer">${icon("close", 19)}</button>
    </div></div>`;
    const links = `<a href="#catalog?collection=Sale">On Sale</a><a href="#catalog?collection=New+Arrivals">New Arrivals</a><a href="#brands" data-action="brands">Brands</a>`;
    header.className = "site-header";
    header.innerHTML = `<div class="container nav-bar">
      <button type="button" class="icon-button menu-trigger" data-action="mobile-menu" aria-label="Menu" aria-expanded="${isMenu}">${icon(isMenu ? "close" : "menu")}</button>
      <a href="#home" class="logo" aria-label="SHOP.CO home">SHOP.CO</a>
      <nav class="nav-links" aria-label="Main navigation">
        <details class="nav-shop"><summary>Shop ${icon("down", 15)}</summary><div class="shop-menu">
          <a href="#catalog">All clothing</a>
          ${styles.map(style => `<a href="${catalogLink({ style })}">${escape(style)}</a>`).join("")}
        </div></details>
        ${links}
      </nav>
      ${searchForm("desktop")}
      <div class="nav-actions">
        <button type="button" class="icon-button search-trigger" data-action="mobile-search" aria-label="Search" aria-expanded="${isSearch}">${icon("search")}</button>
        <a href="#cart" class="icon-button" aria-label="Cart${count ? `, ${count} items` : ""}">${icon("cart")}${count ? `<span class="cart-count">${count}</span>` : ""}</a>
        <button type="button" class="icon-button" data-action="account" aria-label="Account">${icon("user")}</button>
      </div>
    </div>
    ${state.mobilePanel ? `<nav class="container mobile-nav" aria-label="${isSearch ? "Search" : "Mobile navigation"}">${isSearch ? searchForm("mobile") : `<a href="#catalog">Shop</a>${links}`}</nav>` : ""}`;
  }

  const footerGroups = [
    ["COMPANY", ["About", "Features", "Works", "Career"]],
    ["HELP", ["Customer Support", "Delivery Details", "Terms & Conditions", "Privacy Policy"]],
    ["FAQ", ["Account", "Manage Deliveries", "Orders", "Payments"]],
    ["RESOURCES", ["Free eBooks", "Development Tutorial", "How to – Blog", "YouTube Playlist"]]
  ];

  function renderFooter() {
    document.querySelector("#site-footer").innerHTML = `
      <div class="container newsletter">
        <h2>STAY UPTO DATE ABOUT OUR LATEST OFFERS</h2>
        <form data-form="newsletter">
          <label>${icon("mail", 21)}<span class="sr-only">Email address</span><input type="email" name="email" placeholder="Enter your email address" required autocomplete="email"></label>
          <button type="submit" class="button button-outline">Subscribe to Newsletter</button>
        </form>
      </div>
      <div class="footer-base">
        <div class="container footer-navigation">
          <div class="footer-about"><a href="#home" class="logo">SHOP.CO</a>
            <p>We have clothes that suit your style and that you’re proud to wear. From women to men.</p>
            <div class="socials">${["Twitter", "Facebook", "Instagram", "GitHub"].map(name => `<button class="icon-button" type="button" aria-label="${name}" data-action="info" data-value="${name}">${icon(name.toLowerCase(), 16)}</button>`).join("")}</div>
          </div>
          ${footerGroups.map(([title, links]) => `<div class="footer-column"><h3>${title}</h3>${links.map(label => {
            const action = label === "Account" ? "account" : "info";
            return `<a href="#info" data-action="${action}" data-value="${escape(label)}">${escape(label)}</a>`;
          }).join("")}</div>`).join("")}
        </div>
        <div class="container footer-caption">
          <p>Shop.co · Design by <a href="https://www.figma.com/community/file/1273571982885059508/e-commerce-website-template-freebie" target="_blank" rel="noopener noreferrer">Hamza Naeem</a></p>
          <div class="payment-list" aria-label="Payment methods shown in the design">${[["Visa", "visa"], ["Mastercard", "mastercard"], ["PayPal", "paypal"], ["Apple Pay", "apple-pay"], ["Google Pay", "google-pay"]].map(([label, file]) => `<img src="${asset(`${file}.svg`)}" alt="${label}" width="46" height="31" loading="lazy">`).join("")}</div>
        </div>
      </div>`;
  }

  function shelf(title, collection, entries) {
    return `<section class="container home-shelf"><h2>${title}</h2><div class="product-grid">${entries.map(card).join("")}</div>
      <a href="${catalogLink({ collection })}" class="button button-outline">View All</a></section>`;
  }

  function renderHome() {
    const brands = [["Versace", "versace"], ["Zara", "zara"], ["Gucci", "gucci"], ["Prada", "prada"], ["Calvin Klein", "calvin-klein"]];
    return `<section class="hero">
      <div class="container">
        <div class="hero-content">
          <h1>FIND CLOTHES THAT MATCHES YOUR STYLE</h1>
          <p>Browse through our diverse range of meticulously crafted garments, designed to bring out your individuality and cater to your sense of style.</p>
          <a href="#catalog" class="button button-dark">Shop Now</a>
          <dl class="hero-stats">
            <div><dt>200+</dt><dd>International Brands</dd></div>
            <div><dt>2,000+</dt><dd>High-Quality Products</dd></div>
            <div><dt>30,000+</dt><dd>Happy Customers</dd></div>
          </dl>
        </div>
        <div class="hero-picture">
          <picture>
            <source media="(max-width: 760px)" srcset="${asset("hero-mobile.webp")}">
            <img src="${asset("hero.webp")}" alt="Two models wearing layered black and white streetwear" fetchpriority="high">
          </picture>
          <span class="hero-star hero-star-large">${icon("sparkle", 102)}</span>
          <span class="hero-star hero-star-small">${icon("sparkle", 56)}</span>
        </div>
      </div>
    </section>
    <section class="brands" id="brands" aria-label="Featured brands"><div class="container brand-list">
      ${brands.map(([name, file]) => `<img src="${asset(`${file}-logo.svg`)}" alt="${name}">`).join("")}
    </div></section>
    ${shelf("NEW ARRIVALS", "New Arrivals", products.slice(0, 4))}
    ${shelf("TOP SELLING", "Top Selling", products.slice(4, 8))}
    <section class="container dress">
      <h2>BROWSE BY DRESS STYLE</h2>
      <div class="dress-grid">${styles.map(style => `<a href="${catalogLink({ style })}"><img src="${asset(`${style.toLowerCase()}.webp`)}" alt="" loading="lazy"><span>${escape(style)}</span></a>`).join("")}</div>
    </section>
    <section class="container testimonials">
      <div class="testimonials-header"><h2>OUR HAPPY CUSTOMERS</h2><div class="review-controls">
        <button type="button" class="icon-button" data-action="home-review-prev" aria-label="Previous reviews">${icon("arrowLeft", 23)}</button>
        <button type="button" class="icon-button" data-action="home-review-next" aria-label="Next reviews">${icon("arrowRight", 23)}</button>
      </div></div>
      <div class="review-track" tabindex="0" aria-label="Customer reviews">
        ${reviews.slice(0, 5).map(review => `<article class="home-review">${stars(review.rating)}
          <h3>${escape(review.name)} <span class="verified" aria-label="Verified customer">${icon("verified", 21)}</span></h3><p>“${escape(review.text)}”</p></article>`).join("")}
      </div>
    </section>`;
  }

  function renderCatalog(filters) {
    const first = catalogOrder.map(id => byId.get(id)).filter(Boolean);
    const sorted = [...first, ...products.filter(product => !catalogOrder.includes(product.id))];
    const query = filters.query.trim().toLowerCase();
    const collection = {
      "New Arrivals": products.slice(0, 4), "Top Selling": products.slice(4, 8), Sale: products.filter(product => product.oldPrice)
    };
    const selected = (Object.hasOwn(collection, filters.collection) ? collection[filters.collection] : sorted).filter(product => (
      (!filters.category || product.category === filters.category) &&
      (!filters.style || product.style === filters.style) &&
      (!filters.color || product.colors.includes(filters.color)) &&
      (!filters.size || product.sizes.includes(filters.size)) &&
      (!query || [product.name, product.category, product.style, product.description, ...product.colors].join(" ").toLowerCase().includes(query)) &&
      product.price <= filters.max
    ));
    if (filters.sort === "price-low") selected.sort((a, b) => a.price - b.price);
    if (filters.sort === "price-high") selected.sort((a, b) => b.price - a.price);
    if (filters.sort === "newest") selected.sort((a, b) => products.indexOf(a) - products.indexOf(b));
    const pageSize = 9;
    const pageCount = Math.max(1, Math.ceil(selected.length / pageSize));
    filters.page = Math.min(pageCount, Math.floor(filters.page));
    const start = (filters.page - 1) * pageSize;
    return views.catalog({ products: selected.slice(start, start + pageSize), filters, colors, sizes, styles, categories, total: selected.length, pageCount, filterOpen: state.filterOpen });
  }

  function renderProduct(product) {
    if (state.productId !== product.id) {
      state.productId = product.id;
      state.product = { image: 0, color: product.colors[0], size: product.sizes.includes("Large") ? "Large" : product.sizes[0], quantity: 1, tab: "reviews", reviewSort: "latest", reviewCount: 6 };
    }
    const related = relatedOrder.map(id => byId.get(id)).filter(entry => entry && entry.id !== product.id).slice(0, 4);
    const entries = [...(state.extraReviews[product.id] ?? []), ...reviews.slice(5)];
    return views.product({ product, related, reviews: entries, productState: state.product, colors });
  }

  function renderCart() {
    const items = cartItems();
    const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const discount = state.promo === "SHOP20" ? Math.round(subtotal * 20) / 100 : 0;
    const delivery = items.length ? 15 : 0;
    const total = Math.round((subtotal - discount + delivery) * 100) / 100;
    return views.cart({ items, subtotal, discount, delivery, total, promo: state.promo });
  }

  function renderMain() {
    const { page, id } = state.route;
    const product = byId.get(id);
    if (page === "catalog") main.innerHTML = renderCatalog(state.filters);
    else if (page === "product" && product) main.innerHTML = renderProduct(product);
    else if (page === "cart") main.innerHTML = renderCart();
    else if (page === "home" || page === "brands") main.innerHTML = renderHome();
    else main.innerHTML = '<div class="container missing"><h1>Page not found</h1><a href="#catalog" class="button button-dark">Browse clothing</a></div>';
    const title = page === "cart" ? "Your Cart" : (page === "catalog" ? "Shop" : (product?.name || ""));
    document.title = title ? `${title} | SHOP.CO` : "SHOP.CO";
    syncFilterDialog();
  }

  function renderRoute(initial = false) {
    state.route = readRoute();
    state.filters = readFilters(state.route.params);
    state.filterOpen = false;
    state.mobilePanel = "";
    renderHeader();
    renderMain();
    if (!initial) main.focus({ preventScroll: true });
    if (state.route.page === "brands") document.querySelector("#brands")?.scrollIntoView();
    else if (!initial) window.scrollTo(0, 0);
  }

  function rerenderFrom(control) {
    const focus = ["action", "pick", "value", "key", "filter", "change", "page"].filter(key => control?.dataset[key] !== undefined);
    const wasFocused = control === document.activeElement;
    const inDrawer = Boolean(control?.closest("dialog"));
    const drawerScroll = main.querySelector("dialog")?.scrollTop ?? 0;
    const openGroups = [...main.querySelectorAll("details.filter-group")].map(group => group.open);
    renderMain();
    const drawer = main.querySelector("dialog");
    if (drawer?.open) drawer.scrollTop = drawerScroll;
    if (openGroups.length) main.querySelectorAll("details.filter-group").forEach((group, i) => { group.open = openGroups[i] ?? true; });
    if (wasFocused && focus.length) {
      const selector = focus.map(key => `[data-${key}="${CSS.escape(control.dataset[key])}"]`).join("");
      const replacement = (inDrawer ? drawer : main)?.querySelector(selector);
      if (replacement && !replacement.disabled) replacement.focus({ preventScroll: true });
    }
  }

  function syncFilterDialog() {
    const drawer = main.querySelector("dialog");
    if (state.filterOpen && drawer && !drawer.open) drawer.showModal();
  }

  function setFilters(update, control, reset = false) {
    const defaults = readFilters(new URLSearchParams());
    state.filters = { ...(reset ? defaults : state.filters), page: 1, ...update };
    const params = Object.fromEntries(Object.entries(state.filters).filter(([key, value]) => value !== defaults[key]));
    history.replaceState(null, "", catalogLink(params));
    rerenderFrom(control);
  }

  let toastTimer;
  function announce(message) {
    clearTimeout(toastTimer);
    status.textContent = message;
    toastTimer = setTimeout(() => { status.textContent = ""; }, 3400);
  }

  function openDialog(title, body) {
    dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${escape(title)}</h2>
      <button type="button" class="icon-button" data-action="close-dialog" aria-label="Close dialog">${icon("close")}</button></div>${body}`;
    if (!dialog.open) dialog.showModal();
  }

  function account(offer) {
    if (state.email) {
      openDialog("Your demo profile", `<p class="form-note">${escape(state.email)} · Use code SHOP20 in your cart for 20% off.</p>
        <form><button type="button" class="button button-outline" data-action="sign-out">Clear profile</button></form>`);
      return;
    }
    openDialog(offer ? "Get 20% off" : "Your account", `<p class="form-note">Save a demo profile on this device. Use SHOP20 in the cart for 20% off.</p>
      <form data-form="account"><label>Email address<input name="email" type="email" required autocomplete="email"></label>
      <button class="button button-dark" type="submit">Save profile</button></form>`);
  }

  function persistCart() {
    save("cart", state.cart);
    save("promo", state.promo);
    const panel = header.querySelector(".nav-actions a");
    const count = cartItems().reduce((sum, item) => sum + item.quantity, 0);
    panel.innerHTML = `${icon("cart")}${count ? `<span class="cart-count">${count}</span>` : ""}`;
    panel.setAttribute("aria-label", count ? `Cart, ${count} items` : "Cart");
  }

  function changeCart(action, control) {
    const item = state.cart.find(entry => entry.key === control.dataset.key);
    if (!item) return;
    if (action === "cart-remove" || (action === "cart-minus" && item.quantity === 1)) {
      state.cart = state.cart.filter(entry => entry !== item);
    } else {
      item.quantity = Math.min(99, item.quantity + (action === "cart-plus" ? 1 : -1));
    }
    persistCart();
    rerenderFrom(control);
  }

  function addToCart() {
    const product = byId.get(state.productId);
    const { color, size, quantity } = state.product;
    const key = `${product.id}|${color}|${size}`;
    const item = state.cart.find(entry => entry.key === key);
    if (item) item.quantity = Math.min(99, item.quantity + quantity);
    else state.cart.push({ key, id: product.id, color, size, quantity });
    persistCart();
    announce(`${product.name} added to your cart`);
  }

  function handleAction(action, control) {
    switch (action) {
      case "dismiss-promotion":
        state.dismissed = true;
        save("announcement", true);
        renderHeader();
        break;
      case "mobile-menu":
      case "mobile-search": {
        const panel = action === "mobile-menu" ? "menu" : "search";
        state.mobilePanel = state.mobilePanel === panel ? "" : panel;
        renderHeader();
        if (state.mobilePanel === "search") header.querySelector("#search-mobile")?.focus();
        else header.querySelector(`[data-action="${action}"]`)?.focus();
        break;
      }
      case "brands":
        if (state.route.page === "home" || state.route.page === "brands") {
          state.mobilePanel = "";
          renderHeader();
          document.querySelector("#brands")?.scrollIntoView({ behavior: "smooth" });
        } else location.hash = "brands";
        break;
      case "account":
      case "offer":
        account(action === "offer");
        break;
      case "sign-out":
        state.email = "";
        save("account", "");
        dialog.close();
        announce("Demo profile cleared");
        break;
      case "info": {
        const label = control.dataset.value;
        const detail = {
          About: "SHOP.CO is a clothing storefront demo based on the Figma Community design.",
          "Delivery Details": "Demo delivery is $15 per cart.",
          Payments: "This storefront is a demo. Checkout does not request or process payment.",
          "Privacy Policy": "Your demo cart, preferences and form entries are stored in this browser."
        };
        openDialog(label, `<p class="form-note">${escape(detail[label] || "This section is part of the storefront demo.")}</p>`);
        break;
      }
      case "close-dialog":
        dialog.close();
        break;
      case "home-review-prev":
      case "home-review-next": {
        const track = main.querySelector(".review-track");
        const step = track.firstElementChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
        const direction = action.endsWith("next") ? 1 : -1;
        track.scrollBy({ left: direction * step, behavior: "smooth" });
        break;
      }
      case "open-filters":
      case "close-filters":
        state.filterOpen = action === "open-filters";
        rerenderFrom(control);
        if (!state.filterOpen) main.querySelector('[data-action="open-filters"]')?.focus();
        break;
      case "clear-filters":
        setFilters({}, control, true);
        break;
      case "apply-filters":
        main.querySelector("#catalog-results")?.focus();
        main.querySelector("#catalog-results")?.scrollIntoView();
        break;
      case "product-minus":
      case "product-plus":
        state.product.quantity = Math.max(1, Math.min(99, state.product.quantity + (action === "product-plus" ? 1 : -1)));
        rerenderFrom(control);
        break;
      case "add-to-cart":
        addToCart();
        break;
      case "more-reviews":
        state.product.reviewCount += 6;
        rerenderFrom(control);
        break;
      case "write-review":
        openDialog("Write a review", `<form data-form="review">
          <label>Name<input name="name" required maxlength="45" autocomplete="name"></label>
          <label>Rating<select name="rating"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label>
          <label>Review<textarea name="text" required maxlength="600" rows="4"></textarea></label>
          <button type="submit" class="button button-dark">Post review</button></form>`);
        break;
      case "cart-minus":
      case "cart-plus":
      case "cart-remove":
        changeCart(action, control);
        break;
      case "remove-promo":
        state.promo = "";
        persistCart();
        renderMain();
        main.querySelector('[data-form="promo"] input')?.focus();
        announce("Promo code removed");
        break;
      case "checkout":
        if (!cartItems().length) break;
        openDialog("Demo checkout", `<p class="form-note">Place a sample order and clear your cart. No payment information is needed.</p>
          <form data-form="checkout"><button type="submit" class="button button-dark">Place demo order</button></form>`);
        break;
    }
  }

  document.addEventListener("click", event => {
    if (event.target.closest(".skip-link")) {
      event.preventDefault();
      main.focus();
      return;
    }
    const control = event.target.closest("[data-action], [data-filter], [data-pick], [data-page]");
    if (control) {
      if (control.matches("a")) event.preventDefault();
      const { action, filter, pick, page, value } = control.dataset;
      if (action) handleAction(action, control);
      if (filter) setFilters({ [filter]: state.filters[filter] === value ? "" : value }, control);
      if (page && !control.disabled) {
        setFilters({ page: Number(page) }, control);
        main.scrollIntoView();
      }
      if (pick) {
        state.product[pick] = pick === "image" ? Number(value) : value;
        rerenderFrom(control);
      }
    } else if (event.target.closest('a[href^="#"]')) {
      header.querySelector("details[open]")?.removeAttribute("open");
      if (event.target.closest('a[href^="#"]').hash === location.hash && state.mobilePanel) {
        state.mobilePanel = "";
        renderHeader();
      }
    } else if (!event.target.closest(".nav-shop")) {
      header.querySelector("details[open]")?.removeAttribute("open");
    }
  });

  document.addEventListener("change", event => {
    const { change } = event.target.dataset;
    if (change === "reviewSort") {
      state.product.reviewSort = event.target.value;
      rerenderFrom(event.target);
    }
    if (change === "sort" || change === "max") {
      setFilters({ [change]: change === "max" ? Number(event.target.value) : event.target.value }, event.target);
    }
  });

  document.addEventListener("keydown", event => {
    const tab = event.target.closest('[role="tab"]');
    if (!tab || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const tabs = [...tab.parentElement.querySelectorAll('[role="tab"]')];
    const index = tabs.indexOf(tab);
    const next = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    event.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  });

  document.addEventListener("input", event => {
    if (event.target.dataset.change === "max") {
      const output = event.target.parentElement.querySelector("output");
      if (output) output.value = money(Number(event.target.value));
    }
  });

  document.addEventListener("cancel", event => {
    if (event.target === dialog) return;
    if (state.filterOpen && main.contains(event.target)) {
      event.preventDefault();
      state.filterOpen = false;
      renderMain();
      main.querySelector('[data-action="open-filters"]')?.focus();
    }
  }, true);

  document.addEventListener("submit", event => {
    const { form } = event.target.dataset;
    if (!form) return;
    event.preventDefault();
    const fields = new FormData(event.target);
    if (form === "search") {
      const next = catalogLink({ query: fields.get("query").trim() });
      if (location.hash === next) renderRoute();
      else location.hash = next;
    }
    if (form === "newsletter") {
      const email = fields.get("email").trim().toLowerCase();
      if (!state.subscribers.includes(email)) state.subscribers.push(email);
      save("subscribers", state.subscribers);
      event.target.reset();
      announce("Newsletter signup saved on this device");
    }
    if (form === "account") {
      state.email = fields.get("email").trim();
      save("account", state.email);
      dialog.close();
      announce("Demo profile saved. Use SHOP20 in your cart.");
    }
    if (form === "promo") {
      const code = fields.get("code").trim().toUpperCase();
      if (code && code !== "SHOP20") {
        announce("That promo code is invalid");
        return;
      }
      state.promo = code;
      persistCart();
      renderMain();
      announce(code ? "20% discount applied" : "Promo code removed");
    }
    if (form === "review") {
      const name = fields.get("name").trim();
      const reviewText = fields.get("text").trim();
      if (!name || !reviewText) return;
      const review = { name, text: reviewText, verified: false, rating: Number(fields.get("rating")), date: new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(new Date()) };
      state.extraReviews[state.productId] = [review, ...(state.extraReviews[state.productId] ?? [])];
      save("reviews", state.extraReviews);
      state.product.tab = "reviews";
      state.product.reviewSort = "latest";
      dialog.close();
      renderMain();
      announce("Review saved on this device");
    }
    if (form === "checkout") {
      state.cart = [];
      state.promo = "";
      persistCart();
      dialog.close();
      renderMain();
      announce("Demo order placed");
    }
  });

  renderFooter();
  renderRoute(true);
  window.addEventListener("hashchange", () => renderRoute());
})();
