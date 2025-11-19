export function openAuthDialog() {
  window.dispatchEvent(new Event("open-auth"));
}
