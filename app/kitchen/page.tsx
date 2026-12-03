
"use client";

import { useEffect, useState } from "react";
import RoleGuard from "../lib/RoleGuard";
import { supabase } from "../lib/supabase";
type KitchenOrder = {
  order_id: number;
  customer_name: string;
  total_amount: number;
  status: string;
  created_at: string;
  food_name: string;
  quantity: number;
  price: number;
};

export default function KitchenPage() {
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);

 const fetchOrders = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      const response = await fetch(
        "http://localhost:5000/api/kitchen/orders",
        {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
          },
        }
      );
      if (!response.ok) throw new Error("Failed to fetch orders");

      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error(error);
      alert("Unable to load kitchen orders. Check backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId: number, status: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

const response = await fetch(
  `http://localhost:5000/api/orders/${orderId}/status`,
  {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.access_token}`,
    },
    body: JSON.stringify({ status }),
  }
);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      await fetchOrders();
      alert("Order status updated!");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Something went wrong");
    }
  };

  const groupedOrders = Object.values(
    orders.reduce((groups, order) => {
      if (!groups[order.order_id]) {
        groups[order.order_id] = {
          ...order,
          items: [],
        } as KitchenOrder & { items: KitchenOrder[] };
      }

      (groups[order.order_id] as KitchenOrder & { items: KitchenOrder[] })
        .items.push(order);

      return groups;
    }, {} as Record<number, KitchenOrder & { items: KitchenOrder[] }>)
  );

  return (
    <RoleGuard allowedRoles={["kitchen", "admin"]}>
      <main className="min-h-screen bg-orange-50 p-6 md:p-12">
  
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <p className="text-orange-600 font-semibold">DINEDESK</p>
            <h1 className="text-3xl font-bold mt-2">Kitchen Dashboard 🍳</h1>
            <p className="text-gray-500 mt-1">
              Manage incoming restaurant orders
            </p>
          </div>

          <button
            onClick={() => {
              setLoading(true);
              fetchOrders();
            }}
            className="bg-orange-600 text-white px-5 py-3 rounded-xl font-semibold"
          >
            Refresh Orders
          </button>
        </div>

        {loading ? (
          <p className="text-center py-10">Loading orders...</p>
        ) : groupedOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
            <p className="text-5xl mb-4">🍽️</p>
            <h2 className="text-xl font-bold">No Orders Yet</h2>
            <p className="text-gray-500 mt-2">
              New customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {groupedOrders.map((order) => (
              <div
                key={order.order_id}
                className="bg-white rounded-2xl p-6 shadow-sm border border-orange-100"
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-900">
                    Order #{order.order_id}
                  </h2>
                  <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">
                    {order.status}
                  </span>
                </div>

                <p className="text-gray-600">
                  Customer: {order.customer_name}
                </p>

                <div className="border-t border-b my-4 py-4">
                  {order.items.map((item, index) => (
                    <div
                      key={`${item.order_id}-${item.food_name}-${index}`}
                      className="flex justify-between py-2"
                    >
                      <span className="text-gray-800 font-medium">
                      {item.food_name} × {item.quantity}
                    </span>
                      <span className="text-gray-800 font-bold">₹{Number(item.price) * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <p className="text-lg font-bold text-gray-900 text-right mb-5">
                  Total: ₹{order.total_amount}
                </p>

                <div className="flex flex-wrap gap-2">
                  {order.status === "Pending" && (
                    <button
                      onClick={() =>
                        updateStatus(order.order_id, "Preparing")
                      }
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                    >
                      Start Preparing
                    </button>
                  )}

                  {order.status === "Preparing" && (
                    <button
                      onClick={() => updateStatus(order.order_id, "Ready")}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg"
                    >
                      Mark as Ready
                    </button>
                  )}

                  {order.status === "Ready" && (
                    <span className="text-green-700 font-semibold">
                      Order Ready ✓
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
    </RoleGuard>
  );
}
