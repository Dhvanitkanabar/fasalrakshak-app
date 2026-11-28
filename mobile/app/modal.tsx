import React from 'react';
import { View, StyleSheet } from 'react-native';
import ScannerScreen from '../src/screens/scanner/ScannerScreen';

export default function ModalScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <ScannerScreen navigation={navigation} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});
