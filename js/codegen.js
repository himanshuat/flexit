import { PARENT_DEFAULTS, CHILD_DEFAULTS } from './data.js';
import { resolveFlexBasis } from './state.js';

const PARENT_CSS_NAMES = [
    ['display', 'display'],
    ['flexDirection', 'flex-direction'],
    ['flexWrap', 'flex-wrap'],
    ['justifyContent', 'justify-content'],
    ['alignItems', 'align-items'],
    ['alignContent', 'align-content'],
];

const CHILD_CSS_NAMES = [
    ['alignSelf', 'align-self'],
    ['order', 'order'],
    ['flexGrow', 'flex-grow'],
    ['flexShrink', 'flex-shrink'],
    ['flexBasis', 'flex-basis'],
];

/**
 * Generates clean, copy-ready CSS containing only non-default declarations
 * (always keeping `display` so the container block stays self-contained).
 */
export function generateCss(state) {
    const blocks = [];

    const parentRules = [];
    for (const [prop, cssName] of PARENT_CSS_NAMES) {
        const val = state.parent[prop];
        if (prop === 'display' || val !== PARENT_DEFAULTS[prop]) {
            parentRules.push(`  ${cssName}: ${val};`);
        }
    }
    blocks.push(`.flex-container {\n${parentRules.join('\n')}\n}`);

    state.items.forEach((item) => {
        const rules = [];
        for (const [prop, cssName] of CHILD_CSS_NAMES) {
            let val = item[prop];
            if (prop === 'flexBasis') {
                const resolved = resolveFlexBasis(val);
                val = resolved.valid ? resolved.cssValue : 'auto';
            }
            if (val !== CHILD_DEFAULTS[prop]) {
                rules.push(`  ${cssName}: ${val};`);
            }
        }

        if (rules.length > 0) {
            blocks.push(`.item-${item.id} {\n${rules.join('\n')}\n}`);
        }
    });

    return blocks.join('\n\n');
}

/**
 * Safely renders syntax-highlighted CSS into a <code> element using DOM nodes.
 */
export function renderHighlightedCss(codeEl, cssText) {
    codeEl.textContent = '';
    const frag = document.createDocumentFragment();
    const lines = cssText.split('\n');

    const appendSpan = (text, cls) => {
        const span = document.createElement('span');
        if (cls) span.className = cls;
        span.textContent = text;
        frag.appendChild(span);
    };

    lines.forEach((line, idx) => {
        if (line.endsWith('{')) {
            const selector = line.slice(0, -1).trim();
            appendSpan(selector, 'tok-selector');
            appendSpan(' {', 'tok-punct');
        } else if (line.trim() === '}') {
            appendSpan('}', 'tok-punct');
        } else if (line.includes(':')) {
            const colon = line.indexOf(':');
            const prop = line.slice(0, colon);
            const val = line.slice(colon + 1).replace(/;$/, '').trim();
            const isNum = /^-?\d+(\.\d+)?(px|%|rem|em|vw|vh)?$/.test(val);

            appendSpan(prop, 'tok-prop');
            appendSpan(': ', 'tok-punct');
            appendSpan(val, isNum ? 'tok-num' : 'tok-val');
            appendSpan(';', 'tok-punct');
        } else {
            frag.appendChild(document.createTextNode(line));
        }

        if (idx < lines.length - 1) {
            frag.appendChild(document.createTextNode('\n'));
        }
    });

    codeEl.appendChild(frag);
}