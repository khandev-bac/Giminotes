import React, { FC } from "react";
import {
    Pressable,
    PressableProps,
    ActivityIndicator,
    View,
} from "react-native";
import { clsx } from "clsx";

interface IconButtonProps extends PressableProps {
    icon: React.ReactNode;
    onPress?: () => void;
    size?: "sm" | "md" | "lg";
    variant?: "filled" | "outline" | "ghost";
    color?: string;
    isLoading?: boolean;
    disabled?: boolean;
    rounded?: "xl" | "full";
}

const IconButton: FC<IconButtonProps> = ({
    icon,
    onPress,
    size = "md",
    variant = "filled",
    color = "bg-zinc-900",
    isLoading = false,
    disabled = false,
    rounded = "full",
    ...props
}) => {
    const sizeStyles = {
        sm: "w-10 h-10",
        md: "w-12 h-12",
        lg: "w-14 h-14",
    };

    const variantStyles = {
        filled: `${color}`,
        outline: "bg-transparent border border-zinc-800",
        ghost: "bg-transparent",
    };

    const roundedStyles = {
        xl: "rounded-2xl",
        full: "rounded-full",
    };

    return (
        <Pressable
            onPress={onPress}
            disabled={disabled || isLoading}
            android_ripple={{
                color: "rgba(255,255,255,0.08)",
                borderless: false,
            }}
            className={clsx(
                "items-center justify-center overflow-hidden",
                sizeStyles[size],
                variantStyles[variant],
                roundedStyles[rounded],
                (disabled || isLoading) && "opacity-50"
            )}
            {...props}
        >
            {isLoading ? (
                <ActivityIndicator
                    size="small"
                    color="white"
                />
            ) : (
                <View>{icon}</View>
            )}
        </Pressable>
    );
};

export default IconButton;