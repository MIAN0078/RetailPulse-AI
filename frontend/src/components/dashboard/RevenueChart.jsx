import {
  ResponsiveContainer, AreaChart, Area, XAxis,
  YAxis, CartesianGrid, Tooltip
} from "recharts";

const data = [
  { day: "Mon", revenue: 26459 },
  { day: "Tue", revenue: 31347 },
  { day: "Wed", revenue: 28500 },
  { day: "Thu", revenue: 35337 },
  { day: "Fri", revenue: 25740 },
  { day: "Sat", revenue: 93 },
  { day: "Sun", revenue: 16844 }
];

export default function RevenueChart() {
  return (
    <div className="panel">
      <div className="panel-heading">
        <div><h3>Revenue Overview</h3><p>Historical daily revenue pattern</p></div>
        <span className="chart-tag">Historical sample</span>
      </div>
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7c6cf2" stopOpacity={0.35}/>
                <stop offset="95%" stopColor="#7c6cf2" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#263247" strokeDasharray="4 4" vertical={false}/>
            <XAxis dataKey="day" stroke="#8793a8" axisLine={false} tickLine={false}/>
            <YAxis stroke="#8793a8" axisLine={false} tickLine={false}/>
            <Tooltip contentStyle={{background:"#172235",border:"1px solid #34425a",borderRadius:10}}/>
            <Area type="monotone" dataKey="revenue" stroke="#8b7cf6" strokeWidth={3} fill="url(#revenueFill)"/>
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
