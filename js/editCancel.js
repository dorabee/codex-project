// Closing the edit dialog never submits the form.
export function bindEditCancel(button, dialog) {
  button.type = "button";
  button.onclick = () => dialog.close();
}
