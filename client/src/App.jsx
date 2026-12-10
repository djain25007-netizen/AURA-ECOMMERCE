
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [page, setPage] = useState("home");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [token, setToken] = useState(
    () => localStorage.getItem("aura_token") || ""
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("aura_user")) || null;
    } catch {
      return null;
    }
  });

  const [authMode, setAuthMode] = useState("login");
  const [authData, setAuthData] = useState({
    name: "",
    email: "",
    password: "",
    phone: ""
  });

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  const [placingOrder, setPlacingOrder] = useState(false);

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    pincode: ""
  });

  // LOAD PRODUCTS
  useEffect(() => {
    fetch(`${API}/products`)
      .then(res => {
        if (!res.ok) throw new Error("Products load nahi hue");
        return res.json();
      })
      .then(data => {
        setProducts(
          (data.products || []).map(p => ({
            ...p,
            id: p._id || p.id
          }))
        );
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // RESTORE LOGIN SESSION
  useEffect(() => {
    if (!token) return;

    fetch(`${API}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(async res => {
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Session expired");
        }

        setUser(data.user);
        localStorage.setItem("aura_user", JSON.stringify(data.user));

        setCustomer(old => ({
          ...old,
          name: data.user.name || "",
          email: data.user.email || ""
        }));
      })
      .catch(() => {
        logout(false);
      });
  }, []);

  const categories = [
    "All",
    "Fashion",
    "Electronics",
    "Accessories",
    "Lifestyle"
  ];

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory =
        category === "All" || p.category === category;

      const matchesSearch =
        p.name?.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // ADD TO CART
  function addToCart(product) {
    setCart(oldCart => {
      const existing = oldCart.find(item => item.id === product.id);

      if (existing) {
        return oldCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...oldCart, { ...product, quantity: 1 }];
    });
  }

  // CHANGE QUANTITY
  function changeQuantity(id, amount) {
    setCart(oldCart =>
      oldCart
        .map(item =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  }

  // WISHLIST
  function toggleWishlist(product) {
    setWishlist(old =>
      old.some(item => item.id === product.id)
        ? old.filter(item => item.id !== product.id)
        : [...old, product]
    );
  }

  // LOGOUT
  function logout(showMessage = true) {
    localStorage.removeItem("aura_token");
    localStorage.removeItem("aura_user");

    setToken("");
    setUser(null);
    setOrders([]);
    setPage("home");

    setCustomer({
      name: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      pincode: ""
    });

    if (showMessage) {
      alert("You have been logged out successfully.");
    }
  }

  // LOGIN AND SIGNUP
  async function handleAuth(e) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    try {
      const endpoint =
        authMode === "signup" ? "signup" : "login";

      const payload =
        authMode === "signup"
          ? authData
          : {
              email: authData.email,
              password: authData.password
            };

      const response = await fetch(`${API}/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Authentication failed");
      }

      localStorage.setItem("aura_token", data.token);
      localStorage.setItem("aura_user", JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);

      setCustomer(old => ({
        ...old,
        name: data.user.name || "",
        email: data.user.email || ""
      }));

      setAuthData({
        name: "",
        email: "",
        password: "",
        phone: ""
      });

      setPage("home");

      alert(
        authMode === "signup"
          ? "Account created successfully!"
          : "Login successful! Welcome to AURA."
      );

    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  }

  // OPEN CHECKOUT
  function openCheckout() {
    if (!cart.length) {
      alert("Your cart is empty!");
      return;
    }

    if (!token || !user) {
      alert("Please login before checkout.");
      setAuthMode("login");
      setPage("auth");
      return;
    }

    setPage("checkout");
  }

  // PLACE ORDER
  async function placeOrder(e) {
    e.preventDefault();

    if (!token || !user) {
      alert("Please login first.");
      setPage("auth");
      return;
    }

    if (!cart.length) {
      alert("Your cart is empty!");
      return;
    }

    setPlacingOrder(true);

    try {
      const response = await fetch(`${API}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          customer,
          items: cart.map(item => ({
            product: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
          })),
          totalAmount: cartTotal
        })
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Order place nahi hua");
      }

      alert("Order placed successfully! Thank you for shopping with AURA.");

      setCart([]);

      setCustomer({
        name: user.name || "",
        phone: "",
        email: user.email || "",
        address: "",
        city: "",
        pincode: ""
      });

      setPage("orders");

    } catch (err) {
      alert(
        err.message === "Failed to fetch"
          ? "Order API connect nahi hai. Backend check karo."
          : err.message
      );
    } finally {
      setPlacingOrder(false);
    }
  }

  // FETCH MY ORDERS
  async function loadMyOrders() {
    if (!token) {
      setPage("auth");
      return;
    }

    setOrdersLoading(true);
    setOrdersError("");

    try {
      const response = await fetch(`${API}/orders/my`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Orders load nahi hue");
      }

      setOrders(data.orders || []);

    } catch (err) {
      setOrdersError(err.message);
    } finally {
      setOrdersLoading(false);
    }
  }

  function openOrders() {
    if (!token || !user) {
      alert("Please login to view your orders.");
      setAuthMode("login");
      setPage("auth");
      return;
    }

    setPage("orders");
    loadMyOrders();
  }

  // PRODUCT CARD
  function ProductCard({ product }) {
    const saved = wishlist.some(item => item.id === product.id);

    return (
      <article className="aura-product-card">
        <img
          src={product.image}
          alt={product.name}
          onError={e => {
            e.currentTarget.src =
              "https://placehold.co/400x400?text=AURA";
          }}
        />

        <div className="aura-product-info">
          <p className="aura-category">{product.category}</p>
          <h3>{product.name}</h3>
          <p>⭐ {product.rating || 0}/5</p>
          <h3>₹{product.price?.toLocaleString("en-IN")}</h3>

          <div className="aura-card-actions">
            <button onClick={() => addToCart(product)}>
              Add to Cart
            </button>

            <button onClick={() => toggleWishlist(product)}>
              {saved ? "♥ Saved" : "♡ Wishlist"}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="aura-app">

      {/* HEADER */}
      <header className="aura-header">
        <h1 onClick={() => setPage("home")}>AURA.</h1>

        <nav>
          <button onClick={() => setPage("home")}>Home</button>

          <button onClick={() => setPage("products")}>
            Products
          </button>

          <button onClick={() => setPage("wishlist")}>
            Wishlist ({wishlist.length})
          </button>

          <button onClick={() => setPage("cart")}>
            Cart ({cartCount})
          </button>

          {token && user ? (
            <>
              <button onClick={() => setPage("account")}>
                My Account
              </button>

              <button onClick={openOrders}>
                My Orders
              </button>

              <button onClick={() => logout()}>
                Logout
              </button>
            </>
          ) : (
            <button onClick={() => {
              setAuthMode("login");
              setPage("auth");
            }}>
              Login / Signup
            </button>
          )}
        </nav>
      </header>

      {/* HOME */}
      {page === "home" && (
        <section className="aura-hero">
          <p>WELCOME TO AURA</p>
          <h2>
            Premium Shopping.<br />
            Better Experience.
          </h2>
          <p>Discover products made for your lifestyle.</p>

          <button onClick={() => setPage("products")}>
            Explore Collection
          </button>
        </section>
      )}

      {/* PRODUCTS */}
      {(page === "home" || page === "products") && (
        <main className="aura-main">
          <h2>
            {page === "home" ? "Featured Products" : "Our Products"}
          </h2>

          <input
            className="aura-search"
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <div className="aura-categories">
            {categories.map(c => (
              <button
                key={c}
                className={category === c ? "active" : ""}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>

          {loading && <p>Loading products...</p>}
          {error && <p>{error}</p>}

          {!loading && !error && filteredProducts.length === 0 && (
            <p>No products found.</p>
          )}

          <div className="aura-product-grid">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </main>
      )}

      {/* AUTHENTICATION */}
      {page === "auth" && (
        <main className="aura-main">
          <div className="aura-checkout">
            <h2>
              {authMode === "signup"
                ? "Create Your AURA Account"
                : "Welcome Back"}
            </h2>

            <form onSubmit={handleAuth}>
              {authMode === "signup" && (
                <>
                  <input
                    required
                    placeholder="Full Name"
                    value={authData.name}
                    onChange={e =>
                      setAuthData({ ...authData, name: e.target.value })
                    }
                  />

                  <input
                    type="tel"
                    placeholder="Phone Number (Optional)"
                    value={authData.phone}
                    onChange={e =>
                      setAuthData({ ...authData, phone: e.target.value })
                    }
                  />
                </>
              )}

              <input
                required
                type="email"
                placeholder="Email Address"
                value={authData.email}
                onChange={e =>
                  setAuthData({ ...authData, email: e.target.value })
                }
              />

              <input
                required
                type="password"
                minLength={6}
                placeholder="Password (Minimum 6 characters)"
                value={authData.password}
                onChange={e =>
                  setAuthData({ ...authData, password: e.target.value })
                }
              />

              {authError && (
                <p style={{ color: "red" }}>{authError}</p>
              )}

              <button
                className="aura-primary-btn"
                type="submit"
                disabled={authLoading}
              >
                {authLoading
                  ? "Please wait..."
                  : authMode === "signup"
                    ? "Create Account"
                    : "Login"}
              </button>
            </form>

            <p>
              {authMode === "signup"
                ? "Already have an account?"
                : "Don't have an account?"}
              {" "}
              <button
                type="button"
                onClick={() => {
                  setAuthError("");
                  setAuthMode(
                    authMode === "signup" ? "login" : "signup"
                  );
                }}
              >
                {authMode === "signup" ? "Login" : "Sign Up"}
              </button>
            </p>
          </div>
        </main>
      )}

      {/* MY ACCOUNT */}
      {page === "account" && (
        <main className="aura-main">
          <h2>My Account</h2>

          {user ? (
            <div className="aura-checkout">
              <h3>Welcome, {user.name}</h3>
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Phone:</strong> {user.phone || "Not added"}</p>

              <button
                className="aura-primary-btn"
                onClick={openOrders}
              >
                View My Orders
              </button>

              <button onClick={() => logout()}>
                Logout
              </button>
            </div>
          ) : (
            <button onClick={() => setPage("auth")}>
              Login
            </button>
          )}
        </main>
      )}

      {/* CART */}
      {page === "cart" && (
        <main className="aura-main">
          <h2>My Shopping Cart</h2>

          {cart.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <>
              {cart.map(item => (
                <div className="aura-cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div>
                    <h3>{item.name}</h3>
                    <p>₹{item.price}</p>

                    <button onClick={() =>
                      changeQuantity(item.id, -1)
                    }>
                      −
                    </button>

                    <span> {item.quantity} </span>

                    <button onClick={() =>
                      changeQuantity(item.id, 1)
                    }>
                      +
                    </button>

                    <button onClick={() =>
                      setCart(old => old.filter(p => p.id !== item.id))
                    }>
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              <h2>Total: ₹{cartTotal.toLocaleString("en-IN")}</h2>

              <button
                className="aura-primary-btn"
                onClick={openCheckout}
              >
                Proceed to Checkout
              </button>
            </>
          )}
        </main>
      )}

      {/* CHECKOUT */}
      {page === "checkout" && (
        <main className="aura-main">
          <h2>Checkout</h2>

          {cart.length === 0 ? (
            <p>Your cart is empty. Add products before checkout.</p>
          ) : (
            <div className="aura-checkout">
              <section>
                <h3>Order Summary</h3>

                {cart.map(item => (
                  <p key={item.id}>
                    {item.name} × {item.quantity} — ₹
                    {item.price * item.quantity}
                  </p>
                ))}

                <h3>
                  Total: ₹{cartTotal.toLocaleString("en-IN")}
                </h3>

                <p><strong>Payment Method: Cash on Delivery</strong></p>
              </section>

              <form onSubmit={placeOrder}>
                <h3>Delivery Details</h3>

                <input
                  required
                  placeholder="Full Name"
                  value={customer.name}
                  onChange={e =>
                    setCustomer({ ...customer, name: e.target.value })
                  }
                />

                <input
                  required
                  type="tel"
                  pattern="[0-9]{10}"
                  placeholder="10 digit Phone Number"
                  value={customer.phone}
                  onChange={e =>
                    setCustomer({ ...customer, phone: e.target.value })
                  }
                />

                <input
                  type="email"
                  placeholder="Email Address"
                  value={customer.email}
                  onChange={e =>
                    setCustomer({ ...customer, email: e.target.value })
                  }
                />

                <textarea
                  required
                  placeholder="Full Delivery Address"
                  value={customer.address}
                  onChange={e =>
                    setCustomer({ ...customer, address: e.target.value })
                  }
                />

                <input
                  required
                  placeholder="City"
                  value={customer.city}
                  onChange={e =>
                    setCustomer({ ...customer, city: e.target.value })
                  }
                />

                <input
                  required
                  pattern="[0-9]{6}"
                  placeholder="6 digit Pincode"
                  value={customer.pincode}
                  onChange={e =>
                    setCustomer({ ...customer, pincode: e.target.value })
                  }
                />

                <button
                  className="aura-primary-btn"
                  type="submit"
                  disabled={placingOrder}
                >
                  {placingOrder ? "Placing Order..." : "Place Order"}
                </button>
              </form>
            </div>
          )}
        </main>
      )}

      {/* MY ORDERS */}
      {page === "orders" && (
        <main className="aura-main">
          <h2>My Order History</h2>

          <button onClick={loadMyOrders}>
            Refresh Orders
          </button>

          {ordersLoading && <p>Loading your orders...</p>}

          {ordersError && (
            <p style={{ color: "red" }}>{ordersError}</p>
          )}

          {!ordersLoading && !ordersError && orders.length === 0 && (
            <p>You have not placed any orders yet.</p>
          )}

          {orders.map(order => (
            <div
              className="aura-checkout"
              key={order._id}
              style={{ marginBottom: "20px" }}
            >
              <h3>Order ID: {order._id}</h3>

              <p>
                <strong>Date:</strong>{" "}
                {new Date(order.createdAt).toLocaleString("en-IN")}
              </p>

              <p>
                <strong>Order Status:</strong> {order.orderStatus}
              </p>

              <p>
                <strong>Payment:</strong> {order.paymentMethod}
              </p>

              <p>
                <strong>Payment Status:</strong> {order.paymentStatus}
              </p>

              <h4>Products:</h4>

              {order.items.map((item, index) => (
                <p key={index}>
                  {item.name} × {item.quantity} — ₹
                  {(item.price * item.quantity).toLocaleString("en-IN")}
                </p>
              ))}

              <h3>
                Total: ₹{order.totalAmount?.toLocaleString("en-IN")}
              </h3>

              <p>
                <strong>Delivery Address:</strong>{" "}
                {order.customer?.address}, {order.customer?.city} -{" "}
                {order.customer?.pincode}
              </p>
            </div>
          ))}
        </main>
      )}

      {/* WISHLIST */}
      {page === "wishlist" && (
        <main className="aura-main">
          <h2>My Wishlist</h2>

          <div className="aura-product-grid">
            {wishlist.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {wishlist.length === 0 && (
            <p>Your wishlist is empty.</p>
          )}
        </main>
      )}

      {/* FOOTER */}
      <footer className="aura-footer">
        <h2>AURA.</h2>
        <p>Premium Shopping. Better Experience.</p>
        <p>© 2026 AURA E-Commerce. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
