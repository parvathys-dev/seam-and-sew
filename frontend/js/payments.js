let payments = [];

const modal = document.getElementById("paymentModal");
const form = document.getElementById("paymentForm");
const table = document.getElementById("paymentTable");

const addBtn = document.getElementById("addPaymentBtn");
const cancelBtn = document.getElementById("cancelPayment");

/* ==========================================
   Initialize
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (!TokenStore.access) {
        window.location.href = "login.html";
        return;
    }

    loadPayments();

});

/* ==========================================
   Load Payments
========================================== */

async function loadPayments() {

    try {

        payments = await Api.listPayments();

        renderTable();

    }

    catch (err) {

        console.error(err);

        alert(err.message);

    }

}

/* ==========================================
   Render Table
========================================== */

function renderTable() {

    table.innerHTML = "";

    if (payments.length === 0) {

        table.innerHTML = `

        <tr>

            <td colspan="7" style="text-align:center;padding:40px">

                No Payments Found

            </td>

        </tr>

        `;

        return;

    }

    payments.forEach(payment => {

        table.innerHTML += `

        <tr>

            <td>${payment.invoice_id}</td>

            <td>₹${Number(payment.amount).toFixed(2)}</td>

            <td style="text-transform:capitalize">

                ${payment.method.replace("_"," ")}

            </td>

            <td style="text-transform:capitalize">

                ${payment.payment_type}

            </td>

            <td>

                ${payment.reference_no || "-"}

            </td>

            <td>

                ${new Date(payment.paid_at).toLocaleDateString()}

            </td>

            <td>

                <button

                    class="action-btn delete-btn"

                    onclick="deletePayment(${payment.id})">

                    <i class="ti ti-trash"></i>

                </button>

            </td>

        </tr>

        `;

    });

}

/* ==========================================
   Open Modal
========================================== */

addBtn.onclick = () => {

    form.reset();

    modal.classList.add("show");

};

/* ==========================================
   Close
========================================== */

cancelBtn.onclick = () => {

    modal.classList.remove("show");

};

window.onclick = e => {

    if (e.target === modal)

        modal.classList.remove("show");

};

/* ==========================================
   Save Payment
========================================== */

form.addEventListener("submit", async e => {

    e.preventDefault();

    const payload = {

        invoice_id: Number(document.getElementById("invoiceId").value),

        amount: Number(document.getElementById("paymentAmount").value),

        method: document.getElementById("paymentMethod").value,

        payment_type: document.getElementById("paymentType").value,

        reference_no: document.getElementById("referenceNo").value

    };

    try {

        await Api.recordPayment(payload);

        modal.classList.remove("show");

        loadPayments();

    }

    catch (err) {

        alert(err.message);

    }

});

/* ==========================================
   Delete Payment
========================================== */

async function deletePayment(id) {

    if (!confirm("Delete this payment?"))

        return;

    try {

        await apiRequest(`/payments/${id}`, {

            method: "DELETE"

        });

        loadPayments();

    }

    catch (err) {

        alert(err.message);

    }

}