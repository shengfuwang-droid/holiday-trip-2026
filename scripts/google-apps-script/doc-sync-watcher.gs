/**
 * Wang Family Trip 2026 — 24/7 Read-Only Master Google Doc Sync Watcher
 *
 * Strictly READ-ONLY backup safety net for Antigravity's built-in cron sentinel.
 * Polls the Master Itinerary Google Doc metadata every 15 minutes via DriveApp
 * and emails the script owner whenever the document's last-updated timestamp advances,
 * prompting a one-word "sync" reply in Antigravity to ingest and publish updates.
 *
 * Security & privacy invariants:
 * - Zero hardcoded Google Doc IDs, personal emails, confirmation codes, or dollar amounts.
 * - Strictly read-only: only reads Drive file metadata (name, URL, last-updated timestamp).
 *   Never edits, writes, shares, or alters any Google Doc or Drive file.
 * - Automatically disables itself and deletes its triggers after 2027-01-03 23:59:59 PT.
 *
 * Zero-config setup (container-bound):
 * 1. Open the Master Itinerary Google Doc -> Extensions -> Apps Script.
 * 2. Paste this entire file into Code.gs and Save.
 * 3. Select "installWatcher" in the top toolbar and click Run.
 * 4. Approve read-only Drive, Doc, and Mail permissions when prompted.
 *
 * Optional standalone fallback:
 * In Project Settings -> Script Properties, add key MASTER_DOC_ID with the Doc ID,
 * then run installWatcher().
 */

const APP_LIVE_URL = 'https://shengfuwang-droid.github.io/holiday-trip-2026/';
const TRIP_END_ISO = '2027-01-03T23:59:59-08:00';
const CHECK_INTERVAL_MINUTES = 15;
const TRIGGER_HANDLER = 'checkMasterDocForSync';
const PACIFIC_TIME_ZONE = 'America/Los_Angeles';

const PROP_LAST_SEEN_UPDATED_ISO = 'LAST_SEEN_UPDATED_ISO';
const PROP_LAST_NOTIFIED_UPDATED_ISO = 'LAST_NOTIFIED_UPDATED_ISO';
const PROP_MASTER_DOC_ID = 'MASTER_DOC_ID';

/**
 * Resolves the target Master Google Doc ID without hardcoding any ID in source.
 * Prefers Script Property MASTER_DOC_ID (standalone fallback), otherwise uses
 * the container-bound active Google Doc.
 *
 * @returns {string} The Google Doc ID.
 */
function resolveTargetDocId() {
  const props = PropertiesService.getScriptProperties();
  const configuredId = props.getProperty(PROP_MASTER_DOC_ID);
  if (configuredId && configuredId.trim().length > 0) {
    return configuredId.trim();
  }

  if (typeof DocumentApp !== 'undefined' && DocumentApp && typeof DocumentApp.getActiveDocument === 'function') {
    const activeDoc = DocumentApp.getActiveDocument();
    if (activeDoc && typeof activeDoc.getId === 'function') {
      const activeId = activeDoc.getId();
      if (activeId && activeId.trim().length > 0) {
        return activeId.trim();
      }
    }
  }

  throw new Error(
    'Unable to resolve Master Google Doc ID. Paste this script inside the Master Google Doc via Extensions -> Apps Script, or set Script Property MASTER_DOC_ID for standalone usage.',
  );
}

/**
 * Idempotently installs the 15-minute read-only sync watcher trigger.
 * Removes any prior watcher triggers and seeds LAST_SEEN_UPDATED_ISO to the
 * document's current timestamp so installation never fires a false-positive email.
 */
