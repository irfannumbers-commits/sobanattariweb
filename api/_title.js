// Shared by the two YouTube functions (a file that starts with "_" is not an address of its own on Vercel).
// "10 Tips | Soban Attari Shorts | Study Plan | More #shorts" -> { title: "10 Tips | Study Plan", rest: ["More"] }
// Every video on the site is by Soban Attari, so his name, the channel and the hashtags only make the titles long.
const FILLER = '(?:by|with|new|latest|islamic|official|full|complete|short|shorts|reels?|clips?|video|bayan|juma+h?|jumma|khutbah?|speech(?:es)?|motivation(?:al)?|relationship|status|whatsapp|podcast|season|s\\d+|ep(?:isode)?|special|live|promo|upcoming|best|tips|parenting|informational|life|of|the|in|\\d+|#|\\W)*';
const NAME = 'sobaa?n\\s*att?a?ri';
const ONLY_NAME = new RegExp('^' + FILLER + '(?:' + NAME + ')' + FILLER + '$', 'i');
const NAME_AFTER_DASH = new RegExp('\\s*\\s[-–—:]+\\s*' + NAME + '(?![’\'])[^-–—|]*(?=$|\\s[-–—]\\s)', 'gi');
const BY_NAME = new RegExp('\\s+by\\s+' + NAME + '\\s*(?:20\\d\\d)?\\s*$', 'i');

module.exports = function tidy(raw) {
  const whole = String(raw || '').trim();
  const parts = whole.replace(/#[\p{L}\p{N}_]+/gu, ' ').split(/\s*[|┇│]+\s*/).map(function (p) {
    return ONLY_NAME.test(p) ? '' : p.replace(NAME_AFTER_DASH, '').replace(BY_NAME, '').replace(/\s+/g, ' ').replace(/^[\s\-–—:]+|[\s\-–—:]+$/g, '');
  }).filter(function (p) { return /[\p{L}\p{N}]/u.test(p); });
  // Only hashtags left ("Pakistan #independenceday"): then they are the title
  if (parts.join('').length < 10 && whole.indexOf('#') !== -1) return { title: whole.replace(/#(?:sobanattari|shorts)\w*/gi, '').replace(/#/g, '').replace(/\s+/g, ' ').trim() || whole, rest: [] };
  if (parts.join('').length < 4) return { title: whole, rest: [] };
  return { title: parts.slice(0, 2).join(' | '), rest: parts.slice(2) };
};
