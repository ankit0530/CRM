document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const errorEl = document.getElementById("error");

  if (!form) {
    console.error("❌ loginForm not found in DOM");
    return;
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    // Clear old error
    errorEl.textContent = "";

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
      errorEl.textContent = "Please fill in both fields.";
      return;
    }

    try {
      // Show loading message
      errorEl.style.color = "black";
      errorEl.textContent = "Logging in...";

      const res = await fetch("http://localhost:5000/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        console.log("✅ Login successful");
        localStorage.setItem("token", data.token);
        window.location.href = "index.html"; // Redirect to dashboard
      } else {
        console.warn("⚠️ Login failed:", data.error);
        errorEl.style.color = "red";
        errorEl.textContent = data.error || "Invalid credentials.";
      }
    } catch (err) {
      console.error("❌ Login error:", err);
      errorEl.style.color = "red";
      errorEl.textContent = "Server error. Please try again later.";
    }
  });
});
