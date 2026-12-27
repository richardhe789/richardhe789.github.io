// Select all elements that should animate into view as the user scrolls.
// querySelectorAll returns a NodeList, which can be looped over with forEach.
const revealElements = document.querySelectorAll(".reveal");

// These are the links in the top navigation bar.
// JavaScript will highlight one of them depending on which section is active.
const navLinks = document.querySelectorAll(".topbar-links a");

// Only sections with an id inside <main> are selected.
// Their ids match the href values in the navigation links.
const sections = document.querySelectorAll("main section[id]");

//
// showVisibleSections()
// ---------------------
// Checks each .reveal element's position relative to the viewport.
// If the top of the element is close enough to the visible screen area,
// the class "visible" is added.
//
// CSS then takes care of the actual animation.
function showVisibleSections() {
  revealElements.forEach(function (element) {
    // getBoundingClientRect().top gives the distance from the top of the viewport
    // to the top of the current element.
    const elementTop = element.getBoundingClientRect().top;

    // window.innerHeight is the visible browser height.
    // Subtracting 80 means the animation starts a little before the element
    // is fully on screen.
    if (elementTop < window.innerHeight - 80) {
      element.classList.add("visible");
    }
  });
}

//
// updateActiveLink()
// ------------------
// Detects which main section the user is currently viewing.
// It then adds or removes the "active" class on navigation links.
//
// Example:
// If the user is currently around the #skills section,
// the link with href="#skills" gets the class "active".
function updateActiveLink() {
  let currentSectionId = "";

  sections.forEach(function (section) {
    // offsetTop is the section's position from the top of the document.
    // We subtract 140 so the nav link changes slightly before the section
    // reaches the very top of the page.
    const sectionTop = section.offsetTop - 140;
    const sectionBottom = sectionTop + section.offsetHeight;

    // window.scrollY is how far the page has been scrolled vertically.
    // If the current scroll position is between the section's top and bottom,
    // that section is considered active.
    if (window.scrollY >= sectionTop && window.scrollY < sectionBottom) {
      currentSectionId = section.id;
    }
  });

  // The last section can be too short to ever reach the top of a tall screen,
  // so treat it as active once the page is scrolled to the bottom.
  const pageBottom = document.documentElement.scrollHeight - 2;
  if (window.scrollY + window.innerHeight >= pageBottom) {
    currentSectionId = sections[sections.length - 1].id;
  }

  navLinks.forEach(function (link) {
    // Build a string like "#about" or "#skills" and compare it to the link href.
    const isActive = link.getAttribute("href") === "#" + currentSectionId;

    // classList.toggle(className, booleanValue) adds the class when true
    // and removes it when false.
    link.classList.toggle("active", isActive);
  });
}

// Every time the user scrolls, run both features:
// 1. reveal sections that have entered the viewport
// 2. update the active navigation link
window.addEventListener("scroll", function () {
  showVisibleSections();
  updateActiveLink();
});

// Run both functions once when the page first loads.
// This matters because some sections may already be visible immediately,
// especially on larger screens.
showVisibleSections();
updateActiveLink();