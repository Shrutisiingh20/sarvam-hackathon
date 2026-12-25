export async function request(path, options) {
  let response;
  try { response = await fetch(`/api/${path}`, options); } catch { throw new Error('You’re offline. Connect and try again.'); }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || 'Something went wrong. Try again.');
  return body;
}

export const post = (path, body) => request(path, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

let timer;
export function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  // A popover sits above open dialogs; reopening it keeps it on top.
  if (el.matches(':popover-open')) el.hidePopover();
  el.showPopover();
  clearTimeout(timer);
  timer = setTimeout(() => { el.hidePopover(); }, 5000);
}
