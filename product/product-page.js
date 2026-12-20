// ============================================================
// BOOKS CORNER - SINGLE PRODUCT PAGE
// Supabase Database Version
// ============================================================

// 1. Helper
function updateMetaTag(selector, attr, value) {
    const element = document.querySelector(selector);

    if (element && value !== undefined && value !== null) {
        element.setAttribute(attr, value);
    }
}

function esc(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


// ============================================================
// 2. Google Schema
// ============================================================

function updateSchemaData(product) {

    let script = document.querySelector(
        'script[type="application/ld+json"]'
    );

    if (!script) {
        script = document.createElement("script");
        script.type = "application/ld+json";
        document.head.appendChild(script);
    }

    const imageUrl = product.image || product.image_url || "";

    const schemaData = {
        "@context": "https://schema.org/",
        "@type": "Product",

        "name": product.nameEn,

        "image": [
            new URL(imageUrl, window.location.origin).href
        ],

        "description":
            product.description ||
            `${product.nameEn} - ${product.nameSi || ""} available at Books Corner Sri Lanka.`,

        "sku": String(product.id || product.slug),

        "brand": {
            "@type": "Brand",
            "name": "Books Corner"
        },

        "offers": {
            "@type": "Offer",
            "url": window.location.href,
            "priceCurrency": "LKR",
            "price": product.price,
            "priceValidUntil": "2027-12-31",
            "itemCondition": "https://schema.org/NewCondition",
            "availability": "https://schema.org/InStock"
        }
    };

    script.textContent = JSON.stringify(schemaData);
}


// ============================================================
// 3. Get Slug
// ============================================================

function getProductSlug() {

    const urlParams = new URLSearchParams(
        window.location.search
    );

    // Primary method:
    // product/index.html?slug=the-classic-package
    let slug = urlParams.get("slug");

    if (slug) {
        return slug.trim();
    }

    // Fallback for clean URL
    const pathSegments = window.location.pathname
        .split("/")
        .filter(Boolean);

    if (pathSegments.length) {

        const last = pathSegments[pathSegments.length - 1];

        if (
            last !== "product" &&
            last !== "index.html"
        ) {
            return decodeURIComponent(last);
        }
    }

    return null;
}


// ============================================================
// 4. Convert Database Row → Website Product Object
// ============================================================

function normalizeProduct(row) {

    return {
        id: row.id,

        nameEn: row.name_en,
        nameSi: row.name_si,

        category: row.category,

        price: Number(row.price || 0),
        oldPrice: Number(row.old_price || row.price || 0),

        image: row.image_url || row.image || "",

        slug: row.slug,

        description: row.description || ""
    };
}


// ============================================================
// 5. Load Single Product
// ============================================================

async function loadSingleProduct() {

    const productWrapper =
        document.getElementById("single-product-wrapper");

    const productSuggestion =
        document.getElementById("productsGridContainerX") ||
        document.getElementById("productsGridContainer");

    if (!productWrapper) {
        return;
    }


    // --------------------------------------------------------
    // Get slug
    // --------------------------------------------------------

    const slug = getProductSlug();

    if (!slug) {

        productWrapper.innerHTML = `
            <div style="text-align:center;padding:50px;">
                <h2>Product not found!</h2>
            </div>
        `;

        return;
    }


    // --------------------------------------------------------
    // Check Supabase
    // --------------------------------------------------------

    if (
        typeof supabaseClient === "undefined" ||
        !supabaseClient
    ) {

        console.error(
            "Supabase client is not available."
        );

        productWrapper.innerHTML = `
            <div style="text-align:center;padding:50px;">
                <h2>Unable to load product.</h2>
                <p>Database connection is not available.</p>
            </div>
        `;

        return;
    }


    // --------------------------------------------------------
    // Show loading
    // --------------------------------------------------------

    productWrapper.innerHTML = `
        <div style="
            text-align:center;
            padding:70px 20px;
        ">
            <div class="ak-spinner"></div>
            <p style="margin-top:20px;">
                Loading product...
            </p>
        </div>
    `;


    try {

        // ----------------------------------------------------
        // Get product from Supabase
        // ----------------------------------------------------

        const {
            data,
            error
        } = await supabaseClient
            .from("products")
            .select("*")
            .eq("slug", slug)
            .maybeSingle();


        if (error) {

            console.error(
                "Supabase product error:",
                error
            );

            throw error;
        }


        if (!data) {

            productWrapper.innerHTML = `
                <div style="
                    text-align:center;
                    padding:70px 20px;
                ">
                    <h2>Product not found!</h2>
                    <p>
                        No product found for:
                        <strong>${esc(slug)}</strong>
                    </p>
                </div>
            `;

            return;
        }


        // ----------------------------------------------------
        // Convert DB row
        // ----------------------------------------------------

        const product = normalizeProduct(data);


        // ====================================================
        // SEO
        // ====================================================

        const pageTitle =
            `${product.nameEn} | Books Corner Akuru Kiyaweema`;

        document.title = pageTitle;


        const metaDesc =
            product.description ||
            `${product.nameEn} - ${product.nameSi || ""} available at Books Corner Akuru Kiyaweema Sri Lanka.`;


        updateMetaTag(
            'meta[name="description"]',
            "content",
            metaDesc
        );

        updateMetaTag(
            'meta[property="og:title"]',
            "content",
            pageTitle
        );

        updateMetaTag(
            'meta[property="og:description"]',
            "content",
            metaDesc
        );

        updateMetaTag(
            'meta[property="og:image"]',
            "content",
            product.image
        );

        updateMetaTag(
            'meta[property="product:price:amount"]',
            "content",
            product.price
        );

        updateMetaTag(
            'meta[property="product:price:currency"]',
            "content",
            "LKR"
        );


        updateSchemaData(product);


        // ====================================================
        // Price
        // ====================================================

        const oldPrice =
            product.oldPrice || product.price;

        const hasDiscount =
            oldPrice > product.price;

        const discount =
            hasDiscount
                ? Math.round(
                    ((oldPrice - product.price) /
                        oldPrice) * 100
                )
                : 0;


       
// ====================================================
// MAIN PRODUCT — PREMIUM WARM MINIMAL DESIGN
// ====================================================

productWrapper.innerHTML = `

    <section class="bc-product-view">

        <!-- PRODUCT IMAGE -->
        <div class="bc-product-visual">

            <div class="bc-product-image-shell">

                ${
                    hasDiscount
                    ? `<span class="bc-product-discount">${discount}% OFF</span>`
                    : ""
                }

                <img
                    class="bc-product-image"
                    src="${esc(product.image)}"
                    alt="${esc(product.nameEn)}"
                >

                <div class="bc-image-brand">
                    <span>BOOKS</span>
                    <span>CORNER</span>
                </div>

            </div>

            <div class="bc-image-caption">
                <span>BOOKS CORNER COLLECTION</span>
                <span>NO. ${esc(product.id)}</span>
            </div>

        </div>


        <!-- PRODUCT INFORMATION -->
        <div class="bc-product-info">

            <div class="bc-product-eyebrow">
                <span class="bc-eyebrow-dot"></span>
                ${esc(product.category || "COLLECTION")}
            </div>


            <h1 class="bc-product-title">
                ${esc(product.nameEn)}
            </h1>


            <p class="bc-product-title-si si">
                ${esc(product.nameSi)}
            </p>


            <div class="bc-product-divider"></div>


            <!-- PRICE -->
            <div class="bc-price-area">

                <div class="bc-price-label">
                    SPECIAL PRICE
                </div>

                <div class="bc-price-row">

                    <span class="bc-current-price">
                        Rs. ${product.price.toLocaleString()}
                    </span>

                    ${
                        hasDiscount
                        ? `
                            <span class="bc-old-price">
                                Rs. ${oldPrice.toLocaleString()}
                            </span>
                        `
                        : ""
                    }

                </div>

                ${
                    hasDiscount
                    ? `
                        <span class="bc-saving-text">
                            You save Rs.
                            ${(oldPrice - product.price).toLocaleString()}
                        </span>
                    `
                    : ""
                }

            </div>


            <!-- DESCRIPTION -->
            <div class="bc-product-description">

                <h3>About this product</h3>

                <p>
                    ${
                        product.description
                        ? esc(product.description)
                        : `Discover ${esc(product.nameEn)} at Books Corner.`
                    }
                </p>

            </div>


            <!-- PRODUCT DETAILS -->
            <div class="bc-product-meta">

                <div class="bc-meta-item">
                    <span class="bc-meta-icon">
                        <i class="bi bi-bookmark-check"></i>
                    </span>

                    <div>
                        <strong>Books Corner</strong>
                        <small>Carefully selected</small>
                    </div>
                </div>

                <div class="bc-meta-item">
                    <span class="bc-meta-icon">
                        <i class="bi bi-box-seam"></i>
                    </span>

                    <div>
                        <strong>Product ID</strong>
                        <small>#${esc(product.id)}</small>
                    </div>
                </div>

            </div>


            <!-- ADD TO CART -->
            <div class="bc-product-actions">

                <button
                    class="bc-add-cart-btn"
                    data-add-cart
                    data-id="${esc(product.id)}"
                    data-name-en="${esc(product.nameEn)}"
                    data-name-si="${esc(product.nameSi)}"
                    data-price="${product.price}"
                    data-image="${esc(product.image)}"
                    data-slug="${esc(product.slug)}"
                >

                    <span class="bc-cart-btn-icon">
                        <i class="bi bi-bag-plus"></i>
                    </span>

                    <span>Add to Cart</span>

                    <i class="bi bi-arrow-up-right bc-cart-arrow"></i>

                </button>

                <p class="bc-cart-note">
                    <i class="bi bi-shield-check"></i>
                    Add this item to your shopping bag.
                </p>

            </div>

        </div>

    </section>

    <div class="bc-product-bottom-line"></div>



        `;


        // ====================================================
        // Related Products
        // ====================================================

        if (productSuggestion) {

            productSuggestion.innerHTML = `

                <div
                    class="section-title"
                    style="
                        text-align:center;
                        margin-bottom:1.5rem;
                    "
                >

                    <h2 id="productsHeading">
                        ~ You May Also Like ~
                    </h2>

                    <div class="title-line"></div>

                </div>


                <div
                    class="products-grid"
                    id="relatedProductsGrid"
                >
                </div>

            `;


            // ------------------------------------------------
            // Get related products from database
            // ------------------------------------------------

            const {
                data: relatedData,
                error: relatedError
            } = await supabaseClient
                .from("products")
                .select("*")
                .eq("category", data.category)
                .neq("slug", slug)
                .limit(8);


            if (relatedError) {

                console.error(
                    "Related products error:",
                    relatedError
                );

                return;
            }


            const relatedProducts =
                (relatedData || [])
                    .map(normalizeProduct);


            const relatedGrid =
                document.getElementById(
                    "relatedProductsGrid"
                );


            // ------------------------------------------------
            // Render related products
            // ------------------------------------------------

            if (
                relatedGrid &&
                relatedProducts.length
            ) {

                relatedGrid.innerHTML =
                    relatedProducts
                        .map(prod => {

                            const prodOld =
                                prod.oldPrice ||
                                prod.price;

                            const prodDiscount =
                                prodOld > prod.price
                                    ? Math.round(
                                        (
                                            (prodOld -
                                                prod.price) /
                                            prodOld
                                        ) * 100
                                    )
                                    : 0;

                            return `

                                <article
                                    class="product-card"
                                >

                                    ${
                                        prodDiscount
                                            ? `
                                                <span
                                                    class="discount-label"
                                                >
                                                    ${prodDiscount}% OFF
                                                </span>
                                              `
                                            : ""
                                    }


                                    <a
                                        href="/product/index.html?slug=${encodeURIComponent(prod.slug)}"
                                    >

                                        <img
                                            src="${esc(prod.image)}"
                                            alt="${esc(prod.nameEn)}"
                                            loading="lazy"
                                        >

                                    </a>


                                    <div
                                        class="product-card-body"
                                    >

                                        <div
                                            class="product-card-cat"
                                        >
                                            ${esc(prod.category)}
                                        </div>


                                        <h3
                                            class="product-card-name"
                                        >

                                            <a
                                                href="/product/index.html?slug=${encodeURIComponent(prod.slug)}"
                                                style="
                                                    text-decoration:none;
                                                    color:inherit;
                                                "
                                            >
                                                ${esc(prod.nameEn)}
                                            </a>

                                        </h3>


                                        <p
                                            class="product-card-name-si si"
                                        >
                                            ${esc(prod.nameSi)}
                                        </p>


                                        <div
                                            class="product-card-price"
                                        >

                                            <span
                                                class="price-current"
                                            >
                                                Rs.
                                                ${prod.price.toLocaleString()}
                                            </span>

                                            ${
                                                prodOld > prod.price
                                                    ? `
                                                        <span
                                                            class="price-old"
                                                        >
                                                            <del>
                                                                Rs.
                                                                ${prodOld.toLocaleString()}
                                                            </del>
                                                        </span>
                                                      `
                                                    : ""
                                            }

                                        </div>


                                        <div
                                            class="product-card-actions"
                                        >

                                            <button
                                                class="btn-add-cart"
                                                data-add-cart
                                                data-id="${esc(prod.id)}"
                                                data-name-en="${esc(prod.nameEn)}"
                                                data-name-si="${esc(prod.nameSi)}"
                                                data-price="${prod.price}"
                                                data-image="${esc(prod.image)}"
                                                data-slug="${esc(prod.slug)}"
                                            >

                                                <i
                                                    class="bi bi-bag-plus"
                                                ></i>

                                                Add to Cart

                                            </button>

                                        </div>

                                    </div>

                                </article>

                            `;
                        })
                        .join("");

            }

        }


    } catch (error) {

        console.error(
            "Single product loading failed:",
            error
        );

        productWrapper.innerHTML = `

            <div
                style="
                    text-align:center;
                    padding:70px 20px;
                "
            >

                <h2>
                    Unable to load product
                </h2>

                <p>
                    Please try again later.
                </p>

            </div>

        `;
    }
}


// ============================================================
// 6. Start
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    loadSingleProduct
);
