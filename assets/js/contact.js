/* Contact page: turns the form into an email the visitor sends. Nothing leaves the page. */
(() => {
  const box = document.querySelector('[data-compose]');
  if (!box) return;
  const EMAIL = 'devfoundy@gmail.com';
  /* Some email apps, mostly on Windows, cut a mailto: address off near this length. */
  const SAFE_LENGTH = 1900;
  const form = box.querySelector('form');
  const part = name => box.querySelector(`[data-letter-${name}]`);
  const [subjectBox, bodyBox, openLink, copyButton, status] = ['subject', 'body', 'open', 'copy', 'status'].map(part);
  const fields = [...form.querySelectorAll('[data-line]')];
  const groups = [...form.querySelectorAll('[data-for]')];
  const product = form.elements.product;
  let letter;

  const productName = () => product.value ? product.selectedOptions[0].textContent.trim() : '';

  function compose() {
    const topic = form.querySelector('[name="topic"]:checked');
    for (const group of groups) group.hidden = !group.dataset.for.split(' ').includes(topic.value);
    const about = product.closest('[data-for]').hidden ? '' : productName();
    const subject = DF.t(topic.dataset.subject) + (about ? `: ${about}` : '');
    const parts = [];
    for (const field of fields) {
      const value = field === product ? productName() : field.value.trim();
      if (!value || field.closest('[hidden]')) continue;
      parts.push(field.dataset.line ? `${DF.t(field.dataset.line)}${value.includes('\n') || value.length > 60 ? ':\n' : ': '}${value}` : value);
    }
    /* The product is already in the subject; on its own it is not a message yet. */
    const written = parts.length > (about ? 1 : 0);
    const name = form.elements.name.value.trim();
    letter = { subject, body: [DF.t('Hi Kenta,'), ...parts, name].filter(Boolean).join('\n\n') };

    subjectBox.textContent = subject;
    bodyBox.classList.toggle('is-empty', !written && !name);
    bodyBox.textContent = written || name ? letter.body : DF.t('Your message appears here as you write.');
    const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(letter.body.replace(/\r?\n/g, '\r\n'))}`;
    openLink.href = `mailto:${EMAIL}?${query}`;
    say(openLink.href.length > SAFE_LENGTH ? DF.t('This is a long message. If your email app cuts it short, copy it instead.') : '');
  }

  function say(text) { if (status.textContent !== text) status.textContent = text; }

  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(letter.body);
      say(DF.t('Copied. Paste it into an email to devfoundy@gmail.com.'));
    } catch {
      /* No clipboard access: select the text so the visitor can copy it. */
      if (bodyBox.classList.contains('is-empty')) bodyBox.textContent = letter.body;
      getSelection().selectAllChildren(bodyBox);
      say(DF.t('Your browser blocked copying. The message is selected, so you can copy it yourself.'));
    }
  });
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', compose);
  form.addEventListener('change', compose);
  window.addEventListener('devfoundy-language-change', compose);
  /* The browser may put typed text back after the page has loaded. */
  window.addEventListener('pageshow', compose);

  const asked = new URLSearchParams(location.search);
  if ([...product.options].some(option => option.value && option.value === asked.get('product'))) product.value = asked.get('product');
  const wanted = asked.get('topic') || (product.value ? 'feedback' : '');
  const choice = [...form.elements.topic].find(input => input.value === wanted);
  if (choice) choice.checked = true;
  compose();
})();
