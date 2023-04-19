export function focusNextElement() {
  const focussableElements =
    'a:not([disabled]), button:not([disabled]), input[type=text]:not([disabled])'
  if (document.activeElement && document.activeElement.form) {
    var focussable = Array.prototype.filter.call(
      document.activeElement.form.querySelectorAll(focussableElements),
      function (element) {
        if (element.hasAttribute('tabindex') && element.tabIndex === -1) {
          return false
        }
        return (element.offsetWidth > 0 || element.offsetHeight > 0 ||
          element === document.activeElement)
      });
    var index = focussable.indexOf(document.activeElement);
    if (index > -1) {
      var nextElement = focussable[index + 1] || focussable[0];
      nextElement.focus();
    }
  }
}