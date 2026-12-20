import {
    PRESETS,
    PROPERTY_INFO,
    getSampleText,
    detectLengthPreset,
} from './data.js';
import {
    createItem,
    createDefaultState,
    resolveFlexBasis,
    encodeStateToQuery,
    decodeStateFromQuery,
    getSavedTheme,
    applyTheme,
} from './state.js';
import {
    animateWithFlip,
    renderCanvas,
    updateAxesOverlay,
} from './renderer.js';
import { generateCss, renderHighlightedCss } from './codegen.js';

const dom = {
    // Navbar
    presetsBtn: document.getElementById('presets-btn'),
    presetsMenu: document.getElementById('presets-menu'),
    viewCodeBtn: document.getElementById('view-code-btn'),
    shareBtn: document.getElementById('share-btn'),
    resetBtn: document.getElementById('reset-btn'),
    fullscreenBtn: document.getElementById('fullscreen-btn'),
    themeBtn: document.getElementById('theme-btn'),

    // Playground
    addChildBtn: document.getElementById('add-child-btn'),
    removeChildBtn: document.getElementById('remove-child-btn'),
    emptyAddBtn: document.getElementById('empty-add-btn'),
    axesToggle: document.getElementById('axes-toggle'),
    canvasFrame: document.getElementById('canvas-frame'),
    axesOverlay: document.getElementById('axes-overlay'),
    axisTopLabel: document.getElementById('axis-top-label'),
    axisLeftLabel: document.getElementById('axis-left-label'),
    flexContainer: document.getElementById('flex-container'),
    emptyState: document.getElementById('empty-state'),

    // Mobile Tabs
    inspector: document.getElementById('inspector'),
    tabParent: document.getElementById('tab-parent'),
    tabChild: document.getElementById('tab-child'),
    tabChildLabel: document.getElementById('tab-child-label'),

    // Parent Controls
    parentSelects: document.querySelectorAll('[data-parent-prop]'),

    // Child Controls
    childFieldset: document.getElementById('child-fieldset'),
    selectedBadge: document.getElementById('selected-badge'),
    alignSelf: document.getElementById('ctrl-align-self'),
    order: document.getElementById('ctrl-order'),
    flexGrow: document.getElementById('ctrl-flex-grow'),
    flexShrink: document.getElementById('ctrl-flex-shrink'),
    flexBasis: document.getElementById('ctrl-flex-basis'),
    itemContent: document.getElementById('ctrl-item-content'),
    lengthButtons: document.querySelectorAll('[data-length]'),

    // Overlays
    popover: document.getElementById('info-popover'),
    popoverTitle: document.getElementById('popover-title'),
    popoverDefault: document.getElementById('popover-default'),
    popoverDesc: document.getElementById('popover-desc'),
    codeModal: document.getElementById('code-modal'),
    closeCodeModalBtn: document.getElementById('close-code-modal'),
    codeOutput: document.getElementById('generated-css-output'),
    copyCssBtn: document.getElementById('copy-css-btn'),
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message'),
};

let state = decodeStateFromQuery(window.location.search);
let toastTimer = null;
let activeInfoBtn = null;
let hoverCloseTimer = null;
let latestCss = '';

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */
function getSelectedItem() {
    return state.items.find((item) => item.id === state.selectedId) || null;
}

function showToast(message) {
    clearTimeout(toastTimer);
    dom.toastMessage.textContent = message;
    dom.toast.hidden = false;
    toastTimer = setTimeout(() => {
        dom.toast.hidden = true;
    }, 2400);
}

async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
}

function syncParentControls() {
    dom.parentSelects.forEach((select) => {
        const prop = select.dataset.parentProp;
        select.value = state.parent[prop];
    });
}

function syncChildControls() {
    const item = getSelectedItem();
    const hasItem = Boolean(item);

    dom.childFieldset.disabled = !hasItem;
    dom.removeChildBtn.disabled = !hasItem;

    if (!hasItem) {
        dom.selectedBadge.textContent = 'No item selected';
        dom.tabChildLabel.textContent = 'Child Styles';
        dom.alignSelf.value = 'auto';
        dom.order.value = '';
        dom.flexGrow.value = '';
        dom.flexShrink.value = '';
        dom.flexBasis.value = '';
        dom.itemContent.value = '';
        dom.flexBasis.classList.remove('is-invalid');
        updateLengthPills(null);
        return;
    }

    dom.selectedBadge.textContent = `Selected: Item ${item.id}`;
    dom.tabChildLabel.textContent = `Child Styles • Item ${item.id}`;
    dom.alignSelf.value = item.alignSelf;
    dom.order.value = item.order;
    dom.flexGrow.value = item.flexGrow;
    dom.flexShrink.value = item.flexShrink;
    dom.flexBasis.value = item.flexBasis;
    dom.flexBasis.classList.remove('is-invalid');
    dom.itemContent.value = item.text;

    updateLengthPills(detectLengthPreset(item.id, item.text));
}

