let inventory = [];
let editingId = null;

const modal = document.getElementById("inventoryModal");
const form = document.getElementById("inventoryForm");
const tbody = document.getElementById("inventoryTable");

const addBtn = document.getElementById("addInventoryBtn");
const cancelBtn = document.getElementById("cancelInventory");
const searchInput = document.getElementById("searchInventory");

/* ==========================================
   Initialize
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (!TokenStore.access) {
        window.location.href = "login.html";
        return;
    }

    loadInventory();

});

/* ==========================================
   Load Inventory
========================================== */

async function loadInventory() {

    try {

        inventory = await Api.listInventory();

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

    const keyword = searchInput.value.toLowerCase();

    tbody.innerHTML = "";

    const filtered = inventory.filter(item =>

        item.name.toLowerCase().includes(keyword) ||

        item.category.toLowerCase().includes(keyword) ||

        (item.supplier || "").toLowerCase().includes(keyword)

    );

    if (filtered.length === 0) {

        tbody.innerHTML = `

        <tr>

            <td colspan="7" style="text-align:center;padding:40px">

                No Inventory Items Found

            </td>

        </tr>

        `;

        return;

    }

    filtered.forEach(item => {

        tbody.innerHTML += `

        <tr>

            <td>${item.name}</td>

            <td style="text-transform:capitalize">

                ${item.category}

            </td>

            <td>${item.quantity}</td>

            <td>${item.unit}</td>

            <td>${item.supplier || "-"}</td>

            <td>

                <span class="${item.is_low_stock ? "stock-low" : "stock-good"}">

                    ${item.is_low_stock ? "Low Stock" : "In Stock"}

                </span>

            </td>

            <td>

                <div class="action-buttons">

                    <button

                    class="action-btn edit-btn"

                    onclick="editItem(${item.id})">

                    <i class="ti ti-edit"></i>

                    </button>

                    <button

                    class="action-btn delete-btn"

                    onclick="deleteItem(${item.id})">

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

    modal.classList.add("show");

};

/* ==========================================
   Close Modal
========================================== */

cancelBtn.onclick = () => {

    modal.classList.remove("show");

};

window.onclick = (e) => {

    if (e.target === modal)

        modal.classList.remove("show");

};

/* ==========================================
   Save Item
========================================== */

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const payload = {

        name: document.getElementById("itemName").value,

        category: document.getElementById("itemCategory").value,

        unit: document.getElementById("itemUnit").value,

        quantity: Number(document.getElementById("itemQuantity").value),

        reorder_level: Number(document.getElementById("itemReorder").value),

        unit_price: Number(document.getElementById("itemPrice").value),

        supplier: document.getElementById("itemSupplier").value

    };

    try {

        if (editingId) {

            await apiRequest(`/inventory/${editingId}`, {

                method: "PUT",

                body: payload

            });

        }

        else {

            await Api.createInventoryItem(payload);

        }

        modal.classList.remove("show");

        loadInventory();

    }

    catch (err) {

        alert(err.message);

    }

});

/* ==========================================
   Edit
========================================== */

async function editItem(id) {

    try {

        const item = inventory.find(i => i.id === id);

        editingId = id;

        document.getElementById("itemName").value = item.name;

        document.getElementById("itemCategory").value = item.category;

        document.getElementById("itemUnit").value = item.unit;

        document.getElementById("itemQuantity").value = item.quantity;

        document.getElementById("itemReorder").value = item.reorder_level;

        document.getElementById("itemPrice").value = item.unit_price;

        document.getElementById("itemSupplier").value = item.supplier || "";

        modal.classList.add("show");

    }

    catch (err) {

        alert(err.message);

    }

}

/* ==========================================
   Delete
========================================== */

async function deleteItem(id) {

    if (!confirm("Delete this inventory item?"))

        return;

    try {

        await apiRequest(`/inventory/${id}`, {

            method: "DELETE"

        });

        loadInventory();

    }

    catch (err) {

        alert(err.message);

    }

}

/* ==========================================
   Search
========================================== */

searchInput.addEventListener("keyup", renderTable);