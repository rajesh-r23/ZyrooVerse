
const navLinks = document.querySelectorAll(".nav-link");
const indicator = document.querySelector(".nav-indicator");

function updateActiveLink() {
    const currentPage =
        window.location.pathname.split("/").pop() || "index.html";

    let activeLink;

    if (currentPage === "shop.html") {
        activeLink = document.querySelector("#shop");
    } else if (currentPage === "gallery.html") {
        activeLink = document.querySelector("#gallery");
    } else {
        activeLink = document.querySelector("#home");
    }

    navLinks.forEach(link => link.classList.remove("active"));

    if (activeLink) {
        activeLink.classList.add("active");

        if (indicator) {
            indicator.style.width = activeLink.offsetWidth + "px";
            indicator.style.left = activeLink.offsetLeft + "px";
        }
    }
}

window.addEventListener("DOMContentLoaded", updateActiveLink);
window.addEventListener("resize", updateActiveLink);


// ===============================
// MOBILE MENU
// ===============================

const menubar = document.querySelector(".menubar");
const navLinksContainer = document.querySelector(".nav-links");

if (menubar && navLinksContainer) {
    menubar.addEventListener("click", function () {
        navLinksContainer.classList.toggle("Showmenu");
    });
}


// ===============================
// SCROLL ANIMATION
// ===============================

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.2
});

document.querySelectorAll(".craft-infoTitle").forEach(element => {
    observer.observe(element);
});

document.querySelectorAll(".Craftinfo-card").forEach(element => {
    observer.observe(element);
});


// ===============================
// OPEN PRODUCT DETAILS
// ===============================

window.openProduct = function (card) {
    if (!card) {
        console.error("Product card not found!");
        return;
    }

    const productId = card.dataset.id;

    if (!productId) {
        alert("Product ID is missing!");
        console.error("Card dataset:", card.dataset);
        return;
    }

    window.location.href =
        `product-details.html?id=${encodeURIComponent(productId)}`;
};


// ===============================
// DYNAMIC PRODUCTS FROM MONGODB
// ===============================

const productsContainer =
    document.getElementById("productsContainer");

