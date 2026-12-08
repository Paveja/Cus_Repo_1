function getVisibleProducts(products, category) {
  return products.filter((product) => category === 'all' || product.category === category);
}

function nextBagCount(current) {
  return current + 1;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { getVisibleProducts, nextBagCount };
}

if (typeof document !== 'undefined') {
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    mobileNav.hidden = true;
  };

  menuToggle.addEventListener('click', () => {
    const opening = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(opening));
    menuToggle.setAttribute('aria-label', opening ? 'Close menu' : 'Open menu');
    mobileNav.hidden = !opening;
  });
  mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileNav.hidden) {
      closeMenu();
      menuToggle.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 700 && !mobileNav.hidden) closeMenu();
  });

  const productCards = Array.from(document.querySelectorAll('.product-card'));
  const products = productCards.map((card) => ({ element: card, category: card.dataset.category }));
  const filterEmpty = document.querySelector('.filter-empty');
  document.querySelectorAll('.filter').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach((filter) => {
        const active = filter === button;
        filter.classList.toggle('is-active', active);
        filter.setAttribute('aria-pressed', String(active));
      });
      const visible = new Set(getVisibleProducts(products, button.dataset.filter).map((item) => item.element));
      productCards.forEach((card) => { card.hidden = !visible.has(card); });
      filterEmpty.hidden = visible.size !== 0;
    });
  });

  let bagCount = 0;
  const bagButton = document.querySelector('.bag-button');
  const bagStatus = document.querySelector('.bag-status');
  document.querySelectorAll('.add-button').forEach((button) => {
    button.addEventListener('click', () => {
      bagCount = nextBagCount(bagCount);
      document.querySelector('.bag-count').textContent = String(bagCount);
      bagButton.setAttribute('aria-label', `Bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`);
      bagStatus.textContent = `${button.dataset.product} added to your demo bag.`;
    });
  });
  bagButton.addEventListener('click', () => {
    bagStatus.textContent = `Demo bag: ${bagCount} ${bagCount === 1 ? 'item' : 'items'}. Checkout is not available.`;
  });

  const newsletterForm = document.querySelector('.newsletter-form');
  newsletterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    newsletterForm.querySelector('.form-message').textContent = 'Thanks for your interest! This is a concept store, so no email was sent or saved.';
    newsletterForm.reset();
  });
}
