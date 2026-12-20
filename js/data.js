export const PARENT_DEFAULTS = {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'nowrap',
    justifyContent: 'flex-start',
    alignItems: 'stretch',
    alignContent: 'stretch',
};

export const CHILD_DEFAULTS = {
    alignSelf: 'auto',
    order: '0',
    flexGrow: '0',
    flexShrink: '1',
    flexBasis: 'auto',
};

export const ALLOWED_PARENT_VALUES = {
    display: ['flex', 'inline-flex', 'block'],
    flexDirection: ['row', 'row-reverse', 'column', 'column-reverse'],
    flexWrap: ['nowrap', 'wrap', 'wrap-reverse'],
    justifyContent: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'],
    alignItems: ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'],
    alignContent: ['stretch', 'flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'],
};

export const ALLOWED_ALIGN_SELF = [
    'auto',
    'stretch',
    'flex-start',
    'center',
    'flex-end',
    'baseline',
];

export const PROPERTY_INFO = {
    display: {
        title: 'display',
        defaultVal: 'block (div)',
        description: 'Turns the container into a flex formatting context (flex or inline-flex) so direct children lay out as flex items. FLEXIT starts with flex enabled.',
    },
    'flex-direction': {
        title: 'flex-direction',
        defaultVal: 'row',
        description: 'Sets the direction of the main axis, controlling whether items flow horizontally or vertically (normal or reversed).',
    },
    'flex-wrap': {
        title: 'flex-wrap',
        defaultVal: 'nowrap',
        description: 'Controls whether flex items stay forced onto a single line or wrap onto multiple lines when space runs out.',
    },
    'justify-content': {
        title: 'justify-content',
        defaultVal: 'flex-start',
        description: 'Aligns flex items along the main axis and distributes any leftover free space between or around them.',
    },
    'align-items': {
        title: 'align-items',
        defaultVal: 'stretch',
        description: 'Sets the default alignment for all flex items along the cross axis within each flex line.',
    },
    'align-content': {
        title: 'align-content',
        defaultVal: 'stretch',
        description: 'Distributes extra cross-axis space between multiple wrapped flex lines. Has no effect on single-line containers.',
    },
    'align-self': {
        title: 'align-self',
        defaultVal: 'auto',
        description: 'Overrides the container’s align-items value for this individual flex item along the cross axis.',
    },
    order: {
        title: 'order',
        defaultVal: '0',
        description: 'Changes the visual position of this item relative to siblings without altering the HTML source order. Negative values move it earlier.',
    },
    flex: {
        title: 'flex',
        defaultVal: '0 1 auto',
        description: 'Shorthand combining flex-grow, flex-shrink, and flex-basis to control how an item sizes and flexes.',
    },
    'flex-grow': {
        title: 'flex-grow',
        defaultVal: '0',
        description: 'Defines how much of the remaining free space this item should claim relative to other growing siblings.',
    },
    'flex-shrink': {
        title: 'flex-shrink',
        defaultVal: '1',
        description: 'Controls how quickly this item shrinks relative to siblings when the container is too small. Set to 0 to prevent shrinking.',
    },
    'flex-basis': {
        title: 'flex-basis',
        defaultVal: 'auto',
        description: 'Sets the initial main-axis size of the item before free space is distributed. Accepts auto, px, %, rem, or 0.',
    },
    'item-content': {
        title: 'Item Content',
        defaultVal: 'Item number',
        description: 'Edit the selected item’s text or switch between Short, Medium, and Long copy to test baseline alignment, wrapping, and shrinking.',
    },
};

export const PRESETS = {
    center: {
        label: 'Perfect Center',
        parent: {
            ...PARENT_DEFAULTS,
            justifyContent: 'center',
            alignItems: 'center',
        },
        items: [
            { id: 1, text: '1' },
            { id: 2, text: '2' },
            { id: 3, text: '3' },
        ],
        selectedId: 2,
    },
    navbar: {
        label: 'Navbar',
        parent: {
            ...PARENT_DEFAULTS,
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        items: [
            { id: 1, text: 'Brand' },
            { id: 2, text: 'Docs' },
            { id: 3, text: 'Pricing' },
            { id: 4, text: 'Sign in' },
        ],
        selectedId: 1,
    },
    sidebar: {
        label: 'Sidebar',
        parent: {
            ...PARENT_DEFAULTS,
            alignItems: 'stretch',
        },
        items: [
            { id: 1, text: 'Sidebar', flexShrink: '0', flexBasis: '180px' },
            { id: 2, text: 'Main Content', flexGrow: '1' },
        ],
        selectedId: 1,
    },
    cards: {
        label: 'Wrapping Cards',
        parent: {
            ...PARENT_DEFAULTS,
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignContent: 'flex-start',
        },
        items: [
            { id: 1, text: 'Card 1', flexGrow: '1', flexBasis: '140px' },
            { id: 2, text: 'Card 2', flexGrow: '1', flexBasis: '140px' },
            { id: 3, text: 'Card 3', flexGrow: '1', flexBasis: '140px' },
            { id: 4, text: 'Card 4', flexGrow: '1', flexBasis: '140px' },
            { id: 5, text: 'Card 5', flexGrow: '1', flexBasis: '140px' },
            { id: 6, text: 'Card 6', flexGrow: '1', flexBasis: '140px' },
        ],
        selectedId: 3,
    },
};

export function getSampleText(id, length) {
    if (length === 'medium') return `Item ${id} label`;
    if (length === 'long') return `Item ${id} with longer text to test wrapping and shrink`;
    return String(id);
}

export function detectLengthPreset(id, text) {
    if (text === getSampleText(id, 'short')) return 'short';
    if (text === getSampleText(id, 'medium')) return 'medium';
    if (text === getSampleText(id, 'long')) return 'long';
    return null;
}