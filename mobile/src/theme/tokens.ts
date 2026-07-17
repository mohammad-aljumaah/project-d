// src/theme/tokens.ts
// The ONE source of truth for every visual value in Wasel.
// Rule: no component ever writes a hex, font name, or raw size — import from here.
// Muflis fork later = swap this file + the logo SVGs, nothing else changes.

export const colors = {
    // brand
    primary: '#0FA968',      // Wasel green — buttons, active states, brand marks
    primaryDark: '#0B7E4F',  // pressed/hover state of primary
    primarySoft: '#E3F5EC',  // tinted backgrounds: badges, selected chips, "open" pill

    // neutrals
    ink: '#14201A',          // headings, prices, primary text
    text: '#3D4A44',         // body text
    muted: '#7A8680',        // captions, placeholders, meta info
    bg: '#FAFAF7',           // page background (paper)
    surface: '#FFFFFF',      // cards, sheets, inputs
    border: '#E5E7E2',       // hairlines, dividers, input borders

    // semantic
    success: '#0FA968',      // same as primary — delivered ✓ IS the brand
    warning: '#F5A524',      // offers, ratings stars, strikethrough deals
    warningSoft: '#FDF3DF',  // offer badge background
    danger: '#DC2E2E',       // errors, destructive actions
    dangerSoft: '#FBE9E9',   // error banner background

    // on-color text
    onPrimary: '#FAFAF7',    // text/icons on green
    onWarning: '#4A3200',    // text on amber
} as const;

export const fonts = {
    bold: 'IBMPlexSansArabic_700Bold',      // headings, prices, buttons, the wordmark
    medium: 'IBMPlexSansArabic_500Medium',  // emphasized body, tab labels
    regular: 'IBMPlexSansArabic_400Regular', // body text, captions
} as const;

export const fontSize = {
    xs: 12,   // captions, badges
    sm: 13,   // meta info (delivery time, fee)
    base: 15, // body
    md: 16,   // card titles
    lg: 20,   // section headings
    xl: 24,   // screen titles
    xxl: 32,  // hero numbers (order total)
} as const;

export const radius = {
    sm: 8,    // chips, small buttons, thumbnails
    md: 12,   // cards, inputs
    lg: 16,   // sheets, large cards
    pill: 999, // pills and round badges
} as const;

export const space = {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 24,
    6: 32,
    7: 48,
} as const;

// Semantic aliases — screens read intent, not numbers
export const layout = {
    screenPadding: space[4],
    cardGap: space[3],
    sectionGap: space[5],
} as const;