if (productsContainer) {

    let allProducts = [];
    let currentPage = 1;
    const productsPerPage = 12;

    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    const pageNumbers = document.getElementById("pageNumbers");

    async function fetchProducts() {
        try {
            const response = await fetch("/api/products");

            if (!response.ok) {
                throw new Error("Failed to fetch products");
            }

            const data = await response.json();

            allProducts = data.products || [];

            if (allProducts.length === 0) {
                productsContainer.textContent =
                    "No products available.";
                return;
            }

            displayProducts();

        } catch (error) {
            console.error("Product Error:", error);

            productsContainer.textContent =
                "Unable to load products. Please try again.";
        }
    }


    function displayProducts() {

        productsContainer.innerHTML = "";

        const start = (currentPage - 1) * productsPerPage;
        const end = start + productsPerPage;

        const currentProducts =
            allProducts.slice(start, end);

        currentProducts.forEach(product => {

            const card = document.createElement("div");

            card.className = "product-card";
            card.dataset.id = product._id;
            card.dataset.name = product.name;
            card.dataset.price = product.price;
            card.dataset.image = product.image;
            card.dataset.description = product.description;


            // PRODUCT IMAGE

            const imageBox = document.createElement("div");
            imageBox.className = "product-image";

            const image = document.createElement("img");

            image.src = product.image.startsWith("/")
                ? product.image
                : "/" + product.image;

            image.alt = product.name;


            // VIEW DETAILS BUTTON

            const viewButton = document.createElement("button");

            viewButton.className = "view-details";
            viewButton.textContent = "VIEW DETAILS";

            viewButton.addEventListener("click", function () {
                window.openProduct(card);
            });

            imageBox.appendChild(image);
            imageBox.appendChild(viewButton);


            // PRODUCT INFORMATION

            const info = document.createElement("div");
            info.className = "product-info";

            const heading = document.createElement("div");
            heading.className = "product-heading";

            const name = document.createElement("h3");
            name.textContent = product.name;

            const rating = document.createElement("span");
            rating.className = "rating";
            rating.textContent =
                "★ " + Number(product.rating ?? 5).toFixed(1);

            const price = document.createElement("p");
            price.className = "price";
            price.textContent = "₹" + product.price;

            heading.appendChild(name);
            heading.appendChild(rating);

            info.appendChild(heading);
            info.appendChild(price);


            // ADD TO PAGE

            card.appendChild(imageBox);
            card.appendChild(info);

            productsContainer.appendChild(card);

            observer.observe(card);

        });

        updatePagination();
    }


    // ===============================
    // PAGINATION
    // ===============================

    function updatePagination() {

        const totalPages =
            Math.ceil(allProducts.length / productsPerPage);

        if (pageNumbers) {
            pageNumbers.innerHTML = "";

            for (let i = 1; i <= totalPages; i++) {

                const button = document.createElement("button");

                button.textContent = i;

                if (i === currentPage) {
                    button.classList.add("active");
                }

                button.addEventListener("click", () => {
                    currentPage = i;
                    displayProducts();
                });

                pageNumbers.appendChild(button);
            }
        }

        if (prevBtn) {
            prevBtn.disabled = currentPage === 1;
        }

        if (nextBtn) {
            nextBtn.disabled = currentPage === totalPages;
        }
    }


    if (prevBtn) {
        prevBtn.addEventListener("click", () => {

            if (currentPage > 1) {
                currentPage--;
                displayProducts();
            }

        });
    }


    if (nextBtn) {
        nextBtn.addEventListener("click", () => {

            const totalPages =
                Math.ceil(allProducts.length / productsPerPage);

            if (currentPage < totalPages) {
                currentPage++;
                displayProducts();
            }

        });
    }


    fetchProducts();
}


// ===============================
// SINGLE PRODUCT DETAILS PAGE
// ===============================

const productDetailsImage =
    document.getElementById("productImage");

if (productDetailsImage) {

    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    async function fetchProductDetails() {

        try {

            if (!productId) {
                throw new Error("Product ID not found");
            }

            const response = await fetch(
                `/api/products/${encodeURIComponent(productId)}`
            );

            if (!response.ok) {
                throw new Error("Product not found");
            }

            const product = await response.json();

            const addToCartBtn = document.getElementById("addToCartBtn");

if (addToCartBtn) {
    addToCartBtn.addEventListener("click", function () {

        addToCart({
            id: product._id,
            name: product.name,
            price: product.price,
            image: product.image
        });

    });
}

            document.getElementById("productName").textContent =
                product.name;

            document.getElementById("productPrice").textContent =
                "₹" + product.price;

            document.getElementById("productDescription").textContent =
                product.description;

            productDetailsImage.src =
                product.image.startsWith("/")
                    ? product.image
                    : "/" + product.image;

            productDetailsImage.alt = product.name;

        } catch (error) {

            console.error("Product Details Error:", error);

            document.querySelector(".product-details").innerHTML =
                "<h2>Product not found!</h2>";

        }
    }

    fetchProductDetails();
}

document.querySelectorAll(".product-cardHome").forEach(card => {
    card.style.cursor = "pointer";

    card.addEventListener("click", function () {
        window.openProduct(card);
    });
});

// ===============================
// DISPLAY CART PRODUCTS
// ===============================

const cartItemsContainer = document.getElementById("cartItems");

