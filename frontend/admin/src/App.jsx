import React from 'react';
import store from './store';
import AppRouter from './router/AppRouter';
import './index.css';

import { useEffect } from 'react';
import socketService from './SocketService';

function App() {
  useEffect(() => {
    console.log('App mounted', socketService.connect());
    socketService.connect();
  }, []);

  return (
    <AppRouter />
  );
}

export default App;
