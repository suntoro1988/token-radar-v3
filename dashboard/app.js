// Token Radar v3 dashboard: board, detail view, filter. No network, no framework.
// Data comes from ../data.js (window.RADAR), written by main.ts from the same board.
(function () {
  'use strict';
  var R = window.RADAR;
  var rows = R.rows;
  var money = function (n) {
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
    return '$' + Math.round(n).toLocaleString('en-US');
  };
  var pct = function (x) { return x === null || x === undefined ? 'n/a' : (x > 0 ? '+' : '') + x.toFixed(1) + '%'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var state = { q: '', cat: 'all', status: 'all', sort: 'rank', dir: 1 };
  var tbody = document.getElementById('rows');
  var detail = document.getElementById('detail');
  var countEl = document.getElementById('count');

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = rows.filter(function (r) {
      if (state.cat !== 'all' && (r.category || '(no category)') !== state.cat) return false;
      if (state.status === 'watchlist' && !r.watchlist) return false;
      if (state.status === 'pre' && (r.watchlist || r.off_list)) return false;
      if (state.status === 'offlist' && !r.off_list) return false;
      if (q && (r.slug + ' ' + r.name + ' ' + (r.category || '')).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    var key = state.sort;
    list.sort(function (a, b) {
      var d = 0;
      if (key === 'rank') d = a.rank - b.rank;
      else if (key === 'tvl') d = b.tvl_usd - a.tvl_usd;
      else if (key === 'value') d = b.implied_value_usd - a.implied_value_usd;
      else if (key === 'growth') d = (b.change_7d === null ? -999 : b.change_7d) - (a.change_7d === null ? -999 : a.change_7d);
      else if (key === 'age') d = b.age_days - a.age_days;
      return d * state.dir;
    });
    return list;
  }

  function badge(r) {
    if (r.watchlist) return '<span class="tag watch">WATCHLIST</span>';
    if (r.off_list) return '<span class="tag off">OFF-LIST</span>';
    return '<span class="tag pre">PRE-TOKEN</span>';
  }

  function render() {
    var list = filtered();
    countEl.textContent = list.length + ' of ' + rows.length + ' pre-token protocols';
    var html = '';
    list.forEach(function (r) {
      html += '<tr data-slug="' + esc(r.slug) + '"><td>' + r.rank + '<br><span class="mut">range ' + r.rank_lo + '–' + r.rank_hi + '</span></td><td><b>' + esc(r.name) + '</b><br><span class="mut">' + esc(r.slug) + '</span></td>' +
        '<td>' + esc(r.category || '—') + '</td><td class="num">' + money(r.tvl_usd) + '</td>' +
        '<td class="num">' + pct(r.change_7d) + '</td><td class="num">' + (r.age_known ? r.age_days + 'd' : 'n/a') + '</td>' +
        '<td class="num"><b>' + money(r.implied_value_usd) + '</b><br><span class="mut">×' + r.multiple.toFixed(2) + ' TVL</span></td>' +
        '<td>' + badge(r) + '</td></tr>';
    });
    tbody.innerHTML = html;
  }

  function showDetail(slug) {
    var r = null;
    rows.forEach(function (x) { if (x.slug === slug) r = x; });
    if (!r) { detail.innerHTML = '<p class="mut">Protocol not found.</p>'; return; }
    var c = r.components;
    var steps = r.farm_steps.map(function (s, i) { return '<li><b>Step ' + (i + 1) + '.</b> ' + esc(s) + '</li>'; }).join('');
    detail.innerHTML =
      '<h2>' + esc(r.name) + ' <span class="mut">#' + r.rank + '</span></h2>' +
      '<p>' + badge(r) + ' &nbsp; ' + esc(r.category || 'no category') + ' &nbsp;·&nbsp; ' + r.chains.map(esc).join(', ') + '</p>' +
      '<table class="evidence"><thead><tr><th>Evidence term</th><th>Value</th><th>How it enters the value</th></tr></thead><tbody>' +
      '<tr><td>TVL</td><td>' + money(r.tvl_usd) + '</td><td>Base of the value: TVL × multiple</td></tr>' +
      '<tr><td>Peer multiple (global median, 128 tokenised peers)</td><td>×' + Math.exp(c.base_log).toFixed(3) + '</td><td>log ' + c.base_log.toFixed(3) + '</td></tr>' +
      '<tr><td>Category offset (' + esc(r.category || 'no category') + ', shrunk)</td><td>×' + Math.exp(c.cat_log).toFixed(3) + '</td><td>log ' + c.cat_log.toFixed(3) + '</td></tr>' +
      '<tr><td>Huber size-curve (slope ' + R.model.size_slope.toFixed(3) + ' on log TVL)</td><td>×' + Math.exp(c.size_log).toFixed(3) + '</td><td>log ' + c.size_log.toFixed(3) + '</td></tr>' +
      '<tr><td>7-day growth tilt (' + pct(r.change_7d) + ', clamped)</td><td>×' + Math.exp(c.growth_log).toFixed(3) + '</td><td>log ' + c.growth_log.toFixed(3) + '</td></tr>' +
      '<tr><td>Age without token (' + (r.age_known ? r.age_days + ' days' : 'unknown, 365 assumed') + ')</td><td>×' + Math.exp(c.age_log).toFixed(3) + '</td><td>log ' + c.age_log.toFixed(3) + '</td></tr>' +
      '<tr><td><b>Implied value</b></td><td><b>' + money(r.implied_value_usd) + '</b></td><td><b>TVL × ' + r.multiple.toFixed(3) + '</b></td></tr>' +
      '<tr><td>Bootstrap rank range (200 refits, 5th–95th pct)</td><td>#' + r.rank_lo + ' – #' + r.rank_hi + '</td><td>Uncertainty in the peer fit, not a launch prediction</td></tr>' +
      (r.off_list ? '<tr><td>Off-list note</td><td colspan="2">' + esc(r.off_list_reason) + ' — ranked, but not on the house watchlist.</td></tr>' : '') +
      '</tbody></table>' +
      '<h3>Farm plan — what to do, what it costs, how long it takes</h3><ol class="steps">' + steps + '</ol>' +
      '<h3>Pro-rata estimator (illustrative, not a promise)</h3>' +
      '<p>Your farm capital: <input id="cap" type="number" min="0" step="100" value="1000" style="width:120px"> USD. ' +
      '<span id="prorata"></span></p>' +
      '<p class="mut">Assumption, stated openly: if a token launched at this implied value and 5% of it went to farmers, your share would be your capital ÷ TVL × 5% × implied value. No airdrop is promised; the 5% is an illustrative pool, not a fact about ' + esc(r.name) + '.</p>' +
      '<p><a href="#/">← Back to the board</a></p>';
    var cap = document.getElementById('cap');
    var out = document.getElementById('prorata');
    var calc = function () {
      var c = parseFloat(cap.value) || 0;
      var share = r.tvl_usd > 0 ? c / r.tvl_usd : 0;
      out.textContent = 'Your share of TVL: ' + (share * 100).toFixed(4) + '% → illustrative value at 5% pool: ' + money(share * R.model.airdrop_pool_pct * r.implied_value_usd) + ' (before fees and dilution).';
    };
    cap.addEventListener('input', calc);
    calc();
    detail.scrollIntoView();
  }

  function route() {
    var h = location.hash || '#/';
    var m = h.match(/^#\/detail\/(.+)$/);
    if (m) { showDetail(decodeURIComponent(m[1])); document.getElementById('detail').style.display = 'block'; return; }
    var f = h.match(/^#\/filter\/(.+)$/);
    if (f) { state.q = decodeURIComponent(f[1]); document.getElementById('q').value = state.q; }
    document.getElementById('detail').style.display = 'none';
    render();
  }

  // Peer odds table.
  var pt = document.getElementById('peers');
  pt.innerHTML = R.peer_table.slice(0, 14).map(function (p) {
    return '<tr><td>' + esc(p.category) + '</td><td class="num">' + p.n + '</td><td class="num">×' + p.median_multiple.toFixed(2) + '</td></tr>';
  }).join('');

  // Model + validation numbers.
  var m = R.model;
  document.getElementById('model').innerHTML =
    'Implied value = TVL × exp(' + m.intercept.toFixed(3) + ' + ' + m.size_slope.toFixed(3) + '·(log TVL − 17) + category offset + tilts). ' +
    'Fitted on ' + m.peers_used + ' tokenised peers that record a market cap (16 rows with mcap ≤ 0 dropped as corrupt). ' +
    'Global median FDV/TVL ×' + m.global_median_multiple.toFixed(3) + '. ' +
    'Validation (log-multiple RMSE): size-curve LOO ' + m.loo_rmse.toFixed(3) + ' / walk-forward ' + m.wf_rmse.toFixed(3) +
    ' vs median-only baseline LOO ' + m.baseline_loo_rmse.toFixed(3) + ' / walk-forward ' + m.baseline_wf_rmse.toFixed(3) +
    '. Category offsets (shrink n/(n+12), capped ±0.35) and growth/age tilts (capped ±0.10 log) cost under 1% RMSE in both tests and are kept bounded. ' +
    'Rank ranges come from ' + m.bootstrap_runs + ' bootstrap refits of the 128 peers (seed ' + m.bootstrap_seed + '); they measure fit uncertainty, not launch odds.';

  // Category filter options.
  var cats = {};
  rows.forEach(function (r) { cats[r.category || '(no category)'] = 1; });
  var sel = document.getElementById('cat');
  Object.keys(cats).sort().forEach(function (c) {
    var o = document.createElement('option'); o.value = c; o.textContent = c; sel.appendChild(o);
  });

  document.getElementById('q').addEventListener('input', function (e) { state.q = e.target.value; render(); });
  sel.addEventListener('change', function (e) { state.cat = e.target.value; render(); });
  document.getElementById('status').addEventListener('change', function (e) { state.status = e.target.value; render(); });
  document.getElementById('sort').addEventListener('change', function (e) {
    var v = e.target.value; state.dir = v.charAt(0) === '-' ? -1 : 1; state.sort = v.replace(/^-/, ''); render();
  });
  tbody.addEventListener('click', function (e) {
    var tr = e.target.closest('tr');
    if (tr) location.hash = '#/detail/' + encodeURIComponent(tr.getAttribute('data-slug'));
  });
  window.addEventListener('hashchange', route);
  document.getElementById('asof').textContent = R.as_of;
  document.getElementById('counts').textContent = R.rows.length + ' pre-token rows · ' + R.watchlist_size + ' on the watchlist · ' + R.set_aside.length + ' off-list products set aside · ' + R.live_size + ' tokenised protocols as calibration peers';
  var sa = document.getElementById('setaside');
  sa.innerHTML = R.set_aside.map(function (p) {
    return '<tr><td>' + esc(p.name) + '<br><span class="mut">' + esc(p.slug) + '</span></td><td class="num">' + money(p.tvl_usd) + '</td><td>' + esc(p.reason) + '</td></tr>';
  }).join('');
  document.getElementById('setaside-count').textContent = R.set_aside.length;
  route();
})();
