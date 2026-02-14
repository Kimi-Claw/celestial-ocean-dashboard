'use client';

import { useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';

export const useAnimationFrame = (callback: (deltaTime: number) => void, isPlaying: boolean) => {
  const requestRef = useRef<number | undefined>(undefined);
  const previousTimeRef = useRef<number | undefined>(undefined);

  const animate = useCallback(
    (time: number) => {
      if (previousTimeRef.current !== undefined) {
        const deltaTime = time - previousTimeRef.current;
        callback(deltaTime);
      }
      previousTimeRef.current = time;
      requestRef.current = requestAnimationFrame(animate);
    },
    [callback]
  );

  useEffect(() => {
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
      previousTimeRef.current = undefined;
    }

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [isPlaying, animate]);
};

export const useGsapAnimation = () => {
  const contextRef = useRef<gsap.Context | null>(null);

  useEffect(() => {
    contextRef.current = gsap.context(() => {});
    return () => contextRef.current?.revert();
  }, []);

  const addAnimation = useCallback(
    (animation: gsap.core.Tween | gsap.core.Timeline) => {
      // Animation is handled by GSAP's context automatically
      // This function can be used for manual tracking if needed
      void animation;
    },
    []
  );

  return { addAnimation, context: contextRef.current };
};
