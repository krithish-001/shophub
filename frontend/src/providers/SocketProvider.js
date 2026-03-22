/**
 * @file providers/SocketProvider.js
 * @description Manages Socket.IO connection and dispatches real-time events.
 */
import React, { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { addNotification } from '../store/slices/allSlices';

const SocketProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { token, user } = useSelector(s => s.auth);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token || !user) {
      if (socketRef.current) { socketRef.current.disconnect(); socketRef.current = null; }
      return;
    }

    const socket = io(process.env.REACT_APP_SOCKET_URL || '', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;
    window._socket = socket; // Expose for order tracking

    socket.on('connect', () => console.log('🔌 Socket connected'));
    socket.on('disconnect', () => console.log('🔌 Socket disconnected'));

    socket.on('notification:new', (notification) => {
      dispatch(addNotification(notification));
      toast(notification.message, {
        icon: notification.type === 'order' ? '🛍️' : notification.type === 'payment' ? '💳' : '🔔',
        duration: 4000,
      });
    });

    socket.on('order:updated', (data) => {
      toast.success(`Order ${data.orderNumber}: ${data.status.replace(/_/g, ' ')}`);
    });

    return () => { socket.disconnect(); socketRef.current = null; };
  }, [token, user, dispatch]);

  return children;
};

export default SocketProvider;
