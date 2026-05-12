import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ErrorViewProps {
  message?: string;
  onRetry?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}

export const ErrorView: React.FC<ErrorViewProps> = ({ 
  message = "Something went wrong", 
  onRetry,
  icon = "alert-circle-outline"
}) => {
  return (
    <View className="flex-1 items-center justify-center p-6 bg-black">
      <View className="w-20 h-20 rounded-full bg-zinc-900 items-center justify-center mb-6">
        <Ionicons name={icon} size={40} color="#ef4444" />
      </View>
      <Text className="text-white text-xl font-bold mb-2 text-center">
        Oops!
      </Text>
      <Text className="text-zinc-400 text-base text-center mb-8 leading-6">
        {message}
      </Text>
      {onRetry && (
        <TouchableOpacity 
          onPress={onRetry}
          className="bg-white px-8 py-4 rounded-full active:opacity-80"
        >
          <Text className="text-black font-bold text-base">
            Try Again
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};
