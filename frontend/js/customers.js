let customers = [];
let editingId = null;

const modal = document.getElementById("customerModal");
const form = document.getElementById("customerForm");

const tbody = document.getElementById("customersTable");

const searchInput = document.getElementById("searchCustomer");

const addBtn = document.getElementById("addCustomerBtn");

const cancelBtn = document.getElementById("cancelCustomer");

/* ==========================================
   Init
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (!TokenStore.access) {

        window.location.href = "login.html";

        return;

    }

    loadCustomers();

});

/* ==========================================
   Load Customers
========================================== */

async function loadCustomers(search = "") {

    try {

        const response = await Api.listCustomers(
            search ? `?search=${encodeURIComponent(search)}` : ""
        );

        customers = response.customers;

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

    tbody.innerHTML = "";

    if (customers.length === 0) {

        tbody.innerHTML = `
        <tr>
            <td colspan="5" style="text-align:center;padding:40px;">
                No customers found.
            </td>
        </tr>
        `;

        return;

    }

    customers.forEach(customer => {

        tbody.innerHTML += `

        <tr>

            <td>${customer.name}</td>

            <td>${customer.phone}</td>

            <td>${customer.email || "-"}</td>

            <td>${customer.total_orders}</td>

            <td>

                <div class="action-buttons">

                    <button
                        class="action-btn edit-btn"
                        onclick="editCustomer(${customer.id})">

                        <i class="ti ti-edit"></i>

                    </button>

                    <button
                        class="action-btn delete-btn"
                        onclick="deleteCustomer(${customer.id})">

                        <i class="ti ti-trash"></i>

                    </button>

                </div>

            </td>

        </tr>

        `;

    });

}

/* ==========================================
   Open Modal
========================================== */

addBtn.onclick = () => {

    editingId = null;

    form.reset();

    document.getElementById("customerId").value = "";

    modal.classList.add("show");

};

/* ==========================================
   Cancel
========================================== */

cancelBtn.onclick = () => {

    modal.classList.remove("show");

};

/* ==========================================
   Click Outside
========================================== */

window.onclick = (e) => {

    if (e.target === modal) {

        modal.classList.remove("show");

    }

};

/* ==========================================
   Save
========================================== */

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const payload = {

        name: document.getElementById("customerName").value,

        phone: document.getElementById("customerPhone").value,

        email: document.getElementById("customerEmail").value,

        address: document.getElementById("customerAddress").value,

        notes: document.getElementById("customerNotes").value

    };

    try {

        if (editingId) {

            await Api.updateCustomer(editingId, payload);

        }

        else {

            await Api.createCustomer(payload);

        }

        modal.classList.remove("show");

        loadCustomers();

    }

    catch (err) {

        alert(err.message);

    }

});

/* ==========================================
   Edit
========================================== */

async function editCustomer(id) {

    try {

        const customer = await Api.getCustomer(id);

        editingId = id;

        document.getElementById("customerName").value =
            customer.name;

        document.getElementById("customerPhone").value =
            customer.phone;

        document.getElementById("customerEmail").value =
            customer.email || "";

        document.getElementById("customerAddress").value =
            customer.address || "";

        document.getElementById("customerNotes").value =
            customer.notes || "";

        modal.classList.add("show");

    }

    catch (err) {

        alert(err.message);

    }

}

/* ==========================================
   Delete
========================================== */

async function deleteCustomer(id) {

    const confirmDelete = confirm(
        "Delete this customer?"
    );

    if (!confirmDelete) return;

    try {

        await Api.deleteCustomer(id);

        loadCustomers();

    }

    catch (err) {

        alert(err.message);

    }

}

/* ==========================================
   Search
========================================== */

let timer;

searchInput.addEventListener("keyup", () => {

    clearTimeout(timer);

    timer = setTimeout(() => {

        loadCustomers(searchInput.value.trim());

    }, 400);

});