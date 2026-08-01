import React from 'react';
import Svg, { Rect, Path } from 'react-native-svg';

const KuwaitFlag = ({ width = 24 }: { width?: number }) => {
    const height = width * 0.5; // 2:1 ratio
    return (
        <Svg width={width} height={height} viewBox="0 0 60 30">
            <Rect x="0" y="0" width="60" height="10" fill="#007A3D" />
            <Rect x="0" y="10" width="60" height="10" fill="#FFFFFF" />
            <Rect x="0" y="20" width="60" height="10" fill="#CE1126" />
            <Path d="M0 0 L18 10 L18 20 L0 30 Z" fill="#000000" />
        </Svg>
    );
};

export { KuwaitFlag };