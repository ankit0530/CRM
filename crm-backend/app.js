// 🔒 Redirect to login if token not found
if (!localStorage.getItem("token")) {
  window.location.href = "login.html";
}

document.addEventListener("DOMContentLoaded", function () {
  fetchClients();

  document.getElementById("addClientForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const SuiteNO = document.getElementById("SuiteNO").value.trim();
    const companyName = document.getElementById("companyName").value.trim();
    const email = document.getElementById("email").value.trim();
    const number = document.getElementById("number").value.trim();
    const amount = parseFloat(document.getElementById("amount").value);
    const amountDue = parseFloat(document.getElementById("amountDue").value);
    const paymentStatus = document.getElementById("paymentStatus").value;

    if (!SuiteNO || !companyName || !email || !number) {
      alert("Please fill all required fields.");
      return;
    }

    const clientData = {
      SuiteNO,
      companyName,
      email,
      number,
      amount,
      amountDue,
      paymentStatus,
    };

    try {
      const res = await fetch("http://localhost:5000/api/clients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": localStorage.getItem("token") // ✅ Token added here
        },
        body: JSON.stringify(clientData),
      });

      if (res.ok) {
        const newClient = await res.json();
        addClientToTable(newClient);
        document.getElementById("addClientForm").reset();
      } else {
        const errorData = await res.json();
        alert("Failed to add client: " + errorData.error);
        document.getElementById("addClientForm").reset();
      }
    } catch (error) {
      console.error("Error:", error);
    }
  });
});

async function fetchClients() {
  try {
    const res = await fetch("http://localhost:5000/api/clients", {
      headers: {
        "Authorization": localStorage.getItem("token") // ✅ Token added here
      }
    });
    const clients = await res.json();

    clients.forEach(client => addClientToTable(client));
  } catch (err) {
    console.error("Error fetching clients:", err);
  }
}

function addClientToTable(client) {
  const table = document.getElementById("client-table-body");
  const newRow = table.insertRow();

  newRow.innerHTML = `
    <td>${client.SuiteNO}</td>
    <td>${client.companyName}</td>
    <td>${client.email}</td>
    <td>${client.number}</td>
    <td>${client.amount || 0}</td>
    <td class="due-amount">${client.amountDue || 0}</td>
    <td class="status">${client.paymentStatus}</td>
    <td>
      ${client.amountDue > 0 ? `<button class="pay-btn" data-id="${client._id}" data-due="${client.amountDue}">Pay Now</button>` : ""}
    </td>
    <td>
  ${
    client.amountDue > 0
      ? `<button class="reminder-btn"
                data-email="${client.email}"
                data-company="${client.companyName}"
                data-due="${client.amountDue}"
                data-id="${client._id}">
            Send Reminder
         </button>`
      : ''
  }
</td>

  `;

  // ✅ Pay Now functionality
  const payBtn = newRow.querySelector(".pay-btn");
  if (payBtn) {
    payBtn.addEventListener("click", async function () {
      const clientId = this.getAttribute("data-id");

      if (confirm("Mark this client as paid?")) {
        try {
          const res = await fetch(`http://localhost:5000/api/clients/pay/${clientId}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "Authorization": localStorage.getItem("token") // ✅ Token added here
            },
            body: JSON.stringify({
              amountDue: 0,
              paymentStatus: "Paid"
            })
          });

          const updatedClient = await res.json();

          // UI Update
          newRow.querySelector(".due-amount").textContent = updatedClient.amountDue;
          newRow.querySelector(".status").textContent = updatedClient.paymentStatus;
          payBtn.remove(); // Button remove
        } catch (err) {
          alert("Failed to update payment.");
          console.error(err);
        }
      }
    });
  }
}

// 🔍 Search Feature
document.getElementById("searchInput").addEventListener("input", function () {
  const searchValue = this.value.toLowerCase();
  const rows = document.querySelectorAll("#client-table-body tr");

  rows.forEach(row => {
    const SuiteNO = row.cells[0].textContent.toLowerCase();
    const companyName = row.cells[1].textContent.toLowerCase();

    if (
      SuiteNO.includes(searchValue) ||
      companyName.includes(searchValue)
    ) {
      row.style.display = "";
    } else {
      row.style.display = "none";
    }
  });
});

// 🔒 Logout & Token Check
document.addEventListener("DOMContentLoaded", () => {
  const logoutBtn = document.getElementById("logoutBtn");

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("token");
      window.location.href = "login.html";
    });
  }

  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "login.html";
  }
});





// 📩 Reminder Button Handler
document.addEventListener("click", async function (e) {
  if (e.target.classList.contains("reminder-btn")) {
    const email = e.target.getAttribute("data-email");
    const company = e.target.getAttribute("data-company");
    const due = e.target.getAttribute("data-due");
    const id = e.target.getAttribute("data-id");

    const confirmSend = confirm(`Send payment reminder to ${company} (${email}) for ₹${due}?`);
    if (!confirmSend) return;

    try {
      const res = await fetch(`http://localhost:5000/api/clients/reminder/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": localStorage.getItem("token")
        },
        body: JSON.stringify({
         Company: company,
         email: email,
         due: due,
        })
      });

      const result = await res.json();
      alert(result.message || "Reminder sent!");
    } catch (error) {
      alert("Failed to send reminder.");
      console.error(error);
    }
  }
});


