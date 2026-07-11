let measurements = [];

const modal = document.getElementById("measurementModal");
const form = document.getElementById("measurementForm");

const table = document.getElementById("measurementTable");

const customerSearch = document.getElementById("customerSearch");

const loadBtn = document.getElementById("loadMeasurements");

const addBtn = document.getElementById("addMeasurement");

const cancelBtn = document.getElementById("cancelMeasurement");

/* ==========================================
   Init
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (!TokenStore.access) {

        window.location.href = "login.html";

        return;

    }

});

/* ==========================================
   Load Measurements
========================================== */

loadBtn.onclick = async () => {

    const customerId = customerSearch.value.trim();

    if (!customerId) {

        alert("Enter Customer ID");

        return;

    }

    try {

        measurements = await Api.listMeasurements(customerId);

        renderTable();

    }

    catch (err) {

        console.error(err);

        alert(err.message);

    }

};

/* ==========================================
   Render
========================================== */

function renderTable() {

    table.innerHTML = "";

    if (measurements.length === 0) {

        table.innerHTML = `

        <tr>

            <td colspan="5" style="text-align:center;padding:40px">

                No Measurements Found

            </td>

        </tr>

        `;

        return;

    }

    measurements.forEach(item => {

        table.innerHTML += `

        <tr>

            <td>${item.garment_type}</td>

            <td>

                <span class="version">

                    V${item.version}

                </span>

            </td>

            <td>

                ${new Date(item.created_at).toLocaleDateString()}

            </td>

            <td>

                ${item.notes || "-"}

            </td>

            <td>

                <div class="action-buttons">

                    <button

                    class="action-btn view-btn"

                    onclick="viewMeasurement(${item.id})">

                    <i class="ti ti-eye"></i>

                    </button>

                    <button

                    class="action-btn edit-btn"

                    onclick="editMeasurement(${item.id})">

                    <i class="ti ti-edit"></i>

                    </button>

                    <button

                    class="action-btn delete-btn"

                    onclick="deleteMeasurement(${item.id})">

                    <i class="ti ti-trash"></i>

                    </button>

                </div>

            </td>

        </tr>

        `;

    });

}

/* ==========================================
   Add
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
   Save
========================================== */

form.addEventListener("submit", async e => {

    e.preventDefault();

    const payload = {

        customer_id: Number(document.getElementById("mCustomerId").value),

        garment_type: document.getElementById("garmentType").value,

        chest: Number(document.getElementById("chest").value) || null,

        shoulder: Number(document.getElementById("shoulder").value) || null,

        sleeve: Number(document.getElementById("sleeve").value) || null,

        neck: Number(document.getElementById("neck").value) || null,

        waist: Number(document.getElementById("waist").value) || null,

        length: Number(document.getElementById("length").value) || null,

        hip: Number(document.getElementById("hip").value) || null,

        bottom: Number(document.getElementById("bottom").value) || null,

        inseam: Number(document.getElementById("inseam").value) || null,

        notes: document.getElementById("notes").value,

        custom_fields: {}

    };

    try {

        await Api.createMeasurement(payload);

        modal.classList.remove("show");

        loadBtn.click();

    }

    catch (err) {

        alert(err.message);

    }

});

/* ==========================================
   View
========================================== */

async function viewMeasurement(id) {

    try {

        const measurement = await apiRequest(`/measurements/${id}`);

        alert(

`Garment : ${measurement.garment_type}

Chest : ${measurement.chest || "-"}

Shoulder : ${measurement.shoulder || "-"}

Sleeve : ${measurement.sleeve || "-"}

Neck : ${measurement.neck || "-"}

Waist : ${measurement.waist || "-"}

Length : ${measurement.length || "-"}

Hip : ${measurement.hip || "-"}

Bottom : ${measurement.bottom || "-"}

Inseam : ${measurement.inseam || "-"}

Notes : ${measurement.notes || "-"}`

        );

    }

    catch(err){

        alert(err.message);

    }

}

/* ==========================================
   Edit
========================================== */

async function editMeasurement(id){

    try{

        const m = await apiRequest(`/measurements/${id}`);

        document.getElementById("mCustomerId").value = m.customer_id;

        document.getElementById("garmentType").value = m.garment_type;

        document.getElementById("chest").value = m.chest || "";

        document.getElementById("shoulder").value = m.shoulder || "";

        document.getElementById("sleeve").value = m.sleeve || "";

        document.getElementById("neck").value = m.neck || "";

        document.getElementById("waist").value = m.waist || "";

        document.getElementById("length").value = m.length || "";

        document.getElementById("hip").value = m.hip || "";

        document.getElementById("bottom").value = m.bottom || "";

        document.getElementById("inseam").value = m.inseam || "";

        document.getElementById("notes").value = m.notes || "";

        form.onsubmit = async function(e){

            e.preventDefault();

            const payload = {

                chest:Number(document.getElementById("chest").value)||null,

                shoulder:Number(document.getElementById("shoulder").value)||null,

                sleeve:Number(document.getElementById("sleeve").value)||null,

                neck:Number(document.getElementById("neck").value)||null,

                waist:Number(document.getElementById("waist").value)||null,

                length:Number(document.getElementById("length").value)||null,

                hip:Number(document.getElementById("hip").value)||null,

                bottom:Number(document.getElementById("bottom").value)||null,

                inseam:Number(document.getElementById("inseam").value)||null,

                notes:document.getElementById("notes").value,

                custom_fields:{}

            };

            await apiRequest(`/measurements/${id}`,{

                method:"PUT",

                body:payload

            });

            modal.classList.remove("show");

            loadBtn.click();

            form.onsubmit = null;

        };

        modal.classList.add("show");

    }

    catch(err){

        alert(err.message);

    }

}

/* ==========================================
   Delete
========================================== */

async function deleteMeasurement(id){

    if(!confirm("Delete this measurement?"))

        return;

    try{

        await apiRequest(`/measurements/${id}`,{

            method:"DELETE"

        });

        loadBtn.click();

    }

    catch(err){

        alert(err.message);

    }

}