function updateLengthPills(activePreset) {
    dom.lengthButtons.forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.length === activePreset);
    });
}

function renderAll({ animate = false } = {}) {
    const apply = () => {
        renderCanvas(dom.flexContainer, dom.emptyState, state);
        updateAxesOverlay(
            dom.canvasFrame,
            dom.axesOverlay,
            dom.axisTopLabel,
            dom.axisLeftLabel,
            state
        );
    };

    if (animate) {
        animateWithFlip(dom.flexContainer, apply);
    } else {
        apply();
    }

    syncParentControls();
    syncChildControls();
}

/* --------------------------------------------------------------------------
   Parent & Child Property Listeners
   -------------------------------------------------------------------------- */
dom.parentSelects.forEach((select) => {
    select.addEventListener('change', () => {
        state.parent[select.dataset.parentProp] = select.value;
        renderAll({ animate: true });
    });
});

dom.flexContainer.addEventListener('click', (event) => {
    const itemEl = event.target.closest('.flex-item');
    if (!itemEl) return;
    const id = Number(itemEl.dataset.itemId);
    if (id === state.selectedId) return;
    state.selectedId = id;
    renderAll({ animate: false });
});

dom.alignSelf.addEventListener('change', () => {
    const item = getSelectedItem();
    if (!item) return;
    item.alignSelf = dom.alignSelf.value;
    renderAll({ animate: true });
});

dom.order.addEventListener('input', () => {
    const item = getSelectedItem();
    if (!item) return;
    const raw = dom.order.value.trim();
    item.order = raw === '' || Number.isNaN(Number(raw)) ? '0' : String(Math.trunc(Number(raw)));
    renderAll({ animate: true });
});

dom.flexGrow.addEventListener('input', () => {
    const item = getSelectedItem();
    if (!item) return;
    const num = Math.max(0, Number(dom.flexGrow.value));
    item.flexGrow = dom.flexGrow.value === '' || Number.isNaN(num) ? '0' : String(num);
    renderAll({ animate: true });
});

dom.flexShrink.addEventListener('input', () => {
    const item = getSelectedItem();
    if (!item) return;
    const num = Math.max(0, Number(dom.flexShrink.value));
    item.flexShrink = dom.flexShrink.value === '' || Number.isNaN(num) ? '1' : String(num);
    renderAll({ animate: true });
});

dom.flexBasis.addEventListener('input', () => {
    const item = getSelectedItem();
    if (!item) return;
    const resolved = resolveFlexBasis(dom.flexBasis.value);
    dom.flexBasis.classList.toggle('is-invalid', !resolved.valid);
    if (resolved.valid) {
        item.flexBasis = resolved.cssValue;
        animateWithFlip(dom.flexContainer, () => {
            renderCanvas(dom.flexContainer, dom.emptyState, state);
        });
    }
});

dom.flexBasis.addEventListener('blur', () => {
    const item = getSelectedItem();
    if (!item) return;
    const resolved = resolveFlexBasis(dom.flexBasis.value);
    if (!resolved.valid || dom.flexBasis.value.trim() === '') {
        dom.flexBasis.value = item.flexBasis;
        dom.flexBasis.classList.remove('is-invalid');
    } else {
        dom.flexBasis.value = resolved.cssValue;
    }
});

dom.itemContent.addEventListener('input', () => {
    const item = getSelectedItem();
    if (!item) return;
    item.text = dom.itemContent.value;
    renderCanvas(dom.flexContainer, dom.emptyState, state);
    updateLengthPills(detectLengthPreset(item.id, item.text));
});

dom.lengthButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const item = getSelectedItem();
        if (!item) return;
        item.text = getSampleText(item.id, btn.dataset.length);
        renderAll({ animate: true });
    });
});

/* --------------------------------------------------------------------------
   Add / Remove Child & Show Axes
   -------------------------------------------------------------------------- */
function addChild() {
    if (state.items.length === 0) {
        state.nextId = 1;
    }
    const newItem = createItem(state.nextId++);
    state.items.push(newItem);
    state.selectedId = newItem.id;
    renderAll({ animate: true });
}

