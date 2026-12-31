// The parts catalog can be used from the viewport independently of its shell.
const saveButton = document.getElementById('catalog-save');
const dialog = document.getElementById('catalog-dialog');
const form = document.getElementById('catalog-form');
const selection = document.getElementById('catalog-selection');
const label = document.getElementById('catalog-label');
const state = document.getElementById('catalog-message');
const cancel = document.getElementById('catalog-cancel');
const submit = document.getElementById('catalog-submit');
let requestedVersion = 0;

function showSaveAction() {
  saveButton.hidden = !picked;
}

window.addEventListener('assembly-change', showSaveAction);
showSaveAction();

saveButton.onclick = () => {
  const part = parts.find(item => item.name === picked?.part);
  if (!part) return;
  requestedVersion = version;
  selection.replaceChildren(new Option(part.name, 'part'));
  if (part.assembly_path?.[0]) selection.add(new Option(part.assembly_path[0], 'assembly'));
  label.value = part.name;
  state.textContent = '';
  dialog.showModal();
  label.select();
};

selection.onchange = () => {
  label.value = selection.selectedOptions[0].text;
};

cancel.onclick = () => dialog.close();
dialog.addEventListener('cancel', event => { if (submit.disabled) event.preventDefault(); });

form.onsubmit = async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const request = {
    kind: selection.value,
    name: selection.selectedOptions[0].text,
    label: label.value.trim(),
    version: requestedVersion,
  };
  submit.disabled = cancel.disabled = true;
  state.textContent = 'Saving…';
  try {
    const response = await fetch('/catalog', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(request),
    });
    state.textContent = await response.text();
    if (response.ok) label.value = '';
  } catch {
    state.textContent = 'The viewer could not reach the catalog.';
  } finally {
    submit.disabled = cancel.disabled = false;
  }
};
