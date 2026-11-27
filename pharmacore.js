document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");
    const productList = document.getElementById("productList");

    const cartItems = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");

    const checkoutForm = document.getElementById("checkoutForm");
    const orderMessage = document.getElementById("orderMessage");

    const signupForm = document.getElementById("signupForm");
    const loginForm = document.getElementById("loginForm");
    const logoutBtn = document.getElementById("logoutBtn");
    const authMessage = document.getElementById("authMessage");
    const currentUserDisplay = document.getElementById("currentUser");

    let cart = [];

    try {
        const savedCart = JSON.parse(
            localStorage.getItem("pharmacyCart")
        );

        if (Array.isArray(savedCart)) {
            cart = savedCart.filter(item =>
                item &&
                typeof item.id === "string" &&
                typeof item.name === "string" &&
                Number.isFinite(item.price) &&
                item.price >= 0 &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            );
        }
    } catch (error) {
        cart = [];
    }

    const users = [];
    let loggedInUser = null;

    function saveCart() {
        localStorage.setItem(
            "pharmacyCart",
            JSON.stringify(cart)
        );
    }

    function filterProducts() {

        if (!productList) return;

        const searchText = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        const selectedCategory = categoryFilter
            ? categoryFilter.value.toLowerCase()
            : "all";

        const products = productList.querySelectorAll(
            ".product-card"
        );

        products.forEach(function (product) {

            const name = (
                product.dataset.name || ""
            ).toLowerCase();

            const category = (
                product.dataset.category || ""
            ).toLowerCase();

            const matchesSearch =
                name.includes(searchText);

            const matchesCategory =
                selectedCategory === "all" ||
                category === selectedCategory;

            product.style.display =
                matchesSearch && matchesCategory
                    ? ""
                    : "none";

        });
    }

    if (searchInput) {
        searchInput.addEventListener(
            "input",
            filterProducts
        );
    }

    if (categoryFilter) {
        categoryFilter.addEventListener(
            "change",
            filterProducts
        );
    }

    if (productList) {

        productList.addEventListener("click", function (event) {

            const button = event.target.closest(
                "[data-add-to-cart]"
            );

            if (!button || !productList.contains(button)) {
                return;
            }

            const product = button.closest(".product-card");

            if (!product) return;

            const id = product.dataset.id;
            const name = product.dataset.name;
            const price = Number(product.dataset.price);

            if (
                !id ||
                !name ||
                !Number.isFinite(price) ||
                price < 0
            ) {
                alert("Invalid product information!");
                return;
            }

            const existingProduct = cart.find(
                item => item.id === id
            );

            if (existingProduct) {
                existingProduct.quantity++;
            } else {
                cart.push({
                    id: id,
                    name: name,
                    price: price,
                    quantity: 1
                });
            }

            saveCart();
            updateCart();

            alert(name + " added to your cart!");

        });

    }

    function updateCart() {

        if (!cartItems) return;

        cartItems.replaceChildren();

        let total = 0;
        let totalQuantity = 0;

        if (cart.length === 0) {

            const message = document.createElement("p");
            message.textContent = "Your cart is empty.";

            cartItems.appendChild(message);

        }

        cart.forEach(function (item) {

            const itemTotal =
                item.price * item.quantity;

            total += itemTotal;
            totalQuantity += item.quantity;

            const itemDiv = document.createElement("div");
            itemDiv.className = "cart-item";

            const name = document.createElement("span");
            name.textContent = item.name;

            const price = document.createElement("span");
            price.textContent =
                "Price: ₹" + item.price.toFixed(2);

            const quantity = document.createElement("span");
            quantity.textContent =
                "Quantity: " + item.quantity;

            const subtotal = document.createElement("span");
            subtotal.textContent =
                "Subtotal: ₹" + itemTotal.toFixed(2);

            const decrease = document.createElement("button");
            decrease.textContent = "-";
            decrease.type = "button";
            decrease.dataset.action = "decrease";
            decrease.dataset.id = item.id;

            const increase = document.createElement("button");
            increase.textContent = "+";
            increase.type = "button";
            increase.dataset.action = "increase";
            increase.dataset.id = item.id;

            const remove = document.createElement("button");
            remove.textContent = "Remove";
            remove.type = "button";
            remove.dataset.action = "remove";
            remove.dataset.id = item.id;

            itemDiv.append(
                name,
                price,
                quantity,
                subtotal,
                decrease,
                increase,
                remove
            );

            cartItems.appendChild(itemDiv);

        });

        if (cartCount) {
            cartCount.textContent = totalQuantity;
        }

        if (cartTotal) {
            cartTotal.textContent =
                "₹" + total.toFixed(2);
        }

        saveCart();

    }

    if (cartItems) {

        cartItems.addEventListener("click", function (event) {

            const button = event.target.closest(
                "button[data-action]"
            );

            if (!button || !cartItems.contains(button)) {
                return;
            }

            const id = button.dataset.id;
            const action = button.dataset.action;

            const product = cart.find(
                item => item.id === id
            );

            if (!product) return;

            if (action === "increase") {
                product.quantity++;
            }

            else if (action === "decrease") {

                product.quantity--;

                if (product.quantity <= 0) {
                    cart = cart.filter(
                        item => item.id !== id
                    );
                }

            }

            else if (action === "remove") {
                cart = cart.filter(
                    item => item.id !== id
                );
            }

            updateCart();

        });

    }

    if (signupForm) {

        signupForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const name = document.getElementById(
                "signupName"
            );

            const email = document.getElementById(
                "signupEmail"
            );

            const password = document.getElementById(
                "signupPassword"
            );

            const confirmPassword = document.getElementById(
                "confirmPassword"
            );

            if (
                !name ||
                !email ||
                !password ||
                !confirmPassword
            ) {
                return;
            }

            const userName = name.value.trim();
            const userEmail = email.value.trim().toLowerCase();
            const userPassword = password.value;
            const confirm = confirmPassword.value;

            if (
                !userName ||
                !userEmail ||
                !userPassword ||
                !confirm
            ) {
                alert("Please fill in all signup fields.");
                return;
            }

            if (userPassword.length < 6) {
                alert("Password must contain at least 6 characters.");
                return;
            }

            if (userPassword !== confirm) {
                alert("Passwords do not match!");
                return;
            }

            const existingUser = users.find(
                user => user.email === userEmail
            );

            if (existingUser) {
                alert("This email is already registered.");
                return;
            }

            users.push({
                name: userName,
                email: userEmail,
                password: userPassword
            });

            if (authMessage) {
                authMessage.textContent =
                    "Account created successfully! Please log in.";
            } else {
                alert("Account created successfully! Please log in.");
            }

            signupForm.reset();

        });

    }

    if (loginForm) {

        loginForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const emailInput = document.getElementById(
                "loginEmail"
            );

            const passwordInput = document.getElementById(
                "loginPassword"
            );

            if (!emailInput || !passwordInput) {
                return;
            }

            const email =
                emailInput.value.trim().toLowerCase();

            const password = passwordInput.value;

            const user = users.find(function (item) {

                return (
                    item.email === email &&
                    item.password === password
                );

            });

            if (user) {

                loggedInUser = user;

                if (authMessage) {
                    authMessage.textContent =
                        "Welcome back, " + user.name + "!";
                }

                if (currentUserDisplay) {
                    currentUserDisplay.textContent =
                        "Logged in as: " + user.name;
                }

                if (logoutBtn) {
                    logoutBtn.style.display = "";
                }

                loginForm.reset();

            } else {

                alert(
                    "Invalid email or password. Please sign up first."
                );

            }

        });

    }

    if (logoutBtn) {

        logoutBtn.addEventListener("click", function () {

            loggedInUser = null;

            if (currentUserDisplay) {
                currentUserDisplay.textContent =
                    "You are logged out.";
            }

            if (authMessage) {
                authMessage.textContent =
                    "You have logged out successfully.";
            }

            logoutBtn.style.display = "none";

        });

        logoutBtn.style.display = "none";

    }

    if (checkoutForm) {

        checkoutForm.addEventListener("submit", function (event) {

            event.preventDefault();

            if (!checkoutForm.checkValidity()) {
                checkoutForm.reportValidity();
                return;
            }

            if (!loggedInUser) {
                alert("Please log in before placing an order.");
                return;
            }

            if (cart.length === 0) {
                alert("Your cart is empty!");
                return;
            }

            const customerName = document.getElementById(
                "customerName"
            );

            const customerEmail = document.getElementById(
                "customerEmail"
            );

            const customerAddress = document.getElementById(
                "customerAddress"
            );

            if (
                !customerName ||
                !customerEmail ||
                !customerAddress
            ) {
                alert("Please check your checkout form fields.");
                return;
            }

            const name = customerName.value.trim();
            const email = customerEmail.value.trim();
            const address = customerAddress.value.trim();

            if (!name || !email || !address) {
                alert("Please fill in all customer details.");
                return;
            }

            const total = cart.reduce(function (sum, item) {

                return sum +
                    item.price * item.quantity;

            }, 0);

            if (orderMessage) {

                orderMessage.textContent =
                    "Thank you, " + name +
                    "! Your demo order has been placed successfully. " +
                    "Total amount: ₹" + total.toFixed(2);

            } else {

                alert(
                    "Thank you, " + name +
                    "! Your demo order has been placed successfully."
                );

            }

            cart = [];

            updateCart();

            checkoutForm.reset();

        });

    }

    updateCart();
    filterProducts();

    console.log(
        "Pharmacy Website JavaScript Loaded Successfully!"
    );

});