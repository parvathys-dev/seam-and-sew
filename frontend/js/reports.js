let revenueChart;
let statusChart;

document.addEventListener("DOMContentLoaded", async () => {

    if (!TokenStore.access) {
        window.location.href = "login.html";
        return;
    }

    await loadSummary();
    await loadRevenueChart();
    await loadStatusChart();

    document
        .getElementById("downloadReport")
        .addEventListener("click", exportReport);

});

/* ==========================================
   Dashboard Summary
========================================== */

async function loadSummary() {

    try {

        const summary = await Api.dashboardSummary();

        document.getElementById("totalRevenue").textContent =
            "₹" + Number(summary.monthly_income).toLocaleString();

        document.getElementById("pendingOrders").textContent =
            summary.pending_orders;

        document.getElementById("totalCustomers").textContent =
            summary.total_customers;

        document.getElementById("totalEmployees").textContent =
            summary.total_employees;

    }

    catch (err) {

        console.error(err);

        alert(err.message);

    }

}

/* ==========================================
   Revenue Chart
========================================== */

async function loadRevenueChart() {

    try {

        const data = await Api.revenueChart();

        const labels = data.map(item => item.month);

        const values = data.map(item => item.revenue);

        const ctx = document
            .getElementById("revenueChart")
            .getContext("2d");

        if (revenueChart)
            revenueChart.destroy();

        revenueChart = new Chart(ctx, {

            type: "line",

            data: {

                labels,

                datasets: [{

                    label: "Revenue",

                    data: values,

                    borderColor: "#7C3AED",

                    backgroundColor: "rgba(124,58,237,.15)",

                    fill: true,

                    tension: .4

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false

            }

        });

    }

    catch (err) {

        console.error(err);

    }

}

/* ==========================================
   Order Status Pie Chart
========================================== */

async function loadStatusChart() {

    try {

        const data = await Api.orderStatusBreakdown();

        const labels = Object.keys(data);

        const values = Object.values(data);

        const ctx = document
            .getElementById("statusChart")
            .getContext("2d");

        if (statusChart)
            statusChart.destroy();

        statusChart = new Chart(ctx, {

            type: "pie",

            data: {

                labels,

                datasets: [{

                    data: values,

                    backgroundColor: [

                        "#7C3AED",

                        "#3B82F6",

                        "#10B981",

                        "#F59E0B",

                        "#EF4444",

                        "#6366F1",

                        "#6B7280"

                    ]

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false

            }

        });

    }

    catch (err) {

        console.error(err);

    }

}

/* ==========================================
   Export Report
========================================== */

function exportReport() {

    window.print();

}