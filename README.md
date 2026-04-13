# Website

## How this website is coded

This project is a static website built with only:

- HTML for the structure and content
- CSS for the layout, colors, spacing, and responsive design
- JavaScript for small interactive behaviors

There are no frameworks or build tools. The site works by connecting `index.html`, `css/style.css`, and `js/index.js`.

## File structure

- `index.html` — contains the content and page structure
- `css/style.css` — contains all styling rules
- `js/index.js` — contains the interactive behavior
- `images/` — stores icons, article images, and the profile picture

## How the HTML works

`index.html` provides the page structure. It includes:

- `<!doctype html>` to tell the browser this is an HTML5 document
- `<html lang="en">` to define the language of the page
- `<meta charset="UTF-8">` to support standard text characters
- `<meta name="viewport" content="width=device-width, initial-scale=1.0">` to make the layout responsive on mobile devices
- a `<link>` tag that connects the CSS file
- a `<script>` tag at the bottom that connects the JavaScript file

The body content is wrapped in `.page-shell`, which keeps the layout centered.

The main sections are:

- `.hero` — top intro section with navigation, heading, buttons, socials, and image card
- `#about` — short explanation of the site and learning focus
- `#skills` — grid of skill cards
- `#blog` — grid of clickable article cards
- `.footer` — copyright text

The navigation links use section ids like `#about` and `#skills` so the page scrolls to those sections without loading a new page.

## How the CSS works

`css/style.css` controls the visual design of the site.

Main ideas used in the CSS:

- CSS variables in `:root` store reusable colors, borders, and shadow values
- global rules set `box-sizing`, smooth scrolling, font styles, and background gradients
- Flexbox is used for smaller layouts like the nav, buttons, and social icons
- CSS Grid is used for larger layouts like the hero columns, skills grid, and blog grid
- shared card styles create consistent panels with borders, shadows, and rounded corners
- hover effects use `transform` to make buttons and cards feel interactive
- media queries make the layout responsive on tablets and phones
- `.reveal` and `.visible` control the scroll-in animation

## How the JavaScript works

`js/index.js` adds small interactive features.

It does three main things:

- selects all `.reveal` elements, nav links, and main sections
- runs `showVisibleSections()` to add `.visible` when sections enter the viewport
- runs `updateActiveLink()` to highlight the nav link for the section currently on screen

Both functions run on scroll, and they also run once when the page first loads.

## How the files connect

- HTML provides the content and class names
- CSS styles those class names
- JavaScript selects some of the same class names to add behavior

If you rename a class in HTML, you may also need to update it in CSS and JavaScript.

## Summary

This is a simple static front-end project built with semantic HTML, responsive CSS, and vanilla JavaScript for small interactive features.
