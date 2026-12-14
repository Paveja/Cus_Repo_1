const form = document.querySelector('#waitlist-form');
const email = document.querySelector('#email');
const message = document.querySelector('.form-message');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!email.value.trim()) return;
  message.textContent = 'You’re on the list — see you inside.';
  form.reset();
});
