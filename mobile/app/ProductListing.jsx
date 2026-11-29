import React from 'react';
import ScreenComponent from '../src/screens/store/ProductListingScreen';
import withRouteBridge from '../src/navigation/RouteBridge';

export default withRouteBridge(ScreenComponent, 'ProductListing');
