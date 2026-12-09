import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

const data = [
  { name: "At-Risk / Inactive", value: 1839 },
  { name: "Champions / High-Value", value: 1675 },
  { name: "Regular / Developing", value: 2364 }
];

const colors = ["#f59e0b", "#8b7cf6", "#22c7a5"];

export default function SegmentChart() {
  return (
    <div className="panel segment-panel">
      <div className="panel-heading">
        <div><h3>Customer Segments</h3><p>5,878 identified customers</p></div>
      </div>
      <div className="segment-content">
        <div className="donut">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={57} outerRadius={82} paddingAngle={4}>
                {data.map((entry, index) => <Cell key={entry.name} fill={colors[index]}/>)}
              </Pie>
              <Tooltip contentStyle={{background:"#172235",border:"1px solid #34425a",borderRadius:10}}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="legend">
          {data.map((item, index) => (
            <div className="legend-item" key={item.name}>
              <span className="legend-dot" style={{background:colors[index]}}/>
              <div><strong>{item.value.toLocaleString()}</strong><small>{item.name}</small></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
