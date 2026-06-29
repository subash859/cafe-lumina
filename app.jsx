const { useState, useEffect, createContext, useContext } = React;

// Cart Context
const CartContext = createContext();

const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [theme, setTheme] = useState("dark");
  const [toastMessage, setToastMessage] = useState("");
  const [toastShow, setToastShow] = useState(false);
  const [modalState, setModalState] = useState({ open: false, title: "", message: "" });

  useEffect(() => {
    document.body.className = theme === "light" ? "light-theme" : "";
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter((favId) => favId !== id) : [...prev, id];
      showToast(exists ? "Removed from favorites" : "Saved to favorites ❤️");
      return updated;
    });
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setToastShow(true);
    setTimeout(() => setToastShow(false), 3000);
  };

  const showModal = (title, message) => {
    setModalState({ open: true, title, message });
  };

  const closeModal = () => {
    setModalState({ open: false, title: "", message: "" });
  };

  const addToCart = (item) => {
    setCart((prevCart) => {
      const existing = prevCart.find((i) => i.id === item.id);
      if (existing) {
        return prevCart.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
    showToast(`Added ${item.name} to cart!`);
  };

  const updateQuantity = (id, change) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + change;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const checkout = () => {
    if (cart.length === 0) {
      showToast("Your cart is empty!");
      return;
    }
    const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    setCart([]);
    setCartOpen(false);
    showModal(
      "Order Placed Successfully! 🎉",
      `Thank you for your order! Total paid: $${total.toFixed(2)}. Your items are being freshly prepared.`
    );
  };

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartOpen,
        setCartOpen,
        favorites,
        toggleFavorite,
        theme,
        toggleTheme,
        addToCart,
        updateQuantity,
        checkout,
        totalItems,
        subtotal,
        toastShow,
        toastMessage,
        modalState,
        showModal,
        closeModal
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

const useCart = () => useContext(CartContext);

// Header Component
const Header = () => {
  const { totalItems, setCartOpen, theme, toggleTheme } = useCart();
  return (
    <header className="header">
      <div className="container nav-wrapper">
        <a href="#" className="logo">
          <div className="logo-icon"><i className="fa-solid fa-mug-hot"></i></div>
          <div className="logo-text">Café <span>Lumina</span> <span className="react-badge">REACT</span></div>
        </a>

        <ul className="nav-links">
          <li><a href="#hero" className="active">Home</a></li>
          <li><a href="#menu">Menu</a></li>
          <li><a href="#story">Our Story</a></li>
          <li><a href="#reservation">Reservations</a></li>
          <li><a href="#reviews">Reviews</a></li>
        </ul>

        <div className="nav-actions">
          <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Light/Dark Theme">
            <i className={theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon"}></i>
          </button>

          <div className="status-badge">
            <span className="status-dot"></span>
            <span>Open Now • Closes 9 PM</span>
          </div>

          <button className="cart-btn" onClick={() => setCartOpen(true)} aria-label="Open Shopping Cart">
            <i className="fa-solid fa-bag-shopping"></i>
            <span className="cart-count">{totalItems}</span>
          </button>

          <a href="#reservation" className="btn btn-primary"><i className="fa-regular fa-calendar-check"></i> Book Table</a>
        </div>
      </div>
    </header>
  );
};

// Hero Component
const Hero = () => (
  <section className="hero" id="hero">
    <div className="container hero-grid">
      <div className="hero-content">
        <div className="hero-tag"><i className="fa-solid fa-sparkles"></i> Master Roasters & Artisan Bakers</div>
        <h1 className="hero-title">Artisanal Coffee & Mornings <span>Redefined</span></h1>
        <p className="hero-description">Immerse your senses in single-origin bean extractions, silky velvet lattes, and golden pastries handcrafted every morning at dawn.</p>

        <div className="hero-buttons">
          <a href="#menu" className="btn btn-primary"><i className="fa-solid fa-utensils"></i> Explore Menu</a>
          <a href="#reservation" className="btn btn-secondary"><i className="fa-solid fa-chair"></i> Reserve Table</a>
        </div>

        <div className="hero-stats">
          <div className="stat-item">
            <h3>100%</h3>
            <p>Direct Trade Organic</p>
          </div>
          <div className="stat-item">
            <h3>24+</h3>
            <p>Signature Blends</p>
          </div>
          <div className="stat-item">
            <h3>4.9 ★</h3>
            <p>Over 2,500 Reviews</p>
          </div>
        </div>
      </div>

      <div className="hero-image-wrapper">
        <div className="hero-img-card">
          <img src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80" alt="Barista crafting latte art" />
        </div>
        <div className="hero-floating-badge">
          <div className="badge-icon">☕</div>
          <div className="badge-text">
            <h4>Fresh Brew Guarantee</h4>
            <p>Extracted at precise 93°C</p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

// FeaturesBar Component
const FeaturesBar = () => (
  <section className="features-bar">
    <div className="container features-grid">
      <div className="feature-box">
        <i className="fa-solid fa-seedling"></i>
        <div>
          <h4>100% Organic Beans</h4>
          <p>Sustainably harvested</p>
        </div>
      </div>
      <div className="feature-box">
        <i className="fa-solid fa-fire-burner"></i>
        <div>
          <h4>In-House Roasting</h4>
          <p>Roasted in micro-batches</p>
        </div>
      </div>
      <div className="feature-box">
        <i className="fa-solid fa-wheat-awn"></i>
        <div>
          <h4>Dawn Bakery</h4>
          <p>Baked fresh at 5:00 AM</p>
        </div>
      </div>
      <div className="feature-box">
        <i className="fa-solid fa-truck-fast"></i>
        <div>
          <h4>Express Pickup</h4>
          <p>Ready in 10 minutes</p>
        </div>
      </div>
    </div>
  </section>
);

// MenuCard Component
const MenuCard = ({ item }) => {
  const { addToCart, favorites, toggleFavorite } = useCart();
  const isFav = favorites.includes(item.id);

  return (
    <div className="menu-card">
      <button className={`fav-btn ${isFav ? "active" : ""}`} onClick={() => toggleFavorite(item.id)} aria-label="Favorite Item">
        <i className={isFav ? "fa-solid fa-heart" : "fa-regular fa-heart"}></i>
      </button>
      <div className="card-img-wrapper">
        <img src={item.image} alt={item.name} loading="lazy" />
        <div className="card-tags">
          {item.tags.map((tag, idx) => (
            <span key={idx} className="tag-badge">{tag}</span>
          ))}
        </div>
        <div className="prep-time"><i className="fa-regular fa-clock"></i> {item.prepTime}</div>
      </div>
      <div className="card-content">
        <div className="card-header">
          <h3 className="item-title">{item.name}</h3>
          <span className="item-price">${item.price.toFixed(2)}</span>
        </div>
        <p className="item-desc">{item.description}</p>
        <div className="card-footer">
          <div className="item-rating">
            <i className="fa-solid fa-star"></i> {item.rating.toFixed(1)}
          </div>
          <button className="add-cart-btn" onClick={() => addToCart(item)}>
            <i className="fa-solid fa-plus"></i> Add to Order
          </button>
        </div>
      </div>
    </div>
  );
};

// MenuSection Component
const MenuSection = () => {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const { favorites } = useCart();

  const filteredItems = window.MENU_DATA.filter((item) => {
    const matchesCategory =
      category === "all" ||
      (category === "favorites" ? favorites.includes(item.id) : item.category === category);
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="menu-section" id="menu">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Crafted with Passion</span>
          <h2 className="section-title">Our Gourmet Menu</h2>
          <p style={{ color: "var(--text-muted)" }}>Explore our carefully curated selection of single-origin coffees, wellness teas, and hand-laminated bakery treats.</p>
        </div>

        <div className="menu-controls">
          <div className="category-tabs">
            <button className={`tab-btn ${category === "all" ? "active" : ""}`} onClick={() => setCategory("all")}>All Items</button>
            <button className={`tab-btn ${category === "coffee" ? "active" : ""}`} onClick={() => setCategory("coffee")}><i className="fa-solid fa-coffee"></i> Espresso & Coffee</button>
            <button className={`tab-btn ${category === "tea" ? "active" : ""}`} onClick={() => setCategory("tea")}><i className="fa-solid fa-leaf"></i> Artisanal Teas</button>
            <button className={`tab-btn ${category === "bakery" ? "active" : ""}`} onClick={() => setCategory("bakery")}><i className="fa-solid fa-bread-slice"></i> Fresh Bakery</button>
            <button className={`tab-btn ${category === "brunch" ? "active" : ""}`} onClick={() => setCategory("brunch")}><i className="fa-solid fa-egg"></i> Brunch & Plates</button>
            <button className={`tab-btn ${category === "favorites" ? "active" : ""}`} onClick={() => setCategory("favorites")}><i className="fa-solid fa-heart" style={{ color: "#ff4757" }}></i> Favorites ({favorites.length})</button>
          </div>

          <div className="filter-search-row">
            <div className="search-input-wrapper">
              <i className="fa-solid fa-magnifying-glass search-icon"></i>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search drinks, pastries, or ingredients (e.g. Matcha, Truffle, Croissant)..."
              />
            </div>
          </div>
        </div>

        <div className="menu-grid">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => <MenuCard key={item.id} item={item} />)
          ) : (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "60px 20px" }}>
              <i className="fa-solid fa-mug-hot" style={{ fontSize: "3rem", color: "var(--text-muted)", marginBottom: "16px" }}></i>
              <h3 style={{ marginBottom: "8px" }}>No gourmet items found</h3>
              <p style={{ color: "var(--text-muted)" }}>{category === "favorites" ? "You have not added any items to your favorites yet. Click the heart icon on any item to save it!" : "Try adjusting your search terms or selecting another category."}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

// CoffeeStory Component
const CoffeeStory = () => (
  <section className="story-section" id="story">
    <div className="container story-grid">
      <div>
        <span className="section-subtitle">Ethical Sourcing</span>
        <h2 className="section-title">From High-Altitude Farms to Your Cup</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: "20px" }}>At Café Lumina, we believe that extraordinary coffee begins at the roots. We partner directly with smallholder coffee farmers across Africa and South America, paying 35% above Fair Trade prices.</p>
        <p style={{ color: "var(--text-muted)" }}>Every batch is roasted in our vintage cast-iron roaster to highlight the unique terroir, floral acidity, and rich chocolaty undertones of each bean.</p>

        <div className="origins-list">
          {window.COFFEE_ORIGINS.map((origin, idx) => (
            <div key={idx} className="origin-card">
              <h4><i className="fa-solid fa-location-dot"></i> {origin.region}</h4>
              <p style={{ color: "var(--primary-gold)", fontWeight: 600, margin: "4px 0" }}>Flavor Notes: {origin.notes}</p>
              <p>Roast Profile: {origin.roast} • Elevation: {origin.elevation}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "relative" }}>
        <img src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80" alt="Coffee beans roasting" style={{ width: "100%", borderRadius: "var(--radius-lg)", border: "1px solid var(--border-light)", boxShadow: "var(--shadow-main)" }} />
      </div>
    </div>
  </section>
);

// ReservationSection Component
const ReservationSection = () => {
  const { showModal } = useCart();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    date: "",
    time: "",
    guests: "2",
    seating: "Main Dining Lounge"
  });

  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setFormData((prev) => ({ ...prev, date: tomorrow.toISOString().split("T")[0] }));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const bookingRef = "LUM-" + Math.floor(100000 + Math.random() * 900000);
    showModal(
      "Table Reserved! 🥂",
      `Thank you, ${formData.name}! Your table for ${formData.guests} guest(s) is confirmed for ${formData.date} at ${formData.time || "08:00 AM"} (${formData.seating}). Booking Ref: ${bookingRef}`
    );
    setFormData({ name: "", email: "", date: formData.date, time: "", guests: "2", seating: "Main Dining Lounge" });
  };

  return (
    <section className="reservation-section" id="reservation">
      <div className="container">
        <div className="reservation-box">
          <div className="section-header" style={{ marginBottom: "24px" }}>
            <span className="section-subtitle">Reserve Your Spot</span>
            <h2 className="section-title">Book a Table at Lumina</h2>
            <p style={{ color: "var(--text-muted)" }}>Whether for morning coffee meetings or weekend brunch, reserve your table seamlessly online.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="res-form-grid">
              <div className="form-group">
                <label><i className="fa-regular fa-user"></i> Full Name</label>
                <input type="text" required placeholder="Jane Doe" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>

              <div className="form-group">
                <label><i className="fa-regular fa-envelope"></i> Email Address</label>
                <input type="email" required placeholder="jane@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>

              <div className="form-group">
                <label><i className="fa-regular fa-calendar"></i> Date</label>
                <input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
              </div>

              <div className="form-group">
                <label><i className="fa-regular fa-clock"></i> Preferred Time</label>
                <select required value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })}>
                  <option value="">Select time slot</option>
                  <option value="08:00 AM">08:00 AM - Morning Coffee</option>
                  <option value="10:30 AM">10:30 AM - Brunch</option>
                  <option value="01:00 PM">01:00 PM - Afternoon Lounge</option>
                  <option value="04:30 PM">04:30 PM - Evening Espresso</option>
                </select>
              </div>

              <div className="form-group">
                <label><i className="fa-solid fa-users"></i> Number of Guests</label>
                <select required value={formData.guests} onChange={(e) => setFormData({ ...formData, guests: e.target.value })}>
                  <option value="1">1 Guest (Solo Study/Work)</option>
                  <option value="2">2 Guests (Cozy Table)</option>
                  <option value="4">4 Guests (Standard Dining)</option>
                  <option value="6">6+ Guests (Lounge Booth)</option>
                </select>
              </div>

              <div className="form-group">
                <label><i className="fa-solid fa-chair"></i> Seating Preference</label>
                <select value={formData.seating} onChange={(e) => setFormData({ ...formData, seating: e.target.value })}>
                  <option value="Main Dining Lounge">Main Dining Lounge</option>
                  <option value="Outdoor Sunlit Patio">Outdoor Sunlit Patio</option>
                  <option value="Barista Bar Counter">Barista Bar Counter</option>
                </select>
              </div>

              <div className="form-group form-full">
                <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center", padding: "16px" }}>
                  <i className="fa-solid fa-check-circle"></i> Confirm Reservation
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

