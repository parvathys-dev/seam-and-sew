let invoices = [];
let editingId = null;

const modal = document.getElementById("invoiceModal");
const form = document.getElementById("invoiceForm");
const table = document.getElementById("invoiceTable");

const addBtn = document.getElementById("addInvoiceBtn");
const cancelBtn = document.getElementById("cancelInvoice");

/* ==========================================
   Initialize
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (!TokenStore.access) {
        window.location.href = "login.html";
        return;
    }

    loadInvoices();

});

/* ==========================================
   Load Invoices
========================================== */

async function loadInvoices() {

    try {

        invoices = await Api.listInvoices();

        renderTable();

    }

    catch(err){

        console.error(err);

        alert(err.message);

    }

}

/* ==========================================
   Render Table
========================================== */

function renderTable(){

    table.innerHTML="";

    if(invoices.length===0){

        table.innerHTML=`

        <tr>

        <td colspan="6" style="text-align:center;padding:40px">

        No Invoices Found

        </td>

        </tr>

        `;

        return;

    }

    invoices.forEach(invoice=>{

        table.innerHTML+=`

        <tr>

        <td>${invoice.invoice_number}</td>

        <td>${invoice.customer_name}</td>

        <td>₹${invoice.total.toFixed(2)}</td>

        <td>₹${invoice.balance_due.toFixed(2)}</td>

        <td>

        <span class="invoice-status ${invoice.status}">

        ${invoice.status}

        </span>

        </td>

        <td>

        <div class="action-buttons">

        <button

        class="action-btn edit-btn"

        onclick="editInvoice(${invoice.id})">

        <i class="ti ti-edit"></i>

        </button>

        <button

        class="action-btn delete-btn"

        onclick="deleteInvoice(${invoice.id})">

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

addBtn.onclick=()=>{

    editingId=null;

    form.reset();

    modal.classList.add("show");

}

/* ==========================================
   Close
========================================== */

cancelBtn.onclick=()=>{

    modal.classList.remove("show");

}

window.onclick=e=>{

    if(e.target===modal)

        modal.classList.remove("show");

}

/* ==========================================
   Save
========================================== */

form.addEventListener("submit",async e=>{

    e.preventDefault();

    const payload={

        order_id:Number(document.getElementById("orderId").value),

        subtotal:Number(document.getElementById("subtotal").value),

        gst_percent:Number(document.getElementById("gst").value),

        discount:Number(document.getElementById("discount").value),

        advance_paid:Number(document.getElementById("advance").value),

        due_date:document.getElementById("dueDate").value

    };

    try{

        if(editingId){

            await apiRequest(`/invoices/${editingId}`,{

                method:"PUT",

                body:payload

            });

        }

        else{

            await Api.createInvoice(payload);

        }

        modal.classList.remove("show");

        loadInvoices();

    }

    catch(err){

        alert(err.message);

    }

});

/* ==========================================
   Edit
========================================== */

async function editInvoice(id){

    try{

        const invoice=await apiRequest(`/invoices/${id}`);

        editingId=id;

        document.getElementById("orderId").value=invoice.order_id;

        document.getElementById("subtotal").value=invoice.subtotal;

        document.getElementById("gst").value=invoice.gst_percent;

        document.getElementById("discount").value=invoice.discount;

        document.getElementById("advance").value=invoice.advance_paid;

        document.getElementById("dueDate").value=invoice.due_date || "";

        modal.classList.add("show");

    }

    catch(err){

        alert(err.message);

    }

}

/* ==========================================
   Delete
========================================== */

async function deleteInvoice(id){

    if(!confirm("Delete this invoice?"))

        return;

    try{

        await apiRequest(`/invoices/${id}`,{

            method:"DELETE"

        });

        loadInvoices();

    }

    catch(err){

        alert(err.message);

    }

}