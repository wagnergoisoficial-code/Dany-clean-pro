/**
 * The number customers text.
 *
 * Calls and texts now share one number, (218) 357-5938. Calls go to the voice
 * agent; texts are answered by Dany from the calculator app ("Conversas SMS"),
 * which reads this number's messages from Twilio. Every SMS link on the site
 * takes its number from here, so changing it here changes it everywhere.
 */
export const SMS_NUMBER = '+12183575938';
export const SMS_NUMBER_DISPLAY = '+1 (218) 357-5938';

/** An sms: link with the opening message already typed. */
export function smsHref(body = 'Hi, I would like a cleaning quote.'): string {
  // iOS reads the body after "&", everyone else after "?".
  const isIOS = typeof window !== 'undefined' && (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
  return `sms:${SMS_NUMBER}${isIOS ? '&' : '?'}body=${encodeURIComponent(body)}`;
}
