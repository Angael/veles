import './src/polyfills';
import { registerRootComponent } from 'expo';
import { App } from './src/App';
import { setUpWidgets } from './src/widgets/widgetUpdates';

setUpWidgets();
registerRootComponent(App);