function removeChild() {
    if (state.items.length === 0) return;
    const index = state.items.findIndex((item) => item.id === state.selectedId);
    const removeIdx = index === -1 ? state.items.length - 1 : index;
    state.items.splice(removeIdx, 1);

    if (state.items.length === 0) {
        state.selectedId = null;
    } else {
        const nextIdx = Math.min(removeIdx, state.items.length - 1);
        state.selectedId = state.items[nextIdx].id;
    }
    renderAll({ animate: true });
}

dom.addChildBtn.addEventListener('click', addChild);
dom.emptyAddBtn.addEventListener('click', addChild);
dom.removeChildBtn.addEventListener('click', removeChild);

dom.axesToggle.addEventListener('click', () => {
    state.showAxes = !state.showAxes;
    dom.axesToggle.setAttribute('aria-checked', String(state.showAxes));
    updateAxesOverlay(
        dom.canvasFrame,
        dom.axesOverlay,
        dom.axisTopLabel,
        dom.axisLeftLabel,
        state
    );
});

/* --------------------------------------------------------------------------
   Presets Dropdown
   -------------------------------------------------------------------------- */
function closePresetsMenu() {
    dom.presetsMenu.hidden = true;
    dom.presetsBtn.setAttribute('aria-expanded', 'false');
}

dom.presetsBtn.addEventListener('click', () => {
    const willOpen = dom.presetsMenu.hidden;
    dom.presetsMenu.hidden = !willOpen;
    dom.presetsBtn.setAttribute('aria-expanded', String(willOpen));
});

dom.presetsMenu.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-preset]');
    if (!btn) return;
    const preset = PRESETS[btn.dataset.preset];
    if (!preset) return;

    state.parent = { ...preset.parent };
    state.items = preset.items.map((item) => createItem(item.id, item));
    state.nextId = Math.max(...state.items.map((i) => i.id)) + 1;
    state.selectedId = preset.selectedId;

    closePresetsMenu();
    renderAll({ animate: true });
    showToast(`Applied "${preset.label}" preset`);
});

/* --------------------------------------------------------------------------
   Property Info Popover (Click, Focus & Desktop Hover)
   -------------------------------------------------------------------------- */
function positionPopover(anchor) {
    const rect = anchor.getBoundingClientRect();
    const popRect = dom.popover.getBoundingClientRect();
    const pad = 12;

    let left = rect.left + rect.width / 2 - popRect.width / 2;
    left = Math.max(pad, Math.min(left, window.innerWidth - popRect.width - pad));

    let top = rect.bottom + 10;
    let placement = 'bottom';

    if (top + popRect.height > window.innerHeight - pad) {
        top = rect.top - popRect.height - 10;
        placement = 'top';
    }

    const caretLeft = Math.max(16, Math.min(rect.left + rect.width / 2 - left, popRect.width - 16));
    dom.popover.dataset.placement = placement;
    dom.popover.style.left = `${left}px`;
    dom.popover.style.top = `${top}px`;
    dom.popover.style.setProperty('--caret-left', `${caretLeft}px`);
}

function openPopover(btn) {
    const info = PROPERTY_INFO[btn.dataset.info];
    if (!info) return;

    if (activeInfoBtn && activeInfoBtn !== btn) {
        activeInfoBtn.setAttribute('aria-expanded', 'false');
    }

    activeInfoBtn = btn;
    btn.setAttribute('aria-expanded', 'true');
    dom.popoverTitle.textContent = info.title;
    dom.popoverDefault.textContent = `Default: ${info.defaultVal}`;
    dom.popoverDesc.textContent = info.description;

    dom.popover.hidden = false;
    positionPopover(btn);
}

function closePopover() {
    if (activeInfoBtn) {
        activeInfoBtn.setAttribute('aria-expanded', 'false');
        activeInfoBtn = null;
    }
    dom.popover.hidden = true;
}

const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)');

document.querySelectorAll('.info-btn').forEach((btn) => {
    btn.addEventListener('click', (event) => {
        event.stopPropagation();
        if (activeInfoBtn === btn && !dom.popover.hidden) {
            closePopover();
        } else {
            openPopover(btn);
        }
    });

    btn.addEventListener('mouseenter', () => {
        if (!supportsHover.matches) return;
        clearTimeout(hoverCloseTimer);
        openPopover(btn);
    });

    btn.addEventListener('mouseleave', () => {
        if (!supportsHover.matches) return;
        hoverCloseTimer = setTimeout(closePopover, 160);
    });
});

