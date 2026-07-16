import Svg, { Text as SvgText, Path, Circle } from 'react-native-svg';
import { colors, fonts } from '../../theme/tokens';

type Props = {
    /** overall width; height scales automatically (viewBox ratio 440:160) */
    width?: number;
    /** color of the "Wasel" letters */
    textColor?: string;
    /** color of the dashed route + arrival dot */
    routeColor?: string;
};

export function WaselWordmark({
                                  width = 220,
                                  textColor = colors.ink,
                                  routeColor = colors.primary,
                              }: Props) {
    const height = (width / 440) * 160;

    return (
        <Svg width={width} height={height} viewBox="0 0 440 160">
            <SvgText
                x={220}
                y={84}
                textAnchor="middle"
                fontFamily={fonts.bold}
                fontSize={76}
                fill={textColor}
            >
                Wasel
            </SvgText>
            <Path
                d="M56 124 C 120 104, 220 144, 336 116"
                fill="none"
                stroke={routeColor}
                strokeWidth={7}
                strokeLinecap="round"
                strokeDasharray="2 18"
            />
            <Circle cx={368} cy={112} r={12} fill={routeColor} />
        </Svg>
    );
}