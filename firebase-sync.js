/* ===== مزامنة Firebase (Firestore + Auth) — حفظ سحابي فوري + نسخة محلية سريعة + دعم أوفلاين ===== */
(function () {
  var FB_CONFIG = window.MALAZ_FIREBASE_CONFIG || {};
  var COL = window.MALAZ_FIREBASE_COLLECTION || 'malaz_housekeeping';
  var KEYS = [
    'malaz_housekeeping_v1',
    'malaz_notes_v1',
    'malaz_reservations_v1',
    'malaz_trash_v1',
    'malaz_clients_v1',
    'malaz_workers_v1',
    'malaz_fixed_message_v1'
  ];
  var BASE = 'https://www.gstatic.com/firebasejs/10.14.1/';
  var ls = window.localStorage;
  var rawSet = Storage.prototype.setItem;
  var rawGet = Storage.prototype.getItem;
  var rawRem = Storage.prototype.removeItem;

  var fs = null, fdb = null, authMod = null, auth = null, currentUser = null;
  var ready = false, timers = {}, unsubSnap = null, applyingRemote = false;

  function lget(k) { try { return rawGet.call(ls, k); } catch (e) { return null; } }
  function lset(k, v) { try { rawSet.call(ls, k, v); } catch (e) {} }
  function ldel(k) { try { rawRem.call(ls, k); } catch (e) {} }
  function dirty() { return KEYS.some(function (k) { return lget('fbd:' + k); }); }
  function tmo(p, ms) {
    return Promise.race([p, new Promise(function (_, r) { setTimeout(function () { r(new Error('timeout')); }, ms); })]);
  }
  function isConfigured() {
    return Boolean(
      FB_CONFIG.apiKey &&
      FB_CONFIG.projectId &&
      !/^PASTE/i.test(FB_CONFIG.apiKey) &&
      !/^PASTE/i.test(FB_CONFIG.projectId)
    );
  }

  /* ===== شارة حالة المزامنة في الهيدر ===== */
  var MSG = {
    local: 'حفظ محلي|الحفظ على الجهاز فقط — اضغط لعرض حالة وإعداد Firebase',
    ok: 'متصل|البيانات متزامنة مع Firebase',
    pend: 'جاري الحفظ|جاري رفع التغييرات إلى Firebase…',
    err: 'أوفلاين|تعذر الاتصال بـ Firebase — التغييرات محفوظة على الجهاز وستُرفع تلقائياً'
  };
  var badgeState = 'local';

  function getBadgeEl() { return document.getElementById('fbBadge'); }
  function badge(s) {
    badgeState = s;
    var el = getBadgeEl();
    if (!el) return;
    var parts = (MSG[s] || MSG.local).split('|');
    el.className = 'fb-badge ' + s;
    el.title = parts[1];
    el.innerHTML = '<span class="dot"></span><span class="lbl">' + parts[0] + '</span>';
  }

  function updateDrawerAccount() {
    var box = document.getElementById('fbAccBox');
    var syncBtn = document.getElementById('fbSyncBtn');
    var logoutBtn = document.getElementById('fbLogoutBtn');
    var setupBtn = document.getElementById('fbSetupBtn');
    if (box) {
      if (!isConfigured()) {
        box.innerHTML = '<span>الحالة: وضع محلي</span><b>Firebase غير مُعد بعد</b>';
      } else if (currentUser) {
        box.innerHTML = '<span>متصل بالحساب:</span><b>' + (currentUser.email || 'مستخدم مسجل') + '</b>';
      } else {
        box.innerHTML = '<span>الحالة: غير مسجل الدخول</span><b>اضغط للدخول والمزامنة</b>';
      }
    }
    if (syncBtn) syncBtn.style.display = currentUser ? '' : 'none';
    if (logoutBtn) logoutBtn.style.display = currentUser ? '' : 'none';
    if (setupBtn) setupBtn.style.display = isConfigured() ? 'none' : '';
  }

  function wireBadge() {
    var el = getBadgeEl();
    if (!el) return;
    el.onclick = function () {
      if (!isConfigured()) { showSetupModal(); return; }
      if (!currentUser && authMod && auth) {
        login(authMod, auth).then(function (u) {
          if (u && u !== 'skip') onSignedIn(u);
        });
        return;
      }
      var text = (MSG[badgeState] || MSG.local).split('|')[1];
      if (window.gToast) window.gToast(text, 2800);
    };
    badge(badgeState);
  }

  /* ===== الرفع / السحب / المزامنة الحية ===== */
  async function push(k) {
    if (!fs || !fdb || !currentUser) return;
    var v = lget(k);
    if (v === null) { ldel('fbd:' + k); return; }
    await fs.setDoc(fs.doc(fdb, COL, k), {
      v: v,
      t: fs.serverTimestamp(),
      uid: currentUser.uid || ''
    });
    if (lget(k) === v) ldel('fbd:' + k);
    badge(dirty() ? 'pend' : 'ok');
  }

  function schedule(k) {
    if (!ready || applyingRemote) return;
    clearTimeout(timers[k]);
    badge('pend');
    timers[k] = setTimeout(function () {
      push(k).catch(function () { badge('err'); });
    }, 350);
  }

  window.__fbPush = function (k) {
    if (applyingRemote || KEYS.indexOf(k) < 0) return;
    lset('fbd:' + k, '1');
    schedule(k);
  };

  Storage.prototype.setItem = function (k, v) {
    rawSet.call(this, k, v);
    if (this === ls) window.__fbPush(k);
  };

  function flush() {
    if (!ready) return;
    KEYS.forEach(function (k) {
      if (lget('fbd:' + k)) schedule(k);
    });
  }

  async function pull(k) {
    try {
      if (lget('fbd:' + k)) {
        if (lget(k) !== null) await tmo(push(k), 8000);
        else ldel('fbd:' + k);
        return;
      }
      var snap = await tmo(fs.getDoc(fs.doc(fdb, COL, k)), 8000);
      if (snap.exists()) {
        var v = snap.data().v;
        if (typeof v === 'string' && v !== lget(k)) {
          applyingRemote = true;
          try { lset(k, v); } finally { applyingRemote = false; }
        }
      } else if (lget(k) !== null) {
        await tmo(push(k), 8000);
      }
    } catch (e) {
      badge('err');
    }
  }

  function startRealtimeListener() {
    if (unsubSnap) { try { unsubSnap(); } catch (e) {} unsubSnap = null; }
    if (!fs || !fdb) return;
    try {
      var colRef = fs.collection(fdb, COL);
      unsubSnap = fs.onSnapshot(colRef, function (snapshot) {
        var changed = false;
        snapshot.docChanges().forEach(function (change) {
          if (change.type !== 'added' && change.type !== 'modified') return;
          var k = change.doc.id;
          if (KEYS.indexOf(k) < 0) return;
          // لا نستبدل بيانات محلية لسه مترفعتش للسحابة
          if (lget('fbd:' + k)) return;
          var data = change.doc.data();
          if (data && typeof data.v === 'string' && data.v !== lget(k)) {
            applyingRemote = true;
            try { lset(k, data.v); } finally { applyingRemote = false; }
            changed = true;
          }
        });
        if (changed && typeof window.__malazReloadAll === 'function') {
          window.__malazReloadAll();
        }
        badge(dirty() ? 'pend' : 'ok');
      }, function () {
        badge('err');
      });
    } catch (e) {
      console.warn('onSnapshot unavailable', e);
    }
  }

  /* ===== نافذة تسجيل الدخول ===== */
  function login(A, authInstance) {
    return new Promise(function (res) {
      var existing = document.getElementById('fbLoginOv');
      if (existing) existing.remove();
      var ov = document.createElement('div');
      ov.id = 'fbLoginOv';
      ov.className = 'fb-modal-ov';
      ov.dir = 'rtl';
      ov.innerHTML =
        '<div class="fb-modal">' +
        '<img class="m-logo" src="./assets/lotus.webp" alt="ملاذ">' +
        '<h2>تسجيل الدخول</h2>' +
        '<div class="m-sub">سجّل دخولك لمزامنة البيانات عبر جميع أجهزتك</div>' +
        '<input id="fbE" type="email" dir="ltr" placeholder="الإيميل" autocomplete="username" style="margin-bottom:10px;text-align:left">' +
        '<input id="fbP" type="password" dir="ltr" placeholder="الباسورد" autocomplete="current-password" style="margin-bottom:12px;text-align:left">' +
        '<button class="btn" id="fbB" style="width:100%;padding:12px;font-size:16px">دخول</button>' +
        '<div class="m-err" id="fbM"></div>' +
        '<button class="btn gray sm" id="fbS" style="margin-top:6px">متابعة بدون مزامنة</button>' +
        '</div>';
      document.body.appendChild(ov);

      var E = ov.querySelector('#fbE');
      var P = ov.querySelector('#fbP');
      var M = ov.querySelector('#fbM');
      var B = ov.querySelector('#fbB');

      function go() {
        var e = E.value.trim(), p = P.value;
        if (!e || !p) { M.textContent = 'اكتب الإيميل والباسورد'; return; }
        B.disabled = true; M.textContent = '';
        A.signInWithEmailAndPassword(authInstance, e, p)
          .then(function (cred) { ov.remove(); res(cred.user); })
          .catch(function (er) {
            B.disabled = false;
            var c = (er && er.code) || '';
            M.textContent = /invalid|wrong|user-not-found/.test(c)
              ? 'الإيميل أو الباسورد غير صحيح'
              : /too-many/.test(c)
                ? 'محاولات كثيرة — حاول بعد قليل'
                : /network/.test(c)
                  ? 'لا يوجد اتصال بالإنترنت'
                  : 'تعذر الدخول (' + c + ')';
          });
      }
      B.onclick = go;
      P.onkeydown = function (ev) { if (ev.key === 'Enter') go(); };
      ov.querySelector('#fbS').onclick = function () { ov.remove(); res('skip'); };
    });
  }

  /* ===== نافذة شرح إعداد Firebase ===== */
  function showSetupModal() {
    var existing = document.getElementById('fbSetupOv');
    if (existing) existing.remove();
    var ov = document.createElement('div');
    ov.id = 'fbSetupOv';
    ov.className = 'fb-modal-ov';
    ov.dir = 'rtl';
    ov.innerHTML =
      '<div class="fb-modal left">' +
      '<h2 style="text-align:center">ربط قاعدة بيانات Firebase</h2>' +
      '<div class="m-sub" style="text-align:center">التطبيق يعمل حالياً في الوضع المحلي (على الجهاز فقط). لتفعيل الحفظ السحابي والمزامنة بين الأجهزة:</div>' +
      '<ol class="m-steps">' +
      '<li>افتح <code>console.firebase.google.com</code> وأنشئ مشروعاً جديداً.</li>' +
      '<li>فعّل <b>Authentication → Email/Password</b> وأضف حسابك (إيميل + باسورد).</li>' +
      '<li>فعّل <b>Firestore Database</b> والصق القواعد من ملف <code>firestore.rules</code>.</li>' +
      '<li>أضف تطبيق <b>Web (&lt;/&gt;)</b> وانسخ القيم في ملف <code>firebase-config.js</code> ثم ارفع التعديل على GitHub.</li>' +
      '</ol>' +
      '<div class="m-code">window.MALAZ_FIREBASE_CONFIG = {\n  apiKey: "...",\n  authDomain: "PROJECT.firebaseapp.com",\n  projectId: "PROJECT",\n  storageBucket: "PROJECT.firebasestorage.app",\n  messagingSenderId: "...",\n  appId: "..."\n};</div>' +
      '<div class="m-note">بياناتك الحالية محفوظة بالكامل على جهازك، وأول ما تربط Firebase وتعمل تسجيل دخول هتترفع تلقائياً للسحابة بدون أي فقد.</div>' +
      '<div class="m-actions"><button class="btn" id="fbSetupClose">فهمت</button></div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.querySelector('#fbSetupClose').onclick = function () { ov.remove(); };
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
  }

  function startApp() {
    if (window.__appStarted) return;
    window.__appStarted = 1;
    var s = document.createElement('script');
    s.src = './app.js';
    s.async = false;
    document.body.appendChild(s);
  }

  async function onSignedIn(user) {
    currentUser = user;
    updateDrawerAccount();
    badge('pend');
    await Promise.all(KEYS.map(pull));
    ready = true;
    startRealtimeListener();
    if (typeof window.__malazReloadAll === 'function' && window.__appStarted) {
      window.__malazReloadAll();
    } else {
      startApp();
    }
    badge(dirty() ? 'pend' : 'ok');
    flush();
  }

  window.fbManualSync = async function () {
    if (window.closeMenu) window.closeMenu();
    if (!isConfigured()) { showSetupModal(); return; }
    if (!currentUser) {
      if (authMod && auth) {
        var u = await login(authMod, auth);
        if (u && u !== 'skip') await onSignedIn(u);
      }
      return;
    }
    badge('pend');
    await Promise.all(KEYS.map(pull));
    flush();
    if (typeof window.__malazReloadAll === 'function') window.__malazReloadAll();
    badge(dirty() ? 'pend' : 'ok');
    if (window.gToast) window.gToast('تمت المزامنة مع Firebase ✓');
  };

  window.fbSignOut = async function () {
    if (window.closeMenu) window.closeMenu();
    if (!authMod || !auth) return;
    if (!confirm('تسجيل الخروج من الحساب السحابي؟\n(البيانات المحلية ستبقى محفوظة على الجهاز)')) return;
    if (unsubSnap) { try { unsubSnap(); } catch (e) {} unsubSnap = null; }
    await authMod.signOut(auth);
    currentUser = null;
    ready = false;
    badge('local');
    updateDrawerAccount();
    if (window.gToast) window.gToast('تم تسجيل الخروج');
  };

  window.fbOpenSetup = function () {
    if (window.closeMenu) window.closeMenu();
    showSetupModal();
  };

  window.addEventListener('online', flush);
  setInterval(flush, 30000);

  async function boot() {
    wireBadge();
    updateDrawerAccount();

    if (!isConfigured()) {
      badge('local');
      startApp();
      return;
    }

    try {
      var m = await tmo(Promise.all([
        import(BASE + 'firebase-app.js'),
        import(BASE + 'firebase-firestore.js'),
        import(BASE + 'firebase-auth.js')
      ]), 12000);

      var app = m[0].initializeApp(FB_CONFIG);
      fs = m[1];
      authMod = m[2];
      fdb = fs.getFirestore(app);
      auth = authMod.getAuth(app);

      var user = await tmo(new Promise(function (res) {
        var un = authMod.onAuthStateChanged(auth, function (u) { un(); res(u); });
      }), 8000).catch(function () { return null; });

      if (!user) user = await login(authMod, auth);
      if (user === 'skip' || !user) {
        badge('local');
        updateDrawerAccount();
        startApp();
        return;
      }

      await onSignedIn(user);
    } catch (e) {
      console.warn('Firebase boot error', e);
      badge('err');
      updateDrawerAccount();
      startApp();
    }
  }

  /* ===== دعم تثبيت التطبيق (PWA Install Prompt) ===== */
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    var btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = '';
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    var btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = 'none';
    if (window.gToast) window.gToast('تم تثبيت التطبيق بنجاح ✓');
  });
  window.pwaInstall = async function () {
    if (window.closeMenu) window.closeMenu();
    if (!deferredPrompt) {
      if (window.gToast) window.gToast('للتثبيت: من قائمة المتصفح اختر "إضافة إلى الشاشة الرئيسية"', 3500);
      return;
    }
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (e) {}
    deferredPrompt = null;
    var btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = 'none';
  };

  /* ===== تسجيل Service Worker للعمل كـ App وأوفلاين ===== */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function (err) {
        console.warn('SW register failed', err);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
