// Redirects <page>#claude/<id> to iterm2://claude?session=<id>.
// The id is validated with the same rule iTerm2 applies, so nothing else can be
// smuggled into the app link.
(function () {
  var match = /^#claude\/([A-Za-z0-9_-]{8,128})$/.exec(window.location.hash);
  if (!match) {
    document.getElementById('bad').classList.remove('hidden');
    return;
  }
  var id = match[1];
  var target = 'iterm2://claude?session=' + id;
  document.getElementById('sid').textContent = id;
  document.getElementById('open').href = target;
  document.getElementById('ok').classList.remove('hidden');
  // Runs within the user's click that opened this page, so browsers permit it.
  window.location.href = target;
})();
