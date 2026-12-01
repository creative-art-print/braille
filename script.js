const orderForm = document.getElementById("orderForm");
const formMessage = document.getElementById("formMessage");

orderForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("clientName").value.trim();
  const type = document.getElementById("printType").value;
  const title = document.getElementById("bookTitle").value.trim();
  const qty = document.getElementById("quantity").value;

  formMessage.textContent = `شكراً يا ${name}، تم تسجيل طلب (${type}) بعنوان "${title}" بعدد (${qty}) نسخة لدى Creative Art.`;
  orderForm.reset();
});