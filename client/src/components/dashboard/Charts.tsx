import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = ["#2563EB", "#EF4444", "#22C55E", "#F59E0B"];

export default function Charts() {
  const statusData = [
    { name: "En stage", value: 128 },
    { name: "Sans stage", value: 42 },
  ];

  const repartitionData = [
    { name: "CHU Alger", value: 36 },
    { name: "Hôpital Oran", value: 28 },
    { name: "Hôpital Constantine", value: 22 },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Pie chart */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-semibold mb-4">Statut des étudiants</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={statusData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            >
              {statusData.map((_, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Bar chart */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-semibold mb-4">Répartition par établissement</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={repartitionData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value">
              {repartitionData.map((_, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
