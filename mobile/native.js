// MONETA Android — pont natif (empreinte, notifications, partage, retour)
import { Capacitor, registerPlugin } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

const MonetaBiometric = registerPlugin('MonetaBiometric');

(function () {
  if (!Capacitor.isNativePlatform()) return;
  var g = window;
  function $(id) { return document.getElementById(id); }

  // ---- Textes propres a Android (FR + traductions EN/ES) ----
  var TR_EN = {
    "Déverrouillage par empreinte": "Fingerprint unlock",
    "L’empreinte digitale de ce téléphone s’active à l’ouverture. Le PIN reste toujours disponible en secours.": "This phone’s fingerprint is used when the app opens. The PIN always remains available as backup.",
    "PIN et déverrouillage par empreinte": "PIN and fingerprint unlock",
    "Activer l’empreinte": "Enable fingerprint",
    "Désactiver l’empreinte": "Disable fingerprint",
    "Déverrouiller avec l’empreinte": "Unlock with fingerprint",
    "Configure d’abord un PIN : il reste le moyen de secours si l’empreinte échoue.": "Set a PIN first: it remains the backup if the fingerprint fails.",
    "L’empreinte n’est pas disponible sur ce téléphone. Configure une empreinte dans les réglages Android.": "Fingerprint is not available on this phone. Set up a fingerprint in Android settings.",
    "Empreinte activée. Le PIN reste actif en secours.": "Fingerprint enabled. The PIN remains active as backup.",
    "Empreinte désactivée. Le PIN reste actif.": "Fingerprint disabled. The PIN stays active.",
    "Désactiver le déverrouillage par empreinte ? Ton PIN restera actif.": "Disable fingerprint unlock? Your PIN will stay active.",
    "Empreinte annulée. Touchez le champ pour saisir ton PIN.": "Fingerprint cancelled. Tap the field to enter your PIN.",
    "Empreinte non reconnue. Utilise ton PIN.": "Fingerprint not recognised. Use your PIN.",
    "Touche le capteur d’empreinte": "Touch the fingerprint sensor",
    "Autorise les notifications pour MONETA dans les réglages Android pour activer les rappels.": "Allow notifications for MONETA in Android settings to enable reminders.",
    "Les rappels arrivent même quand MONETA est fermée.": "Reminders arrive even when MONETA is closed."
  };
  var TR_ES = {
    "Déverrouillage par empreinte": "Desbloqueo con huella",
    "L’empreinte digitale de ce téléphone s’active à l’ouverture. Le PIN reste toujours disponible en secours.": "La huella digital de este teléfono se usa al abrir. El PIN siempre queda disponible como respaldo.",
    "PIN et déverrouillage par empreinte": "PIN y desbloqueo con huella",
    "Activer l’empreinte": "Activar la huella",
    "Désactiver l’empreinte": "Desactivar la huella",
    "Déverrouiller avec l’empreinte": "Desbloquear con huella",
    "Configure d’abord un PIN : il reste le moyen de secours si l’empreinte échoue.": "Configura primero un PIN: seguirá siendo el respaldo si la huella falla.",
    "L’empreinte n’est pas disponible sur ce téléphone. Configure une empreinte dans les réglages Android.": "La huella no está disponible en este teléfono. Configura una huella en los ajustes de Android.",
    "Empreinte activée. Le PIN reste actif en secours.": "Huella activada. El PIN sigue activo como respaldo.",
    "Empreinte désactivée. Le PIN reste actif.": "Huella desactivada. El PIN sigue activo.",
    "Désactiver le déverrouillage par empreinte ? Ton PIN restera actif.": "¿Desactivar el desbloqueo con huella? Tu PIN seguirá activo.",
    "Empreinte annulée. Touchez le champ pour saisir ton PIN.": "Huella cancelada. Toca el campo para escribir tu PIN.",
    "Empreinte non reconnue. Utilise ton PIN.": "Huella no reconocida. Usa tu PIN.",
    "Touche le capteur d’empreinte": "Toca el sensor de huella",
    "Autorise les notifications pour MONETA dans les réglages Android pour activer les rappels.": "Permite las notificaciones para MONETA en los ajustes de Android para activar los recordatorios.",
    "Les rappels arrivent même quand MONETA est fermée.": "Los recordatorios llegan aunque MONETA esté cerrada."
  };
  try {
    if (typeof I18N === 'object' && I18N) {
      I18N.en = I18N.en || {}; I18N.es = I18N.es || {};
      Object.keys(TR_EN).forEach(function (k) { I18N.en[k] = TR_EN[k]; });
      Object.keys(TR_ES).forEach(function (k) { I18N.es[k] = TR_ES[k]; });
    }
  } catch (e) {}

  function tr(s) {
    try {
      var l = g.lang ? g.lang() : 'fr';
      if (l && l !== 'fr' && I18N[l] && I18N[l][s]) return I18N[l][s];
    } catch (e) {}
    return s;
  }

  // ---- Empreinte digitale ----
  var T_TITLE = "Déverrouillage par empreinte";
  var T_DESC = "L’empreinte digitale de ce téléphone s’active à l’ouverture. Le PIN reste toujours disponible en secours.";
  var T_SUB = "PIN et déverrouillage par empreinte";
  var T_ENABLE = "Activer l’empreinte";
  var T_DISABLE = "Désactiver l’empreinte";
  var T_UNLOCK = "Déverrouiller avec l’empreinte";
  var T_NEEDPIN = "Configure d’abord un PIN : il reste le moyen de secours si l’empreinte échoue.";
  var T_UNAVAIL = "L’empreinte n’est pas disponible sur ce téléphone. Configure une empreinte dans les réglages Android.";
  var T_ACTIVATED = "Empreinte activée. Le PIN reste actif en secours.";
  var T_DEACTIVATED = "Empreinte désactivée. Le PIN reste actif.";
  var T_CONFIRM_OFF = "Désactiver le déverrouillage par empreinte ? Ton PIN restera actif.";
  var T_CANCELLED = "Empreinte annulée. Touchez le champ pour saisir ton PIN.";
  var T_FAILED = "Empreinte non reconnue. Utilise ton PIN.";
  var T_PROMPT = "Touche le capteur d’empreinte";
  var T_DENIED = "Autorise les notifications pour MONETA dans les réglages Android pour activer les rappels.";
  var T_REM_ACTIVE = "Les rappels arrivent même quand MONETA est fermée.";

  function bioOn() { try { return !!(typeof state === 'object' && state && state.settings && state.settings.fingerprintUnlock); } catch (e) { return false; } }

  function bioAvailable() {
    return new Promise(function (resolve) {
      try {
        MonetaBiometric.isAvailable().then(function (r) { resolve(!!(r && r.available)); }).catch(function () { resolve(false); });
      } catch (e) { resolve(false); }
    });
  }

  function relabelFaceUI() {
    try {
      var fs = $( 'faceStatus' );
      if (fs) {
        var split = fs.closest ? fs.closest('.split') : (fs.parentNode && fs.parentNode.classList && fs.parentNode.classList.contains('split') ? fs.parentNode : null);
        if (split && split.classList && split.classList.contains('split')) {
          var ti = split.querySelector('.item-title'); if (ti) ti.textContent = tr(T_TITLE);
          var de = split.querySelector('.small'); if (de) de.textContent = tr(T_DESC);
        }
      }
      var subs = document.querySelectorAll('.settings-summary .sg-sub');
      for (var i = 0; i < subs.length; i++) {
        var tx = subs[i].textContent || '';
        if (tx.indexOf('Face ID') >= 0 || tx.indexOf('empreinte') >= 0 || tx.indexOf('fingerprint') >= 0 || tx.indexOf('huella') >= 0) subs[i].textContent = tr(T_SUB);
      }
      var fb = $('faceUnlockBtn'); if (fb) fb.textContent = tr(T_UNLOCK);
    } catch (e) {}
  }

  g.faceConfigured = function () { return bioOn(); };

  g.updateFaceUI = function () {
    try {
      var on = bioOn();
      var st = $('faceStatus'); if (st) st.textContent = on ? 'Activé' : 'Désactivé';
      var ft = $('faceToggle'); if (ft) ft.textContent = on ? tr(T_DISABLE) : tr(T_ENABLE);
      var fb = $('faceUnlockBtn'); if (fb) fb.classList.toggle('hidden', !on);
      relabelFaceUI();
    } catch (e) { console.warn('MONETA face UI', e); }
  };

  g.toggleFace = async function () {
    try {
      if (bioOn()) {
        if (!confirm(tr(T_CONFIRM_OFF))) return;
        state.settings.fingerprintUnlock = false;
        await persist();
        g.updateFaceUI();
        alert(tr(T_DEACTIVATED));
        return;
      }
      if (!state.settings.pinHash) { alert(tr(T_NEEDPIN)); return; }
      var ok = await bioAvailable();
      if (!ok) { alert(tr(T_UNAVAIL)); return; }
      try {
        await MonetaBiometric.authenticate({ title: 'MONETA', subtitle: '', description: tr(T_PROMPT), cancel: tr('Annuler') });
      } catch (e) { return; }
      state.settings.fingerprintUnlock = true;
      await persist();
      g.updateFaceUI();
      alert(tr(T_ACTIVATED));
    } catch (e) { console.warn('MONETA toggleFace', e); }
  };

  g.unlockWithFace = async function (auto) {
    try {
      if (!bioOn() || faceBusy) return;
      var err = $('unlockError');
      if (!auto) { if (err) err.textContent = ''; if (g.disarmPinInput) g.disarmPinInput(); }
      faceBusy = true;
      try {
        var ok = await bioAvailable();
        if (!ok) { if (err) err.textContent = tr(T_UNAVAIL); return; }
        await MonetaBiometric.authenticate({ title: 'MONETA', subtitle: '', description: tr(T_PROMPT), cancel: tr('Annuler') });
        g.lockClose();
      } catch (e) {
        if (err) err.textContent = auto ? tr(T_CANCELLED) : tr(T_FAILED);
      } finally {
        faceBusy = false;
        if (auto) faceAutoDone = true;
      }
    } catch (e) { console.warn('MONETA unlockWithFace', e); }
  };

  // ---- Interface ----
  try { var ps = StatusBar.setStyle({ style: Style.Dark }); if (ps && ps.catch) ps.catch(function () {}); } catch (e) {}
  try { var pb = StatusBar.setBackgroundColor({ color: '#000000' }); if (pb && pb.catch) pb.catch(function () {}); } catch (e) {}
  try { setTimeout(function () { var q = SplashScreen.hide(); if (q && q.catch) q.catch(function () {}); }, 200); } catch (e) {}

  try { relabelFaceUI(); } catch (e) {}
  try { g.updateFaceUI(); } catch (e) {}
  setTimeout(function () { try { relabelFaceUI(); g.updateFaceUI(); } catch (e) {} }, 500);
  setTimeout(function () { try { relabelFaceUI(); g.updateFaceUI(); } catch (e) {} }, 1800);

  // ---- Exports JSON et CSV : ecrire dans le cache puis ouvrir le partage Android ----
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

  // ---- Rappels : notifications locales Android ----
  var permState = 'default';
  function mapPerm(d) { return d === 'granted' ? 'granted' : (d === 'denied' ? 'denied' : 'default'); }
  g.reminderPermission = function () { return permState; };

  var origUpdateReminderUI = g.updateReminderUI;
  g.updateReminderUI = function () {
    try { origUpdateReminderUI(); } catch (e) { return; }
    try {
      var note = $('reminderNote');
      if (!note) return;
      var cfg = g.reminderCfg ? g.reminderCfg() : null;
      if (permState === 'denied') note.textContent = tr(T_DENIED);
      else if (permState === 'granted' && cfg && cfg.enabled) note.textContent = tr(T_REM_ACTIVE);
    } catch (e) {}
  };

  g.toggleReminders = async function () {
    try {
      var cfg = g.reminderCfg();
      if (cfg.enabled) { cfg.enabled = false; await persist(true); g.updateReminderUI(); return; }
      var st;
      try { st = await LocalNotifications.checkPermissions(); } catch (e) { st = { display: 'denied' }; }
      if (st.display === 'prompt' || st.display === 'prompt-with-rationale') {
        try { st = await LocalNotifications.requestPermissions(); } catch (e) { st = { display: 'denied' }; }
      }
      permState = mapPerm(st.display);
      if (permState !== 'granted') { alert(tr(T_DENIED)); g.updateReminderUI(); return; }
      cfg.enabled = true; cfg.lastKey = null;
      await persist(true); g.updateReminderUI(); g.checkReminders(false);
    } catch (e) { console.warn('MONETA toggleReminders', e); }
  };

  g.sendReminderNotification = function (items) {
    if (permState !== 'granted') return false;
    try {
      var overdue = items.some(function (i) { return i.days < 0; });
      var title = g.reminderText(overdue ? 'MONETA — Échéances à traiter' : 'MONETA — Échéances proches');
      var body = items.slice(0, 4).map(function (i) { return '• ' + i.title + ' — ' + i.amount + ' · ' + g.reminderText(g.dueWhenLabel(i.days)) + ' (' + i.dateLabel + ')'; }).join('\n') + (items.length > 4 ? '\n+' + (items.length - 4) + ' …' : '');
      var r = LocalNotifications.schedule({ notifications: [{ id: 1001, title: title, body: body, largeBody: body, summaryText: 'MONETA', schedule: { at: new Date(Date.now() + 400) } }] });
      if (r && r.catch) r.catch(function (e) { console.warn('MONETA rappel', e); });
      return true;
    } catch (e) { console.warn('MONETA rappel', e); return false; }
  };

  try {
    LocalNotifications.checkPermissions().then(function (r) {
      permState = mapPerm(r.display);
      try { g.updateReminderUI(); } catch (e) {}
    }).catch(function () {});
  } catch (e) {}

  // ---- Bouton retour Android ----
  try {
    App.addListener('backButton', function () {
      try {
        var lock = $('lockscreen');
        if (lock && lock.classList.contains('open')) { App.minimizeApp(); return; }
        var m = $('modal');
        if (m && m.classList.contains('open')) { g.closeForm(); return; }
        var a = $('activityDateModal');
        if (a && a.classList.contains('open')) { g.closeActivityDatePicker(); return; }
        var d = $('accountDetailModal');
        if (d && d.classList.contains('open')) { g.closeAccountDetail(); return; }
        var r = $('printReport');
        if (r && r.classList.contains('open')) { g.closeAnalyticsReport(); return; }
        var v = document.querySelector('.view.active');
        if (v && v.id !== 'home') { g.showView('home'); return; }
        App.minimizeApp();
      } catch (e) { try { App.minimizeApp(); } catch (_) {} }
    });
  } catch (e) {}
})();
