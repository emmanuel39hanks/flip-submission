"use client";

import { useEffect, useRef, useState } from 'react';

interface GridWidgetProps {
    type: string;
    id: string | number; // Series or Tournament ID
    scopeType?: 'series' | 'tournament';
    options?: any;
    theme?: any;
    className?: string;
    delay?: 'public' | 'zero';
}

declare global {
    interface Window {
        grid: {
            loadWidget: (config: any) => void;
        };
    }
}

export default function GridWidget({
    type,
    id,
    scopeType = 'series',
    options = {},
    theme = {},
    className = "",
    delay = 'public',
    streamUrl
}: GridWidgetProps & { streamUrl?: string }) {
    const containerRef = useRef<HTMLDivElement>(null);
    // Fix hydration mismatch: generate ID only on client or use useId
    const [widgetId, setWidgetId] = useState<string>("");

    useEffect(() => {
        setWidgetId(`grid-widget-${Math.random().toString(36).substr(2, 9)}`);
    }, []);

    useEffect(() => {
        // If we represent a stream and have a fallback URL, do NOT load GRID widget script for this instance
        if (type === 'stream' && streamUrl) return;

        // 1. Check if script is already loaded
        const existingScript = document.getElementById('grid-embed-script');

        const initWidget = () => {
            if (window.grid && containerRef.current) {
                // Clear previous widget if any (simple innerHTML clear might be enough for this lightweight wrapper)
                containerRef.current.innerHTML = "";

                const config = {
                    el: containerRef.current,
                    type: type,
                    scope: {
                        type: scopeType,
                        id: id,
                    },
                    options: options,
                    theme: {
                        ...theme,
                        // Default Dark Theme overrides to match our UI
                        widgetContainer: {
                            border: 'none',
                            backgroundColor: 'transparent',
                            ...theme.widgetContainer
                        }
                    },
                    delay: delay
                };

                console.log("[GridWidget] Initializing with config:", config);
                window.grid.loadWidget(config);
            }
        };

        if (!existingScript) {
            const script = document.createElement('script');
            script.src = "https://cdn.grid.gg/widgets/latest/embed.js";
            script.id = "grid-embed-script";
            script.async = true;
            script.onload = initWidget;
            document.body.appendChild(script);
        } else {
            // If specific widget logic requires re-init on prop change, we might need a timeout or callback
            // For now, simpler is better.
            setTimeout(initWidget, 500);
        }

    }, [type, id, scopeType, JSON.stringify(options), JSON.stringify(theme), streamUrl]);

    // Render Twitch Stream if applicable
    if (type === 'stream' && streamUrl) {
        return (
            <div className={`w-full h-full overflow-hidden ${className}`}>
                <iframe
                    src={streamUrl}
                    height="100%"
                    width="100%"
                    className="w-full h-full border-none"
                    allowFullScreen
                ></iframe>
            </div>
        );
    }

    return (
        <div
            id={widgetId}
            ref={containerRef}
            className={`w-full overflow-hidden ${className}`}
            style={{ minHeight: '120px' }}
        />
    );
}
