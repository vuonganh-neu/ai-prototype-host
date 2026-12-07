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

  var PROFILES = {
    '0912345678': [{ id: 'CUS-001', name: 'Nguyễn Minh Anh', meta: 'Khách thân thiết · 3 đơn · khám gần nhất 14/11/2026' }],
    '0936778899': [
      { id: 'CUS-004', name: 'Phạm Đức Huy', meta: 'Học sinh · 2 đơn · tái khám 6 tháng/lần', badge: 'Con' },
      { id: 'CUS-006', name: 'Phạm Thu Hà', meta: 'Phụ huynh · 1 đơn · khám gần nhất 02/10/2026', badge: 'Phụ huynh' },
      { id: 'CUS-007', name: 'Phạm Gia Bảo', meta: 'Bé 6 tuổi · 1 đơn · chưa tái khám', badge: 'Con' }
    ],
    '0945667788': [{ id: 'CUS-005', name: 'Đặng Hoàng Minh', meta: 'Khách quen · 2 đơn · khám gần nhất 20/09/2026' }]
  };
  var DEMO_PHONES = [
    { phone: '0912345678', desc: 'Một hồ sơ → vào thẳng tra cứu' },
    { phone: '0936778899', desc: 'Nhiều hồ sơ (3) → chọn hồ sơ' },
    { phone: '0969000111', desc: 'Chưa có hồ sơ (hợp lệ nhưng chưa từng mua)' },
    { phone: '09123', desc: 'Sai định dạng (thiếu số)' }
  ];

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

  var IC = {
    phone: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',
    shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    lock: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    userx: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5M22 8l-5 5"/></svg>',
    users: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    check: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
    alert: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z"/><path d="M12 9v4M12 17h.01"/></svg>',
    chev: '<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>'
  };

  /* ---------- Thành phần đăng nhập ---------- */
  function mount(root, opts) {
    opts = opts || {};
    var svc = opts.service;
    var S = { step: 'phone', phone: '', profiles: [], err: '', remember: true, notice: '', lastResult: null };
    var tickTimer = null;

    function go(step, patch) { for (var k in patch) S[k] = patch[k]; S.step = step; render(); }
    function steps(n) { return '<p class="steps-label">Bước ' + n + '/3</p><ol class="steps" aria-hidden="true">' + [1, 2, 3].map(function (i) { return '<li class="' + (i <= n ? 'on' : '') + '"></li>'; }).join('') + '</ol>'; }
    function smsBanner() {
      if (!opts.showSms || !opts.showSms()) return '';
      var c = svc.peek(S.phone);
      if (!c) return '';
      return '<div class="sms-banner" data-testid="otp.demoSms"><span class="tag">DEMO · TIN NHẮN GIẢ LẬP</span><div>Minh Quang gửi mã xác thực của bạn: <span class="code">' + c + '</span></div></div>';
    }

    /* --- Bước 1: SĐT --- */
    function renderPhone() {
      var g = phoneGuide(normalizePhone(S.phone));
      root.innerHTML =
        '<section class="otp-card" data-testid="otp.step.phone">' + steps(1) +
        '<div class="otp-icon">' + IC.phone + '</div>' +
        '<h1 class="otp-title">Xem đơn kính &amp; Sổ Kính của bạn</h1>' +
        '<p class="otp-lead">Nhập số điện thoại đã đăng ký tại cửa hàng. Chúng tôi gửi <b>mã xác thực 6 số</b> qua kênh bạn đã đăng ký — không cần nhớ mã khách hàng.</p>' +
        (S.notice ? '<div class="note info" role="status">' + IC.info + '<span>' + S.notice + '</span></div>' : '') +
        '<form id="fPhone" novalidate>' +
        '<div class="field"><label for="phone">Số điện thoại</label>' +
        '<div class="ctl" id="phoneCtl"><span class="prefix" aria-hidden="true">+84</span>' +
        '<input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="0912 345 678" aria-describedby="phoneHint" data-testid="otp.phone" value="' + esc(S.phone) + '" /></div>' +
        '<div class="hint ' + g.kind + '" id="phoneHint" role="status">' + (g.kind === 'ok' ? IC.check.replace(/width="22" height="22"/, 'width="16" height="16"') : '') + '<span>' + g.text + '</span></div></div>' +
        '<label class="chip chip-block"><input type="checkbox" id="remember" ' + (S.remember ? 'checked' : '') + ' /><span>Nhớ thiết bị này 30 ngày <span class="muted">(giả định)</span></span></label>' +
        '<div style="height:16px"></div>' +
        '<button class="btn btn-primary btn-block" type="submit" data-testid="otp.send">Gửi mã xác thực</button>' +
        '</form>' +
        '<div class="divider"></div>' +
        '<p class="help"><b>Chưa từng mua hàng tại cửa hàng?</b> Bạn chưa có Sổ Kính — hãy đến cửa hàng hoặc đặt lịch đo mắt để được tạo hồ sơ.</p>' +
        '</section>';
      var inp = root.querySelector('#phone'), hint = root.querySelector('#phoneHint'), ctl = root.querySelector('#phoneCtl');
      inp.addEventListener('input', function () {
        var d = normalizePhone(inp.value), atEnd = inp.selectionStart === inp.value.length;
        S.phone = d; if (atEnd && d.length <= 10) inp.value = fmtPhone(d);
        var gg = phoneGuide(d); hint.className = 'hint ' + gg.kind;
        hint.innerHTML = (gg.kind === 'ok' ? IC.check.replace(/width="22" height="22"/, 'width="16" height="16"') : '') + '<span>' + gg.text + '</span>';
        ctl.classList.remove('invalid'); ctl.classList.toggle('valid', gg.kind === 'ok');
      });
      root.querySelector('#remember').addEventListener('change', function (e) { S.remember = e.target.checked; });
      root.querySelector('#fPhone').addEventListener('submit', function (e) {
        e.preventDefault();
        var d = normalizePhone(inp.value); S.phone = d;
        if (!validPhone(d)) {
          ctl.classList.add('invalid'); hint.className = 'hint err';
          var why = !d ? 'Bạn chưa nhập số điện thoại.' : (d.length !== 10 ? 'Số điện thoại cần đủ 10 số, bạn đang nhập ' + d.length + ' số.' : 'Đầu số này không phải số di động Việt Nam.');
          hint.innerHTML = IC.alert + '<span>' + why + ' Ví dụ đúng: 0912 345 678.</span>'; inp.focus(); return;
        }
        var r = svc.requestOtp(d);
        afterSend(r, false);
      });
      if (!opts.noAutofocus) inp.focus({ preventScroll: true });
    }

    function afterSend(r, isResend) {
      if (r.error === 'LOCKED') return go('locked', { lockedUntil: r.until, lockReason: r.reason });
      if (r.error === 'COOLDOWN') { S.err = 'Vui lòng đợi hết thời gian đếm ngược rồi gửi lại.'; return render(); }
      S.err = ''; S.otpMsg = isResend ? 'Đã gửi mã mới. Mã cũ không còn dùng được.' : '';
      go('otp', { sendsLeft: r.sendsLeft });
    }

    /* --- Bước 2: nhập mã --- */
    function renderOtp() {
      var st = svc.status(S.phone), cfg = opts.cfg();
      root.innerHTML =
        '<section class="otp-card" data-testid="otp.step.code">' + steps(2) +
        '<div class="otp-icon">' + IC.shield + '</div>' +
        '<h1 class="otp-title">Nhập mã xác thực</h1>' +
        '<p class="otp-lead">Mã 6 số đã gửi tới số <b class="mono">' + maskPhone(S.phone) + '</b> qua kênh bạn đã đăng ký. Mã có hiệu lực <b>' + Math.round(cfg.ttlMs / 60000 * 10) / 10 + ' phút</b>.</p>' +
        smsBanner() +
        (S.otpMsg ? '<div class="note ok" role="status">' + IC.check.replace(/width="22" height="22"/, 'width="16" height="16"') + '<span>' + S.otpMsg + '</span></div>' : '') +
        '<div id="expiredBox"></div>' +
        '<div class="field"><span class="field-label" id="otpLbl">Mã xác thực</span>' +
        '<div class="otp-boxes" id="boxes" role="group" aria-labelledby="otpLbl">' +
        [0, 1, 2, 3, 4, 5].map(function (i) { return '<input inputmode="numeric" pattern="[0-9]*" maxlength="1" ' + (i === 0 ? 'autocomplete="one-time-code"' : 'autocomplete="off"') + ' aria-label="Số thứ ' + (i + 1) + '" data-i="' + i + '" />'; }).join('') +
        '</div>' +
        '<div class="hint" id="otpHint" role="status"><span>' + (S.err || 'Nhập đủ 6 số, hoặc dán mã từ tin nhắn. Hệ thống tự kiểm tra khi đủ số.') + '</span></div></div>' +
        '<p class="help" id="validity">Mã còn hiệu lực: <span class="timer" id="vTimer"></span></p>' +
        '<div class="divider"></div>' +
        '<div class="row"><button class="btn btn-sm" id="resend" type="button" data-testid="otp.resend"></button>' +
        '<button class="link" id="changePhone" type="button">Đổi số điện thoại</button></div>' +
        '<p class="help" id="sendsLeft" style="margin-top:8px"></p>' +
        '</section>';
      var boxes = [].slice.call(root.querySelectorAll('#boxes input')), bwrap = root.querySelector('#boxes');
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
        var hint = root.querySelector('#otpHint');
        bwrap.classList.add('invalid', 'shake'); setTimeout(function () { bwrap.classList.remove('shake'); }, 400);
        boxes.forEach(function (b) { b.value = ''; });
        if (r.error === 'WRONG') {
          var l = r.attemptsLeft;
          S.err = 'Mã chưa đúng. Bạn còn ' + l + ' lần thử' + (l <= 2 ? ' — nhập sai hết lượt, mã sẽ bị huỷ và bạn phải chờ ' + Math.round(opts.cfg().lockMs / 60000) + ' phút.' : '. Hãy kiểm tra lại tin nhắn mới nhất.');
          hint.className = 'hint ' + (l <= 2 ? 'warn' : 'err'); hint.innerHTML = IC.alert + '<span>' + S.err + '</span>';
        } else if (r.error === 'EXPIRED') { showExpired(); }
        else { hint.className = 'hint err'; hint.innerHTML = IC.alert + '<span>Chưa có mã nào đang hiệu lực. Hãy bấm “Gửi mã mới”.</span>'; }
        boxes[0].focus();
      }
      function showExpired() {
        root.querySelector('#expiredBox').innerHTML = '<div class="note warn" role="alert" data-testid="otp.expired">' + IC.alert + '<span><b>Mã đã hết hạn.</b> Vì an toàn, mã chỉ dùng được trong thời gian ngắn. Bấm “Gửi mã mới” để nhận mã khác.</span></div>';
        boxes.forEach(function (b) { b.disabled = true; b.value = ''; });
        root.querySelector('#validity').classList.add('hidden');
        var h = root.querySelector('#otpHint'); h.innerHTML = '<span></span>';
      }
      root.querySelector('#changePhone').onclick = function () { go('phone', { err: '', otpMsg: '', notice: '' }); };
      root.querySelector('#resend').onclick = function () { afterSend(svc.requestOtp(S.phone), true); };
      tick = function () {
        var s = svc.status(S.phone);
        if (s.lockedUntil) return go('locked', { lockedUntil: s.lockedUntil, lockReason: s.lockReason });
        var a = s.active, vt = root.querySelector('#vTimer'), rb = root.querySelector('#resend'), sl = root.querySelector('#sendsLeft');
        if (!vt) return;
        var expired = !a || now() >= a.expiresAt;
        if (expired && !root.querySelector('[data-testid="otp.expired"]')) showExpired();
        if (a && !expired) vt.textContent = mmss(a.expiresAt - now());
        var cd = a ? a.sentAt + opts.cfg().cooldownMs - now() : 0;
        if (cd > 0) { rb.disabled = true; rb.textContent = 'Gửi lại mã sau ' + mmss(cd); }
        else { rb.disabled = false; rb.textContent = expired ? 'Gửi mã mới' : 'Gửi lại mã'; }
        sl.textContent = s.sendsLeft > 0 ? 'Còn ' + s.sendsLeft + ' lượt gửi mã trong ' + Math.round(opts.cfg().windowMs / 60000) + ' phút tới.' : 'Đây là lượt gửi cuối. Nếu cần thêm, bạn phải chờ ' + Math.round(opts.cfg().windowMs / 60000) + ' phút.';
        sl.style.color = s.sendsLeft <= 1 ? 'var(--warn-text)' : '';
      };
      tick();
      var f = boxes[0]; if (!opts.noAutofocus) f.focus({ preventScroll: true });
    }

    /* --- Bước 3: chọn hồ sơ (một SĐT nhiều hồ sơ) --- */
    function renderProfile() {
      root.innerHTML =
        '<section class="otp-card" data-testid="otp.step.profile">' + steps(3) +
        '<div class="otp-icon">' + IC.users + '</div>' +
        '<h1 class="otp-title">Bạn muốn xem Sổ Kính của ai?</h1>' +
        '<p class="otp-lead">Số <b class="mono">' + maskPhone(S.phone) + '</b> đang dùng chung cho <b>' + S.profiles.length + ' hồ sơ</b>. Chọn hồ sơ bạn muốn xem; có thể đổi lại bất cứ lúc nào.</p>' +
        '<ul class="profiles">' + S.profiles.map(function (p, i) {
          return '<li><button type="button" class="profile" data-i="' + i + '" data-testid="otp.profile.' + p.id + '"><span class="avatar" aria-hidden="true">' + initials(p.name) + '</span>' +
            '<span class="profile-main"><span class="profile-name">' + esc(p.name) + (p.badge ? '<span class="badge">' + esc(p.badge) + '</span>' : '') + '</span><span class="profile-meta">' + esc(p.meta) + '</span></span>' + IC.chev + '</button></li>';
        }).join('') + '</ul>' +
        '<p class="help">Không thấy hồ sơ của bạn? Báo nhân viên cửa hàng để gộp hồ sơ vào số này.</p>' +
        '</section>';
      [].forEach.call(root.querySelectorAll('.profile'), function (b) { b.onclick = function () { finish(S.profiles[+b.dataset.i]); }; });
      var first = root.querySelector('.profile'); if (first && !opts.noAutofocus) first.focus({ preventScroll: true });
    }

    /* --- SĐT chưa có hồ sơ (chỉ lộ sau khi đã xác thực OTP, tránh dò số) --- */
    function renderNoProfile() {
      root.innerHTML =
        '<section class="otp-card" data-testid="otp.step.noprofile">' +
        '<div class="otp-icon warn">' + IC.userx + '</div>' +
        '<h1 class="otp-title">Số này chưa có Sổ Kính</h1>' +
        '<p class="otp-lead">Bạn đã xác thực số <b class="mono">' + maskPhone(S.phone) + '</b> thành công, nhưng cửa hàng chưa có hồ sơ khách hàng gắn với số này.</p>' +
        '<div class="note info">' + IC.info + '<span>Sổ Kính được tạo lần đầu khi bạn đo mắt hoặc mua kính tại cửa hàng.</span></div>' +
        '<div class="stack">' +
        '<button class="btn btn-primary btn-block" type="button" data-testid="otp.book">Đặt lịch đo mắt</button>' +
        '<button class="btn btn-block" type="button" id="otherPhone" data-testid="otp.otherPhone">Thử số điện thoại khác</button></div>' +
        '<div class="divider"></div><p class="help"><b>Từng mua kính nhưng dùng số khác?</b> Hãy thử số bạn đã đưa cho cửa hàng, hoặc gọi 024 3888 9999 để nhân viên cập nhật số.</p>' +
        '</section>';
      root.querySelector('#otherPhone').onclick = function () { go('phone', { phone: '', err: '', notice: '' }); };
      root.querySelector('[data-testid="otp.book"]').onclick = function () { if (opts.onBook) opts.onBook(S.phone); };
    }

    /* --- Khoá: vượt giới hạn gửi / thử --- */
    function renderLocked() {
      var attempt = S.lockReason === 'ATTEMPT_LIMIT';
      root.innerHTML =
        '<section class="otp-card" data-testid="otp.step.locked">' +
        '<div class="otp-icon err">' + IC.lock + '</div>' +
        '<h1 class="otp-title">' + (attempt ? 'Nhập sai quá nhiều lần' : 'Đã gửi mã quá nhiều lần') + '</h1>' +
        '<p class="otp-lead">' + (attempt ? 'Để bảo vệ Sổ Kính của bạn, chúng tôi tạm khoá xác thực với số <b class="mono">' + maskPhone(S.phone) + '</b>.' : 'Bạn đã dùng hết lượt gửi mã cho số <b class="mono">' + maskPhone(S.phone) + '</b> trong thời gian ngắn.') + '</p>' +
        '<div class="note err" role="alert">' + IC.alert + '<span>Bạn có thể thử lại sau <span class="timer" id="lockTimer"></span>.</span></div>' +
        '<div class="stack"><button class="btn btn-block" type="button" id="backPhone" disabled data-testid="otp.retry">Thử lại</button>' +
        '<button class="btn btn-block btn-ghost" type="button" id="otherPhone2">Dùng số điện thoại khác</button></div>' +
        '<div class="divider"></div><p class="help"><b>Cần xem đơn gấp?</b> Gọi cửa hàng <b>024 3888 9999</b>, nhân viên sẽ hỗ trợ sau khi xác minh bạn.</p>' +
        '</section>';
      root.querySelector('#otherPhone2').onclick = function () { go('phone', { phone: '', notice: '' }); };
      root.querySelector('#backPhone').onclick = function () { go('phone', { notice: 'Đã mở khoá. Bạn có thể xin mã mới.' }); };
      tick = function () {
        var s = svc.status(S.phone), t = root.querySelector('#lockTimer');
        if (!s.lockedUntil) { var b = root.querySelector('#backPhone'); if (b) { b.disabled = false; } if (t) t.textContent = '0:00'; return; }
        if (t) t.textContent = mmss(s.lockedUntil - now());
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
    function renderDone() {
      var p = S.profile;
      root.innerHTML =
        '<section class="otp-card" data-testid="otp.step.done">' +
        '<div class="otp-icon ok">' + IC.check + '</div>' +
        '<h1 class="otp-title">Xin chào, ' + esc(p.name.split(' ').slice(-1)[0]) + '!</h1>' +
        '<p class="otp-lead">Xác thực thành công. Bạn đang xem Sổ Kính của <b>' + esc(p.name) + '</b>.</p>' +
        '<div class="stack"><button class="btn btn-primary btn-block" type="button" id="goLookup" data-testid="otp.goLookup">Vào tra cứu đơn &amp; Sổ Kính ' + IC.arrow + '</button>' +
        (S.profiles.length > 1 ? '<button class="btn btn-block" type="button" id="switchProfile" data-testid="otp.switchProfile">Đổi sang hồ sơ khác</button>' : '') +
        '<button class="link" type="button" id="logout" style="display:block;margin:0 auto">Đăng xuất / dùng số khác</button></div>' +
        '<p class="help" style="margin-top:12px">Trong sản phẩm thật, bước này chuyển thẳng sang màn <b>Tra cứu đơn &amp; Sổ Kính</b> (06). Nút trên chỉ minh hoạ điểm bàn giao.</p>' +
        '</section>';
      root.querySelector('#goLookup').onclick = function () { root.dispatchEvent(new CustomEvent('otp-login:enter-lookup', { detail: S.lastResult, bubbles: true })); if (opts.onEnter) opts.onEnter(S.lastResult); };
      var sw = root.querySelector('#switchProfile'); if (sw) sw.onclick = function () { go('profile', {}); };
      root.querySelector('#logout').onclick = function () { S.phone = ''; if (opts.onLogout) opts.onLogout(); go('phone', { notice: 'Bạn đã đăng xuất.' }); };
    }

    var tick = function () {};
    function render() {
      clearInterval(tickTimer); tick = function () {};
      ({ phone: renderPhone, otp: renderOtp, profile: renderProfile, noprofile: renderNoProfile, locked: renderLocked, done: renderDone })[S.step]();
      tickTimer = setInterval(function () { tick(); }, 250);
      if (opts.onState) opts.onState(S);
    }
    render();
    return {
      state: S,
      setPhone: function (p) { go('phone', { phone: p, notice: '' }); },
      refresh: render,
      fill: function (c) { if (S.step === 'otp' && S.fillCode) S.fillCode(c); },
      submitPhone: function () { var f = root.querySelector('#fPhone'); if (f) f.dispatchEvent(new Event('submit', { cancelable: true })); }
    };
  }

  window.OtpLogin = { mount: mount, createService: createService };

  /* ---------- Gắn bảng demo (chỉ trang mockup) ---------- */
  var fast = false, showSms = true, lastSms = null;
  function cfg() { return fast ? CONFIG_FAST : CONFIG_NORMAL; }
  var smsBox = document.getElementById('demoSms');
  var svc = createService(cfg, function (sms) {
    lastSms = sms;
    smsBox.innerHTML = 'Gửi tới <b class="mono">' + sms.phone + '</b>:<br/>Minh Quang gửi mã xác thực của bạn: <span class="code">' + sms.code + '</span><br/><span class="muted">Hiệu lực ' + Math.round(sms.ttlMs / 1000) + ' giây · ' + new Date(sms.at).toLocaleTimeString('vi-VN') + '</span>';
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

  var phones = document.getElementById('demoPhones');
  DEMO_PHONES.forEach(function (d) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'demo-phone';
    b.innerHTML = '<span><span class="p">' + d.phone + '</span><span class="d">' + d.desc + '</span></span><span aria-hidden="true">Dùng ›</span>';
    b.onclick = function () { lastSms = null; ctrl.setPhone(d.phone); ctrl.submitPhone(); };
    phones.appendChild(b);
  });
  function cur() { return ctrl.state.phone; }
  document.getElementById('demoFast').onchange = function (e) { fast = e.target.checked; };
  document.getElementById('demoBanner').onchange = function (e) { showSms = e.target.checked; ctrl.refresh(); };
  document.getElementById('demoToggle').onclick = function () {
    var d = document.getElementById('demo'), c = d.classList.toggle('collapsed');
    this.textContent = c ? 'Mở rộng' : 'Thu gọn'; this.setAttribute('aria-expanded', String(!c));
  };
  document.querySelectorAll('[data-demo]').forEach(function (b) {
    b.onclick = function () {
      var a = b.dataset.demo, p = cur();
      if (a === 'skipCooldown') svc.skipCooldown(p);
      if (a === 'expire') svc.expireActive(p);
      if (a === 'fillRight') { var c = svc.peek(p); if (c) ctrl.fill(c); }
      if (a === 'fillWrong') { var c2 = svc.peek(p) || '000000'; ctrl.fill(c2 === '000000' ? '111111' : '000000'); }
      if (a === 'unlock') { svc.unlock(p); clockOffset += 3600000; }
      if (a === 'reset') { clockOffset = 0; svc.unlock(p); smsBox.innerHTML = '<span class="muted">Chưa có mã nào được sinh.</span>'; out.textContent = '// chưa xác thực'; ctrl.state.phone = ''; ctrl.refresh(); ctrl.setPhone(''); }
    };
  });
  /* Cập nhật khung SMS giả lập trên bảng demo khi mã đổi bước */
})();
