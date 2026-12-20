import {
    PARENT_DEFAULTS,
    CHILD_DEFAULTS,
    ALLOWED_PARENT_VALUES,
    ALLOWED_ALIGN_SELF,
} from './data.js';

const THEME_KEY = 'flexit-theme';

const PARENT_PARAM_MAP = {
    d: 'display',
    dir: 'flexDirection',
    wrap: 'flexWrap',
    jc: 'justifyContent',
    ai: 'alignItems',
    ac: 'alignContent',
};

const CHILD_PARAM_MAP = {
    as: 'alignSelf',
    o: 'order',
    fg: 'flexGrow',
    fs: 'flexShrink',
    fb: 'flexBasis',
    t: 'text',
};

export function createItem(id, overrides = {}) {
    return {
        id,
        text: overrides.text ?? String(id),
        alignSelf: overrides.alignSelf ?? CHILD_DEFAULTS.alignSelf,
        order: overrides.order ?? CHILD_DEFAULTS.order,
        flexGrow: overrides.flexGrow ?? CHILD_DEFAULTS.flexGrow,
        flexShrink: overrides.flexShrink ?? CHILD_DEFAULTS.flexShrink,
        flexBasis: overrides.flexBasis ?? CHILD_DEFAULTS.flexBasis,
    };
}

export function createDefaultState() {
    return {
        parent: { ...PARENT_DEFAULTS },
        items: [createItem(1), createItem(2), createItem(3), createItem(4)],
        selectedId: 3,
        nextId: 5,
        showAxes: false,
    };
}

export function resolveFlexBasis(rawValue) {
    const trimmed = String(rawValue ?? '').trim();
    if (!trimmed) return { valid: true, cssValue: 'auto' };

    const numericOnly = /^-?\d+(\.\d+)?$/.test(trimmed);
    const candidate = numericOnly && Number(trimmed) !== 0 ? `${trimmed}px` : trimmed;

    if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
        return CSS.supports('flex-basis', candidate)
            ? { valid: true, cssValue: candidate }
            : { valid: false, cssValue: null };
    }
    return { valid: true, cssValue: candidate };
}

export function encodeStateToQuery(state) {
    const params = new URLSearchParams();

    // Parent non-default rules
    for (const [shortKey, prop] of Object.entries(PARENT_PARAM_MAP)) {
        const val = state.parent[prop];
        if (val !== PARENT_DEFAULTS[prop]) {
            params.set(shortKey, val);
        }
    }

    // Item count (only if not 4)
    if (state.items.length !== 4) {
        params.set('n', String(state.items.length));
    }

    // Per-item non-default overrides
    state.items.forEach((item, index) => {
        const parts = [];
        if (item.alignSelf !== CHILD_DEFAULTS.alignSelf) parts.push(`as:${item.alignSelf}`);
        if (item.order !== CHILD_DEFAULTS.order) parts.push(`o:${item.order}`);
        if (item.flexGrow !== CHILD_DEFAULTS.flexGrow) parts.push(`fg:${item.flexGrow}`);
        if (item.flexShrink !== CHILD_DEFAULTS.flexShrink) parts.push(`fs:${item.flexShrink}`);
        if (item.flexBasis !== CHILD_DEFAULTS.flexBasis) parts.push(`fb:${item.flexBasis}`);
        if (item.text !== String(item.id)) parts.push(`t:${encodeURIComponent(item.text)}`);

        if (parts.length > 0) {
            params.set(`i${index + 1}`, parts.join(','));
        }
    });

    if (state.selectedId !== null && state.selectedId !== 3) {
        const idx = state.items.findIndex((item) => item.id === state.selectedId);
        if (idx !== -1) params.set('sel', String(idx + 1));
    }

    const query = params.toString();
    return query ? `?${query}` : '';
}

export function decodeStateFromQuery(searchString) {
    const state = createDefaultState();
    if (!searchString) return state;

    const params = new URLSearchParams(searchString);

    // Decode & validate parent styles
    for (const [shortKey, prop] of Object.entries(PARENT_PARAM_MAP)) {
        const val = params.get(shortKey);
        if (val && ALLOWED_PARENT_VALUES[prop].includes(val)) {
            state.parent[prop] = val;
        }
    }

    // Decode item count (clamped safely to 0..24)
    if (params.has('n')) {
        const count = Number.parseInt(params.get('n'), 10);
        if (Number.isFinite(count) && count >= 0 && count <= 24) {
            state.items = Array.from({ length: count }, (_, idx) => createItem(idx + 1));
            state.nextId = count + 1;
        }
    }

    // Decode per-item overrides
    state.items.forEach((item, index) => {
        const raw = params.get(`i${index + 1}`);
        if (!raw) return;

        raw.split(',').forEach((entry) => {
            const colonIdx = entry.indexOf(':');
            if (colonIdx === -1) return;

            const key = entry.slice(0, colonIdx);
            const val = entry.slice(colonIdx + 1);
            const prop = CHILD_PARAM_MAP[key];
            if (!prop) return;

            if (prop === 'alignSelf' && ALLOWED_ALIGN_SELF.includes(val)) {
                item.alignSelf = val;
            } else if (prop === 'order' && /^-?\d+$/.test(val)) {
                item.order = val;
            } else if ((prop === 'flexGrow' || prop === 'flexShrink') && /^\d+(\.\d+)?$/.test(val)) {
                item[prop] = val;
            } else if (prop === 'flexBasis') {
                const resolved = resolveFlexBasis(val);
                if (resolved.valid) item.flexBasis = resolved.cssValue;
            } else if (prop === 'text') {
                try {
                    item.text = decodeURIComponent(val).slice(0, 80);
                } catch {
                    // Ignore malformed URI components
                }
            }
        });
    });

    // Decode selected item safely
    if (state.items.length === 0) {
        state.selectedId = null;
    } else if (params.has('sel')) {
        const selIndex = Number.parseInt(params.get('sel'), 10) - 1;
        state.selectedId = state.items[selIndex]?.id ?? state.items[0].id;
    } else if (!state.items.some((item) => item.id === state.selectedId)) {
        state.selectedId = state.items[0].id;
    }

    return state;
}

export function getSavedTheme() {
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
        localStorage.setItem(THEME_KEY, next);
    } catch {
        // Ignore storage quota / private mode restrictions
    }
    return next;
}