let orders = [];
let editingId = null;

const modal = document.getElementById("orderModal");
const form = document.getElementById("orderForm");

const tbody = document.getElementById("ordersTable");

const addBtn = document.getElementById("addOrderBtn");
const cancelBtn = document.getElementById("cancelOrder");

const searchInput = document.getElementById("searchOrder");
const statusFilter = document.getElementById("statusFilter");

/* ==========================================
   Initialize
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (!TokenStore.access) {
        window.location.href = "login.html";
        return;
    }

    loadOrders();

});

/* ==========================================
   Load Orders
========================================== */

async function loadOrders() {

    try {

        let params = [];

        if (searchInput.value.trim())
            params.push(`search=${encodeURIComponent(searchInput.value.trim())}`);

        if (statusFilter.value)
            params.push(`status=${statusFilter.value}`);

        const query = params.length ? `?${params.join("&")}` : "";

        const response = await Api.listOrders(query);

        orders = response.orders;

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

    tbody.innerHTML = "";

    if(orders.length===0){

        tbody.innerHTML=`

        <tr>

            <td colspan="7" style="text-align:center;padding:40px">

                No Orders Found

            </td>

        </tr>

        `;

        return;

    }

    orders.forEach(order=>{

        tbody.innerHTML+=`

        <tr>

            <td>${order.order_number}</td>

            <td>${order.customer_name || "-"}</td>

            <td>${order.dress_type}</td>

            <td>${order.tailor_name || "-"}</td>

            <td>

                <span class="status ${order.status}">

                    ${order.status}

                </span>

            </td>

            <td>${order.delivery_date || "-"}</td>

            <td>

                <div class="action-buttons">

                    <button

                    class="action-btn edit-btn"

                    onclick="editOrder(${order.id})">

                    <i class="ti ti-edit"></i>

                    </button>

                    <button

                    class="action-btn delete-btn"

                    onclick="deleteOrder(${order.id})">

                    <i class="ti ti-trash"></i>

                    </button>

                </div>

            </td>

        </tr>

        `;

    });

}

/* ==========================================
   Add New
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

window.onclick=(e)=>{

    if(e.target===modal){

        modal.classList.remove("show");

    }

}

/* ==========================================
   Save Order
========================================== */

form.addEventListener("submit",async(e)=>{

    e.preventDefault();

    const payload={

        customer_id:Number(document.getElementById("customerId").value),

        dress_type:document.getElementById("dressType").value,

        fabric:document.getElementById("fabric").value,

        quantity:Number(document.getElementById("quantity").value),

        price:Number(document.getElementById("price").value),

        delivery_date:document.getElementById("deliveryDate").value,

        status:document.getElementById("status").value

    };

    try{

        if(editingId){

            await Api.updateOrder(editingId,payload);

        }

        else{

            await Api.createOrder(payload);

        }

        modal.classList.remove("show");

        loadOrders();

    }

    catch(err){

        alert(err.message);

    }

});

/* ==========================================
   Edit
========================================== */

async function editOrder(id){

    try{

        const order=await Api.getOrder(id);

        editingId=id;

        document.getElementById("customerId").value=order.customer_id;

        document.getElementById("dressType").value=order.dress_type;

        document.getElementById("fabric").value=order.fabric || "";

        document.getElementById("quantity").value=order.quantity;

        document.getElementById("price").value=order.price;

        document.getElementById("deliveryDate").value=
            order.delivery_date || "";

        document.getElementById("status").value=
            order.status;

        modal.classList.add("show");

    }

    catch(err){

        alert(err.message);

    }

}

/* ==========================================
   Delete
========================================== */

async function deleteOrder(id){

    if(!confirm("Delete this order?")) return;

    try{

        await Api.deleteOrder(id);

        loadOrders();

    }

    catch(err){

        alert(err.message);

    }

}

/* ==========================================
   Search
========================================== */

let timer;

searchInput.addEventListener("keyup",()=>{

    clearTimeout(timer);

    timer=setTimeout(loadOrders,400);

});

/* ==========================================
   Status Filter
========================================== */

statusFilter.addEventListener("change",loadOrders);