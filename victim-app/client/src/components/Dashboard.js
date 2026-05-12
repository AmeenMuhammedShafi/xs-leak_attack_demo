import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

function Dashboard({ userId, onLogout }) {
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('shop');

  const headers = { 'X-User-Id': userId };

  useEffect(() => {
    loadCart();
    loadOrders();
    loadWishlist();
    loadProducts();
    loadCategories();
  }, []);

  const loadCart = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/cart`, { headers });
      setCart(res.data.items || []);
    } catch (err) {
      console.error('Error loading cart:', err);
    }
  };

  const loadOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/orders`, { headers });
      setOrders(res.data.orders || []);
    } catch (err) {
      console.error('Error loading orders:', err);
    }
  };

  const loadWishlist = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/wishlist`, { headers });
      setWishlist(res.data.items || []);
    } catch (err) {
      console.error('Error loading wishlist:', err);
    }
  };

  const loadProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/products`);
      setAllProducts(res.data);
    } catch (err) {
      console.error('Error loading products:', err);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/products/categories`);
      setCategories(res.data);
    } catch (err) {
      console.error('Error loading categories:', err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.get(`${API_URL}/api/search`, {
        headers,
        params: { q: searchQuery }
      });
      setSearchResults(res.data);
    } catch (err) {
      console.error('Error searching:', err);
    }
  };

  const addToCart = async (productId) => {
    try {
      await axios.post(`${API_URL}/api/cart/add`, { productId }, { headers });
      loadCart();
    } catch (err) {
      console.error('Error adding to cart:', err);
    }
  };

  const addToWishlist = async (productId) => {
    try {
      await axios.post(`${API_URL}/api/wishlist/add`, { productId }, { headers });
      loadWishlist();
    } catch (err) {
      console.error('Error adding to wishlist:', err);
    }
  };

  const checkout = async () => {
    try {
      await axios.post(`${API_URL}/api/orders/create`, {}, { headers });
      loadCart();
      loadOrders();
      alert('Order placed successfully!');
    } catch (err) {
      alert('Error placing order: ' + err.response?.data?.error);
    }
  };

  const viewCategory = async (category) => {
    try {
      await axios.get(`${API_URL}/api/recent/${category}`, { headers });
    } catch (err) {
      console.error('Error viewing category:', err);
    }
  };

  return (
    <div className="dashboard">
      <nav className="dashboard-nav">
        <button 
          className={activeTab === 'shop' ? 'active' : ''}
          onClick={() => setActiveTab('shop')}
        >
          🛍️ Shop
        </button>
        <button 
          className={activeTab === 'cart' ? 'active' : ''}
          onClick={() => { setActiveTab('cart'); loadCart(); }}
        >
          🛒 Cart ({cart.length})
        </button>
        <button 
          className={activeTab === 'orders' ? 'active' : ''}
          onClick={() => { setActiveTab('orders'); loadOrders(); }}
        >
          📦 Orders ({orders.length})
        </button>
        <button 
          className={activeTab === 'wishlist' ? 'active' : ''}
          onClick={() => { setActiveTab('wishlist'); loadWishlist(); }}
        >
          ❤️ Wishlist ({wishlist.length})
        </button>
        <button className="logout-btn" onClick={onLogout}>Logout</button>
      </nav>

      <div className="content">
        {activeTab === 'shop' && (
          <div className="shop">
            <h2>Browse Products</h2>
            
            <form onSubmit={handleSearch} className="search-form">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit">Search</button>
            </form>

            <div className="categories">
              {categories.map((cat, idx) => (
                <button key={idx} onClick={() => {
                  viewCategory(cat);
                  setSearchResults(allProducts.filter(p => p.category === cat));
                }}>
                  {cat === 'Electronics' && '📱'}
                  {cat === 'Fashion' && '👕'}
                  {cat === 'Books' && '📚'}
                  {' ' + cat}
                </button>
              ))}
            </div>

            {searchResults.length > 0 && (
              <div className="results">
                <h3>Products</h3>
                <div className="products-grid">
                  {searchResults.map((product, idx) => (
                    <div key={idx} className="product-card">
                      <h4>{product.name}</h4>
                      <p className="category">{product.category}</p>
                      <p className="price">${product.price}</p>
                      <p className="description">{product.description}</p>
                      <div className="product-actions">
                        <button onClick={() => addToCart(product.id)} className="add-cart">Add to Cart</button>
                        <button onClick={() => addToWishlist(product.id)} className="add-wish">♥ Wishlist</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {searchResults.length === 0 && (
              <div className="no-results">
                <p>Click a category or search to see products</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'cart' && (
          <div className="section">
            <h2>Shopping Cart</h2>
            {cart.length > 0 ? (
              <>
                <ul>
                  {cart.map((item, idx) => (
                    <li key={idx}>{item.productId} x {item.quantity}</li>
                  ))}
                </ul>
                <button onClick={checkout} className="checkout-btn">Checkout</button>
              </>
            ) : (
              <p>Your cart is empty</p>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="section">
            <h2>Order History</h2>
            {orders.length > 0 ? (
              <ul>
                {orders.map((order, idx) => (
                  <li key={idx}>Order #{idx + 1} - ${order.total.toFixed(2)}</li>
                ))}
              </ul>
            ) : (
              <p>No orders yet</p>
            )}
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div className="section">
            <h2>Wishlist</h2>
            {wishlist.length > 0 ? (
              <ul>
                {wishlist.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>Your wishlist is empty</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
