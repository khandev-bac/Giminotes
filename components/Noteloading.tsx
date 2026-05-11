import React from "react";

import {
    View,
    Text,
} from "react-native";

interface ProcessingStatusProps {
    status:
    | "uploading"
    | "processing"
    | "transcribing"
    | "completed"
    | "failed";

    text?: string;
}

const statusStyles = {
    uploading: {
        dot: "bg-yellow-400",
        text: "Uploading",
    },

    processing: {
        dot: "bg-blue-400",
        text: "Processing",
    },

    transcribing: {
        dot: "bg-white",
        text: "Transcribing",
    },

    completed: {
        dot: "bg-green-400",
        text: "Completed",
    },

    failed: {
        dot: "bg-red-400",
        text: "Failed",
    },
};

const ProcessingStatus: React.FC<
    ProcessingStatusProps
> = ({
    status,
    text,
}) => {
        const current =
            statusStyles[status];

        return (
            <View className="flex-row items-center mt-2">
                {/* Dot */}
                <View
                    className={`w-2.5 h-2.5 rounded-full mr-2 ${current.dot}`}
                />

                {/* Text */}
                <Text className="text-zinc-400 text-[15px] font-medium tracking-tight">
                    {text || current.text}
                </Text>
            </View>
        );
    };

export default ProcessingStatus;