dom.popover.addEventListener('mouseenter', () => clearTimeout(hoverCloseTimer));
dom.popover.addEventListener('mouseleave', () => {
    if (supportsHover.matches) {
        hoverCloseTimer = setTimeout(closePopover, 120);
    }
});

window.addEventListener('resize', () => {
    if (activeInfoBtn && !dom.popover.hidden) positionPopover(activeInfoBtn);
});

window.addEventListener('scroll', () => {
    if (activeInfoBtn && !dom.popover.hidden) positionPopover(activeInfoBtn);
}, true);

/* --------------------------------------------------------------------------
   Code Modal, Share, Reset, Fullscreen & Theme
   -------------------------------------------------------------------------- */
dom.viewCodeBtn.addEventListener('click', () => {
    closePresetsMenu();
    closePopover();
    latestCss = generateCss(state);
    renderHighlightedCss(dom.codeOutput, latestCss);
    dom.codeModal.showModal();
});

dom.closeCodeModalBtn.addEventListener('click', () => dom.codeModal.close());

dom.codeModal.addEventListener('click', (event) => {
    if (event.target === dom.codeModal) dom.codeModal.close();
});

dom.copyCssBtn.addEventListener('click', async () => {
    try {
        await copyText(latestCss);
        showToast('CSS copied to clipboard');
    } catch {
        showToast('Could not copy CSS');
    }
});

dom.shareBtn.addEventListener('click', async () => {
    const query = encodeStateToQuery(state);
    const url = `${window.location.origin}${window.location.pathname}${query}`;
    window.history.replaceState(null, '', query || window.location.pathname);

    try {
        await copyText(url);
        showToast('Share link copied to clipboard');
    } catch {
        showToast('Share URL updated in address bar');
    }
});

dom.resetBtn.addEventListener('click', () => {
    const keepAxes = state.showAxes;
    state = createDefaultState();
    state.showAxes = keepAxes;
    window.history.replaceState(null, '', window.location.pathname);
    renderAll({ animate: true });
    showToast('Playground reset to defaults');
});

function syncFullscreenIcon() {
    const isFs = Boolean(document.fullscreenElement);
    dom.fullscreenBtn.querySelector('.icon-expand').hidden = isFs;
    dom.fullscreenBtn.querySelector('.icon-compress').hidden = !isFs;
    dom.fullscreenBtn.setAttribute('aria-label', isFs ? 'Exit fullscreen' : 'Enter fullscreen');
    dom.fullscreenBtn.title = isFs ? 'Exit fullscreen' : 'Fullscreen';
}

dom.fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => { });
    } else {
        document.exitFullscreen?.().catch(() => { });
    }
});

document.addEventListener('fullscreenchange', syncFullscreenIcon);

function syncThemeButtonLabel() {
    const current = getSavedTheme();
    const nextLabel = current === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    dom.themeBtn.setAttribute('aria-label', nextLabel);
    dom.themeBtn.title = nextLabel;
}

dom.themeBtn.addEventListener('click', () => {
    const next = getSavedTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    syncThemeButtonLabel();
});

/* --------------------------------------------------------------------------
   Mobile Tab Switcher & Global Dismiss
   -------------------------------------------------------------------------- */
function setMobileTab(tab) {
    const isParent = tab === 'parent';
    dom.inspector.dataset.activeTab = tab;
    dom.tabParent.classList.toggle('is-active', isParent);
    dom.tabChild.classList.toggle('is-active', !isParent);
    dom.tabParent.setAttribute('aria-selected', String(isParent));
    dom.tabChild.setAttribute('aria-selected', String(!isParent));
}

dom.tabParent.addEventListener('click', () => setMobileTab('parent'));
dom.tabChild.addEventListener('click', () => setMobileTab('child'));

document.addEventListener('click', (event) => {
    if (!dom.presetsMenu.hidden && !dom.presetsBtn.contains(event.target) && !dom.presetsMenu.contains(event.target)) {
        closePresetsMenu();
    }
    if (!dom.popover.hidden && !dom.popover.contains(event.target) && !event.target.closest('.info-btn')) {
        closePopover();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closePresetsMenu();
        closePopover();
    }
});

/* --------------------------------------------------------------------------
   Init
   -------------------------------------------------------------------------- */
syncThemeButtonLabel();
syncFullscreenIcon();
renderAll({ animate: false });