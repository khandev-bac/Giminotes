import React, { FC } from 'react';
import {
    View,
    Text,
    Pressable,
    ActivityIndicator,
    PressableProps,
} from 'react-native';
import { clsx } from 'clsx';

interface ButtonProps extends PressableProps {
    title?: string;
    rightIcon?: React.ReactNode;
    onPress?: () => void;
    size?: 'sm' | 'lg';
    isLoading?: boolean;
    color?: string;
}

const Button: FC<ButtonProps> = ({
    onPress,
    rightIcon,
    size = 'lg',
    title,
    isLoading = false,
    color = 'bg-blue-600',
    disabled,
    ...props
}) => {
    const sizeStyles = {
        lg: `px-6 py-6 rounded-[20px] w-full`,
        sm: `px-6 py-3 rounded-[15px]`,
    };

    return (
        <Pressable
            onPress={onPress}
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
                    <Text className=" font-medium">{title}</Text>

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