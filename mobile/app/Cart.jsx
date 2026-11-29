import React from 'react';
import ScreenComponent from '../src/screens/store/CartScreen';
import withRouteBridge from '../src/navigation/RouteBridge';

export default withRouteBridge(ScreenComponent, 'Cart');
