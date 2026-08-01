import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '../../theme/tokens';

/* Faint brand motif drifting behind content: a main route with an arrival
   dot, a couple of side paths, and scattered destination pins. Decorative. */
const RouteBackdrop = () => {
    const line = 0.08;   // routes
    const pin = 0.07;    // pins

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Svg
                style={StyleSheet.absoluteFill}
                viewBox="0 0 400 900"
                preserveAspectRatio="xMidYMid slice"
            >
                {/* main route, top-left → bottom-right */}
                <Path
                    d="M-40 120 C 120 80, 180 260, 320 220 S 460 360, 360 480 S 120 560, 220 700 S 420 780, 440 900"
                    fill="none"
                    stroke={colors.primary}
                    strokeWidth={5}
                    strokeLinecap="round"
                    strokeDasharray="1 20"
                    opacity={line}
                />

                {/* secondary shorter route, crossing */}
                <Path
                    d="M420 140 C 300 180, 320 300, 200 320 S 40 420, 60 520"
                    fill="none"
                    stroke={colors.primary}
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeDasharray="1 22"
                    opacity={line * 0.9}
                />

                {/* arrival dots on the main route */}
                <Circle cx="-40" cy="120" r="7" fill={colors.primary} opacity={line} />
                <Circle cx="440" cy="900" r="9" fill={colors.primary} opacity={line} />

                {/* destination pins scattered around */}
                <RoutePin x={320} y={220} o={pin} />
                <RoutePin x={220} y={700} o={pin} />
                <RoutePin x={60} y={520} o={pin} />
                <RoutePin x={360} y={480} o={pin} />
            </Svg>
        </View>
    );
};

/* a tiny map-pin outline */
const RoutePin = ({ x, y, o }: { x: number; y: number; o: number }) => (
    <Path
        d={`M${x} ${y - 18} a11 11 0 0 1 11 11 c0 8 -11 18 -11 18 s-11 -10 -11 -18 a11 11 0 0 1 11 -11 z`}
        fill="none"
        stroke={colors.primary}
        strokeWidth={3}
        opacity={o}
    />
);

export { RouteBackdrop };