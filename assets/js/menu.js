// Mobile menu button + tap-to-open dropdowns. The site works without this on desktop.
(function () {
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  document.querySelectorAll(".group-link").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var li = a.parentElement;
      var open = !li.classList.contains("open");
      document.querySelectorAll(".has-children.open").forEach(function (o) {
        o.classList.remove("open");
        o.firstElementChild.setAttribute("aria-expanded", "false");
      });
      if (open) { li.classList.add("open"); a.setAttribute("aria-expanded", "true"); }
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".has-children")) {
      document.querySelectorAll(".has-children.open").forEach(function (o) { o.classList.remove("open"); });
    }
  });
})();
