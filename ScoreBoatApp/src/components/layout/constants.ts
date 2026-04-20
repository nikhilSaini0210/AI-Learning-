import { rs } from '../../utils';

export const GRID_COLS = 8;
export const GRID_ROWS = 14;
export const CELL_W = rs.wp(100) / GRID_COLS;
export const CELL_H = rs.verticalScale(60);
export const DOT_SIZE = rs.scale(2);
export const DOT_RADIUS = rs.scale(1);
export const DOT_OFFSET = rs.scale(1);

export const ICON_DELAYS = [0, 120, 240, 360, 480, 620] as const;
