"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import RoleGuard from "../lib/RoleGuard";
export default function AdminPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  useEffect(() => {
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

      if (!response.ok) throw new Error("Unable to fetch orders");

      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error(error);
    }
  };

  fetchOrders();
}, []);

useEffect(() => {
  const fetchReservations = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      const response = await fetch(
        "http://localhost:5000/api/reservations",
        {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
          },
        }
      );

      if (!response.ok) throw new Error("Unable to fetch reservations");

      const data = await response.json();
      setReservations(data);
    } catch (error) {
      console.error(error);
    }
  };

  fetchReservations();
}, []);
  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.price) * Number(order.quantity),
    0
  );

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <main className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-purple-900 mb-2">
        Admin Dashboard
      </h1>
      <p className="text-gray-600 mb-8">
        Welcome to DineDesk Management
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow">
          <p className="text-gray-500">Total Orders</p>
          <h2 className="text-3xl font-bold text-purple-900">
            {new Set(orders.map((o) => o.order_id)).size}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <p className="text-gray-500">Revenue</p>
          <h2 className="text-3xl font-bold text-green-700">
            ₹{totalRevenue}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <p className="text-gray-500">Pending Orders</p>
          <h2 className="text-3xl font-bold text-orange-600">
            {new Set(
              orders.filter((o) => o.status === "Pending").map((o) => o.order_id)
            ).size}
          </h2>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-bold text-gray-900 mb-5">
          Recent Orders
        </h2>

        {orders.map((order, index) => (
          <div
            key={`${order.order_id}-${index}`}
            className="flex justify-between border-b py-4 text-gray-800"
          >
            <div>
              <p className="font-semibold">Order #{order.order_id}</p>
              <p className="text-sm text-gray-500">
                {order.customer_name} - {order.food_name} × {order.quantity}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold">₹{Number(order.price) * order.quantity}</p>
              <p className="text-sm text-purple-700">{order.status}</p>
            </div>
          </div>
        ))}
      </div>
            <div className="bg-white p-6 rounded-2xl shadow mt-8">
        <h2 className="text-xl font-bold text-gray-900 mb-5">
          Table Reservations
        </h2>

        {reservations.length === 0 ? (
          <p className="text-gray-500">No reservations found.</p>
        ) : (
          reservations.map((reservation) => (
            <div
              key={reservation.id}
              className="border-b py-4 text-gray-800"
            >
              <p className="font-semibold">
                {reservation.customer_name}
              </p>
              <p className="text-sm text-gray-600">
                {new Date(reservation.reservation_date).toLocaleDateString("en-IN")} at {String(reservation.reservation_time).slice(0, 5)}
                </p>
              <p className="text-sm text-gray-600">
                Guests: {reservation.guests}
              </p>
            </div>
          ))
        )}
      </div>
    </main>
    </RoleGuard>
  );
}