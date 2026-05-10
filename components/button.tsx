import React, { FC } from 'react';
import {
    View,
    Text,
    Pressable,
    ActivityIndicator,
    PressableProps,
} from 'react-native';

import * as Haptics from 'expo-haptics';

import { clsx } from 'clsx';

interface ButtonProps extends PressableProps {
    title?: string;
    rightIcon?: React.ReactNode;
    onPress?: () => void;

    size?: 'sm' | 'lg';

    isLoading?: boolean;

    color?: string;

    // NEW
    textColor?: string;

    haptic?: boolean;
}

const Button: FC<ButtonProps> = ({
    onPress,
    rightIcon,
    size = 'lg',
    title,
    isLoading = false,
    color = 'bg-blue-600',

    // NEW
    textColor = 'text-white',

    disabled,

    haptic = true,

    ...props
}) => {
    const sizeStyles = {
        lg: `px-6 py-6 rounded-[20px] w-full`,
        sm: `px-6 py-3 rounded-[15px]`,
    };

    const handlePress = async () => {
        if (haptic) {
            await Haptics.impactAsync(
                Haptics.ImpactFeedbackStyle.Heavy
            );
        }

        onPress?.();
    };

    return (
        <Pressable
            onPress={handlePress}
            disabled={disabled || isLoading}
            className={clsx(
                'flex-row items-center justify-center',
                sizeStyles[size],
                color,
                (disabled || isLoading) && 'opacity-60'
            )}
            {...props}
        >
            {isLoading ? (
                <ActivityIndicator
                    size="small"
                    color="white"
                    style={{ marginRight: 8 }}
                />
            ) : (
                <>
                    <Text
                        className={clsx(
                            'font-medium tracking-tight',
                            textColor
                        )}
                    >
                        {title}
                    </Text>

                    {rightIcon && (
                        <View className="ml-2">
                            {rightIcon}
                        </View>
                    )}
                </>
            )}
        </Pressable>
    );
};

export default Button;