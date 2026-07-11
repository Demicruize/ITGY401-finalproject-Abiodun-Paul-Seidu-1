/* ===================================================================
   DEMZY ZEALOT STORE — SCRIPT.JS
   Independent features live in this file:
   1. Mobile navigation toggle (works on every page)
   2. Hero image slider (homepage only)
   3. Shopping cart system, saved in the browser (works on every page)
   4. "Add to Cart" button feedback (products page only)
   5. Contact form validation (contact page only)

   Each feature checks whether its element exists on the current page
   before running, so this one file is safe to include everywhere.
   =================================================================== */

/* ---------- 1. MOBILE NAV TOGGLE ---------- */
const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');

if (navToggle && mainNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    // Keep the button's accessibility state in sync with what's visible
    navToggle.setAttribute('aria-expanded', isOpen);
    // Forces the browser to redraw immediately -- fixes a delayed-repaint
    // bug some mobile browsers have with dropdowns inside sticky headers
    void mainNav.offsetHeight;
  });
}

/* ---------- 2. HERO IMAGE SLIDER (homepage only) ---------- */
const heroSlider = document.getElementById('heroSlider');

if (heroSlider) {
  const slides = heroSlider.querySelectorAll('.slide');
  let currentSlide = 0;

  setInterval(() => {
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % slides.length; // loops back to 0 after the last slide
    slides[currentSlide].classList.add('active');
  }, 2500); // changes slide every 2.5 seconds
}

/* ---------- 3. SHOPPING CART (shared across every page) ----------
   The cart is saved in the browser's localStorage under one key, so it
   persists as the shopper moves between pages. Every page runs
   updateCartBadge() on load; only cart.html also runs renderCartPage(). */

const CART_KEY = 'demzyZealotCart';

function getCart() {
  const stored = localStorage.getItem(CART_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(name, price) {
  const cart = getCart();
  const existingItem = cart.find((item) => item.name === name);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }

  saveCart(cart);
  updateCartBadge();
}

function removeFromCart(name) {
  const cart = getCart().filter((item) => item.name !== name);
  saveCart(cart);
  updateCartBadge();
  renderCartPage(); // refresh the table immediately after removing an item
}

// Updates the little number badge on the cart icon, on every page
function updateCartBadge() {
  const badge = document.getElementById('cartCount');
  if (!badge) return;

  const totalItems = getCart().reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = totalItems;
}

// Formats a number as Naira, e.g. 40800 -> "₦40,800"
function formatNaira(amount) {
  return '₦' + amount.toLocaleString('en-NG');
}

// Builds the cart table on cart.html. Does nothing on other pages.
function renderCartPage() {
  const tableBody = document.getElementById('cartTableBody');
  if (!tableBody) return; // we're not on the cart page

  const cartEmpty = document.getElementById('cartEmpty');
  const cartContent = document.getElementById('cartContent');
  const cartTotalEl = document.getElementById('cartTotal');
  const cart = getCart();

  if (cart.length === 0) {
    cartEmpty.style.display = 'flex';
    cartContent.style.display = 'none';
    return;
  }

  cartEmpty.style.display = 'none';
  cartContent.style.display = 'block';

  tableBody.innerHTML = ''; // clear previous rows before redrawing
  let total = 0;

  cart.forEach((item) => {
    const subtotal = item.price * item.qty;
    total += subtotal;

    const row = document.createElement('tr');
    row.innerHTML = `
      <th scope="row">${item.name}</th>
      <td>${formatNaira(item.price)}</td>
      <td>${item.qty}</td>
      <td>${formatNaira(subtotal)}</td>
      <td><button class="remove-btn" data-name="${item.name}" aria-label="Remove ${item.name} from cart">&times;</button></td>
    `;
    tableBody.appendChild(row);
  });

  cartTotalEl.textContent = formatNaira(total);

  // Wire up each row's remove button
  tableBody.querySelectorAll('.remove-btn').forEach((button) => {
    button.addEventListener('click', () => removeFromCart(button.dataset.name));
  });
}

// Runs the moment any page loads: sync the badge, and render the cart table if we're on cart.html
updateCartBadge();
renderCartPage();

/* ---------- 4. ADD TO CART BUTTON FEEDBACK (products page only) ---------- */
const cartButtons = document.querySelectorAll('.add-to-cart');
const cartMessage = document.getElementById('cartMessage');

cartButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const productName = button.dataset.product;
    const productPrice = Number(button.dataset.price);

    addToCart(productName, productPrice);

    if (cartMessage) {
      cartMessage.textContent = `${productName} added to cart.`;
    }
  });
});

/* ---------- 5. CONTACT FORM VALIDATION ---------- */
const contactForm = document.getElementById('contactForm');

if (contactForm) {
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const topicInput = document.getElementById('topic');
  const messageInput = document.getElementById('message');
  const formSuccess = document.getElementById('formSuccess');

  // Simple, readable email pattern -- good enough for client-side sanity checking
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Shows or clears an error message for one field, and toggles the red outline
  function setFieldError(input, errorElementId, message) {
    const errorEl = document.getElementById(errorElementId);
    const group = input.closest('.form-group');

    if (message) {
      errorEl.textContent = message;
      group.classList.add('invalid');
    } else {
      errorEl.textContent = '';
      group.classList.remove('invalid');
    }
  }

  function validateName() {
    if (nameInput.value.trim().length < 2) {
      setFieldError(nameInput, 'nameError', 'Please enter your full name (at least 2 characters).');
      return false;
    }
    setFieldError(nameInput, 'nameError', '');
    return true;
  }

  function validateEmail() {
    if (!emailPattern.test(emailInput.value.trim())) {
      setFieldError(emailInput, 'emailError', 'Please enter a valid email address.');
      return false;
    }
    setFieldError(emailInput, 'emailError', '');
    return true;
  }

  function validateTopic() {
    if (!topicInput.value) {
      setFieldError(topicInput, 'topicError', 'Please choose a topic.');
      return false;
    }
    setFieldError(topicInput, 'topicError', '');
    return true;
  }

  function validateMessage() {
    if (messageInput.value.trim().length < 10) {
      setFieldError(messageInput, 'messageError', 'Please write a bit more detail (at least 10 characters).');
      return false;
    }
    setFieldError(messageInput, 'messageError', '');
    return true;
  }

  // Validate each field as the user leaves it, so errors clear before they even hit submit
  nameInput.addEventListener('blur', validateName);
  emailInput.addEventListener('blur', validateEmail);
  topicInput.addEventListener('change', validateTopic);
  messageInput.addEventListener('blur', validateMessage);

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault(); // stop the page from reloading

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isTopicValid = validateTopic();
    const isMessageValid = validateMessage();

    const allValid = isNameValid && isEmailValid && isTopicValid && isMessageValid;

    if (allValid) {
      formSuccess.textContent = `Thanks, ${nameInput.value.trim()}! Your message has been received. We'll reply by email soon.`;
      contactForm.reset();
    } else {
      formSuccess.textContent = '';
    }
  });
}
