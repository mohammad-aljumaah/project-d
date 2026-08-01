import { View, StyleSheet, Text } from 'react-native';
import { WaselWordmark } from "../brand/WaselWordmark";

const WelcomeScreen  = () => {
    return (
        <View style={styles.container}>
            <View style={styles.logoContainer}>
                <WaselWordmark />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
    },
});

export default WelcomeScreen;