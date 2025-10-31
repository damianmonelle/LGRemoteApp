import React from 'react';
import { StatusBar } from 'react-native';
import { TVRemoteScreen } from './src/screens/TVRemoteScreen';

const App: React.FC = () => {
  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />
      <TVRemoteScreen />
    </>
  );
};

export default App;
