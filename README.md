# Website

## How this website is coded

This project is a static website built with only three core front-end technologies:

- HTML for the structure and content
- CSS for the layout, colors, spacing, and responsive design
- JavaScript for small interactive behaviors

There are no frameworks, libraries, or build tools involved. The website works by connecting a single HTML file to one CSS file and one JavaScript file.

## File structure

The main files in this project are:

- `index.html` — contains the content and page structure
- `css/style.css` — contains all styling rules
- `js/index.js` — contains the interactive behavior
- `images/` — stores icons, article images, and the profile picture

## How the HTML works

The HTML file provides the structure of the page. It is divided into clear sections so the content is easier to read, style, and navigate.

### 1. Document setup

At the top of `index.html`, the page includes:

- `<!doctype html>` to tell the browser this is an HTML5 document
- `<html lang="en">` to define the language of the page
- `<meta charset="UTF-8">` to support standard text characters
- `<meta name="viewport" content="width=device-width, initial-scale=1.0">` to make the layout responsive on mobile devices
- a `<link>` tag that connects the CSS file

### 2. Page wrapper

Inside the `<body>`, the main content is wrapped in a container with the class `page-shell`.

This wrapper helps keep the page centered and gives the whole website a consistent width.

### 3. Hero section

The first major section is the `hero` section. This is the top area of the page that introduces the site.

It contains:

- a top navigation bar (`topbar`)
- the site name
- anchor links that scroll to other sections on the page
- a large heading and short introduction
- buttons for viewing work and contacting by email
- social media links
- a profile image card with supporting text

This section uses descriptive class names so the CSS can target each part of the layout clearly.

### 4. Main content sections

The `<main>` element contains the main sections of the page:

- `about`
- `skills`
- `blog`

Each section has an `id`, which matches the navigation links. For example:

- the link `href="#about"` scrolls to `<section id="about">`
- the link `href="#skills"` scrolls to `<section id="skills">`

This is how the navigation moves to different parts of the page without loading a new page.

### 5. Skills section

The skills section uses a `skills-grid` container. Inside it, each skill is placed in a `skill-item` card with:

- an image icon
- a text label

This repeated structure makes it easy to style every skill item the same way.

### 6. Blog card section

The blog area uses a `blog-grid` container. Each article card is a full anchor element with the class `blog-card`.

That means the entire card is clickable, not just the text inside it.

Each card contains:

- an image
- a category label
- a heading
- a short paragraph
- a date

### 7. Footer

At the bottom of the page, the footer contains a short copyright line.

## How the CSS works

The CSS file controls the full visual design of the website.

### 1. CSS variables

At the top of `style.css`, the `:root` selector defines custom properties such as:

- background colors
- text colors
- accent colors
- border colors
- shadow values

These variables make it easier to keep the design consistent and update colors later.

Example:

- `--text-color`
- `--accent`
- `--panel-border`

### 2. Global styles

Some rules affect the whole page:

- `box-sizing: border-box` makes width and height easier to manage
- `scroll-behavior: smooth` creates smooth scrolling for anchor links
- body styles set the font, base text color, and background gradients

### 3. Layout systems

The page uses both Flexbox and CSS Grid.

#### Flexbox

Flexbox is used for smaller one-dimensional layouts, such as:

- the top navigation bar
- the hero buttons
- the social icon row

Flexbox is useful when elements need to sit in a row or wrap naturally.

#### CSS Grid

CSS Grid is used for larger layout areas, such as:

- the hero content columns
- the about section text columns
- the skills card layout
- the blog card layout

Grid is useful when content needs to be arranged into columns and rows.

### 4. Reusable section styling

Several sections share a card-like design using classes such as:

- `hero`
- `section-card`
- `footer`

These styles include:

- semi-transparent backgrounds
- rounded corners
- borders
- shadows

This creates a consistent visual style throughout the page.

### 5. Buttons and hover effects

The CSS defines two button styles:

- `primary-button`
- `secondary-button`

Hover effects slightly move elements upward with `transform: translateY(...)`, which helps the interface feel more interactive.

Similar hover effects are also used on:

- social icons
- skill cards
- blog cards

### 6. Responsive design

The website includes media queries so the layout adjusts on smaller screen sizes.

For example:

- multi-column layouts collapse into a single column on smaller screens
- buttons become full width on mobile
- spacing and padding are reduced for smaller devices

This makes the page easier to read and use on phones and tablets.

### 7. Reveal animation styles

The `.reveal` class gives sections an initial hidden state:

- lower opacity
- slight downward position

When JavaScript adds the class `.visible`, CSS transitions animate the section into place.

## How the JavaScript works

The JavaScript file adds simple interactivity to the website.

### 1. Selecting elements

The script first selects groups of elements from the page:

- all elements with the class `.reveal`
- all navigation links inside `.topbar-links`
- all main sections that have an `id`

These selections allow the script to work with multiple elements at once.

### 2. Scroll reveal behavior

The function `showVisibleSections()` checks where each `.reveal` element is on the screen by using:

- `getBoundingClientRect().top`

If an element is close enough to entering the viewport, the script adds the class `visible`.

Once that class is added, the CSS transition makes the section fade and slide into view.

### 3. Active navigation link behavior

The function `updateActiveLink()` tracks which section is currently being viewed.

It uses:

- `section.offsetTop`
- `section.offsetHeight`
- `window.scrollY`

to compare the current scroll position against each section’s location.

If a section is active, the matching navigation link gets the class `active`.

The CSS then changes the link color so users can tell which section they are currently on.

### 4. Scroll event listener

The script listens for the browser `scroll` event.

Whenever the user scrolls, it runs both functions:

- `showVisibleSections()`
- `updateActiveLink()`

This keeps the animations and navigation highlighting updated in real time.

### 5. Initial function calls

At the bottom of the file, both functions are called once immediately.

This is important because some sections may already be visible when the page first loads, especially on larger screens.

## How the files connect together

The website works because the three main files are linked together:

1. `index.html` loads the CSS file with a `<link>` tag
2. `index.html` loads the JavaScript file with a `<script>` tag
3. the CSS targets the HTML class names and ids
4. the JavaScript also targets specific class names and ids to add behavior

Because of this, if a class name changes in HTML, it may also need to be updated in CSS and JavaScript.

## Summary

This website is coded as a simple static front-end project with:

- semantic HTML for structure
- CSS for styling, layout, animation, and responsiveness
- vanilla JavaScript for scroll-based interactivity

The overall design is built from reusable sections, card-based layouts, responsive styling rules, and small interactive behaviors that improve the user experience without using any external frameworks.
