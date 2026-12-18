
import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import "../styles/AdminPages.css";

const API_URL = "http://localhost:3000";

function Dashboard() {
  const [stats, setStats] = useState({
    products: 0,
    users: 0,
    orders: 0,
    revenue: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    deleted: 0,
  });

  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);

  // FETCH DASHBOARD DATA
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          productsRes,
          usersRes,
          ordersRes,
          deletedRes,
        ] = await Promise.all([
          fetch(`${API_URL}/products`),
          fetch(`${API_URL}/users`),
          fetch(`${API_URL}/orders`),
          fetch(`${API_URL}/deletedProducts`),
        ]);

        if (
          !productsRes.ok ||
          !usersRes.ok ||
          !ordersRes.ok ||
          !deletedRes.ok
        ) {
          throw new Error("Failed to fetch dashboard data");
        }

        const products = await productsRes.json();
        const users = await usersRes.json();
        const orders = await ordersRes.json();
        const deletedProducts = await deletedRes.json();

        // VALID ORDERS
        const validOrders = orders.filter(
          (order) =>
            order && Object.keys(order).length > 0
        );

        // ORDER PROCESSING
        const processingOrders = validOrders.filter(
          (order) =>
            ["placed", "processing"].includes(
              String(order.status || "").toLowerCase()
            )
        );

        // SHIPPED ORDERS
        const shippedOrders = validOrders.filter(
          (order) =>
            String(order.status || "").toLowerCase() === "shipped"
        );

        // DELIVERED ORDERS
        const deliveredOrders = validOrders.filter(
          (order) =>
            String(order.status || "").toLowerCase() === "delivered"
        );

        // TOTAL REVENUE
        const revenue = validOrders.reduce(
          (total, order) =>
            total + Number(order.total || 0),
          0
        );

        // UPDATE DASHBOARD COUNTS
        setStats({
          products: products.length,
          users: users.length,
          orders: validOrders.length,
          revenue,
          processing: processingOrders.length,
          shipped: shippedOrders.length,
          delivered: deliveredOrders.length,
          deleted: deletedProducts.length,
        });

        // LAST 6 MONTHS
        const today = new Date();

        const months = Array.from(
          { length: 6 },
          (_, index) => {
            const date = new Date(
              today.getFullYear(),
              today.getMonth() - (5 - index),
              1
            );

            return {
              key: `${date.getFullYear()}-${String(
                date.getMonth() + 1
              ).padStart(2, "0")}`,

              month: date.toLocaleDateString("en-IN", {
                month: "short",
                year: "2-digit",
              }),

              revenue: 0,
            };
          }
        );

        // MONTHLY REVENUE
        validOrders.forEach((order) => {
          if (!order.createdAt) return;

          const orderDate = new Date(order.createdAt);

          if (Number.isNaN(orderDate.getTime())) return;

          const monthKey = `${orderDate.getFullYear()}-${String(
            orderDate.getMonth() + 1
          ).padStart(2, "0")}`;

          const month = months.find(
            (item) => item.key === monthKey
          );

          if (month) {
            month.revenue += Number(order.total || 0);
          }
        });

        setSalesData(months);

      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // DASHBOARD CARDS
  const cards = [
    {
      title: "Total Products",
      value: stats.products,
      description: "Active products in store",
    },
    {
      title: "Total Users",
      value: stats.users,
      description: "Registered customers",
    },
    {
      title: "Total Orders",
      value: stats.orders,
      description: "Customer orders",
    },
    {
      title: "Order Processing",
      value: stats.processing,
      description: "Orders currently being processed",
    },
    {
      title: "Total Revenue",
      value: `₹${stats.revenue.toLocaleString("en-IN")}`,
      description: "Total order value",
    },
    {
      title: "Shipped Orders",
      value: stats.shipped,
      description: "Orders shipped",
    },
    {
      title: "Delivered Orders",
      value: stats.delivered,
      description: "Successfully delivered",
    },
    {
      title: "Deleted Products",
      value: stats.deleted,
      description: "Products in Recycle Bin",
    },
  ];

  const formatCurrency = (value) =>
    `₹${Number(value).toLocaleString("en-IN")}`;

  return (
    <div className="admin-page">

      {/* DASHBOARD HEADER */}
      <div className="admin-page-heading">
        <h1>Dashboard</h1>
        <p>Welcome to SoleStreet Admin Panel.</p>
      </div>

      {loading ? (
        <p>Loading dashboard data...</p>
      ) : (
        <>

          {/* DASHBOARD CARDS */}
          <div className="dashboard-cards">

            {cards.map((card) => (
              <div
                className="dashboard-card"
                key={card.title}
              >
                <h3>{card.title}</h3>

                <h2>{card.value}</h2>

                <p>{card.description}</p>
              </div>
            ))}

          </div>

          {/* MONTHLY REVENUE GRAPH */}
          <div className="dashboard-chart">

            <div className="chart-heading">
              <div>
                <h2>Sales Overview</h2>
                <p>
                  Monthly revenue for the last 6 months
                </p>
              </div>

              <span>Last 6 Months</span>
            </div>

            <div className="chart-container">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <LineChart
                  data={salesData}
                  margin={{
                    top: 15,
                    right: 20,
                    left: 15,
                    bottom: 5,
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e8eeee"
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#777",
                      fontSize: 12,
                    }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#777",
                      fontSize: 12,
                    }}
                    tickFormatter={(value) =>
                      `₹${Number(value).toLocaleString("en-IN")}`
                    }
                    width={85}
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(value),
                      "Revenue",
                    ]}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #e8eeee",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#073d3b"
                    strokeWidth={3}
                    dot={{
                      r: 5,
                      fill: "#b9f34a",
                      stroke: "#073d3b",
                      strokeWidth: 2,
                    }}
                    activeDot={{ r: 7 }}
                  />

                </LineChart>
              </ResponsiveContainer>

            </div>
          </div>

        </>
      )}
    </div>
  );
}

export default Dashboard;
