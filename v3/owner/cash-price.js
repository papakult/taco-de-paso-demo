const maxCents = 999999;
const priceField = '[data-price], #new-dish [name="price"]';

export function money(cents) {
  return '$' + (cents / 100).toFixed(2);
}

export function readPrice(value) {
  const exact = value.match(/^\$(\d{1,4})\.(\d{2})$/);
  return exact ? Number(exact[1]) * 100 + Number(exact[2]) : null;
}

function enteredDigits(value, deleting) {
  const digits = value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  if (!digits || (deleting && !Number(digits))) return '';
  return money(Number(digits));
}

function pastedPrice(value) {
  const trimmed = value.trim();
  const amount = trimmed.replace(/^\$\s*/, '');
  if (/^\d+$/.test(amount)) {
    const total = Number(amount) * (trimmed.startsWith('$') ? 100 : 1);
    return total <= maxCents ? money(total) : null;
  }

  const dollarsAndCents = amount.match(/^(\d{1,4}|\d{1,3}(?:,\d{3})+)\.(\d{1,2})$/);
  const commaCents = amount.match(/^(\d{1,4}|\d{1,3}(?:\.\d{3})+),(\d{1,2})$/);
  const groupedDollars = amount.match(/^\d{1,3}(?:,\d{3})+$/);
  const parts = dollarsAndCents || commaCents;
  if (!parts && !groupedDollars) return null;

  const dollars = Number((parts?.[1] || amount).replace(/[,.]/g, ''));
  const cents = parts ? Number(parts[2].padEnd(2, '0')) : 0;
  const total = dollars * 100 + cents;
  return total <= maxCents ? money(total) : null;
}

export function updateCashPrice(event) {
  const input = event.target;
  if (!input.matches(priceField)) return;
  delete input.dataset.cashError;
  if(input.dataset.cashPasteError){input.dataset.cashError=input.dataset.cashPasteError;delete input.dataset.cashPasteError;return}
  const raw = input.value;
  const digits = raw.replace(/\D/g, '');
  if (raw && !/^(?:\$\d{1,4}\.\d{2}|\d+|\$[\d.]*)$/.test(raw)) {
    input.dataset.cashError='Escribe solo cifras. Para $12.50, escribe 1250.';
    return;
  }
  if (Number(digits) > maxCents) {
    input.dataset.cashError='El precio máximo es $9,999.99. Revisa la cifra.';
    return;
  }
  const value = enteredDigits(raw, event.inputType?.startsWith('delete'));
  input.value = value;
  input.setSelectionRange(value.length, value.length);
}

export function pasteCashPrice(event) {
  const input = event.target;
  if (!input.matches(priceField) || !event.clipboardData) return;
  event.preventDefault();
  const raw=event.clipboardData.getData('text');
  const value = pastedPrice(raw);
  input.value = value === null ? raw : value;
  if(value===null)input.dataset.cashPasteError='Escribe solo cifras. Para $12.50, escribe 1250.';
  input.dispatchEvent(new Event('input', {bubbles:true}));
}
