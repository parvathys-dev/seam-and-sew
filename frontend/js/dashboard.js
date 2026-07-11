document.addEventListener("DOMContentLoaded", async () => {

    /* ===========================
       Authentication
    ============================ */

    if (!TokenStore.access) {
        window.location.href = "login.html";
        return;
    }

    /* ===========================
       Current User
    ============================ */

    try {

        const user = JSON.parse(localStorage.getItem("currentUser"));

        if (user) {

            document.querySelector(".avatar").textContent =
                user.name.charAt(0).toUpperCase();

            document.querySelector(".dashboard-header p").textContent =
                `Welcome back, ${user.name}`;

        }

    } catch (e) {}

    /* ===========================
       Load Dashboard
    ============================ */

    loadSummary();

    loadRevenueChart();

    loadStatusChart();

    loadRecentOrders();

    loadRecentCustomers();

});

/* ======================================
   Summary Cards
====================================== */

async function loadSummary() {

    try {

        const data = await Api.dashboardSummary();

        document.getElementById("todayOrders").textContent =
            data.todays_orders;

        document.getElementById("pendingOrders").textContent =
            data.pending_orders;

        document.getElementById("completedOrders").textContent =
            data.completed_orders;

        document.getElementById("monthlyRevenue").textContent =
            "₹" + Number(data.monthly_income).toLocaleString();

    }

    catch (err) {

        console.error(err);

    }

}

/* ======================================
   Revenue Chart
====================================== */

async function loadRevenueChart() {

    try {

        const data = await Api.revenueChart();

        new Chart(

            document.getElementById("revenueChart"),

            {

                type: "line",

                data: {

                    labels: data.map(item => item.month),

                    datasets: [

                        {

                            label: "Revenue",

                            data: data.map(item => item.revenue),

                            borderColor: "#7C3AED",

                            backgroundColor: "rgba(124,58,237,.15)",

                            fill: true,

                            tension: .4

                        }

                    ]

                },

                options: {

                    responsive: true,

                    plugins: {

                        legend: {

                            display: false

                        }

                    }

                }

            }

        );

    }

    catch (err) {

        console.error(err);

    }

}

/* ======================================
   Order Status Chart
====================================== */

async function loadStatusChart() {

    try {

        const data = await Api.orderStatusBreakdown();

        new Chart(

            document.getElementById("statusChart"),

            {

                type: "doughnut",

                data: {

                    labels: Object.keys(data),

                    datasets: [

                        {

                            data: Object.values(data),

                            backgroundColor: [

                                "#7C3AED",

                                "#EC4899",

                                "#F59E0B",

                                "#16A34A",

                                "#3B82F6",

                                "#DC2626",

                                "#A855F7"

                            ]

                        }

                    ]

                },

                options: {

                    responsive: true,

                    plugins: {

                        legend: {

                            position: "bottom"

                        }

                    }

                }

            }

        );

    }

    catch (err) {

        console.error(err);

    }

}

/* ======================================
   Recent Orders
====================================== */

async function loadRecentOrders() {

    try {

        const data = await Api.recentOrders();

        const tbody = document.getElementById("recentOrdersTable");

        tbody.innerHTML = "";

        data.forEach(order => {

            tbody.innerHTML += `

            <tr>

                <td>${order.order_number}</td>

                <td>${order.customer_name}</td>

                <td>${order.status}</td>

            </tr>

            `;

        });

    }

    catch (err) {

        console.error(err);

    }

}

/* ======================================
   Recent Customers
====================================== */

async function loadRecentCustomers() {

    try {

        const data = await Api.recentCustomers();

        const tbody = document.getElementById("recentCustomersTable");

        tbody.innerHTML = "";

        data.forEach(customer => {

            tbody.innerHTML += `

            <tr>

                <td>${customer.name}</td>

                <td>${customer.phone}</td>

            </tr>

            `;

        });

    }

    catch (err) {

        console.error(err);

    }

}