import React from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useUIStore, ToastType } from '@/store/useUIStore';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const ToastItem = ({ id, message, type }: { id: string; message: string; type: ToastType }) => {
  const removeToast = useUIStore((state) => state.removeToast);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return 'checkmark-circle';
      case 'error':
        return 'alert-circle';
      default:
        return 'information-circle';
    }
  };

  const getColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-zinc-800';
    }
  };

  return (
    <Animated.View
      entering={FadeInUp}
      exiting={FadeOutUp}
      className={`mx-4 my-1 p-4 rounded-2xl flex-row items-center shadow-lg ${getColor()}`}
      style={{ width: width - 32 }}
    >
      <Ionicons name={getIcon()} size={24} color="white" />
      <Text className="flex-1 text-white font-medium ml-3 text-[15px]">
        {message}
      </Text>
      <TouchableOpacity onPress={() => removeToast(id)}>
        <Ionicons name="close" size={20} color="white" opacity={0.7} />
      </TouchableOpacity>
    </Animated.View>
  );
};

export const ToastContainer = () => {
  const toasts = useUIStore((state) => state.toasts);

  if (toasts.length === 0) return null;

  return (
    <View 
      className="absolute top-14 left-0 right-0 z-50 pointer-events-none"
      pointerEvents="box-none"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} />
      ))}
    </View>
  );
};
