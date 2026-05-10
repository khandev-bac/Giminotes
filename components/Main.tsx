import { View, Text } from 'react-native'
import React, { FC } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context';
import { clsx } from "clsx"
interface MainProps {
    className?: string;
    children?: React.ReactNode
}
const Main: FC<MainProps> = ({ className, children }) => {
    return (
        <SafeAreaView className={clsx('flex-1 bg-neutral-950 px-3', className)}>
            {children}
        </SafeAreaView>
    )
}

export default Main