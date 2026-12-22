/* Đăng nhập khách hàng bằng SĐT + OTP — mockup v1-phone-otp
 * Thành phần độc lập, dễ nhúng:  OtpLogin.mount(element, { service, onSuccess })
 *  - OtpService: giả lập backend (sinh/kiểm OTP, giới hạn). KHÔNG gửi tin thật (thuộc P03).
 *  - Giới hạn/kênh bên dưới là GIẢ ĐỊNH chờ DEC-030, không phải giá trị đã chốt.
 */
(function () {
  'use strict';

  /* ---------- Dữ liệu mẫu & giả định ---------- */
  var CONFIG_NORMAL = { ttlMs: 300000, cooldownMs: 60000, maxSends: 3, windowMs: 900000, maxAttempts: 5, lockMs: 900000 };
  var CONFIG_FAST = { ttlMs: 30000, cooldownMs: 10000, maxSends: 3, windowMs: 900000, maxAttempts: 5, lockMs: 60000 };

  /* ---------- Đồng hồ ảo để “tua” trạng thái ---------- */
  var clockOffset = 0;
  function now() { return Date.now() + clockOffset; }

  /* ---------- Giả lập backend ---------- */
  function createService(getCfg, onSms) {
    var db = {}; // phone -> {sends:[ts], active:{code,expiresAt,attempts,sentAt}, lockedUntil, lockReason}
    function rec(p) { return db[p] || (db[p] = { sends: [], active: null, lockedUntil: 0, lockReason: '' }); }
    function pruneSends(r, cfg) { r.sends = r.sends.filter(function (t) { return now() - t < cfg.windowMs; }); }
    function genCode() { return String(Math.floor(Math.random() * 1000000)).padStart(6, '0'); }
    return {
      status: function (phone) {
        var r = rec(phone), cfg = getCfg();
        pruneSends(r, cfg);
        if (r.lockedUntil && r.lockedUntil <= now()) { r.lockedUntil = 0; r.lockReason = ''; r.sends = []; }
        return { lockedUntil: r.lockedUntil, lockReason: r.lockReason, sendsLeft: Math.max(0, cfg.maxSends - r.sends.length),
          active: r.active, cooldownUntil: r.active ? r.active.sentAt + cfg.cooldownMs : 0 };
      },
      /* Trả {ok, code?, expiresAt, cooldownUntil, sendsLeft} | {error:'LOCKED'|'COOLDOWN'|'SEND_LIMIT', ...} */
      requestOtp: function (phone) {
        var r = rec(phone), cfg = getCfg(), s = this.status(phone);
        if (s.lockedUntil) return { error: 'LOCKED', until: s.lockedUntil, reason: s.lockReason };
        if (r.active && now() < r.active.sentAt + cfg.cooldownMs) return { error: 'COOLDOWN', until: r.active.sentAt + cfg.cooldownMs };
        if (r.sends.length >= cfg.maxSends) {
          r.lockedUntil = r.sends[0] + cfg.windowMs; r.lockReason = 'SEND_LIMIT';
          return { error: 'LOCKED', until: r.lockedUntil, reason: 'SEND_LIMIT' };
        }
        var code = genCode(), t = now();
        r.sends.push(t);
        r.active = { code: code, sentAt: t, expiresAt: t + cfg.ttlMs, attempts: 0 };
        onSms({ phone: phone, code: code, at: t, ttlMs: cfg.ttlMs });
        return { ok: true, expiresAt: r.active.expiresAt, cooldownUntil: t + cfg.cooldownMs, sendsLeft: cfg.maxSends - r.sends.length };
      },
      /* Trả {ok, profiles} | {error:'EXPIRED'|'WRONG'|'LOCKED'|'NO_ACTIVE', attemptsLeft?} */
      verifyOtp: function (phone, code) {
        var r = rec(phone), cfg = getCfg(), s = this.status(phone);
        if (s.lockedUntil) return { error: 'LOCKED', until: s.lockedUntil, reason: s.lockReason };
        if (!r.active) return { error: 'NO_ACTIVE' };
        if (now() >= r.active.expiresAt) return { error: 'EXPIRED' };
        if (code === r.active.code) { r.active = null; r.sends = []; return { ok: true, profiles: PROFILES[phone] || [] }; }
        r.active.attempts++;
        var left = cfg.maxAttempts - r.active.attempts;
        if (left <= 0) {
          r.active = null; r.lockedUntil = now() + cfg.lockMs; r.lockReason = 'ATTEMPT_LIMIT';
          return { error: 'LOCKED', until: r.lockedUntil, reason: 'ATTEMPT_LIMIT' };
        }
        return { error: 'WRONG', attemptsLeft: left };
      },
      expireActive: function (phone) { var r = rec(phone); if (r.active) r.active.expiresAt = now() - 1; },
      skipCooldown: function (phone) { var r = rec(phone); if (r.active) r.active.sentAt = now() - getCfg().cooldownMs - 1; },
      unlock: function (phone) { var r = rec(phone); r.lockedUntil = 0; r.lockReason = ''; r.sends = []; r.active = null; },
      peek: function (phone) { var r = rec(phone); return r.active ? r.active.code : null; }
    };
  }

  /* ---------- Tiện ích ---------- */
  function normalizePhone(raw) {
    var d = String(raw || '').replace(/[^\d+]/g, '');
    if (d.indexOf('+84') === 0) d = '0' + d.slice(3);
    else if (d.indexOf('84') === 0 && d.length >= 11) d = '0' + d.slice(2);
    return d.replace(/\D/g, '');
  }
  function fmtPhone(d) { return d.replace(/^(\d{4})(\d{0,3})(\d{0,3}).*$/, function (_, a, b, c) { return [a, b, c].filter(Boolean).join(' '); }); }
  function maskPhone(d) { return d.slice(0, 4) + ' ••• ' + d.slice(-3); }
  function validPhone(d) { return /^0(3|5|7|8|9)\d{8}$/.test(d); }
  /* Hướng dẫn TRƯỚC khi báo lỗi: trả {kind, text} theo số đang gõ */
  function phoneGuide(d) {
    if (!d) return { kind: '', text: 'Nhập số điện thoại bạn đã đăng ký tại cửa hàng. Ví dụ: 0912 345 678.' };
    if (d.charAt(0) !== '0') return { kind: 'warn', text: 'Số di động bắt đầu bằng 0 (hoặc +84). Ví dụ: 0912 345 678.' };
    if (d.length >= 2 && !/^0(3|5|7|8|9)/.test(d)) return { kind: 'warn', text: 'Đầu số di động thường là 03, 05, 07, 08 hoặc 09.' };
    if (d.length < 10) return { kind: '', text: 'Còn thiếu ' + (10 - d.length) + ' số nữa (đủ 10 số).' };
    if (d.length > 10) return { kind: 'warn', text: 'Thừa ' + (d.length - 10) + ' số — số di động chỉ có 10 số.' };
    return { kind: 'ok', text: 'Số hợp lệ. Bấm “Gửi mã xác thực” để tiếp tục.' };
  }
  function mmss(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function initials(n) { var p = n.trim().split(/\s+/); return (p[p.length - 1] || '?').charAt(0).toUpperCase(); }

  /* ---------- Thành phần đăng nhập ----------
   * Cấu trúc 6 khối (phone, otp, profile, noprofile, locked, done) nằm tĩnh trong index.html (#otpRoot > [data-step]).
   * mount() chỉ bật/tắt khối, đặt lại trạng thái control và điền dữ liệu. */
  function mount(root, opts) {
    opts = opts || {};
    var svc = opts.service;
    var S = { step: 'phone', phone: '', profiles: [], err: '', remember: true, notice: '', lastResult: null };
    var tickTimer = null;
    var $ = function (sel) { return root.querySelector(sel); };
    var sec = function (step) { return root.querySelector('[data-step="' + step + '"]'); };
    var tpl = function (id) { return document.getElementById(id).content.cloneNode(true); };
    var bindAll = function (scope, key, value) { [].forEach.call(scope.querySelectorAll('[data-bind="' + key + '"]'), function (el) { el.textContent = value; }); };
    /* Gợi ý/lỗi dưới ô nhập: icon (template) + nội dung */
    function setHint(el, kind, icon, text) {
      el.className = 'hint' + (kind === null ? '' : ' ' + kind);
      var span = document.createElement('span'); span.textContent = text;
      el.replaceChildren.apply(el, icon ? [tpl(icon), span] : [span]);
    }

    function go(step, patch) { for (var k in patch) S[k] = patch[k]; S.step = step; render(); }

    /* --- Bước 1: SĐT --- */
    var inp = $('#phone'), hint = $('#phoneHint'), ctl = $('#phoneCtl');
    inp.addEventListener('input', function () {
      var d = normalizePhone(inp.value), atEnd = inp.selectionStart === inp.value.length;
      S.phone = d; if (atEnd && d.length <= 10) inp.value = fmtPhone(d);
      var gg = phoneGuide(d); setHint(hint, gg.kind, gg.kind === 'ok' ? 'ico-check-16' : '', gg.text);
      ctl.classList.remove('invalid'); ctl.classList.toggle('valid', gg.kind === 'ok');
    });
    $('#remember').addEventListener('change', function (e) { S.remember = e.target.checked; });
    $('#fPhone').addEventListener('submit', function (e) {
      e.preventDefault();
      var d = normalizePhone(inp.value); S.phone = d;
      if (!validPhone(d)) {
        ctl.classList.add('invalid');
        var why = !d ? 'Bạn chưa nhập số điện thoại.' : (d.length !== 10 ? 'Số điện thoại cần đủ 10 số, bạn đang nhập ' + d.length + ' số.' : 'Đầu số này không phải số di động Việt Nam.');
        setHint(hint, 'err', 'ico-alert', why + ' Ví dụ đúng: 0912 345 678.'); inp.focus(); return;
      }
      var r = svc.requestOtp(d);
      afterSend(r, false);
    });
    function enterPhone() {
      var g = phoneGuide(normalizePhone(S.phone)), box = sec('phone');
      var n = box.querySelector('[data-el="notice"]'); n.hidden = !S.notice; bindAll(n, 'notice', S.notice);
      inp.value = S.phone; ctl.className = 'ctl';
      setHint(hint, g.kind, g.kind === 'ok' ? 'ico-check-16' : '', g.text);
      $('#remember').checked = S.remember;
      if (!opts.noAutofocus) inp.focus({ preventScroll: true });
    }

    function afterSend(r, isResend) {
      if (r.error === 'LOCKED') return go('locked', { lockedUntil: r.until, lockReason: r.reason });
      if (r.error === 'COOLDOWN') { S.err = 'Vui lòng đợi hết thời gian đếm ngược rồi gửi lại.'; return render(); }
      S.err = ''; S.otpMsg = isResend ? 'Đã gửi mã mới. Mã cũ không còn dùng được.' : '';
      go('otp', { sendsLeft: r.sendsLeft });
    }

    /* --- Bước 2: nhập mã --- */
    var boxes = [].slice.call(root.querySelectorAll('#boxes input')), bwrap = $('#boxes'), otpHint = $('#otpHint');
    var expired = root.querySelector('[data-testid="otp.expired"]');
    function value() { return boxes.map(function (b) { return b.value; }).join(''); }
    function fill(str) { str = str.replace(/\D/g, '').slice(0, 6); boxes.forEach(function (b, i) { b.value = str[i] || ''; }); if (str.length) boxes[Math.min(str.length, 5)].focus(); if (str.length === 6) submit(); }
    S.fillCode = fill;
    boxes.forEach(function (b, i) {
      b.addEventListener('input', function () {
        b.value = b.value.replace(/\D/g, '').slice(-1);
        bwrap.classList.remove('invalid');
        if (b.value && i < 5) boxes[i + 1].focus();
        if (value().length === 6) submit();
      });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !b.value && i > 0) { boxes[i - 1].value = ''; boxes[i - 1].focus(); }
        if (e.key === 'ArrowLeft' && i > 0) boxes[i - 1].focus();
        if (e.key === 'ArrowRight' && i < 5) boxes[i + 1].focus();
      });
      b.addEventListener('paste', function (e) { e.preventDefault(); fill((e.clipboardData || window.clipboardData).getData('text')); });
      b.addEventListener('focus', function () { b.select(); });
    });
    function submit() {
      var code = value();
      if (code.length < 6) return;
      var r = svc.verifyOtp(S.phone, code);
      if (r.ok) {
        S.profiles = r.profiles;
        if (!r.profiles.length) return go('noprofile', {});
        if (r.profiles.length === 1) return finish(r.profiles[0]);
        return go('profile', {});
      }
      if (r.error === 'LOCKED') return go('locked', { lockedUntil: r.until, lockReason: r.reason });
      bwrap.classList.add('invalid', 'shake'); setTimeout(function () { bwrap.classList.remove('shake'); }, 400);
      boxes.forEach(function (b) { b.value = ''; });
      if (r.error === 'WRONG') {
        var l = r.attemptsLeft;
        S.err = 'Mã chưa đúng. Bạn còn ' + l + ' lần thử' + (l <= 2 ? ' — nhập sai hết lượt, mã sẽ bị huỷ và bạn phải chờ ' + Math.round(opts.cfg().lockMs / 60000) + ' phút.' : '. Hãy kiểm tra lại tin nhắn mới nhất.');
        setHint(otpHint, l <= 2 ? 'warn' : 'err', 'ico-alert', S.err);
      } else if (r.error === 'EXPIRED') { showExpired(); }
      else { setHint(otpHint, 'err', 'ico-alert', 'Chưa có mã nào đang hiệu lực. Hãy bấm “Gửi mã mới”.'); }
      boxes[0].focus();
    }
    function showExpired() {
      expired.hidden = false;
      boxes.forEach(function (b) { b.disabled = true; b.value = ''; });
      $('#validity').classList.add('hidden');
      otpHint.replaceChildren(document.createElement('span'));
    }
    $('#changePhone').onclick = function () { go('phone', { err: '', otpMsg: '', notice: '' }); };
    $('#resend').onclick = function () { afterSend(svc.requestOtp(S.phone), true); };
    function enterOtp() {
      var cfg = opts.cfg(), box = sec('otp');
      bindAll(box, 'masked', maskPhone(S.phone));
      bindAll(box, 'ttl', Math.round(cfg.ttlMs / 60000 * 10) / 10 + ' phút');
      var c = opts.showSms && opts.showSms() ? svc.peek(S.phone) : null, sms = box.querySelector('[data-el="sms"]');
      sms.hidden = !c; bindAll(sms, 'code', c || '');
      var m = box.querySelector('[data-el="otpMsg"]'); m.hidden = !S.otpMsg; bindAll(m, 'otpMsg', S.otpMsg || '');
      expired.hidden = true;
      boxes.forEach(function (b) { b.value = ''; b.disabled = false; });
      bwrap.className = 'otp-boxes';
      setHint(otpHint, null, '', S.err || 'Nhập đủ 6 số, hoặc dán mã từ tin nhắn. Hệ thống tự kiểm tra khi đủ số.');
      $('#validity').classList.remove('hidden'); $('#vTimer').textContent = '';
      tick = function () {
        var s = svc.status(S.phone);
        if (s.lockedUntil) return go('locked', { lockedUntil: s.lockedUntil, lockReason: s.lockReason });
        var a = s.active, vt = $('#vTimer'), rb = $('#resend'), sl = $('#sendsLeft');
        var exp = !a || now() >= a.expiresAt;
        if (exp && expired.hidden) showExpired();
        if (a && !exp) vt.textContent = mmss(a.expiresAt - now());
        var cd = a ? a.sentAt + opts.cfg().cooldownMs - now() : 0;
        if (cd > 0) { rb.disabled = true; rb.textContent = 'Gửi lại mã sau ' + mmss(cd); }
        else { rb.disabled = false; rb.textContent = exp ? 'Gửi mã mới' : 'Gửi lại mã'; }
        sl.textContent = s.sendsLeft > 0 ? 'Còn ' + s.sendsLeft + ' lượt gửi mã trong ' + Math.round(opts.cfg().windowMs / 60000) + ' phút tới.' : 'Đây là lượt gửi cuối. Nếu cần thêm, bạn phải chờ ' + Math.round(opts.cfg().windowMs / 60000) + ' phút.';
        sl.style.color = s.sendsLeft <= 1 ? 'var(--warn-text)' : '';
      };
      tick();
      if (!opts.noAutofocus) boxes[0].focus({ preventScroll: true });
    }

    /* --- Bước 3: chọn hồ sơ (một SĐT nhiều hồ sơ) --- */
    function enterProfile() {
      var box = sec('profile'), list = box.querySelector('[data-el="profiles"]');
      bindAll(box, 'masked', maskPhone(S.phone));
      bindAll(box, 'profileCount', S.profiles.length + ' hồ sơ');
      list.replaceChildren.apply(list, S.profiles.map(function (p, i) {
        var li = tpl('tpl-profile').firstElementChild;
        Mockup.bind(li, { i: i, testid: 'otp.profile.' + p.id, initial: initials(p.name), name: p.name, badge: p.badge || '', meta: p.meta });
        if (!p.badge) li.querySelector('.badge').remove();
        li.querySelector('.profile').onclick = function () { finish(S.profiles[i]); };
        return li;
      }));
      var first = list.querySelector('.profile'); if (first && !opts.noAutofocus) first.focus({ preventScroll: true });
    }

    /* --- SĐT chưa có hồ sơ --- */
    $('#otherPhone').onclick = function () { go('phone', { phone: '', err: '', notice: '' }); };
    root.querySelector('[data-testid="otp.book"]').onclick = function () { if (opts.onBook) opts.onBook(S.phone); };
    function enterNoProfile() { bindAll(sec('noprofile'), 'masked', maskPhone(S.phone)); }

    /* --- Khoá: vượt giới hạn gửi / thử --- */
    $('#otherPhone2').onclick = function () { go('phone', { phone: '', notice: '' }); };
    $('#backPhone').onclick = function () { go('phone', { notice: 'Đã mở khoá. Bạn có thể xin mã mới.' }); };
    function enterLocked() {
      var box = sec('locked'), reason = S.lockReason === 'ATTEMPT_LIMIT' ? 'ATTEMPT_LIMIT' : 'SEND_LIMIT';
      [].forEach.call(box.querySelectorAll('[data-lock]'), function (el) { el.hidden = el.dataset.lock !== reason; });
      bindAll(box, 'masked', maskPhone(S.phone));
      $('#backPhone').disabled = true; $('#lockTimer').textContent = '';
      tick = function () {
        var s = svc.status(S.phone), t = $('#lockTimer');
        if (!s.lockedUntil) { $('#backPhone').disabled = false; t.textContent = '0:00'; return; }
        t.textContent = mmss(s.lockedUntil - now());
      };
      tick();
    }

    /* --- Thành công --- */
    function finish(profile) {
      var result = { customerId: profile.id, name: profile.name, phone: S.phone, verifiedAt: new Date(now()).toISOString(), remember: S.remember, method: 'PHONE_OTP' };
      S.lastResult = result; S.profile = profile;
      go('done', {});
      if (opts.onSuccess) opts.onSuccess(result);
      root.dispatchEvent(new CustomEvent('otp-login:success', { detail: result, bubbles: true }));
    }
    var goLookup = $('#goLookup'), goLookupDefault = goLookup.cloneNode(true);
    function enterDone() {
      var p = S.profile, box = sec('done');
      bindAll(box, 'firstName', p.name.split(' ').slice(-1)[0]);
      bindAll(box, 'name', p.name);
      goLookup.replaceChildren.apply(goLookup, [].slice.call(goLookupDefault.cloneNode(true).childNodes));
      $('#switchProfile').hidden = !(S.profiles.length > 1);
    }
    goLookup.onclick = function () { root.dispatchEvent(new CustomEvent('otp-login:enter-lookup', { detail: S.lastResult, bubbles: true })); if (opts.onEnter) opts.onEnter(S.lastResult); };
    $('#switchProfile').onclick = function () { go('profile', {}); };
    $('#logout').onclick = function () { S.phone = ''; if (opts.onLogout) opts.onLogout(); go('phone', { notice: 'Bạn đã đăng xuất.' }); };

    var tick = function () {};
    var ENTER = { phone: enterPhone, otp: enterOtp, profile: enterProfile, noprofile: enterNoProfile, locked: enterLocked, done: enterDone };
    function render() {
      clearInterval(tickTimer); tick = function () {};
      [].forEach.call(root.querySelectorAll('[data-step]'), function (el) { el.hidden = el.dataset.step !== S.step; });
      ENTER[S.step]();
      tickTimer = setInterval(function () { tick(); }, 250);
      if (opts.onState) opts.onState(S);
    }
    render();
    return {
      state: S,
      setPhone: function (p) { go('phone', { phone: p, notice: '' }); },
      refresh: render,
      fill: function (c) { if (S.step === 'otp' && S.fillCode) S.fillCode(c); },
      submitPhone: function () { if (S.step === 'phone') $('#fPhone').dispatchEvent(new Event('submit', { cancelable: true })); }
    };
  }

  window.OtpLogin = { mount: mount, createService: createService };

  /* ---------- Gắn công cụ demo trên thanh menu mockup (chỉ trang mockup) ---------- */
  var fast = false, showSms = true, lastSms = null;
  function cfg() { return fast ? CONFIG_FAST : CONFIG_NORMAL; }
  var smsBox = document.getElementById('demoSms');
  var svc = createService(cfg, function (sms) {
    lastSms = sms;
    smsBox.replaceChildren(Mockup.bind(Mockup.clone('tpl-sms'), { phone: sms.phone, code: sms.code, meta: 'Hiệu lực ' + Math.round(sms.ttlMs / 1000) + ' giây · ' + new Date(sms.at).toLocaleTimeString('vi-VN') }));
  });
  var out = document.getElementById('demoOut');
  var ctrl = mount(document.getElementById('otpRoot'), {
    service: svc, cfg: cfg, noAutofocus: true,
    showSms: function () { return showSms; },
    onSuccess: function (r) { out.textContent = '// onSuccess(result) → màn 06 dùng để vào tra cứu\n' + JSON.stringify(r, null, 2); },
    onLogout: function () { out.textContent = '// chưa xác thực'; },
    onEnter: function () { var t = document.querySelector('[data-testid="otp.goLookup"]'); t.textContent = '✓ Đã chuyển sang màn tra cứu (minh hoạ)'; },
    onBook: function () { alert('Minh hoạ: chuyển sang màn Đặt lịch đo mắt.'); }
  });

  /* Danh sách SĐT thử nằm tĩnh trong index.html (#demoPhone trên thanh menu mockup) */
  document.getElementById('demoPhone').onchange = function (e) {
    if (!e.target.value) return;
    lastSms = null; ctrl.setPhone(e.target.value); ctrl.submitPhone();
  };
  function cur() { return ctrl.state.phone; }
  document.getElementById('demoFast').onchange = function (e) { fast = e.target.checked; };
  document.getElementById('demoBanner').onchange = function (e) { showSms = e.target.checked; ctrl.refresh(); };
  document.querySelectorAll('[data-demo]').forEach(function (b) {
    b.onclick = function () {
      var a = b.dataset.demo, p = cur();
      if (a === 'skipCooldown') svc.skipCooldown(p);
      if (a === 'expire') svc.expireActive(p);
      if (a === 'fillRight') { var c = svc.peek(p); if (c) ctrl.fill(c); }
      if (a === 'fillWrong') { var c2 = svc.peek(p) || '000000'; ctrl.fill(c2 === '000000' ? '111111' : '000000'); }
      if (a === 'unlock') { svc.unlock(p); clockOffset += 3600000; }
      if (a === 'reset') { clockOffset = 0; svc.unlock(p); smsBox.replaceChildren(Mockup.clone('tpl-sms-empty')); out.textContent = '// chưa xác thực'; ctrl.state.phone = ''; ctrl.refresh(); ctrl.setPhone(''); document.getElementById('demoPhone').value = ''; }
    };
  });
})();