if (cartItemsContainer) {

    function displayCart() {

        const cart = JSON.parse(localStorage.getItem("cart")) || [];

        cartItemsContainer.innerHTML = "";

if (cart.length === 0) {

    cartItemsContainer.textContent = "Your cart is empty!";

    document.getElementById("cartSubtotal").textContent = "₹0";
    document.getElementById("cartTotal").textContent = "₹0";

    updateCartCount();
    return;
}

        let total = 0;

        cart.forEach((item, index) => {

            total += item.price * item.quantity;

            const card = document.createElement("div");
            card.className = "cart-item";

            const image = document.createElement("img");
            image.src = item.image.startsWith("/")
                ? item.image
                : "/" + item.image;
            image.alt = item.name;

            const info = document.createElement("div");
            info.className = "cart-item-info";

            const name = document.createElement("h3");
            name.textContent = item.name;

            const price = document.createElement("p");
            price.textContent = "₹" + item.price;

            const quantity = document.createElement("div");
            quantity.className = "quantity-controls";

            const minus = document.createElement("button");
            minus.textContent = "-";
            minus.addEventListener("click", () => changeQuantity(index, -1));

            const count = document.createElement("span");
            count.textContent = item.quantity;

            const plus = document.createElement("button");
            plus.textContent = "+";
            plus.addEventListener("click", () => changeQuantity(index, 1));

            const remove = document.createElement("button");
            remove.className = "remove-item";
            remove.textContent = "Remove";
            remove.addEventListener("click", () => removeCartItem(index));

            quantity.append(minus, count, plus);

            info.append(name, price, quantity);
            card.append(image, info, remove);

            cartItemsContainer.appendChild(card);
        });
        document.getElementById("cartSubtotal").textContent =
    "₹" + total.toFixed(2);

document.getElementById("cartTotal").textContent =
    "₹" + total.toFixed(2);

updateCartCount();
    }

    function changeQuantity(index, amount) {

        let cart = JSON.parse(localStorage.getItem("cart")) || [];

        cart[index].quantity += amount;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }

        localStorage.setItem("cart", JSON.stringify(cart));

        displayCart();
    }

    function removeCartItem(index) {

        let cart = JSON.parse(localStorage.getItem("cart")) || [];

        cart.splice(index, 1);

        localStorage.setItem("cart", JSON.stringify(cart));

        displayCart();
    }

    displayCart();
}


// ===============================
// ADD TO CART FUNCTION
// ===============================

window.addToCart = function (product) {

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existingProduct = cart.find(
        item => item.id === product.id
    );

    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    updateCartCount();

    alert("Product added to cart!");
};


// ===============================
// UPDATE CART COUNT
// ===============================

window.updateCartCount = function () {

    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    document.querySelectorAll(".cart-count").forEach(element => {
        element.textContent = totalItems;
    });
};

document.addEventListener("DOMContentLoaded", updateCartCount);


async function loadInstagramPosts() {
    const instaFeed = document.getElementById("insta-feed");

    if (!instaFeed) return;

    try {
        instaFeed.innerHTML = "<p>Loading Instagram posts...</p>";

        const response = await fetch(
            "http://localhost:5000/api/instagram/posts"
        );

        const result = await response.json();

        if (!result.success || !result.posts.length) {
            instaFeed.innerHTML = "<p>No Instagram posts available.</p>";
            return;
        }

        instaFeed.innerHTML = "";

        result.posts.forEach(post => {
            const image = post.media_type === "VIDEO"
                ? post.thumbnail_url
                : post.media_url;

            if (!image) return;

            const postCard = document.createElement("div");
            postCard.className = "insta-card";

            const caption = post.caption || "Zyroo Verse ❤️";

            postCard.innerHTML = `
                <a href="${post.permalink}"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="insta-image-link">

                    <img src="${image}"
                         alt="Zyroo Verse Instagram post">
                </a>

                <div class="insta-caption">
                    <p>${escapeHTML(caption)}</p>

                    <a href="${post.permalink}"
                       target="_blank"
                       rel="noopener noreferrer">
                        View on Instagram ↗
                    </a>
                </div>
            `;

            instaFeed.appendChild(postCard);
        });

    } catch (error) {
        console.error("Instagram Feed Error:", error);
        instaFeed.innerHTML = "<p>Unable to load Instagram posts.</p>";
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

loadInstagramPosts();

