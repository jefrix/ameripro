const form = document.querySelector('[data-demo-form]');
const service = document.querySelector('#service');
const status = document.querySelector('[data-form-status]');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const selection = service.selectedOptions[0].textContent.trim();
  status.textContent = `Demo complete. Selected service: ${selection}. No request was sent.`;
});

form.addEventListener('input', () => {
  status.textContent = '';
});

for (const link of document.querySelectorAll('[data-service]')) {
  link.addEventListener('click', () => {
    service.value = link.dataset.service;
    status.textContent = '';
  });
}

form.querySelector('fieldset').disabled = false;
