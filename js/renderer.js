import { resolveFlexBasis } from './state.js';

const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Smoothly animates Flexbox layout changes using the FLIP technique
 * (First, Last, Invert, Play) via the Web Animations API.
 */
export function animateWithFlip(container, mutateFn) {
    if (prefersReducedMotion()) {
        mutateFn();
        return;
    }

    const firstRects = new Map();
    container.querySelectorAll('.flex-item').forEach((el) => {
        firstRects.set(el.dataset.itemId, el.getBoundingClientRect());
    });

    mutateFn();

    container.querySelectorAll('.flex-item').forEach((el) => {
        const id = el.dataset.itemId;
        const first = firstRects.get(id);
        const last = el.getBoundingClientRect();

        if (!first) {
            el.animate(
                [
                    { opacity: 0, transform: 'scale(0.88)' },
                    { opacity: 1, transform: 'scale(1)' },
                ],
                { duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
            );
            return;
        }

        const dx = first.left - last.left;
        const dy = first.top - last.top;
        const sx = last.width ? first.width / last.width : 1;
        const sy = last.height ? first.height / last.height : 1;

        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) {
            return;
        }

        el.animate(
            [
                {
                    transformOrigin: 'top left',
                    transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
                },
                {
                    transformOrigin: 'top left',
                    transform: 'translate(0, 0) scale(1, 1)',
                },
            ],
            { duration: 220, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
        );
    });
}

export function renderCanvas(container, emptyStateEl, state) {
    // Apply parent styles
    container.style.display = state.parent.display;
    container.style.flexDirection = state.parent.flexDirection;
    container.style.flexWrap = state.parent.flexWrap;
    container.style.justifyContent = state.parent.justifyContent;
    container.style.alignItems = state.parent.alignItems;
    container.style.alignContent = state.parent.alignContent;

    const isEmpty = state.items.length === 0;
    emptyStateEl.hidden = !isEmpty;
    container.hidden = isEmpty;

    // Map existing DOM nodes so we reuse them cleanly (preserves FLIP & focus)
    const existingNodes = new Map();
    container.querySelectorAll('.flex-item').forEach((el) => {
        existingNodes.set(Number(el.dataset.itemId), el);
    });

    const activeIds = new Set(state.items.map((item) => item.id));
    existingNodes.forEach((el, id) => {
        if (!activeIds.has(id)) el.remove();
    });

    state.items.forEach((item) => {
        let el = existingNodes.get(item.id);
        if (!el) {
            el = document.createElement('button');
            el.type = 'button';
            el.className = 'flex-item';
            el.dataset.itemId = String(item.id);
            container.appendChild(el);
        }

        const isSelected = item.id === state.selectedId;
        el.classList.toggle('is-selected', isSelected);
        el.classList.toggle('is-long', item.text.length > 16);
        el.setAttribute('aria-pressed', String(isSelected));
        el.setAttribute('aria-label', `Flex item ${item.id}: ${item.text || 'empty'}`);
        el.textContent = item.text;

        el.style.alignSelf = item.alignSelf;
        el.style.order = item.order;
        el.style.flexGrow = item.flexGrow;
        el.style.flexShrink = item.flexShrink;

        const basis = resolveFlexBasis(item.flexBasis);
        el.style.flexBasis = basis.valid ? basis.cssValue : 'auto';
    });
}

export function updateAxesOverlay(canvasFrame, overlayEl, topLabelEl, leftLabelEl, state) {
    canvasFrame.classList.toggle('has-axes', state.showAxes);
    overlayEl.hidden = !state.showAxes;

    const dir = state.parent.flexDirection;
    const isBlock = state.parent.display === 'block';
    overlayEl.dataset.direction = dir;
    overlayEl.dataset.block = String(isBlock);

    if (dir.startsWith('row')) {
        topLabelEl.textContent = isBlock ? 'Block flow (flex off)' : `Main Axis (${dir})`;
        leftLabelEl.textContent = 'Cross Axis';
    } else {
        topLabelEl.textContent = 'Cross Axis';
        leftLabelEl.textContent = isBlock ? 'Block flow (flex off)' : `Main Axis (${dir})`;
    }
}