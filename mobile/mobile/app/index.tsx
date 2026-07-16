import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { WaselWordmark } from "../components/brand/WaselWordmark";
import { colors, fonts, fontSize, layout, radius, space } from "../theme/tokens";

export default function HomeScreen() {
  return (
      <View style={styles.container}>
        <StatusBar style="light" />

          

      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },

});