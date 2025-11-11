import { useState, useEffect } from "react";
import axios from "axios";

export default function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Sab products load karo
    axios.get("http://localhost:3399/api/products")
      .then(res => {
        setProducts(res.data);
        setLoading(false);
      });

    // Categories load karo
    axios.get("http://localhost:3399/api/categories")
      .then(res => setCategories(res.data));
  }, []);

  const searchNow = () => {
    if (!search) {
      axios.get("http://localhost:3399/api/products").then(res => setProducts(res.data));
      return;
    }
    axios.get(`http://localhost:3399/api/products/search?name=${search}`)
      .then(res => setProducts(res.data));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* NAVBAR */}
      <div className="bg-white shadow-2xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center gap-6">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Simpal</h1>

          <div className="flex-1 flex items-center gap-4 max-w-2xl">
            <input
              type="text"
              placeholder="Search anything..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && searchNow()}
              className="w-full px-8 py-5 rounded-full border-2 border-gray-300 focus:border-blue-500 focus:outline-none text-lg shadow-lg"
            />
            <button onClick={searchNow} className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-12 py-5 rounded-full font-bold text-xl shadow-2xl hover:scale-105 transition">
              Search
            </button>
          </div>

          <div className="flex gap-8 items-center">
            <span className="text-4xl">Cart</span>
            <span className="bg-red-600 text-white w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold animate-pulse">0</span>
          </div>
        </div>
      </div>

      {/* HERO */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-32 text-center">
        <h2 className="text-7xl font-extrabold mb-6">Welcome to Simpal Store</h2>
        <p className="text-3xl">Your dream products, just one click away!</p>
      </div>

      {/* CATEGORIES */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <h3 className="text-5xl font-bold text-center mb-12">Categories</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-10">
          {categories.map((cat: any) => (
            <div key={cat.id} className="bg-white p-10 rounded-3xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-4 transition text-center">
              <div className="bg-gray-200 border-4 border-dashed rounded-3xl w-32 h-32 mx-auto mb-6"></div>
              <p className="text-2xl font-bold text-gray-800">{cat.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* PRODUCTS */}
      <div className="max-w-7xl mx-auto px-6 py-16 bg-gray-100">
        <h3 className="text-5xl font-bold text-center mb-12">All Products</h3>

        {loading ? (
          <div className="text-center text-4xl">Loading your products...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-12">
            {products.map((p: any) => (
              <div key={p.id} className="bg-white rounded-3xl shadow-2xl overflow-hidden hover:shadow-3xl transform hover:-translate-y-6 transition group">
                <img
                  src={p.imageUrl || "https://via.placeholder.com/400x400/4F46E5/FFFFFF?text=No+Image"}
                  alt={p.name}
                  className="w-full h-96 object-cover group-hover:scale-110 transition duration-500"
                />
                <div className="p-8">
                  <h4 className="text-3xl font-bold mb-4">{p.name}</h4>
                  <p className="text-gray-600 text-lg mb-6">{p.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">₹{p.price}</span>
                    <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-10 py-5 rounded-full text-xl font-bold hover:scale-110 transition shadow-2xl">
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}