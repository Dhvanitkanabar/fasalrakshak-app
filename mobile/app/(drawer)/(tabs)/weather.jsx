import React from 'react';
import WeatherScreen from '../../../src/screens/weather/WeatherScreen';
import withRouteBridge from '../../../src/navigation/RouteBridge';

export default withRouteBridge(WeatherScreen, 'Weather');
