import { length } from 'stringz';

import { replaceMentions, replaceUrls } from './url_regex';

const urlPlaceholderChars = 23;
const maxLabeledLinkUrlChars = 4096;
const labeledLinkRegex =
  /\[([^\][\r\n]+)\]\((https?:\/\/[^\s<>()\\]+(?:\([^\s<>()\\]*\)[^\s<>()\\]*)*)\)/giu;

function countableLabeledLinks(inputText: string) {
  return inputText.replace(
    labeledLinkRegex,
    (match: string, label: string, url: string) => {
      if (Array.from(url).length > maxLabeledLinkUrlChars) {
        return 'x'.repeat(length(match));
      }

      try {
        const parsedUrl = new URL(url);
        if (!parsedUrl.hostname || !label.trim()) {
          return match;
        }

        return 'x'.repeat(Math.max(length(label), urlPlaceholderChars));
      } catch {
        return match;
      }
    },
  );
}

// Mentions first, URLs second. uts58 will pull a partial URL out of
// some IDN hosts when the leading '@' tells it the start isn't a URL;
// matching mentions first means the legitimate '@user@host' span gets
// claimed before the URL extractor sees what's left.
export function countableText(inputText: string) {
  return replaceUrls(
    replaceMentions(
      countableLabeledLinks(inputText),
      (m: { username: string }) => `@${m.username}`,
    ),
    'x'.repeat(urlPlaceholderChars),
  );
}
