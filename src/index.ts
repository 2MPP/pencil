import { format } from 'node:util';

const ANSI_CODES = {
    reset: [0, 0],
    // Styles
    bold: [1, 22],
    dim: [2, 22],
    italic: [3, 23],
    underline: [4, 24],
    doubleUnderline: [21, 24],
    inverse: [7, 27],
    hidden: [8, 28],
    strikethrough: [9, 29],
    overline: [53, 55],

    // Foreground
    black: [30, 39],
    red: [31, 39],
    green: [32, 39],
    yellow: [33, 39],
    blue: [34, 39],
    magenta: [35, 39],
    cyan: [36, 39],
    white: [37, 39],
    gray: [90, 39],
    redBright: [91, 39],
    greenBright: [92, 39],
    yellowBright: [93, 39],
    blueBright: [94, 39],
    magentaBright: [95, 39],
    cyanBright: [96, 39],
    whiteBright: [97, 39],

    // Background
    bgBlack: [40, 49],
    bgRed: [41, 49],
    bgGreen: [42, 49],
    bgYellow: [43, 49],
    bgBlue: [44, 49],
    bgMagenta: [45, 49],
    bgCyan: [46, 49],
    bgWhite: [47, 49],
    bgGray: [100, 49],
    bgRedBright: [101, 49],
    bgGreenBright: [102, 49],
    bgYellowBright: [103, 49],
    bgBlueBright: [104, 49],
    bgMagentaBright: [105, 49],
    bgCyanBright: [106, 49],
    bgWhiteBright: [107, 49],
} as const;

type ANSI_CODES = (typeof ANSI_CODES)[keyof typeof ANSI_CODES];

type Pencil = ((...values: unknown[]) => string) & {
    readonly [K in keyof typeof ANSI_CODES]: Pencil;
};

const APPLIED = Symbol('Applied');
const ENABLED =
    !process.env.NO_COLOR &&
    (!!process.env.FORCE_COLOR || !!process.stdout.isTTY);

function render(codes: ANSI_CODES[], ...values: unknown[]) {
    let text = format(...values);

    if (!ENABLED || codes.length === 0) return text;

    for (const [o, c] of codes) {
        const close = `\x1b[${c}m`;
        text = text.replaceAll(close, close + `\x1b[${o}m`);
    }

    const open = codes.map(([o]) => `\x1b[${o}m`).join('');
    const close = [...codes]
        .reverse()
        .map(([, c]) => `\x1b[${c}m`)
        .join('');

    return open + text + close;
}

const proto = Object.create(Function.prototype);

for (const name of Object.keys(ANSI_CODES) as (keyof typeof ANSI_CODES)[])
    Object.defineProperty(proto, name, {
        configurable: true,
        get() {
            return createPencil([...this[APPLIED], ANSI_CODES[name]]);
        },
    });

function createPencil(codes: ANSI_CODES[]): Pencil {
    const fn = (...values: unknown[]) => render(codes, ...values);
    return Object.setPrototypeOf(
        Object.assign(fn, { [APPLIED]: codes }),
        proto,
    );
}

export const pencil = createPencil([]);
export default pencil;
