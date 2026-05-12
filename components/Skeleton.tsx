import React from 'react';
import { View } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  withRepeat, 
  withSequence, 
  withTiming, 
  useSharedValue, 
  withDelay 
} from 'react-native-reanimated';
import { useEffect } from 'react';

const SkeletonItem = ({ width, height, className }: { width: any, height: number, className?: string }) => {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 800 }),
        withTiming(0.3, { duration: 800 })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View 
      style={[{ width, height }, animatedStyle]} 
      className={`bg-zinc-800 rounded-lg ${className}`} 
    />
  );
};

export const NoteCardSkeleton = () => {
  return (
    <View className="px-6 py-5 border-b border-zinc-900">
      <View className="flex-row items-center justify-between mb-2">
        <SkeletonItem width="60%" height={20} />
        <SkeletonItem width="15%" height={16} />
      </View>
      <SkeletonItem width="90%" height={14} className="mb-2" />
      <SkeletonItem width="40%" height={14} />
    </View>
  );
};

export const NoteListSkeleton = () => {
  return (
    <View className="flex-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <NoteCardSkeleton key={i} />
      ))}
    </View>
  );
};