function installWatcher() {
  const docId = resolveTargetDocId();
  const file = DriveApp.getFileById(docId);
  const currentUpdatedIso = file.getLastUpdated().toISOString();
  const title = file.getName();
  const recipient = getOwnerRecipientEmail_();

  removeWatcherTriggers_();

  const props = PropertiesService.getScriptProperties();
  props.setProperty(PROP_LAST_SEEN_UPDATED_ISO, currentUpdatedIso);
  props.deleteProperty(PROP_LAST_NOTIFIED_UPDATED_ISO);

  ScriptApp.newTrigger(TRIGGER_HANDLER)
    .timeBased()
    .everyMinutes(CHECK_INTERVAL_MINUTES)
    .create();

  logInfo_(
    [
      'Installed Wang Family Trip 2026 read-only Master Doc sync watcher.',
      'Document: ' + title,
      'Check interval: every ' + CHECK_INTERVAL_MINUTES + ' minutes',
      'Auto-stop date: 2027-01-03 23:59 PT (' + TRIP_END_ISO + ')',
      'Recipient: ' + recipient,
      'Baseline last-updated: ' + currentUpdatedIso,
    ].join('\n'),
  );

  return {
    status: 'INSTALLED',
    docId: docId,
    title: title,
    updatedIso: currentUpdatedIso,
    checkIntervalMinutes: CHECK_INTERVAL_MINUTES,
    autoStopIso: TRIP_END_ISO,
    recipient: recipient,
  };
}

/**
 * Removes all triggers for checkMasterDocForSync and clears watcher timestamp state.
 * Preserves optional standalone MASTER_DOC_ID property if configured.
 */
function uninstallWatcher() {
  const removedTriggerCount = removeWatcherTriggers_();
  const props = PropertiesService.getScriptProperties();
  props.deleteProperty(PROP_LAST_SEEN_UPDATED_ISO);
  props.deleteProperty(PROP_LAST_NOTIFIED_UPDATED_ISO);

  logInfo_(
    'Uninstalled Wang Family Trip 2026 sync watcher (removed ' +
      removedTriggerCount +
      ' trigger(s) and cleared timestamp properties).',
  );

  return {
    status: 'UNINSTALLED',
    removedTriggerCount: removedTriggerCount,
  };
}

/**
 * Time-based trigger handler executed every 15 minutes.
 * Strictly read-only against the Master Google Doc and Drive file.
 */
function checkMasterDocForSync() {
  if (Date.now() > Date.parse(TRIP_END_ISO)) {
    uninstallWatcher();
    const recipient = getOwnerRecipientEmail_();
    MailApp.sendEmail({
      to: recipient,
      subject: '[Wang Family Trip 2026] Sync Watcher Disabled (Trip Completed)',
      body: [
        'Holiday Trip 2026 sync watcher automatically disabled after Jan 3, 2027.',
        '',
        'All recurring checkMasterDocForSync triggers have been removed.',
        'Live Web App: ' + APP_LIVE_URL,
      ].join('\n'),
    });
    return { status: 'STOPPED_TRIP_COMPLETED' };
  }

  const docId = resolveTargetDocId();
  const file = DriveApp.getFileById(docId);
  const updatedDate = file.getLastUpdated();
  const updatedIso = updatedDate.toISOString();
  const title = file.getName();
  const docUrl = file.getUrl();

  const props = PropertiesService.getScriptProperties();
  const lastSeenIso = props.getProperty(PROP_LAST_SEEN_UPDATED_ISO);
  const lastNotifiedIso = props.getProperty(PROP_LAST_NOTIFIED_UPDATED_ISO);

  if (!lastSeenIso) {
    props.setProperty(PROP_LAST_SEEN_UPDATED_ISO, updatedIso);
    return { status: 'UNCHANGED', updatedIso: updatedIso };
  }

  if (updatedIso === lastSeenIso) {
    return { status: 'UNCHANGED', updatedIso: updatedIso };
  }

  if (updatedIso === lastNotifiedIso) {
    props.setProperty(PROP_LAST_SEEN_UPDATED_ISO, updatedIso);
    return { status: 'UNCHANGED', updatedIso: updatedIso };
  }

  const pacificTimestamp = Utilities.formatDate(
    updatedDate,
    PACIFIC_TIME_ZONE,
    'yyyy-MM-dd HH:mm:ss z',
  );
  const recipient = getOwnerRecipientEmail_();

  MailApp.sendEmail({
    to: recipient,
    subject: '[Wang Family Trip 2026] Base Doc Updated — Reply "sync" to Publish',
    body: buildUpdateEmailBody_(title, pacificTimestamp, docUrl),
  });

  props.setProperty(PROP_LAST_SEEN_UPDATED_ISO, updatedIso);
  props.setProperty(PROP_LAST_NOTIFIED_UPDATED_ISO, updatedIso);

  return { status: 'NOTIFIED', updatedIso: updatedIso };
}

