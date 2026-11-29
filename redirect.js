// Trampoline for iTerm2 links. Routes, read from the URL fragment:
//   #claude/<id>        -> iterm2://claude?session=<id>
//   #file/<path>        -> iterm2://open?path=<percent-encoded absolute path>
//   #file:///<path>     -> same, from a raw file URL
// Every value is validated before it is placed in the app link, so nothing else
// can be smuggled into it.
(function () {
  var MAX_PATH = 1024;

  function show(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  // Returns a normalised absolute POSIX path, or null if the input is unsafe.
  function parsePath(raw) {
    var path;
    try {
      path = decodeURIComponent(raw);
    } catch (e) {
      return null;
    }
    path = path.replace(/^\/+/, '/');
    if (path.charAt(0) !== '/') {
      path = '/' + path;
    }
    return validPath(path) ? path : null;
  }

  function validPath(path) {
    // "#file/Users/x" is accepted without a leading slash, so a bare single
    // name such as "#file/relative" is the only shape that reads as relative:
    // require at least a directory and a name.
    if (path.indexOf('/', 1) === -1) { return false; }
    if (path.length > MAX_PATH) { return false; }
    if (/[\u0000-\u001f\u007f]/.test(path)) { return false; }
    var parts = path.split('/');
    for (var i = 0; i < parts.length; i++) {
      if (parts[i] === '..') { return false; }
    }
    return true;
  }

  function route() {
    var hash = window.location.hash;
    var m = /^#claude\/([A-Za-z0-9_-]{8,128})$/.exec(hash);
    if (m) {
      return { what: 'Claude session', label: m[1], target: 'iterm2://claude?session=' + m[1] };
    }
    var raw = null;
    if (/^#file:\/\/\//.test(hash)) {
      raw = hash.slice('#file://'.length);
    } else if (/^#file\//.test(hash)) {
      raw = hash.slice('#file/'.length);
    }
    if (raw === null) { return null; }
    var path = parsePath(raw);
    if (path === null) { return null; }
    return { what: 'file', label: path, target: 'iterm2://open?path=' + encodeURIComponent(path) };
  }

  // No fragment: the page was opened directly (e.g. as a local file), not
  // through a shared link, so explain what it is rather than report an error.
  if (window.location.hash === '' || window.location.hash === '#') {
    show('idle');
    return;
  }
  var r = route();
  if (!r) {
    show('bad');
    return;
  }
  document.getElementById('what').textContent = r.what;
  document.getElementById('sid').textContent = r.label;
  document.getElementById('open').href = r.target;
  show('ok');
  // Runs within the user's click that opened this page, so browsers permit it.
  window.location.href = r.target;
})();
