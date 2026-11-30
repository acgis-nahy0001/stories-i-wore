// Admin categories (UC-A7): add, rename, delete.
// A category that still has items can't be deleted: the foreign key from
// products.category_id makes the database refuse, so no item is ever
// left without a category.
import { requireAdmin } from '../auth-guard.js';
import { getCategoriesWithCounts, addCategory, renameCategory, deleteCategory } from '../api.js';
import { el, showMessage, clearMessage } from '../render.js';
import { validateCategory } from '../validate.js';

await requireAdmin();

const rows = document.querySelector('#rows');
const total = document.querySelector('#cat-total');
const messages = document.querySelector('#messages');
const addForm = document.querySelector('#add-form');
const addField = addForm.querySelector('[data-field="name"]');

let categories = [];

function names(exceptId = null) {
  return categories.filter((c) => c.id !== exceptId).map((c) => c.name);
}

function fieldError(field, text) {
  field.querySelector('.error')?.remove();
  field.classList.toggle('has-error', Boolean(text));
  if (text) field.append(el('span', { className: 'error', text, attrs: { role: 'alert' } }));
}

function friendly(error) {
  if (error.code === 'duplicate') return 'That name is already used.';
  if (error.code === 'in_use') return 'Move its items to another category first.';
  return 'Not saved. Try again.';
}

function row(category) {
  const tr = el('tr');
  const used = `${category.count} ${category.count === 1 ? 'item' : 'items'}`;

  const showNormal = () => {
    const rename = el('button', { className: 'link-button', text: 'Rename', attrs: { type: 'button', 'aria-label': `Rename ${category.name}` } });
    const del = el('button', { className: 'link-button danger', text: 'Delete', attrs: { type: 'button', 'aria-label': `Delete ${category.name}` } });
    rename.addEventListener('click', showRename);
    del.addEventListener('click', showDelete);
    tr.replaceChildren(
      el('td', {}, [el('strong', { text: category.name })]),
      el('td', { text: used }),
      el('td', {}, [el('div', { className: 'row-actions' }, [rename, del])]),
    );
  };

  const showRename = () => {
    const field = el('label', { className: 'field' }, [
      el('span', { className: 'visually-hidden', text: `New name for ${category.name}` }),
      el('input', { attrs: { value: category.name, maxlength: 40 } }),
    ]);
    const input = field.querySelector('input');
    const save = el('button', { className: 'btn btn-small', text: 'Save', attrs: { type: 'button' } });
    const cancel = el('button', { className: 'btn btn-secondary btn-small', text: 'Cancel', attrs: { type: 'button' } });
    cancel.addEventListener('click', showNormal);
    const submit = async () => {
      const name = input.value.trim();
      const problem = name === category.name ? null : validateCategory(name, names(category.id));
      if (problem) { fieldError(field, problem); input.focus(); return; }
      if (name === category.name) { showNormal(); return; }
      save.disabled = true;
      try {
        await renameCategory(category.id, name);
        showMessage(messages, `Renamed to "${name}".`, 'ok');
        await load();
      } catch (error) {
        console.error(error);
        fieldError(field, friendly(error));
        save.disabled = false;
      }
    };
    save.addEventListener('click', submit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      if (e.key === 'Escape') showNormal();
    });
    tr.replaceChildren(
      el('td', {}, [field]),
      el('td', { text: used }),
      el('td', {}, [el('div', { className: 'row-actions' }, [save, cancel])]),
    );
    input.focus();
    input.select();
  };

  const showDelete = () => {
    if (category.count > 0) {
      const ok = el('button', { className: 'btn btn-secondary btn-small', text: 'OK', attrs: { type: 'button' } });
      ok.addEventListener('click', showNormal);
      tr.lastChild.replaceChildren(el('div', { className: 'inline-note' }, [
        el('span', { text: `Move its ${used} to another category first.` }), ok,
      ]));
      ok.focus();
      return;
    }
    const yes = el('button', { className: 'btn btn-danger btn-small', text: 'Delete', attrs: { type: 'button' } });
    const no = el('button', { className: 'btn btn-secondary btn-small', text: 'Cancel', attrs: { type: 'button' } });
    no.addEventListener('click', showNormal);
    yes.addEventListener('click', async () => {
      yes.disabled = true;
      try {
        await deleteCategory(category.id);
        showMessage(messages, `"${category.name}" deleted.`, 'ok');
        await load();
      } catch (error) {
        console.error(error);
        showMessage(messages, friendly(error), 'error');
        showNormal();
      }
    });
    tr.lastChild.replaceChildren(el('span', { className: 'confirm' }, [el('span', { text: 'Delete this category?' }), yes, no]));
    no.focus();
  };

  showNormal();
  return tr;
}

async function load() {
  categories = await getCategoriesWithCounts();
  total.textContent = `${categories.length} ${categories.length === 1 ? 'category' : 'categories'}`;
  rows.replaceChildren(...categories.map(row));
}

addForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage(messages);
  const input = addForm.elements.name;
  const name = input.value.trim();
  const problem = validateCategory(name, names());
  fieldError(addField, problem);
  if (problem) { input.focus(); return; }

  const button = addForm.querySelector('button');
  button.disabled = true;
  try {
    await addCategory(name);
    input.value = '';
    showMessage(messages, `"${name}" added. It's now on the Shop filter and item form.`, 'ok');
    await load();
  } catch (error) {
    console.error(error);
    fieldError(addField, friendly(error));
  } finally {
    button.disabled = false;
  }
});

try {
  await load();
} catch (error) {
  console.error(error);
  rows.replaceChildren();
  showMessage(messages, "Couldn't load categories. Refresh the page.", 'error');
}