/**
 * Optional manual helper to verify email delivery at any time without changing
 * the stored LAST_SEEN_UPDATED_ISO or LAST_NOTIFIED_UPDATED_ISO watermarks.
 */
function testSendNotification() {
  const docId = resolveTargetDocId();
  const file = DriveApp.getFileById(docId);
  const updatedDate = file.getLastUpdated();
  const updatedIso = updatedDate.toISOString();
  const title = file.getName();
  const docUrl = file.getUrl();
  const pacificTimestamp = Utilities.formatDate(
    updatedDate,
    PACIFIC_TIME_ZONE,
    'yyyy-MM-dd HH:mm:ss z',
  );
  const recipient = getOwnerRecipientEmail_();

  MailApp.sendEmail({
    to: recipient,
    subject: '[TEST] [Wang Family Trip 2026] Base Doc Updated — Reply "sync" to Publish',
    body:
      '[Manual Test Notification — Watcher watermarks unchanged]\n\n' +
      buildUpdateEmailBody_(title, pacificTimestamp, docUrl),
  });

  logInfo_('Sent test watcher notification email to ' + recipient + '.');
  return {
    status: 'TEST_SENT',
    recipient: recipient,
    updatedIso: updatedIso,
  };
}

/**
 * Builds the notification email body with document details and Antigravity sync instructions.
 *
 * @param {string} title
 * @param {string} pacificTimestamp
 * @param {string} docUrl
 * @returns {string}
 */
function buildUpdateEmailBody_(title, pacificTimestamp, docUrl) {
  return [
    'Document: ' + title,
    'Updated (PT): ' + pacificTimestamp,
    'Google Doc: ' + docUrl,
    'Live Web App: ' + APP_LIVE_URL,
    '',
    'Open your Antigravity Holiday Trip 2026 chat and reply "sync" to ingest changes and publish to GitHub Pages & Google Drive.',
  ].join('\n');
}

/**
 * Deletes all project triggers pointing to TRIGGER_HANDLER.
 *
 * @returns {number} Number of deleted triggers.
 */
function removeWatcherTriggers_() {
  const triggers = ScriptApp.getProjectTriggers();
  let removed = 0;
  for (let i = 0; i < triggers.length; i += 1) {
    const trigger = triggers[i];
    if (trigger && trigger.getHandlerFunction() === TRIGGER_HANDLER) {
      ScriptApp.deleteTrigger(trigger);
      removed += 1;
    }
  }
  return removed;
}

/**
 * Resolves the effective script owner's email address at runtime.
 *
 * @returns {string}
 */
function getOwnerRecipientEmail_() {
  const email = Session.getEffectiveUser().getEmail();
  if (!email || email.trim().length === 0) {
    throw new Error('Unable to resolve effective user email from Session.getEffectiveUser().');
  }
  return email.trim();
}

/**
 * Logs status messages safely in both Apps Script and unit-test environments.
 *
 * @param {string} message
 */
function logInfo_(message) {
  if (typeof Logger !== 'undefined' && Logger && typeof Logger.log === 'function') {
    Logger.log(message);
  } else if (typeof console !== 'undefined' && console && typeof console.log === 'function') {
    console.log(message);
  }
}
