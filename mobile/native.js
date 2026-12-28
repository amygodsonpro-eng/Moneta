// MONETA Android — pont natif. Ce fichier n'est chargé que dans l'application Android.
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

(function () {
  if (!Capacitor.isNativePlatform()) return;
  var g = window;

  var TXT_DENIED = "Autorise les notifications pour MONETA dans les réglages Android pour activer les rappels.";
  var TXT_ACTIVE = "Les rappels arrivent même quand MONETA est fermée.";
  var TXT_PIN_ONLY = "PIN uniquement";
  try {
    if (typeof I18N === 'object' && I18N) {
      I18N.en = I18N.en || {}; I18N.es = I18N.es || {};
      I18N.en[TXT_DENIED] = "Allow notifications for MONETA in Android settings to enable reminders.";
      I18N.es[TXT_DENIED] = "Permite las notificaciones para MONETA en los ajustes de Android para activar los recordatorios.";
      I18N.en[TXT_ACTIVE] = "Reminders arrive even when MONETA is closed.";
      I18N.es[TXT_ACTIVE] = "Los recordatorios llegan aunque MONETA esté cerrada.";
      I18N.en[TXT_PIN_ONLY] = "PIN only";
      I18N.es[TXT_PIN_ONLY] = "Solo PIN";
    }
  } catch (e) {}

  function tr(s) {
    try {
      var l = g.lang ? g.lang() : 'fr';
      if (l && l !== 'fr' && I18N[l] && I18N[l][s]) return I18N[l][s];
    } catch (e) {}
    return s;
  }

  // Apparence : masquer les réglages propres à iOS (Face ID)
  function hideFaceUI() {
    var fs = document.getElementById('faceStatus');
    if (fs) { var split = fs.closest('.split'); if (split) split.style.display = 'none'; }
    var ft = document.getElementById('faceToggle');
    if (ft && ft.parentElement) ft.parentElement.style.display = 'none';
    var fb = document.getElementById('faceUnlockBtn');
    if (fb) fb.style.display = 'none';
    var subs = document.querySelectorAll('.settings-summary .sg-sub');
    for (var i = 0; i < subs.length; i++) {
      if (subs[i].textContent.indexOf('Face ID') >= 0 && subs[i].textContent.indexOf('PIN') >= 0) subs[i].textContent = tr(TXT_PIN_ONLY);
    }
  }
  hideFaceUI();

  try { var ps = StatusBar.setStyle({ style: Style.Dark }); if (ps && ps.catch) ps.catch(function () {}); } catch (e) {}
  try { var pb = StatusBar.setBackgroundColor({ color: '#000000' }); if (pb && pb.catch) pb.catch(function () {}); } catch (e) {}
  try { setTimeout(function () { var q = SplashScreen.hide(); if (q && q.catch) q.catch(function () {}); }, 200); } catch (e) {}

  // Exports JSON et CSV : écrire dans le cache puis ouvrir le partage Android
  g.downloadBlob = function (blob, name) {
    return (async function () {
      try {
        var text = await blob.text();
        var res = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: 'utf8', recursive: true });
        await Share.share({ title: name, dialogTitle: name, files: [res.uri] });
      } catch (e) {
        console.warn('MONETA export', e);
        try { alert('Export impossible : ' + (e && e.message ? e.message : e)); } catch (_) {}
      }
    })();
  };

  // Rappels : notifications locales Android à la place de l'API web
  var permState = 'default';
  function mapPerm(d) { return d === 'granted' ? 'granted' : (d === 'denied' ? 'denied' : 'default'); }
  g.reminderPermission = function () { return permState; };

  var origUpdateReminderUI = g.updateReminderUI;
  g.updateReminderUI = function () {
    try { origUpdateReminderUI(); } catch (e) { return; }
    var note = document.getElementById('reminderNote');
    if (!note) return;
    var cfg = g.reminderCfg ? g.reminderCfg() : null;
    if (permState === 'denied') note.textContent = tr(TXT_DENIED);
    else if (permState === 'granted' && cfg && cfg.enabled) note.textContent = tr(TXT_ACTIVE);
  };

  g.toggleReminders = async function () {
    var cfg = g.reminderCfg();
    if (cfg.enabled) { cfg.enabled = false; await g.persist(true); g.updateReminderUI(); return; }
    var st;
    try { st = await LocalNotifications.checkPermissions(); } catch (e) { st = { display: 'denied' }; }
    if (st.display === 'prompt' || st.display === 'prompt-with-rationale') {
      try { st = await LocalNotifications.requestPermissions(); } catch (e) { st = { display: 'denied' }; }
    }
    permState = mapPerm(st.display);
    if (permState !== 'granted') { alert(tr(TXT_DENIED)); g.updateReminderUI(); return; }
    cfg.enabled = true; cfg.lastKey = null;
    await g.persist(true); g.updateReminderUI(); g.checkReminders(false);
  };

  g.sendReminderNotification = function (items) {
    if (permState !== 'granted') return false;
    var overdue = items.some(function (i) { return i.days < 0; });
    var title = g.reminderText(overdue ? 'MONETA — Échéances à traiter' : 'MONETA — Échéances proches');
    var body = items.slice(0, 4).map(function (i) { return '• ' + i.title + ' — ' + i.amount + ' · ' + g.reminderText(g.dueWhenLabel(i.days)) + ' (' + i.dateLabel + ')'; }).join('\n') + (items.length > 4 ? '\n+' + (items.length - 4) + ' …' : '');
    try {
      var r = LocalNotifications.schedule({ notifications: [{ id: 1001, title: title, body: body, largeBody: body, summaryText: 'MONETA', schedule: { at: new Date(Date.now() + 400) } }] });
      if (r && r.catch) r.catch(function (e) { console.warn('MONETA rappel', e); });
      return true;
    } catch (e) { console.warn('MONETA rappel', e); return false; }
  };

  LocalNotifications.checkPermissions().then(function (r) {
    permState = mapPerm(r.display);
    try { g.updateReminderUI(); } catch (e) {}
  }).catch(function () {});

  // Bouton retour Android
  App.addListener('backButton', function () {
    try {
      var lock = document.getElementById('lockscreen');
      if (lock && lock.classList.contains('open')) { App.minimizeApp(); return; }
      var m = document.getElementById('modal');
      if (m && m.classList.contains('open')) { g.closeForm(); return; }
      var a = document.getElementById('activityDateModal');
      if (a && a.classList.contains('open')) { g.closeActivityDatePicker(); return; }
      var d = document.getElementById('accountDetailModal');
      if (d && d.classList.contains('open')) { g.closeAccountDetail(); return; }
      var r = document.getElementById('printReport');
      if (r && r.classList.contains('open')) { g.closeAnalyticsReport(); return; }
      var v = document.querySelector('.view.active');
      if (v && v.id !== 'home') { g.showView('home'); return; }
      App.minimizeApp();
    } catch (e) { try { App.minimizeApp(); } catch (_) {} }
  });
})();
