const revealElements = document.querySelectorAll(".reveal");
const navLinks = document.querySelectorAll(".topbar-links a");
const sections = document.querySelectorAll("main section[id]");

function showVisibleSections() {
  revealElements.forEach(function (element) {
    const elementTop = element.getBoundingClientRect().top;

    if (elementTop < window.innerHeight - 80) {
      element.classList.add("visible");
    }
  });
}

function updateActiveLink() {
  let currentSectionId = "";

  sections.forEach(function (section) {
    const sectionTop = section.offsetTop - 140;
    const sectionBottom = sectionTop + section.offsetHeight;

    if (window.scrollY >= sectionTop && window.scrollY < sectionBottom) {
      currentSectionId = section.id;
    }
  });

  navLinks.forEach(function (link) {
    const isActive = link.getAttribute("href") === "#" + currentSectionId;
    link.classList.toggle("active", isActive);
  });
}

window.addEventListener("scroll", function () {
  showVisibleSections();
  updateActiveLink();
});

showVisibleSections();
updateActiveLink();