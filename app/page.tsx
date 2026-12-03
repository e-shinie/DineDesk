
"use client";

import { useState } from "react";

const foods = [
  { id: 1, name: "Margherita Pizza", category: "Pizza", price: 249, emoji: "🍕", description: "Classic cheese pizza with fresh basil" },
  { id: 2, name: "Veg Burger", category: "Burger", price: 149, emoji: "🍔", description: "Crispy veggie patty with fresh veggies" },
  { id: 3, name: "Chicken Biryani", category: "Rice", price: 199, emoji: "🍛", description: "Aromatic rice with delicious spices" },
  { id: 4, name: "French Fries", category: "Snacks", price: 99, emoji: "🍟", description: "Golden crispy salted fries" },
  { id: 5, name: "Pasta", category: "Pasta", price: 179, emoji: "🍝", description: "Creamy pasta with Italian herbs" },
  { id: 6, name: "Chocolate Shake", category: "Drinks", price: 119, emoji: "🥤", description: "Rich and chilled chocolate shake" },
];

export default function Home() {
  const [cart, setCart] = useState<{ [key: number]: number }>({});
  const [category, setCategory] = useState("All");
  const [orders, setOrders] = useState<string[]>([]);

  const categories = ["All", "Pizza", "Burger", "Rice", "Snacks", "Pasta", "Drinks"];

  const filteredFoods = category === "All"
    ? foods
    : foods.filter((food) => food.category === category);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotal = foods.reduce(
  (total, food) => total + food.price * (cart[food.id] || 0),
  0
);
const [reservation, setReservation] = useState({
  customer_name: "",
  customer_email: "",
  reservation_date: "",
  reservation_time: "",
  guests: "2",
});
  return (
    <main className="min-h-screen bg-[#fffaf5] text-gray-800">
      <nav className="flex items-center justify-between px-6 md:px-16 py-5 bg-white shadow-sm">
        <h1 className="text-2xl font-bold text-orange-600">🍽️ DineDesk</h1>
        <div className="flex items-center gap-5">
          <a href="#home" className="hidden md:block hover:text-orange-600">Home</a>
          <a href="#menu" className="hidden md:block hover:text-orange-600">Menu</a>
          <a href="#about" className="hidden md:block hover:text-orange-600">About</a>
          <a href="#reservation" className="hidden md:block hover:text-orange-600">
  Reservation
</a>
          <span className="rounded-full bg-orange-100 px-4 py-2 font-semibold text-orange-700">
            🛒 Cart ({cartCount})
          </span>
        </div>
      </nav>
{cartCount > 0 && (
  <section className="bg-white mx-6 md:mx-16 my-6 p-6 rounded-2xl shadow">
    <h2 className="text-2xl font-bold mb-4">Your Shopping Cart 🛒</h2>

    {foods.filter(food => cart[food.id] > 0).map(food => (
      <div key={food.id} className="flex justify-between items-center border-b py-4">
        <div>
          <h3 className="font-semibold">{food.name}</h3>
          <p className="text-gray-500">₹{food.price} × {cart[food.id]}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCart(old => ({
              ...old,
              [food.id]: Math.max(0, old[food.id] - 1)
            }))}
            className="bg-gray-200 px-3 py-1 rounded"
          >−</button>

          <span>{cart[food.id]}</span>

          <button
            onClick={() => setCart(old => ({
              ...old,
              [food.id]: old[food.id] + 1
            }))}
            className="bg-orange-100 px-3 py-1 rounded"
          >+</button>
        </div>
      </div>
    ))}

    <div className="text-right mt-5">
      <h3 className="text-xl font-bold">Total: ₹{cartTotal}</h3>
      
<button
  onClick={async () => {
    if (cartCount === 0) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer_name: "Guest",
          customer_email: null,
          items: Object.entries(cart).map(([id, quantity]) => ({
            menu_item_id: Number(id),
            quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }

      setOrders((old) => [
        ...old,
        `Order #${data.order.id} - ₹${data.order.total_amount}`,
      ]);

      alert("Your order has been placed successfully!");
      setCart({});
    } catch (error) {
      alert(error instanceof Error ? error.message : "Something went wrong");
    }
  }}
  className="mt-4 bg-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-700"
>
  Place Order
</button>

    </div>
  </section>
)}
      <section id="home" className="px-6 md:px-16 py-20 bg-gradient-to-r from-orange-100 to-yellow-50">
        <div className="max-w-3xl">
          <p className="font-semibold text-orange-600 mb-3">WELCOME TO DINEDESK</p>
          <h2 className="text-4xl md:text-6xl font-bold leading-tight">
            Delicious Food,<br />Delivered With Love.
          </h2>
          <p className="mt-5 text-gray-600 text-lg">
            Discover delicious meals, order your favourites and enjoy every bite.
          </p>
          <a href="#menu" className="inline-block mt-8 rounded-full bg-orange-600 px-8 py-3 text-white font-semibold hover:bg-orange-700">
            Explore Menu →
          </a>
        </div>
      </section>

      <section id="menu" className="px-6 md:px-16 py-14">
        <div className="text-center mb-10">
          <p className="text-orange-600 font-semibold">OUR MENU</p>
          <h2 className="text-3xl font-bold mt-2">Explore Our Delicious Food</h2>
          <p className="text-gray-500 mt-2">Freshly prepared, just for you.</p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-full px-5 py-2 font-medium ${
                category === item
                  ? "bg-orange-600 text-white"
                  : "bg-white border border-orange-200 hover:bg-orange-50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredFoods.map((food) => (
            <div key={food.id} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-orange-100 hover:shadow-lg transition">
              <div className="h-40 flex items-center justify-center bg-orange-50 text-8xl">
                {food.emoji}
              </div>
              <div className="p-5">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold">{food.name}</h3>
                  <span className="text-orange-600 font-bold">₹{food.price}</span>
                </div>
                <p className="text-gray-500 text-sm mt-2">{food.description}</p>
                <button
                  onClick={() => setCart((old) => ({
                    ...old,
                    [food.id]: (old[food.id] || 0) + 1
                  }))}
                  className="mt-5 w-full bg-orange-600 text-white rounded-xl py-3 font-semibold hover:bg-orange-700"
                >
                  + Add to Cart
                </button>
                {cart[food.id] > 0 && (
                  <p className="text-green-600 text-sm mt-2">Added: {cart[food.id]}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
{orders.length > 0 && (
  <section className="px-6 md:px-16 py-10 bg-white">
    <h2 className="text-2xl font-bold mb-5">
      My Order History 📦
    </h2>

    {orders.map((order, index) => (
      <div
        key={index}
        className="border rounded-xl p-4 mb-3 flex justify-between"
      >
        <span>{order}</span>
        <span className="text-green-600 font-semibold">
          Placed
        </span>
      </div>
    ))}
  </section>
)}
    
      <section id="about" className="bg-orange-100 px-6 md:px-16 py-12 text-center">
        <h2 className="text-3xl font-bold">About DineDesk</h2>
        <p className="max-w-2xl mx-auto mt-4 text-gray-600">
          DineDesk makes restaurant ordering simple. Explore menus, order food
          and enjoy a convenient dining experience.
        </p>
      </section>

      <footer className="bg-gray-900 text-white text-center py-6">
        © 2026 DineDesk. All rights reserved.
        <section id="reservations" className="py-16 px-6 bg-purple-50">
  <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-lg">
    <h2 className="text-3xl font-bold text-purple-900 text-center mb-3">
      Book a Table
    </h2>
    <p className="text-gray-600 text-center mb-8">
      Reserve your table at DineDesk
    </p>

    <form
  className="space-y-4"
  onSubmit={async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...reservation,
          guests: Number(reservation.guests),
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      alert("Table reserved successfully!");
      setReservation({
        customer_name: "",
        customer_email: "",
        reservation_date: "",
        reservation_time: "",
        guests: "2",
      });
    } catch (error) {
      alert(error instanceof Error ? error.message : "Reservation failed");
    }
  }}
>
      <input
        type="text"
        placeholder="Your Name"
        value={reservation.customer_name}
        onChange={(e) =>
          setReservation({ ...reservation, customer_name: e.target.value })
        }
        className="w-full border p-3 rounded-xl text-gray-900"
       />
      <input
        type="email"
        placeholder="Email Address"
        value={reservation.customer_email}
        onChange={(e) =>
          setReservation({ ...reservation, customer_email: e.target.value })
        }
        className="w-full border p-3 rounded-xl text-gray-900"
      />
      <input
        type="date"
        value={reservation.reservation_date}
        onChange={(e) =>
          setReservation({ ...reservation, reservation_date: e.target.value })
        }
        className="w-full border p-3 rounded-xl text-gray-900"
      />
      <input
        type="time"
        value={reservation.reservation_time}
        onChange={(e) =>
          setReservation({ ...reservation, reservation_time: e.target.value })
        }
        className="w-full border p-3 rounded-xl text-gray-900"
      />
      <input
        type="number"
        min="1"
        placeholder="Number of Guests"
        value={reservation.guests}
        onChange={(e) =>
          setReservation({ ...reservation, guests: e.target.value })
        }
        className="w-full border p-3 rounded-xl text-gray-900"
      />

      <button
        type="submit"
        className="w-full bg-purple-700 text-white py-3 rounded-xl font-semibold"
      >
        Reserve Table
      </button>
    </form>
  </div>
</section>
      </footer>
    </main>
  );
}