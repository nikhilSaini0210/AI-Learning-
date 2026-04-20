import { Animated, StyleSheet, View } from 'react-native';
import React, { FC, memo, useMemo } from 'react';
import {
  CELL_H,
  CELL_W,
  DOT_OFFSET,
  DOT_RADIUS,
  DOT_SIZE,
  GRID_COLS,
  GRID_ROWS,
} from './constants';
import { useTheme } from '../../hooks';
import { CellData } from './interface';

const GridOverlay: FC<{ anim: Animated.Value }> = memo(({ anim }) => {
  const { Colors } = useTheme();
  const s = useMemo(() => getStyles(Colors), [Colors]);

  const hLines = useMemo(
    () =>
      Array.from({ length: GRID_ROWS }, (_, r) => ({
        key: `h${r}`,
        top: r * CELL_H,
      })),
    [],
  );

  const vLines = useMemo(
    () =>
      Array.from({ length: GRID_COLS }, (_, c) => ({
        key: `v${c}`,
        left: c * CELL_W,
      })),
    [],
  );

  const cells = useMemo<CellData[]>(() => {
    const list: CellData[] = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        list.push({ key: `${r}-${c}`, top: r * CELL_H, left: c * CELL_W });
      }
    }
    return list;
  }, []);

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, s.container, { opacity: anim }]}
      pointerEvents="none"
    >
      {hLines.map(({ key, top }) => (
        <View key={key} style={[s.hLine, { top }]} />
      ))}
      {vLines.map(({ key, left }) => (
        <View key={key} style={[s.vLine, { left }]} />
      ))}
      {cells.map(({ key, top, left }) => (
        <View
          key={key}
          style={[s.dot, { top: top - DOT_OFFSET, left: left - DOT_OFFSET }]}
        />
      ))}
    </Animated.View>
  );
});

GridOverlay.displayName = 'GridOverlay';

export default GridOverlay;

const getStyles = (Colors: any) =>
  StyleSheet.create({
    container: {
      overflow: 'hidden',
    },
    hLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: Colors.bgGridLine,
    },
    vLine: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: StyleSheet.hairlineWidth,
      backgroundColor: Colors.bgGridLine,
    },
    dot: {
      position: 'absolute',
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_RADIUS,
      backgroundColor: Colors.bgDot,
    },
  });
