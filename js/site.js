// Phone menu
const menu = document.querySelector(".menu");
const nav = document.querySelector(".nav");
menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "Close" : "Menu";
});

// Home page: switch the preview between client sites, and desktop or phone
const screen = document.querySelector(".screen");
if (screen) {
  const img = screen.querySelector("img");
  const view = { site: "salad-goddess", size: "desktop" };
  const names = { "salad-goddess": "Salad Goddess", "dent-and-scratch-guy": "Dent and Scratch Guy" };
  document.querySelectorAll("[data-site],[data-size]").forEach((b) =>
    b.addEventListener("click", () => {
      Object.assign(view, b.dataset);
      b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      const phone = view.size === "phone";
      screen.classList.toggle("phone", phone);
      img.width = phone ? 390 : 1280;
      img.height = phone ? 780 : 800;
      img.src = `img/${view.site}-${view.size}.jpg`;
      img.alt = `${names[view.site]} website on a ${phone ? "phone" : "computer"}`;
    })
  );
  // On a phone, start with the phone version
  if (matchMedia("(max-width: 620px)").matches) document.querySelector("[data-size=phone]").click();
}
