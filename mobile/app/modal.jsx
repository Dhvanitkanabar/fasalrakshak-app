import React from 'react';
import { View, StyleSheet } from 'react-native';
import ScannerScreen from '../src/screens/scanner/ScannerScreen';
import withRouteBridge from '../src/navigation/RouteBridge';

const BridgedModalScanner = withRouteBridge(ScannerScreen, 'ScannerModal');

export default function ModalScreen() {
  return (
    <View style={styles.container}>
      <BridgedModalScanner />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});
