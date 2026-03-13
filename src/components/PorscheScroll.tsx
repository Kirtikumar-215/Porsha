"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { useScroll, useTransform, motion, useSpring, useInView } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const TOTAL_FRAMES = 240;
const FRAME_PATTERN = (i: number) => `/sequence/frame_${i}_delay-0.04s.png`;

export default function PorscheScroll() {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [images, setImages] = useState<HTMLImageElement[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadingProgress, setLoadingProgress] = useState(0);

    // Scroll logic
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    });

    // Smooth out the scroll progress for cinematic feel
    const smoothProgress = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001,
    });

    // Map progress to frame index
    const frameIndex = useTransform(smoothProgress, [0, 1], [1, TOTAL_FRAMES]);

    // Preload images
    useEffect(() => {
        const preloadImages = async () => {
            const loadedImages: HTMLImageElement[] = [];
            let loadedCount = 0;

            const loadImage = (index: number) => {
                return new Promise<void>((resolve) => {
                    const img = new Image();
                    img.src = FRAME_PATTERN(index);
                    img.onload = () => {
                        loadedCount++;
                        setLoadingProgress(Math.floor((loadedCount / TOTAL_FRAMES) * 100));
                        loadedImages[index - 1] = img;
                        resolve();
                    };
                    img.onerror = () => {
                        console.error(`Failed to load image at index ${index}`);
                        loadedCount++; // Still count it to avoid blocking forever
                        resolve();
                    };
                });
            };

            const promises = [];
            for (let i = 1; i <= TOTAL_FRAMES; i++) {
                promises.push(loadImage(i));
            }

            await Promise.all(promises);
            setImages(loadedImages);
            setIsLoading(false);
        };

        preloadImages();
    }, []);

    // Canvas drawing logic
    useEffect(() => {
        if (images.length === 0 || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");
        if (!context) return;

        const render = () => {
            const index = Math.floor(frameIndex.get());
            const img = images[index - 1];

            if (img && context) {
                // Clear canvas
                context.clearRect(0, 0, canvas.width, canvas.height);

                // Aspect ratio maintained "cover/contain" logic
                const canvasWidth = canvas.width;
                const canvasHeight = canvas.height;
                const imgWidth = img.width;
                const imgHeight = img.height;

                const ratio = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
                const newWidth = imgWidth * ratio;
                const newHeight = imgHeight * ratio;
                const x = (canvasWidth - newWidth) / 2;
                const y = (canvasHeight - newHeight) / 2;

                context.drawImage(img, x, y, newWidth, newHeight);
            }
        };

        // Update on frame index change
        const unsubscribe = frameIndex.on("change", () => {
            requestAnimationFrame(render);
        });

        // Initial render
        render();

        return () => unsubscribe();
    }, [images, frameIndex]);

    // Resize handler
    useEffect(() => {
        const handleResize = () => {
            if (canvasRef.current) {
                canvasRef.current.width = window.innerWidth;
                canvasRef.current.height = window.innerHeight;
            }
        };

        window.addEventListener("resize", handleResize);
        handleResize();

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    return (
        <div ref={containerRef} className="relative h-[400vh] bg-[#050505]">
            {/* Loading Overlay */}
            {isLoading && (
                <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505]">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative w-64 h-1 bg-[#111] overflow-hidden rounded-full mb-4"
                    >
                        <motion.div
                            className="absolute top-0 left-0 h-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                            initial={{ width: 0 }}
                            animate={{ width: `${loadingProgress}%` }}
                        />
                    </motion.div>
                    <p className="text-white/40 text-xs tracking-[0.2em] font-light uppercase">
                        Engineering Perfection {loadingProgress}%
                    </p>
                </div>
            )}

            <div className="sticky top-0 h-screen w-full overflow-hidden">
                <canvas
                    ref={canvasRef}
                    className={cn(
                        "block w-full h-full object-contain transition-opacity duration-1000",
                        isLoading ? "opacity-0" : "opacity-100"
                    )}
                />

                {/* Text Overlays - Only visible after loading */}
                {!isLoading && (
                    <div className="absolute inset-0 pointer-events-none">
                        {/* Scroll 0-15% */}
                        <SectionOverlay progress={scrollYProgress} range={[0, 0.15]} align="center">
                            <h1 className="text-5xl md:text-8xl font-bold tracking-tighter text-white text-glow mb-4">
                                Porsche <span className="text-white/40">Engineering.</span>
                            </h1>
                            <p className="text-white/60 text-lg md:text-xl tracking-widest uppercase font-light">
                                Precision in Motion
                            </p>
                        </SectionOverlay>

                        {/* Scroll 25-45% */}
                        <SectionOverlay progress={scrollYProgress} range={[0.25, 0.45]} align="left">
                            <div className="max-w-xl pl-10 md:pl-20">
                                <h2 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-6">
                                    Every Component <br /> Matters.
                                </h2>
                                <p className="text-white/60 text-base md:text-lg font-light leading-relaxed">
                                    718 Cayman GT4 is built with a singular focus: performance.
                                    Experience the raw mechanical beauty of our most refined sports car.
                                </p>
                            </div>
                        </SectionOverlay>

                        {/* Scroll 55-75% */}
                        <SectionOverlay progress={scrollYProgress} range={[0.55, 0.75]} align="right">
                            <div className="max-w-xl pr-10 md:pr-20 text-right">
                                <h2 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-6">
                                    Built for Speed. <br />
                                    <span className="text-white/40 font-light italic">Engineered for Perfection.</span>
                                </h2>
                                <p className="text-white/60 text-base md:text-lg font-light leading-relaxed">
                                    A naturally aspirated 4.0-liter six-cylinder boxer engine.
                                    Suspension systems pulled directly from the GT department.
                                </p>
                            </div>
                        </SectionOverlay>

                        {/* Scroll 85-100% */}
                        <SectionOverlay progress={scrollYProgress} range={[0.85, 1]} align="center">
                            <h2 className="text-4xl md:text-6xl font-bold tracking-tighter text-white mb-8">
                                Experience the Machine.
                            </h2>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-10 py-4 bg-white text-black font-semibold rounded-sm tracking-wider uppercase text-sm hover:bg-white/90 transition-colors pointer-events-auto"
                            >
                                Explore Engineering
                            </motion.button>
                        </SectionOverlay>
                    </div>
                )}
            </div>
        </div>
    );
}

interface SectionOverlayProps {
    children: React.ReactNode;
    progress: any;
    range: [number, number];
    align: "left" | "right" | "center";
}

function SectionOverlay({ children, progress, range, align }: SectionOverlayProps) {
    const opacity = useTransform(progress, [range[0], range[0] + 0.05, range[1] - 0.05, range[1]], [0, 1, 1, 0]);
    const y = useTransform(progress, [range[0], range[1]], [20, -20]);

    return (
        <motion.div
            style={{ opacity, y }}
            className={cn(
                "absolute inset-0 flex flex-col justify-center",
                align === "left" && "items-start",
                align === "right" && "items-end",
                align === "center" && "items-center"
            )}
        >
            {children}
        </motion.div>
    );
}
