const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxKU7ij--V6gZH_gR1vsDPGVRAVYpG1gTSK9WJv4qCjFKCRNSQkn0zXu9p6rdGbazfdnA/exec";

const orderForm = document.getElementById("orderForm");
const formMessage = document.getElementById("formMessage");

if (orderForm) {
  orderForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const customerName = document.getElementById("clientName")?.value.trim() || "";
    const service = document.getElementById("printType")?.value || "";
    const notes = document.getElementById("bookTitle")?.value.trim() || "";
    const qty = document.getElementById("quantity")?.value || 1;

    const payload = {
      OrderID: "ORD-" + Date.now(),
      CreatedAt: new Date().toLocaleString("ar-EG"),
      CustomerName: customerName,
      Phone: "",
      Address: "",
      Service: service,
      Qty: qty,
      Notes: notes,
      FileInfo: "",
      StageIndex: 0
    };

    fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify(payload)
    });

    if (formMessage) {
      formMessage.textContent = `تم إرسال طلبك (${qty}) "${notes}" بنجاح.`;
    }
    orderForm.reset();
  });
}