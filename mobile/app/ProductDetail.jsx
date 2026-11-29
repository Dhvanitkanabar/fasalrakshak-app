import React from 'react';
import ScreenComponent from '../src/screens/store/ProductDetailScreen';
import withRouteBridge from '../src/navigation/RouteBridge';

export default withRouteBridge(ScreenComponent, 'ProductDetail');
