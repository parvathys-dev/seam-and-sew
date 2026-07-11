let employees = [];
let editingId = null;

const modal = document.getElementById("employeeModal");
const form = document.getElementById("employeeForm");
const tbody = document.getElementById("employeeTable");

const addBtn = document.getElementById("addEmployeeBtn");
const cancelBtn = document.getElementById("cancelEmployee");
const searchInput = document.getElementById("searchEmployee");

/* ==========================================
   Initialize
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (!TokenStore.access) {
        window.location.href = "login.html";
        return;
    }

    loadEmployees();

});

/* ==========================================
   Load Employees
========================================== */

async function loadEmployees() {

    try {

        const data = await Api.listEmployees();

        employees = data;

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

    const filtered = employees.filter(emp =>

        emp.name.toLowerCase().includes(keyword) ||

        emp.email.toLowerCase().includes(keyword) ||

        (emp.phone || "").toLowerCase().includes(keyword)

    );

    if (filtered.length === 0) {

        tbody.innerHTML = `

        <tr>

            <td colspan="6" style="text-align:center;padding:40px">

                No Employees Found

            </td>

        </tr>

        `;

        return;

    }

    filtered.forEach(emp => {

        tbody.innerHTML += `

        <tr>

            <td>${emp.name}</td>

            <td>${emp.email}</td>

            <td style="text-transform:capitalize">

                ${emp.role}

            </td>

            <td>${emp.phone || "-"}</td>

            <td>

                <span class="employee-status ${emp.is_active ? "active" : "inactive"}">

                    ${emp.is_active ? "Active" : "Inactive"}

                </span>

            </td>

            <td>

                <div class="action-buttons">

                    <button

                    class="action-btn edit-btn"

                    onclick="editEmployee(${emp.id})">

                    <i class="ti ti-edit"></i>

                    </button>

                    <button

                    class="action-btn delete-btn"

                    onclick="deleteEmployee(${emp.id})">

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
   Save Employee
========================================== */

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const payload = {

        name: document.getElementById("empName").value,

        email: document.getElementById("empEmail").value,

        password: document.getElementById("empPassword").value,

        phone: document.getElementById("empPhone").value,

        role: document.getElementById("empRole").value,

        salary: Number(document.getElementById("empSalary").value)

    };

    try {

        if (editingId) {

            delete payload.password;

            await apiRequest(`/employees/${editingId}`, {

                method: "PUT",

                body: payload

            });

        }

        else {

            await Api.createEmployee(payload);

        }

        modal.classList.remove("show");

        loadEmployees();

    }

    catch (err) {

        alert(err.message);

    }

});

/* ==========================================
   Edit
========================================== */

async function editEmployee(id) {

    try {

        const emp = await apiRequest(`/employees/${id}`);

        editingId = id;

        document.getElementById("empName").value = emp.name;

        document.getElementById("empEmail").value = emp.email;

        document.getElementById("empPassword").value = "";

        document.getElementById("empPhone").value = emp.phone || "";

        document.getElementById("empRole").value = emp.role;

        document.getElementById("empSalary").value = emp.salary || 0;

        modal.classList.add("show");

    }

    catch (err) {

        alert(err.message);

    }

}

/* ==========================================
   Delete
========================================== */

async function deleteEmployee(id) {

    if (!confirm("Delete this employee?"))

        return;

    try {

        await apiRequest(`/employees/${id}`, {

            method: "DELETE"

        });

        loadEmployees();

    }

    catch (err) {

        alert(err.message);

    }

}

/* ==========================================
   Search
========================================== */

searchInput.addEventListener("keyup", renderTable);