    (() => {
      'use strict';
      // UnslopText v1.4.1
      /*@@DICTIONARIES@@*/
      const LANGUAGE_PACKS = {
        de: PACK_DE,
        es: PACK_ES,
        ru: PACK_RU
      };
      const DEFAULT_SETTINGS = { invisible: true, punctuation: true, markdown: true, buzzwords: true, emojiBullets: false, theme: 'system' };
      const PRESETS = {
        email: { label: 'For Email / Docs', settings: { invisible: true, punctuation: true, markdown: true, buzzwords: true, emojiBullets: false } },
        slack: { label: 'For Slack / Notion', settings: { invisible: true, punctuation: true, markdown: false, buzzwords: true, emojiBullets: true } },
        strict: { label: 'Strict Plain Text', settings: { invisible: true, punctuation: true, markdown: true, buzzwords: true, emojiBullets: true } }
      };
      const EMOJI_BULLET_RE = /^([ \t]*(?:(?:[-*+]|\d+[.)])[ \t]+)?)(?:(?!\u00A9|\u00AE|\u2122)[\p{Extended_Pictographic}\u2600-\u27BF]\uFE0F?[ \t]*)+/gud;
      const settingsKey = 'text-unslop-settings-v1';
      const source = document.getElementById('sourceText');
      const result = document.getElementById('resultContent');
      const empty = document.getElementById('emptyState');
      const copyButton = document.getElementById('copyButton');
      const clearButton = document.getElementById('clearButton');
      const resetEditsButton = document.getElementById('resetEditsButton');
      const toast = document.getElementById('toast');
      const langBadge = document.getElementById('langBadge');
      const suggestionSummary = document.getElementById('suggestionSummary');
      const suggestionTip = document.getElementById('suggestionTip');
      const suggestionPopover = document.getElementById('suggestionPopover');
      const suggestionRhythm = document.getElementById('suggestionRhythm');
      const menu = document.getElementById('synonymMenu');
      const synonymOptions = document.getElementById('synonymOptions');
      const themeButton = document.getElementById('themeButton');
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      let settings = loadSettings();
      let currentText = '';
      let currentMap = [];
      let currentBuzzwords = 0;
      let currentFillers = 0;
      let overrides = [];
      let copyTimer = 0;
      const inputMirror = document.getElementById('inputMirror');
      let toastTimer;
      let updateTimer = 0;
      let renderVersion = 0;
      let menuAnchor;
      const iconTimers = new WeakMap();
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
      const mobileViewport = window.matchMedia('(max-width: 768px)');
      const ICONS = {
        moon: '<path d="M20.5 15.1A8.5 8.5 0 0 1 8.9 3.5 8.5 8.5 0 1 0 20.5 15.1Z"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
        check: '<path d="m5 12 4 4L19 6"/>',
        copy: '<rect x="9" y="9" width="10" height="10" rx="1.5"/><path d="M6 15H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1"/>',
        clipboard: '<rect x="7" y="4" width="10" height="4" rx="1"/><path d="M9 6H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-2M9 12h5M9 16h4"/>',
        trash: '<path d="M5 7h14M10 4h4l1 3M8 7l.7 12h6.6L16 7M10 10v6M14 10v6"/>',
        undo: '<path d="M9 7 4 12l5 5"/><path d="M5 12h8a6 6 0 0 1 6 6"/>'
      };
      const WORD_SEGMENTER = window.Intl?.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'word' }) : null;
      const GRAPHEME_SEGMENTER = window.Intl?.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
      const WORD_BOUNDARY = '\\p{L}\\p{N}\\p{M}_\\u0027\\u2019';
      const LANGUAGE_CODES = ['en', 'de', 'es', 'ru'];
      const LANGUAGE_LABELS = { en: 'EN', de: 'DE', es: 'ES', ru: 'RU' };
      // Keys are lowercased because matches are looked up by their lowercased text.
      const ALL_BUZZWORDS = Object.fromEntries(Object.entries(Object.assign({}, BUZZWORDS, ...LANGUAGE_CODES.map(code => LANGUAGE_PACKS[code]?.buzzwords || {}))).map(([phrase, list]) => [phrase.toLowerCase(), list]));
      const activeDictionary = ALL_BUZZWORDS;
      const PLACEHOLDER_SOURCE = '\\[[A-Z][A-Z ]{1,40}\\]';
      const BUZZWORD_RE = buildBuzzwordRe(ALL_BUZZWORDS);
      const PLACEHOLDER_EXACT_RE = /^\[[A-Z][A-Z ]{1,40}\]$/u;
      function buildBuzzwordRe(dictionary) {
        const pattern = [PLACEHOLDER_SOURCE, ...Object.keys(dictionary).sort((a, b) => b.length - a.length).map(buzzwordSource)].join('|');
        return new RegExp(`(?<![${WORD_BOUNDARY}])(${pattern})(?![${WORD_BOUNDARY}])`, 'giu');
      }
      const DE_HINTS = new Set(['und', 'der', 'die', 'das', 'ist', 'nicht', 'mit', 'werden', 'sich', 'auch', 'für', 'eine', 'dass']);
      const ES_HINTS = new Set(['el', 'los', 'las', 'del', 'para', 'una', 'con', 'por', 'que', 'más', 'cabe']);
      const EN_HINTS = new Set(['the', 'and', 'is', 'of', 'to', 'that', 'with', 'this', 'are', 'for']);
      function matchesPackItem(lower, code) {
        const keys = code === 'en' ? Object.keys(BUZZWORDS) : Object.keys(LANGUAGE_PACKS[code]?.buzzwords || {});
        return keys.some(phrase => lower.includes(phrase.toLocaleLowerCase()));
      }
      function detectLanguages(value) {
        // Returns every language detected in the text, always in EN, DE, ES, RU order.
        const lower = value.toLocaleLowerCase();
        const words = lower.match(/\p{L}+/gu) || [];
        const count = set => words.reduce((total, word) => total + (set.has(word) ? 1 : 0), 0);
        const cyrillic = (value.match(/\p{Script=Cyrillic}/gu) || []).length;
        const latin = (value.match(/\p{Script=Latin}/gu) || []).length;
        const found = {
          en: count(EN_HINTS) >= 2 || matchesPackItem(lower, 'en'),
          de: count(DE_HINTS) >= 2 || matchesPackItem(lower, 'de'),
          es: count(ES_HINTS) >= 2 || matchesPackItem(lower, 'es'),
          ru: cyrillic >= 5 || matchesPackItem(lower, 'ru')
        };
        const detected = LANGUAGE_CODES.filter(code => found[code]);
        return detected.length ? detected : (words.length ? ['en'] : []);
      }
      const INVISIBLE_RE = /[\u00A0\u202F\u2000-\u200A\u205F\u3000\u200B\u200C\u2060\uFEFF\u00AD\u200E\u200F\u202A-\u202E]/gu;
      const SPACE_LIKE_RE = /^[\u00A0\u202F\u2000-\u200A\u205F\u3000]$/u;
      const CURLY_QUOTE_RE = /[\u201C\u201D]/gu;
      const CURLY_APOSTROPHE_RE = /[\u2018\u2019]/gu;
      const EM_DASH_RE = /[^\S\r\n]*\u2014[^\S\r\n]*/gu;
      const HORIZONTAL_SPACE_RE = /[^\S\r\n\t]{2,}/gu;
      const MARKDOWN_PREFIX_RE = /^(\s*)(?:(?:#{1,6}[ \t]+)|(?:[-*+][ \t]+)|(?:\d+[.)][ \t]+)|(?:>[ \t]*))+/gud;
      const IMAGE_RE = /!\[([^\]]*)\]\(([^)]+)\)/gud;
      const LINK_RE = /\[([^\]]+)\]\(([^)]+)\)/gud;
      const AUTO_LINK_RE = /<((?:https?:\/\/|mailto:)[^>]+)>/giud;
      const CODE_RE = /`([^`\n]+)`/gud;
      const STRIKE_RE = /~~(\S(?:.*?\S)?)~~/gud;
      const BOLD_RE = /(\*\*|__)(\S(?:.*?\S)?)\1/gud;
      const ITALIC_RE = /(?<![\p{L}\p{N}_])([*_])(?=\S)(.*?\S)\1(?![\p{L}\p{N}_])/gud;
      const TABLE_OPEN_RE = /^(\s*)\|/gud;
      const TABLE_CLOSE_RE = /\|(?=\s*$)/gu;
      const TABLE_SEPARATOR_RE = /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/u;
      const TABLE_CELL_RE = /[^\S\r\n]*\|[^\S\r\n]*/gu;

      function loadSettings() {
        try {
          const saved = JSON.parse(localStorage.getItem(settingsKey) || '{}');
          const next = { ...DEFAULT_SETTINGS };
          ['invisible', 'punctuation', 'markdown', 'buzzwords', 'emojiBullets'].forEach((key) => { if (typeof saved[key] === 'boolean') next[key] = saved[key]; });
          if (['light', 'dark', 'system'].includes(saved.theme)) next.theme = saved.theme;
          return next;
        } catch (_) { return { ...DEFAULT_SETTINGS }; }
      }
      function saveSettings() { try { localStorage.setItem(settingsKey, JSON.stringify(settings)); } catch (_) { /* Preferences remain usable in memory. */ } }
      function effectiveTheme() { return settings.theme === 'system' ? (systemTheme.matches ? 'dark' : 'light') : settings.theme; }
      function setIcon(button, name) { if (button) button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`; }
      function applyTheme() {
        const dark = effectiveTheme() === 'dark';
        document.documentElement.dataset.theme = dark ? 'dark' : 'light';
        setIcon(themeButton, dark ? 'sun' : 'moon');
        const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
        themeButton.setAttribute('aria-label', label);
        themeButton.title = label;
        themeButton.setAttribute('aria-pressed', String(settings.theme !== 'system' && dark));
        themeMeta?.setAttribute('content', dark ? '#171a18' : '#f8f8f6');
      }
      function wordCount(value) {
        if (!value.trim()) return 0;
        if (WORD_SEGMENTER) {
          let count = 0;
          for (const part of WORD_SEGMENTER.segment(value)) if (part.isWordLike) count += 1;
          return count;
        }
        return (value.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) || []).length;
      }
      function charCount(value) {
        if (!value) return 0;
        if (GRAPHEME_SEGMENTER) { let count = 0; for (const _ of GRAPHEME_SEGMENTER.segment(value)) count += 1; return count; }
        return Array.from(value).length;
      }
      function createSourceMap(value) {
        const map = new Array(value.length);
        for (let index = 0; index < value.length; index += 1) map[index] = index;
        return map;
      }
      function appendMappedRange(output, outputMap, text, map, start, end) {
        output.push(text.slice(start, end));
        for (let index = start; index < end; index += 1) outputMap.push(map[index]);
      }
      function mappedCapture(match, inputMap, group) {
        const text = match[group] || '';
        if (!text) return [];
        const indices = match.indices?.[group];
        if (!indices) return [];
        const mapped = [];
        for (let index = indices[0]; index < indices[1]; index += 1) mapped.push(inputMap[index]);
        return mapped;
      }
      function createInsertedMap(match, inputMap, firstGroup, secondGroup) {
        const anchor = inputMap[match.index] ?? 0;
        const mapped = mappedCapture(match, inputMap, firstGroup);
        mapped.push(anchor, anchor);
        for (const sourceIndex of mappedCapture(match, inputMap, secondGroup)) mapped.push(sourceIndex);
        mapped.push(anchor);
        return mapped;
      }
      function replaceMapped(input, inputMap, regex, replacer) {
        const output = [];
        const outputMap = [];
        let last = 0;
        let changes = 0;
        regex.lastIndex = 0;
        let match = regex.exec(input);
        if (!match) return { text: input, map: inputMap, changes: 0 };
        while (match) {
          appendMappedRange(output, outputMap, input, inputMap, last, match.index);
          const result = replacer(match, inputMap);
          const text = typeof result === 'string' ? result : result.text;
          const map = typeof result === 'string' ? [] : result.map;
          if (text !== match[0]) changes += 1;
          if (map.length === text.length) {
            output.push(text); for (const sourceIndex of map) outputMap.push(sourceIndex);
          } else {
            const anchor = inputMap[match.index] ?? inputMap[Math.max(0, match.index - 1)] ?? 0;
            output.push(text); for (let index = 0; index < text.length; index += 1) outputMap.push(anchor);
          }
          last = match.index + match[0].length;
          if (match[0].length === 0) regex.lastIndex += 1;
          match = regex.exec(input);
        }
        appendMappedRange(output, outputMap, input, inputMap, last, input.length);
        return { text: output.join(''), map: outputMap, changes };
      }
      function combineMapped(first, second) { return { text: second.text, map: second.map, changes: first.changes + second.changes }; }
      function stripInvisibleMapped(value, map) { return replaceMapped(value, map, INVISIBLE_RE, match => SPACE_LIKE_RE.test(match[0]) ? ' ' : ''); }
      function splitInlineCode(value) {
        const parts = [];
        const codeRe = /`[^`\n]+`/gu;
        let last = 0;
        let match = codeRe.exec(value);
        while (match) {
          if (match.index > last) parts.push({ text: value.slice(last, match.index), code: false, start: last });
          parts.push({ text: match[0], code: true, start: match.index });
          last = match.index + match[0].length;
          match = codeRe.exec(value);
        }
        if (last < value.length) parts.push({ text: value.slice(last), code: false, start: last });
        return parts;
      }
      function normalizeSegmentMapped(value, map) {
        let result = { text: value, map, changes: 0 };
        result = combineMapped(result, replaceMapped(result.text, result.map, CURLY_QUOTE_RE, () => '"'));
        result = combineMapped(result, replaceMapped(result.text, result.map, CURLY_APOSTROPHE_RE, () => "'"));
        result = combineMapped(result, replaceMapped(result.text, result.map, EM_DASH_RE, () => ' - '));
        result = combineMapped(result, replaceMapped(result.text, result.map, HORIZONTAL_SPACE_RE, () => ' '));
        return result;
      }
      function normalizeLineMapped(value, map) {
        const indentation = value.match(/^[ \t]*/u)?.[0] || '';
        const indentationMap = map.slice(0, indentation.length);
        const body = value.slice(indentation.length);
        const bodyMap = map.slice(indentation.length);
        const output = [];
        const outputMap = [];
        let changes = 0;
        for (const part of splitInlineCode(body)) {
          const partMap = bodyMap.slice(part.start, part.start + part.text.length);
          const current = part.code ? { text: part.text, map: partMap, changes: 0 } : normalizeSegmentMapped(part.text, partMap);
          output.push(current.text); for (const sourceIndex of current.map) outputMap.push(sourceIndex); changes += current.changes;
        }
        return { text: indentation + output.join(''), map: indentationMap.concat(outputMap), changes };
      }
      function normalizePunctuationMapped(value, map) {
        let inFence = false;
        const output = [];
        const outputMap = [];
        let changes = 0;
        let lineStart = 0;
        for (let index = 0; index <= value.length; index += 1) {
          if (index !== value.length && value[index] !== '\n') continue;
          const line = value.slice(lineStart, index);
          const lineMap = map.slice(lineStart, index);
          if (/^\s*```/u.test(line)) {
            inFence = !inFence; output.push(line); for (const sourceIndex of lineMap) outputMap.push(sourceIndex);
          } else if (inFence) {
            output.push(line); for (const sourceIndex of lineMap) outputMap.push(sourceIndex);
          } else {
            const current = normalizeLineMapped(line, lineMap);
            output.push(current.text); for (const sourceIndex of current.map) outputMap.push(sourceIndex); changes += current.changes;
          }
          if (index < value.length) { output.push('\n'); outputMap.push(map[index]); }
          lineStart = index + 1;
        }
        return { text: output.join(''), map: outputMap, changes };
      }
      function stripMarkdownProseMapped(value, map) {
        let current = { text: value, map, changes: 0 };
        current = combineMapped(current, replaceMapped(current.text, current.map, IMAGE_RE, match => ({ text: `${match[1]} (${match[2]})`, map: createInsertedMap(match, current.map, 1, 2) })));
        current = combineMapped(current, replaceMapped(current.text, current.map, LINK_RE, match => ({ text: `${match[1]} (${match[2]})`, map: createInsertedMap(match, current.map, 1, 2) })));
        current = combineMapped(current, replaceMapped(current.text, current.map, AUTO_LINK_RE, match => ({ text: match[1], map: mappedCapture(match, current.map, 1) })));
        current = combineMapped(current, replaceMapped(current.text, current.map, STRIKE_RE, match => ({ text: match[1], map: mappedCapture(match, current.map, 1) })));
        current = combineMapped(current, replaceMapped(current.text, current.map, BOLD_RE, match => ({ text: match[2], map: mappedCapture(match, current.map, 2) })));
        current = combineMapped(current, replaceMapped(current.text, current.map, ITALIC_RE, match => ({ text: match[2], map: mappedCapture(match, current.map, 2) })));
        return current;
      }
      function stripMarkdownLineMapped(line, lineMap) {
        let current = { text: line, map: lineMap, changes: 0 };
        current = combineMapped(current, replaceMapped(current.text, current.map, MARKDOWN_PREFIX_RE, match => ({ text: match[1], map: mappedCapture(match, current.map, 1) })));
        const output = [];
        const outputMap = [];
        for (const part of splitInlineCode(current.text)) {
          const partMap = current.map.slice(part.start, part.start + part.text.length);
          if (part.code) {
            // Remove only the outer backticks; the code body is kept exactly as written.
            output.push(part.text.slice(1, -1)); for (const sourceIndex of partMap.slice(1, -1)) outputMap.push(sourceIndex);
            current.changes += 1;
          } else {
            const prose = stripMarkdownProseMapped(part.text, partMap);
            output.push(prose.text); for (const sourceIndex of prose.map) outputMap.push(sourceIndex); current.changes += prose.changes;
          }
        }
        current = { text: output.join(''), map: outputMap, changes: current.changes };
        if (TABLE_SEPARATOR_RE.test(current.text)) return { text: '', map: [], changes: current.changes + 1 };
        if (/^\s*\|.*\|\s*$/u.test(current.text)) {
          current = combineMapped(current, replaceMapped(current.text, current.map, TABLE_OPEN_RE, match => ({ text: match[1], map: mappedCapture(match, current.map, 1) })));
          current = combineMapped(current, replaceMapped(current.text, current.map, TABLE_CLOSE_RE, () => ''));
          current = combineMapped(current, replaceMapped(current.text, current.map, TABLE_CELL_RE, () => '\t'));
        }
        return current;
      }
      function stripMarkdownMapped(value, map) {
        let inFence = false;
        const output = [];
        const outputMap = [];
        let changes = 0;
        let lineStart = 0;
        for (let index = 0; index <= value.length; index += 1) {
          if (index !== value.length && value[index] !== '\n') continue;
          const line = value.slice(lineStart, index);
          const lineMap = map.slice(lineStart, index);
          let emitted = null;
          if (/^\s*```/u.test(line)) {
            // Fence lines are outer delimiters: removed when Strip Markdown is on.
            inFence = !inFence; changes += 1;
          } else if (inFence) {
            emitted = { text: line, map: lineMap, changes: 0 };
          } else {
            emitted = stripMarkdownLineMapped(line, lineMap);
          }
          if (emitted) {
            output.push(emitted.text); for (const sourceIndex of emitted.map) outputMap.push(sourceIndex); changes += emitted.changes;
            if (index < value.length) { output.push('\n'); outputMap.push(map[index]); }
          }
          lineStart = index + 1;
        }
        return { text: output.join(''), map: outputMap, changes };
      }
      function stripEmojiBulletsMapped(value, map) {
        // Removes leading AI emoji bullets (🚀 💡 ✅ ⚠️ …) at the start of a line, with trailing spaces.
        // Indentation and an optional list marker are kept; fenced code lines are never changed.
        let inFence = false;
        const output = [];
        const outputMap = [];
        let changes = 0;
        let lineStart = 0;
        for (let index = 0; index <= value.length; index += 1) {
          if (index !== value.length && value[index] !== '\n') continue;
          const line = value.slice(lineStart, index);
          const lineMap = map.slice(lineStart, index);
          let emitted = { text: line, map: lineMap, changes: 0 };
          if (/^\s*```/u.test(line)) inFence = !inFence;
          else if (!inFence) emitted = replaceMapped(line, lineMap, EMOJI_BULLET_RE, match => ({ text: match[1], map: mappedCapture(match, lineMap, 1) }));
          output.push(emitted.text); for (const sourceIndex of emitted.map) outputMap.push(sourceIndex); changes += emitted.changes;
          if (index < value.length) { output.push('\n'); outputMap.push(map[index]); }
          lineStart = index + 1;
        }
        return { text: output.join(''), map: outputMap, changes };
      }
      function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&'); }
      function buzzwordSource(phrase) {
        return phrase.split(/\s+/u).map((part) => escapeRegex(part).replace(/['\u2019]/gu, "['\u2019]")).join('\\s+');
      }
      function escapeHtml(value) { return value.replace(/[&<>"']/gu, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }
      function protectedCodeMask(value) {
        // Source-index mask for fenced code blocks and inline code spans; buzzwords inside them are never suggested.
        const mask = new Uint8Array(value.length);
        let inFence = false;
        let lineStart = 0;
        for (let index = 0; index <= value.length; index += 1) {
          if (index !== value.length && value[index] !== '\n') continue;
          const line = value.slice(lineStart, index);
          if (/^\s*```/u.test(line)) { inFence = !inFence; mask.fill(1, lineStart, index); }
          else if (inFence) mask.fill(1, lineStart, index);
          lineStart = index + 1;
        }
        const codeRe = /`[^`\n]+`/gu;
        let match = codeRe.exec(value);
        while (match) { mask.fill(1, match.index, match.index + match[0].length); match = codeRe.exec(value); }
        return mask;
      }
      function isSafeSuggestion(value, start, end, map, sourceValue, codeMask) {
        const technicalContext = /[A-Za-z0-9_/:@?#&=%+~\-]/u;
        const sourceStart = map[start] ?? start;
        const sourceEnd = (map[end - 1] ?? sourceStart) + 1;
        const markdownTarget = sourceValue?.[sourceStart - 2] === ']' && sourceValue?.[sourceStart - 1] === '(' && sourceValue?.[sourceEnd] === ')';
        const insideCode = Boolean(codeMask && codeMask[sourceStart]);
        return !insideCode && !technicalContext.test(value[start - 1] || '') && !technicalContext.test(value[end] || '') && !markdownTarget;
      }
      function comparableSuggestion(value) {
        return value.replace(/[\u200B\u00AD]/gu, '').replace(/\u00A0/gu, ' ').replace(/[\u2018\u2019]/gu, "'").toLocaleLowerCase();
      }
      function renderBuzzwords(value, map, sourceValue, codeMask) {
        BUZZWORD_RE.lastIndex = 0;
        let html = '';
        let cursor = 0;
        let found = 0;
        let fillerFound = 0;
        const occurrences = new Map();
        value.replace(BUZZWORD_RE, (match, _term, offset) => {
          html += escapeHtml(value.slice(cursor, offset));
          if (!isSafeSuggestion(value, offset, offset + match.length, map, sourceValue, codeMask)) {
            html += escapeHtml(match); cursor = offset + match.length; return match;
          }
          if (match[0] === '[' && !PLACEHOLDER_EXACT_RE.test(match)) { html += escapeHtml(match); cursor = offset + match.length; return match; }
          const word = match.toLowerCase();
          const occurrence = occurrences.get(word) || 0;
          occurrences.set(word, occurrence + 1);
          const sourceStart = map[offset] ?? offset;
          if (isAppliedReplacement(sourceStart)) { html += escapeHtml(match); cursor = offset + match.length; return match; }
          const sourceEnd = (map[offset + match.length - 1] ?? sourceStart + match.length - 1) + 1;
          const kind = isFillerPhrase(word) ? 'filler' : 'cliche';
          html += `<mark class="buzzword ${kind}" tabindex="0" role="button" data-word="${escapeHtml(word)}" data-occurrence="${occurrence}" data-source-start="${sourceStart}" data-source-end="${sourceEnd}">${escapeHtml(match)}</mark>`;
          found += 1; if (isFillerPhrase(word)) fillerFound += 1; cursor = offset + match.length;
          return match;
        });
        html += escapeHtml(value.slice(cursor));
        return { html, found, fillerFound };
      }
      function applyOutputReplacement(start, end, replacement) {
        // Keeps a standalone English article agreeing with the replacement: "an ideal" becomes "a qualified".
        // The article is folded into the same source-anchored span, so all offsets stay in original-text coordinates.
        const before = source.value.slice(Math.max(0, start - 4), start);
        const article = /(?:^|[^\p{L}\p{N}_])an\s+$/iu.exec(before);
        let from = start;
        let text = replacement;
        if (article && !/^[aeiou]/iu.test(replacement)) {
          from = start - article[0].length + article[0].search(/an\s+$/iu);
          text = (source.value[from] === 'A' ? 'A' : 'a') + ' ' + replacement;
        }
        const original = source.value.slice(from, end);
        overrides = overrides.filter((item) => item.start !== from);
        overrides.push({ start: from, end, original, replacement: text });
      }
      function isAppliedReplacement(sourceStart) {
        // An accepted replacement or filler removal is resolved: its inserted text is not matched again.
        return overrides.some((item) => item.start === sourceStart && !item.quiet && item.replacement);
      }
      function applyOverrides(text, map) {
        if (!overrides.length) return { text, map };
        // Guard: only well-formed, in-bounds, non-empty spans whose original text still matches are kept.
        // Spans are sorted by start; any span overlapping an earlier accepted span is skipped so no edit is applied twice.
        const valid = overrides
          .filter((item) => Number.isInteger(item.start) && Number.isInteger(item.end)
            && item.start >= 0 && item.end > item.start && item.end <= source.value.length
            && source.value.slice(item.start, item.end) === item.original)
          .sort((a, b) => a.start - b.start || b.end - a.end);
        const active = [];
        for (const item of valid) {
          const last = active[active.length - 1];
          if (last && item.start < last.end) continue;
          active.push(item);
        }
        overrides = active;
        // A conjunction whose two sides were both removed is hidden too. It is derived here, so reverting either side restores it.
        const edits = active.slice();
        for (let i = 1; i < active.length; i += 1) {
          const before = active[i - 1];
          const after = active[i];
          if ((before.filler || before.quiet) && after.filler && /^(?:and|or|nor|but)[^\S\n]+$/iu.test(source.value.slice(before.end, after.start))) {
            edits.push({ start: before.end, end: after.start, replacement: '' });
          }
        }
        const outputText = [];
        const outputMap = [];
        let index = 0;
        // Set after a sentence-opening filler is removed; the next emitted word takes the capital.
        let capitalize = false;
        const emit = (chunk, sourceIndex, rest) => {
          let out = chunk;
          if (capitalize && chunk) {
            if (/\S/u.test(chunk)) {
              // A joining word stays lowercase: it continues a sentence rather than opening one.
              if (!/^(?:and|or|nor|but)(?!\p{L})/u.test(rest)) out = chunk[0].toLocaleUpperCase() + chunk.slice(1);
              capitalize = false;
            } else if (chunk.includes('\n')) capitalize = false;
          }
          outputText.push(out);
          for (let i = 0; i < out.length; i += 1) outputMap.push(sourceIndex);
        };
        while (index < text.length) {
          const sourceIndex = map[index] ?? index;
          const item = edits.find((entry) => sourceIndex === entry.start);
          if (item) {
            emit(item.replacement, sourceIndex, item.replacement);
            if (item.capitalize) capitalize = true;
            // Always consume at least the current character so the loop can never stall.
            index += 1;
            while (index < text.length && (map[index] ?? index) < item.end) index += 1;
            continue;
          }
          emit(text[index], sourceIndex, text.slice(index, index + 4));
          index += 1;
        }
        return { text: outputText.join(''), map: outputMap };
      }
      function transform(value) {
        let mapped = { text: value, map: createSourceMap(value), changes: 0 };
        if (settings.invisible) mapped = combineMapped(mapped, stripInvisibleMapped(mapped.text, mapped.map));
        if (settings.punctuation) mapped = combineMapped(mapped, normalizePunctuationMapped(mapped.text, mapped.map));
        if (settings.emojiBullets) mapped = combineMapped(mapped, stripEmojiBulletsMapped(mapped.text, mapped.map));
        if (settings.markdown) mapped = combineMapped(mapped, stripMarkdownMapped(mapped.text, mapped.map));
        mapped = applyOverrides(mapped.text, mapped.map);
        currentText = mapped.text;
        currentMap = mapped.map;
        const rendered = settings.buzzwords ? renderBuzzwords(mapped.text, mapped.map, value, protectedCodeMask(value)) : { html: escapeHtml(mapped.text), found: 0, fillerFound: 0 };
        currentBuzzwords = rendered.found;
        currentFillers = rendered.fillerFound;
        return rendered.html;
      }
      function slopLevel(count, words) {
        if (count === 0) return 'clean';
        const density = words > 0 ? (count / words) * 100 : 0;
        if (count >= 4 && density > 4.5) return 'high';
        if (count === 1 || density < 2) return 'low';
        return 'medium';
      }
      function updateSlopBadge(value) {
        const badge = document.getElementById('slopBadge');
        if (wordCount(value) === 0) { badge.hidden = true; return; }
        const words = wordCount(currentText);
        const level = slopLevel(currentBuzzwords, words);
        const labels = { clean: 'Clean', low: 'Slop: Low', medium: 'Slop: Medium', high: 'Slop: High' };
        badge.hidden = false;
        badge.dataset.level = level;
        badge.textContent = labels[level];
      }
      function sentenceRhythm(value) {
        const sentences = value.split(/[.!?]+[\s\n]+|\n+/u).map(s => wordCount(s)).filter(n => n > 0);
        if (sentences.length < 3) return null;
        const mean = sentences.reduce((a, b) => a + b, 0) / sentences.length;
        const variance = sentences.reduce((a, b) => a + (b - mean) ** 2, 0) / sentences.length;
        const cv = mean > 0 ? Math.sqrt(variance) / mean : 0;
        return cv < 0.35 ? 'Even (robotic)' : 'Varied (natural)';
      }
      function updateSuggestionSummary() {
        const clichés = currentBuzzwords - currentFillers;
        const parts = [];
        if (clichés > 0) parts.push(`${clichés} ${clichés === 1 ? 'cliché' : 'clichés'}`);
        if (currentFillers > 0) parts.push(`${currentFillers} ${currentFillers === 1 ? 'filler' : 'fillers'}`);
        const text = parts.length ? parts.join(' · ') : '0 style suggestions';
        suggestionSummary.firstChild.textContent = `${text} `;
        const rhythm = sentenceRhythm(source.value);
        suggestionRhythm.hidden = !rhythm;
        suggestionRhythm.textContent = rhythm ? `Sentence rhythm: ${rhythm}` : '';
        if (!rhythm) setSuggestionTip(false);
        autoCleanButton.hidden = currentBuzzwords === 0;
      }
      function updateStats(value) {
        document.getElementById('sourceWords').textContent = wordCount(value);
        document.getElementById('sourceChars').textContent = charCount(value);
        document.getElementById('resultWords').textContent = wordCount(currentText);
        document.getElementById('resultChars').textContent = charCount(currentText);
        updateSuggestionSummary();
        updateSlopBadge(value);
      }
      function invalidateSuggestions() {
        renderVersion += 1;
        result.setAttribute('aria-busy', 'true');
        closeMenu();
        result.querySelectorAll('.buzzword').forEach(mark => { mark.setAttribute('aria-disabled', 'true'); mark.tabIndex = -1; mark.dataset.renderVersion = 'stale'; });
      }
      function renderInputMirror() {
        const value = source.value;
        const items = overrides.filter((item) => value.slice(item.start, item.end) === item.original).sort((a, b) => a.start - b.start);
        overrides = items;
        let html = ''; let cursor = 0;
        for (const item of items) {
          if (item.quiet) continue;
          html += escapeHtml(value.slice(cursor, item.start));
          const tooltip = escapeHtml(item.filler ? `Deleted filler "${item.original}" (click to revert)` : `Replaced "${item.original}" → "${item.replacement}" (click to revert)`);
          html += `<span class="replaced" tabindex="0" role="button" data-start="${item.start}" title="${tooltip}">${escapeHtml(item.original)}</span>`;
          cursor = item.end;
        }
        html += escapeHtml(value.slice(cursor)) + '\n';
        inputMirror.innerHTML = html;
        syncMirrorScroll();
      }
      function fitEditorHeight() {
        const grid = document.querySelector('.editor-grid');
        grid.style.setProperty('--editor-h', '280px');
        const height = Math.max(280, source.scrollHeight, result.scrollHeight);
        grid.style.setProperty('--editor-h', `${height}px`);
      }
      function syncMirrorScroll() {
        inputMirror.scrollTop = source.scrollTop;
        inputMirror.scrollLeft = source.scrollLeft;
      }
      function revertOverride(start) {
        const before = overrides.length;
        const group = overrides.find((item) => item.start === start)?.group;
        overrides = overrides.filter((item) => item.start !== start && (group === undefined || item.group !== group));
        if (overrides.length !== before) { update(); showToast('Reverted to original wording'); }
      }
      function update() {
        invalidateSuggestions();
        const version = renderVersion;
        const value = source.value;
        renderInputMirror();
        updateInputActions();
        resolveLanguage(value);
        if (!value) {
          currentText = ''; currentMap = []; currentBuzzwords = 0; currentFillers = 0;
          empty.hidden = false; result.hidden = true; copyButton.disabled = true; result.setAttribute('aria-busy', 'false');
          updateStats(''); return;
        }
        result.innerHTML = transform(value);
        result.querySelectorAll('.buzzword').forEach(mark => { mark.dataset.renderVersion = String(version); mark.removeAttribute('aria-disabled'); mark.tabIndex = 0; });
        result.setAttribute('aria-busy', 'false');
        empty.hidden = true; result.hidden = false; copyButton.disabled = !currentText;
        updateStats(value);
        fitEditorHeight();
      }
      function resolveLanguage(value) {
        const codes = value ? detectLanguages(value) : [];
        langBadge.hidden = codes.length === 0;
        langBadge.textContent = codes.map(code => LANGUAGE_LABELS[code]).join(' · ');
      }
      function updateInputActions() {
        clearButton.hidden = !source.value;
        resetEditsButton.hidden = overrides.length === 0;
      }
      function clearInput() {
        window.clearTimeout(updateTimer); updateTimer = 0;
        source.value = ''; overrides = [];
        update(); syncMirrorScroll(); fitEditorHeight(); source.focus();
      }
      function resetEdits() {
        if (!overrides.length) return;
        overrides = []; update(); showToast('Edits reset'); source.focus();
      }
      function scheduleUpdate() {
        invalidateSuggestions();
        window.clearTimeout(updateTimer);
        updateTimer = window.setTimeout(() => { updateTimer = 0; update(); }, 150);
      }
      function flushUpdate() {
        if (!updateTimer) return;
        window.clearTimeout(updateTimer); updateTimer = 0; update();
      }
      function showToast(message) {
        clearTimeout(toastTimer); toast.textContent = message; toast.hidden = false;
        toastTimer = setTimeout(() => { toast.hidden = true; }, 1800);
      }
      function setTransientIcon(button, name, duration, message) {
        const previous = button.dataset.defaultIcon || 'copy';
        window.clearTimeout(iconTimers.get(button));
        setIcon(button, name);
        iconTimers.set(button, window.setTimeout(() => setIcon(button, previous), duration));
        if (message) showToast(message);
      }
      async function copyText(value, button, message = 'Copied') {
        if (!value) { showToast('Nothing to copy'); return false; }
        let copied = false;
        try {
          if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(value); copied = true; }
        } catch (_) { copied = false; }
        if (!copied) {
          try {
            const helper = document.createElement('textarea'); helper.value = value; helper.setAttribute('readonly', ''); helper.style.position = 'fixed'; helper.style.opacity = '0'; document.body.appendChild(helper); helper.select(); copied = document.execCommand('copy'); helper.remove();
          } catch (_) { copied = false; }
        }
        if (!copied) { showToast('Copy was unavailable'); return false; }
        if (button === copyButton) { const label = button.textContent; button.textContent = 'Copied ✓'; window.clearTimeout(copyTimer); copyTimer = window.setTimeout(() => { button.textContent = label; }, 1500); showToast(message); }
        else if (button) { const label = button.textContent; button.textContent = 'Copied'; window.setTimeout(() => { button.textContent = label; }, 1500); showToast(message); }
        else showToast(message);
        return true;
      }
      function closeMenu() {
        if (!menu.hidden && menu.contains(document.activeElement)) menuAnchor?.focus();
        menu.hidden = true; synonymOptions.replaceChildren();
      }
      function hasReplacements(word) {
        // Empty or missing replacement lists are treated as filler-only entries, so the popover is never blank.
        const replacements = activeDictionary[word];
        return Boolean(replacements) && replacements.length > 0;
      }
      function openMenu(mark) {
        if (!mark.isConnected || mark.getAttribute('aria-disabled') === 'true' || mark.dataset.renderVersion !== String(renderVersion)) return;
        menuAnchor = mark;
        menu.dataset.activeWord = mark.dataset.word;
        menu.dataset.occurrence = mark.dataset.occurrence || '0';
        menu.dataset.sourceStart = mark.dataset.sourceStart || '';
        menu.dataset.sourceEnd = mark.dataset.sourceEnd || '';
        menu.dataset.activeText = mark.textContent || mark.dataset.word;
        synonymOptions.replaceChildren();
        if (isPlaceholderToken(mark.dataset.word)) {
          const filler = document.createElement('button'); filler.className = 'synonym-option filler-action'; filler.type = 'button'; filler.role = 'menuitem'; filler.dataset.filler = 'delete'; filler.textContent = 'Delete placeholder'; synonymOptions.append(filler);
        } else if ((isFillerPhrase(mark.dataset.word) || !hasReplacements(mark.dataset.word)) && fillerNextIndex(Number(mark.dataset.sourceStart), Number(mark.dataset.sourceEnd)) >= 0) {
          const filler = document.createElement('button'); filler.className = 'synonym-option filler-action'; filler.type = 'button'; filler.role = 'menuitem'; filler.dataset.filler = 'delete'; filler.textContent = 'Delete filler'; synonymOptions.append(filler);
        }
        (activeDictionary[mark.dataset.word] || []).forEach((synonym) => {
          const option = document.createElement('button'); option.className = 'synonym-option'; option.type = 'button'; option.role = 'menuitem'; option.dataset.synonym = synonym; option.textContent = synonym; synonymOptions.append(option);
        });
        if (!synonymOptions.children.length) { menu.hidden = true; return; }
        menu.hidden = false;
        const rect = mark.getBoundingClientRect();
        const menuRect = menu.getBoundingClientRect();
        const left = Math.max(10, Math.min(rect.left, window.innerWidth - menuRect.width - 10));
        const below = rect.bottom + 8; const top = below + menuRect.height <= window.innerHeight - 10 ? below : Math.max(10, rect.top - menuRect.height - 8);
        menu.style.left = `${left}px`; menu.style.top = `${top}px`;
        synonymOptions.querySelector('button')?.focus();
      }
      function preserveCase(original, replacement) {
        if (original.toUpperCase() === original) return replacement.toUpperCase();
        if (original[0] && original[0].toUpperCase() === original[0]) return replacement[0].toUpperCase() + replacement.slice(1);
        return replacement;
      }
      const ENGLISH_FILLERS = ["in today's fast-paced world", "in today's digital age", "in today's rapidly evolving landscape", 'when it comes to', 'at the end of the day,', 'needless to say,', 'in conclusion,', 'ultimately,', 'it is important to note that', 'it is worth noting that', 'it is worth mentioning that', 'As an AI language model', 'Certainly! Here is', 'Sure, here is', 'I hope this helps!', 'Hot take:', "Here's the thing:", "Let's break this down:", "What's your take?", 'Drop it in the comments', 'Repost to help someone'];
      const FILLER_TAIL_RE = /^(?:[^\S\n]*,)?(?:[^\S\n]+(?:that|dass|que|что))?(?:[^\S\n]*,)?[^\S\n]+/u;
      const FILLER_PUNCT_TAIL_RE = /^(?:[^\S\n]*[:!?.])?[^\S\n]*/u;
      function isFillerPhrase(word) {
        if (/^\[[a-z][a-z ]{1,40}\]$/u.test(String(word || ''))) return true;
        const fillers = [...ENGLISH_FILLERS, ...LANGUAGE_CODES.flatMap(code => LANGUAGE_PACKS[code]?.fillers || [])];
        return fillers.some((filler) => comparableSuggestion(filler) === comparableSuggestion(String(word || '')));
      }
      function atSentenceStart(value, start) {
        return /(?:^|[.!?;:]\s*|\n[^\S\n]*(?:(?:[-*+>]|\d+[.)]|#{1,6})[^\S\n]*)*)$/u.test(value.slice(0, start));
      }
      function fillerNextIndex(start, end) {
        // Returns the index where the remaining text resumes. A filler followed by a word, end of text,
        // a line break, or sentence punctuation is removable; otherwise -1.
        const value = source.value;
        const tail = FILLER_TAIL_RE.exec(value.slice(end));
        if (tail) {
          const next = end + tail[0].length;
          if (/\p{L}/u.test(value[next] || '')) return next;
        }
        const punctuation = FILLER_PUNCT_TAIL_RE.exec(value.slice(end));
        const after = end + punctuation[0].length;
        const char = value[after];
        return char === undefined || char === '\n' || /\p{L}/u.test(char) ? after : -1;
      }
      function applyFillerRemoval(start, end, next) {
        const value = source.value;
        const group = start;
        // Only edits overlapping this removal are replaced; a neighbouring edit starting at "next" is kept.
        overrides = overrides.filter((item) => !(item.start < next && item.end > start));
        // A filler glued to the previous sentence keeps one space so adjacent words never join.
        // A mid-sentence filler glued to a preceding word gets one space; the following word is never capitalized.
        const glued = start > 0 && /[\p{L}\p{N}]/u.test(value[start - 1]) && /\p{L}/u.test(value[next] || '');
        const separator = glued || (start > 0 && /[.!?;:]/u.test(value[start - 1])) ? ' ' : '';
        const capitalize = atSentenceStart(value, start) && /\p{L}/u.test(value[next] || '');
        overrides.push({ start, end, original: value.slice(start, end), replacement: separator, group, filler: true, capitalize });
        if (next > end) overrides.push({ start: end, end: next, original: value.slice(end, next), replacement: '', group, quiet: true });
      }
      function isPlaceholderToken(word) {
        // Lowercased placeholder tokens such as "[company name]" from uppercase template fields.
        return /^\[[a-z][a-z ]{1,40}\]$/u.test(String(word || ''));
      }
      function deletePlaceholder(start, end) {
        // Removes the placeholder plus one adjacent space so no double space is left behind.
        const value = source.value;
        const isSpace = (char) => char === ' ' || char === '\t';
        let from = start; let to = end;
        if (from > 0 && isSpace(value[from - 1]) && !isSpace(value[to])) from -= 1;
        else if (isSpace(value[to])) to += 1;
        overrides = overrides.filter((item) => !(item.start < to && item.end > from));
        overrides.push({ start: from, end: to, original: value.slice(from, to), replacement: '', filler: true });
      }
      function deleteFiller() {
        const value = source.value;
        const start = Number(menu.dataset.sourceStart);
        const end = Number(menu.dataset.sourceEnd);
        const selected = menu.dataset.activeText || menu.dataset.activeWord;
        const valid = (isFillerPhrase(menu.dataset.activeWord) || !hasReplacements(menu.dataset.activeWord)) && Number.isInteger(start) && Number.isInteger(end) && start >= 0 && end > start && end <= value.length;
        if (!valid || comparableSuggestion(value.slice(start, end)) !== comparableSuggestion(selected)) { closeMenu(); showToast('Filler unavailable'); return; }
        if (isPlaceholderToken(menu.dataset.activeWord)) {
          deletePlaceholder(start, end);
          closeMenu(); update(); showToast('Placeholder removed');
          return;
        }
        const next = fillerNextIndex(start, end);
        if (next < 0) { closeMenu(); showToast('Filler unavailable'); return; }
        applyFillerRemoval(start, end, next);
        closeMenu(); update(); showToast('Filler removed');
      }
      function replaceBuzzword(synonym) {
        const active = menu.dataset.activeWord;
        const start = Number(menu.dataset.sourceStart);
        const end = Number(menu.dataset.sourceEnd);
        if (!active || !Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start || end > source.value.length) {
          closeMenu(); showToast('Suggestion unavailable'); return;
        }
        const previous = source.value;
        const selected = menu.dataset.activeText || active;
        if (comparableSuggestion(previous.slice(start, end)) !== comparableSuggestion(selected)) {
          closeMenu(); showToast('Suggestion unavailable'); return;
        }
        const replacement = preserveCase(selected, synonym);
        applyOutputReplacement(start, end, replacement);
        closeMenu(); update(); showToast('Suggestion applied');
      }
      const autoCleanButton = document.getElementById('autoCleanButton');
      const presetButtons = [...document.querySelectorAll('[data-preset]')];
      let activePreset = '';
      function syncSettingInputs() {
        document.querySelectorAll('input[data-setting]').forEach((input) => { input.checked = Boolean(settings[input.dataset.setting]); });
      }
      function setActivePreset(key) {
        activePreset = key;
        presetButtons.forEach((button) => {
          const on = button.dataset.preset === key;
          button.setAttribute('aria-pressed', String(on));
          button.classList.toggle('active', on);
        });
      }
      function matchPreset() {
        return Object.keys(PRESETS).find((key) => Object.keys(PRESETS[key].settings).every((name) => settings[name] === PRESETS[key].settings[name])) || '';
      }
      function applyPreset(key) {
        const preset = PRESETS[key];
        if (!preset) return;
        settings = { ...settings, ...preset.settings };
        saveSettings(); syncSettingInputs(); setActivePreset(key); keepMobileScroll(update); showToast(`Preset: ${preset.label}`);
      }
      function keepMobileScroll(action) {
        // Re-rendering can change the page height; on mobile the reader stays where they tapped.
        if (!mobileViewport.matches) { action(); return; }
        const { scrollX, scrollY } = window;
        action();
        window.scrollTo(scrollX, scrollY);
        window.requestAnimationFrame(() => window.scrollTo(scrollX, scrollY));
      }
      function autoCleanAll() {
        // Applies every remaining cliché replacement and filler deletion. Each edit is an override, so it stays revertible.
        // Marks are processed from the end of the source so earlier offsets are never shifted by a prior edit.
        const marks = [...result.querySelectorAll('.buzzword:not([aria-disabled="true"])')]
          .sort((a, b) => Number(b.dataset.sourceStart) - Number(a.dataset.sourceStart));
        let applied = 0;
        for (const mark of marks) {
          const start = Number(mark.dataset.sourceStart);
          const end = Number(mark.dataset.sourceEnd);
          const selected = mark.textContent || mark.dataset.word;
          if (!Number.isInteger(start) || !Number.isInteger(end) || end <= start) continue;
          // Quiet overrides (such as the capitalized letter after a removed filler) must not block the next mark.
          if (overrides.some((item) => !item.quiet && item.start < end && item.end > start)) continue;
          if (comparableSuggestion(source.value.slice(start, end)) !== comparableSuggestion(selected)) continue;
          if (isPlaceholderToken(mark.dataset.word)) { deletePlaceholder(start, end); applied += 1; continue; }
          const next = isFillerPhrase(mark.dataset.word) ? fillerNextIndex(start, end) : -1;
          if (next >= 0) { applyFillerRemoval(start, end, next); applied += 1; continue; }
          const synonym = (activeDictionary[mark.dataset.word] || [])[0];
          if (!synonym) continue;
          applyOutputReplacement(start, end, preserveCase(selected, synonym));
          applied += 1;
        }
        keepMobileScroll(update);
        showToast(applied ? `Auto-cleaned ${applied} ${applied === 1 ? 'item' : 'items'}` : 'Nothing left to auto-clean');
      }
      function readSharedText() {
        // Web Share Target: ?text= first, with a #text= fallback for hash-based hosting.
        const fromQuery = new URLSearchParams(window.location.search).get('text');
        if (fromQuery) return fromQuery;
        return new URLSearchParams(window.location.hash.replace(/^#/u, '')).get('text') || '';
      }
      function loadSharedText() {
        const sharedText = readSharedText();
        if (!sharedText) return;
        source.value = sharedText;
        overrides = [];
        update();
        // file:// and some hosts reject replaceState; the shared text is already loaded, so ignore that.
        try { window.history.replaceState({}, '', window.location.pathname); } catch (e) {}
      }
      const tipLabels = [...document.querySelectorAll('.tip-label')];
      function closeTips(except) {
        tipLabels.forEach((label) => {
          if (label === except) return;
          label.setAttribute('aria-expanded', 'false');
          label.closest('.toggle-item').querySelector('.tip-popover').classList.remove('is-open');
        });
      }
      tipLabels.forEach((label) => {
        label.setAttribute('aria-expanded', 'false');
        label.addEventListener('click', (event) => {
          event.preventDefault(); // Keeps a label tap from toggling the switch.
          event.stopPropagation();
          const popover = label.closest('.toggle-item').querySelector('.tip-popover');
          const open = !popover.classList.contains('is-open');
          closeTips(label);
          label.setAttribute('aria-expanded', String(open));
          popover.classList.toggle('is-open', open);
        });
        label.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); label.click(); }
        });
      });
      document.addEventListener('click', (event) => { if (!event.target.closest('.tip-label, .tip-popover')) closeTips(null); });
      document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeTips(null); });
      function setSuggestionTip(open) {
        suggestionTip.setAttribute('aria-expanded', String(open));
        suggestionPopover.classList.toggle('is-open', open);
      }
      suggestionTip.setAttribute('aria-expanded', 'false');
      suggestionTip.addEventListener('click', (event) => { event.stopPropagation(); closeTips(null); setSuggestionTip(!suggestionPopover.classList.contains('is-open')); });
      document.addEventListener('click', (event) => { if (!event.target.closest('#suggestionTip, #suggestionPopover')) setSuggestionTip(false); });
      document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setSuggestionTip(false); });
      document.addEventListener('keydown', (event) => {
        const modifier = event.ctrlKey || event.metaKey;
        if (!modifier) return;
        if (event.key === 'Enter' && !event.shiftKey && !autoCleanButton.hidden) { event.preventDefault(); autoCleanAll(); }
        else if (event.shiftKey && event.key.toLowerCase() === 'c' && !event.altKey) { event.preventDefault(); flushUpdate(); copyText(currentText, copyButton); }
      });
      const rulesDisclosure = document.getElementById('rulesDisclosure');
      rulesDisclosure.addEventListener('click', () => {
        const open = document.getElementById('cleanupRules').classList.toggle('is-open');
        rulesDisclosure.setAttribute('aria-expanded', String(open));
        rulesDisclosure.querySelector('.rules-caret').textContent = open ? '▴' : '▾';
      });
      presetButtons.forEach((button) => button.addEventListener('click', () => applyPreset(button.dataset.preset)));
      autoCleanButton.addEventListener('click', autoCleanAll);
      document.querySelectorAll('input[data-setting]').forEach((input) => {
        input.checked = Boolean(settings[input.dataset.setting]);
        input.addEventListener('change', () => { settings[input.dataset.setting] = input.checked; saveSettings(); setActivePreset(matchPreset()); update(); });
      });
      themeButton.addEventListener('click', () => { settings.theme = effectiveTheme() === 'dark' ? 'light' : 'dark'; saveSettings(); applyTheme(); });
      systemTheme.addEventListener?.('change', () => { if (settings.theme === 'system') applyTheme(); });
      source.addEventListener('input', () => { overrides = []; updateInputActions(); scheduleUpdate(); });
      source.addEventListener('scroll', syncMirrorScroll);
      window.addEventListener('resize', syncMirrorScroll);
      window.visualViewport?.addEventListener('resize', syncMirrorScroll);
      window.visualViewport?.addEventListener('scroll', syncMirrorScroll);
      source.addEventListener('input', syncMirrorScroll);
      source.addEventListener('input', fitEditorHeight);
      inputMirror.addEventListener('click', (event) => { const span = event.target.closest('.replaced'); if (span) revertOverride(Number(span.dataset.start)); });
      inputMirror.addEventListener('keydown', (event) => { if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.replaced')) { event.preventDefault(); revertOverride(Number(event.target.dataset.start)); } });
      copyButton.dataset.defaultIcon = 'copy';
      copyButton.addEventListener('click', () => { flushUpdate(); copyText(currentText, copyButton); });
      clearButton.addEventListener('click', clearInput);
      resetEditsButton.addEventListener('click', resetEdits);
      result.addEventListener('click', (event) => { const mark = event.target.closest('.buzzword'); if (mark) openMenu(mark); });
      result.addEventListener('keydown', (event) => { if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.buzzword')) { event.preventDefault(); openMenu(event.target); } });
      synonymOptions.addEventListener('click', (event) => { const button = event.target.closest('[data-synonym]'); if (button) replaceBuzzword(button.dataset.synonym); if (event.target.closest('[data-filler="delete"]')) deleteFiller(); });
      synonymOptions.addEventListener('keydown', (event) => {
        const buttons = [...synonymOptions.querySelectorAll('button')]; const index = buttons.indexOf(document.activeElement);
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) { event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length; buttons[next]?.focus(); }
      });
      document.addEventListener('click', (event) => { if (!event.target.closest('.synonym-menu, .buzzword')) closeMenu(); });
      document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
      const whatsNewDialog = document.getElementById('whatsNewDialog');
      const whatsNewTrigger = document.getElementById('whatsNewTrigger');
      const closeWhatsNewButton = document.getElementById('closeWhatsNew');
      whatsNewTrigger.addEventListener('click', () => { whatsNewDialog.showModal(); closeWhatsNewButton.focus(); });
      closeWhatsNewButton.addEventListener('click', () => whatsNewDialog.close());
      whatsNewDialog.addEventListener('click', (event) => { if (event.target === whatsNewDialog) whatsNewDialog.close(); });
      whatsNewDialog.addEventListener('close', () => whatsNewTrigger.focus());
      document.getElementById('copyright-year').textContent = new Date().getFullYear();
      if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
        window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* App works without offline cache. */ }); });
      }
      setActivePreset(matchPreset());
      loadSharedText();
      applyTheme(); update();
    })();
