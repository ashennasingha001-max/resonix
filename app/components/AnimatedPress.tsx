import React, { useRef } from 'react';
import { Animated, Pressable, PressableProps } from 'react-native';

type Props = PressableProps & { children: React.ReactNode };

export default function AnimatedPress({ children, style, ...props }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = (e: any) => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 22,
      bounciness: 0,
    }).start();
    props.onPressIn?.(e);
  };

  const pressOut = (e: any) => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 22,
      bounciness: 0,
    }).start();
    props.onPressOut?.(e);
  };

  return (
    <Pressable {...props} onPressIn={pressIn} onPressOut={pressOut}>
      <Animated.View style={[style as any, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
