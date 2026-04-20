declare module "react-pie-chart-easy" {
  import { FC } from "react";

  interface PieData {
    title?: string;
    value: number;
    color?: string;
  }

  interface ReactPieChartProps {
    data: PieData[];
    backgroundColor?: string[];
    borderColor?: string[];
    radius?: number;
    animate?: "yes" | "no";
    zoom?: boolean;
    rotate?: number;
    cutout?: number;
    showLegend?: boolean;
  }

  const ReactPieChart: FC<ReactPieChartProps>;
  export default ReactPieChart;
}