// ReviewsSection Component
const ReviewsSection = () => (
  <section className="menu-section" id="reviews" style={{ background: "var(--bg-card)" }}>
    <div className="container">
      <div className="section-header">
        <span className="section-subtitle">Loved by Locals</span>
        <h2 className="section-title">What Our Guests Say</h2>
      </div>

      <div className="menu-grid">
        {window.REVIEWS.map((rev, idx) => (
          <div key={idx} className="menu-card" style={{ padding: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "16px" }}>
              <img src={rev.avatar} alt={rev.name} style={{ width: "50px", height: "50px", borderRadius: "50%", objectFit: "cover", border: "1px solid var(--primary-gold)" }} />
              <div>
                <h4 style={{ fontSize: "1.1rem" }}>{rev.name}</h4>
                <span style={{ fontSize: "0.8rem", color: "var(--primary-gold)" }}>{rev.role}</span>
              </div>
            </div>
            <div style={{ color: "#ffb800", marginBottom: "12px" }}>
              {"★".repeat(rev.stars)}
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", fontStyle: "italic" }}>"{rev.comment}"</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// CartDrawer Component
const CartDrawer = () => {
  const { cart, cartOpen, setCartOpen, updateQuantity, subtotal, checkout } = useCart();
  return (
    <div className={`cart-overlay ${cartOpen ? "open" : ""}`} onClick={(e) => e.target.classList.contains("cart-overlay") && setCartOpen(false)}>
      <div className="cart-drawer">
        <div className="cart-header">
          <h3><i className="fa-solid fa-bag-shopping" style={{ color: "var(--primary-gold)" }}></i> Your React Cart</h3>
          <button className="close-btn" onClick={() => setCartOpen(false)}>&times;</button>
        </div>

        <div className="cart-items">
          {cart.length > 0 ? (
            cart.map((item) => (
              <div key={item.id} className="cart-item">
                <img src={item.image} alt={item.name} />
                <div className="cart-item-info">
                  <h5>{item.name}</h5>
                  <p>${(item.price * item.quantity).toFixed(2)}</p>
                </div>
                <div className="qty-controls">
                  <button className="qty-btn" onClick={() => updateQuantity(item.id, -1)}>-</button>
                  <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{item.quantity}</span>
                  <button className="qty-btn" onClick={() => updateQuantity(item.id, 1)}>+</button>
                </div>
              </div>
            ))
          ) : (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-muted)" }}>
              <i className="fa-solid fa-basket-shopping" style={{ fontSize: "2.5rem", marginBottom: "16px" }}></i>
              <p>Your cart is empty.</p>
            </div>
          )}
        </div>

        <div className="cart-footer">
          <div className="cart-total-row">
            <span>Subtotal:</span>
            <span style={{ color: "var(--primary-gold)" }}>${subtotal.toFixed(2)}</span>
          </div>
          <button className="btn btn-primary" onClick={checkout} style={{ width: "100%", justifyContent: "center", padding: "14px" }}>
            <i className="fa-solid fa-credit-card"></i> Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

// SuccessModal Component
const SuccessModal = () => {
  const { modalState, closeModal } = useCart();
  return (
    <div className={`modal-overlay ${modalState.open ? "open" : ""}`}>
      <div className="modal-card">
        <div className="modal-icon"><i className="fa-solid fa-circle-check"></i></div>
        <h2 style={{ marginBottom: "12px", fontSize: "2rem" }}>{modalState.title}</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: "24px" }}>{modalState.message}</p>
        <button className="btn btn-primary" onClick={closeModal} style={{ width: "100%", justifyContent: "center" }}>Done</button>
      </div>
    </div>
  );
};

// Toast Component
const Toast = () => {
  const { toastShow, toastMessage } = useCart();
  return <div className={`toast ${toastShow ? "show" : ""}`}>{toastMessage}</div>;
};

// Footer Component
const Footer = () => (
  <footer>
    <div className="container">
      <div className="footer-grid">
        <div>
          <a href="#" className="logo" style={{ marginBottom: "16px" }}>
            <div className="logo-icon"><i className="fa-solid fa-mug-hot"></i></div>
            <div className="logo-text">Café <span>Lumina</span></div>
          </a>
          <p>Dedicated to the craft of exceptional coffee, artisanal pastries, and warm community hospitality.</p>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul className="footer-links">
            <li><a href="#hero">Home</a></li>
            <li><a href="#menu">Gourmet Menu</a></li>
            <li><a href="#story">Our Coffee Story</a></li>
            <li><a href="#reservation">Book Table</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Hours</h4>
          <p style={{ fontSize: "0.9rem", marginBottom: "6px" }}>Mon - Fri: 7:00 AM - 9:00 PM</p>
          <p style={{ fontSize: "0.9rem", marginBottom: "6px" }}>Sat - Sun: 8:00 AM - 10:00 PM</p>
          <p style={{ fontSize: "0.85rem", color: "var(--primary-gold)" }}>Kitchen closes 30m prior</p>
        </div>

        <div className="footer-col">
          <h4>Location</h4>
          <p style={{ fontSize: "0.9rem", marginBottom: "12px" }}><i className="fa-solid fa-location-dot" style={{ color: "var(--primary-gold)" }}></i> 450 Artisan Way, Downtown District</p>
          <p style={{ fontSize: "0.9rem" }}><i className="fa-solid fa-phone" style={{ color: "var(--primary-gold)" }}></i> (555) 234-5678</p>
        </div>
      </div>

      <div style={{ textAlign: "center", paddingTop: "24px", borderTop: "1px solid rgba(255,255,255,0.05)", fontSize: "0.85rem" }}>
        &copy; 2026 Café Lumina (React Architecture). All rights reserved.
      </div>
    </div>
  </footer>
);

// Main App Component
const App = () => {
  return (
    <CartProvider>
      <Header />
      <Hero />
      <FeaturesBar />
      <MenuSection />
      <CoffeeStory />
      <ReservationSection />
      <ReviewsSection />
      <CartDrawer />
      <SuccessModal />
      <Toast />
      <Footer />
    </CartProvider>
  );
};

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
