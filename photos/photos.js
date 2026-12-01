(function () {
  var URL_ = window.RG_ENDPOINT || '';
  var status = document.getElementById('status'), wall = document.getElementById('wall');
  var lb = document.getElementById('lb'), lbImg = lb.querySelector('img');
  function get(q) { return fetch(URL_ + (URL_.indexOf('?') < 0 ? '?' : '&') + q).then(function (r) { return r.json(); }); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  get('view=photos').then(function (d) {
    if (!d.open) { status.textContent = 'The judges are still deliberating. Photos go up once the verdict is in — check back!'; return; }
    if (!d.teams || !d.teams.length) { status.textContent = 'No photos yet. Apparently nobody owned a Santa hat.'; return; }
    status.textContent = 'Tap any photo to see it full size.';
    var queue = [];
    d.teams.forEach(function (t) {
      var sec = document.createElement('section');
      sec.className = 'w-team' + (t.winner ? ' winner' : '');
      sec.innerHTML = '<h2>' + esc(t.team) + (t.winner ? '<span class="w-win">🏆 PRANCER WINNER</span>' : '') + '</h2><div class="w-grid"></div>';
      var grid = sec.querySelector('.w-grid');
      t.photos.forEach(function (id) {
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Photo from ' + t.team);
        var img = document.createElement('img'); img.alt = 'Photo from ' + t.team;
        b.appendChild(img); grid.appendChild(b);
        b.addEventListener('click', function () { if (img.src) { lbImg.src = img.src; lb.hidden = false; } });
        queue.push({ id: id, img: img });
      });
      wall.appendChild(sec);
    });
    function next() {
      var job = queue.shift(); if (!job) return;
      get('view=photo&id=' + encodeURIComponent(job.id)).then(function (p) {
        if (p.data) { job.img.src = p.data; job.img.onload = function () { job.img.classList.add('on'); }; }
      }).catch(function () {}).then(next);
    }
    next(); next(); next();
  }).catch(function () { status.textContent = 'No signal reached the North Pole. Try again in a minute.'; });

  lb.addEventListener('click', function () { lb.hidden = true; lbImg.src = ''; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.click(); });
})();
