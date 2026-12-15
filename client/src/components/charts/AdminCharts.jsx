import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const REVENUE_COLORS = ['#E85D04', '#111827', '#FACC15'];
const ROLE_COLORS = ['#E85D04', '#059669', '#111827'];

const tooltipStyle = {
  backgroundColor: '#111827',
  border: 'none',
  borderRadius: '10px',
  color: '#F9FAFB',
  fontSize: '12px',
  boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
};

export function AdminCharts({ charts }) {
  if (!charts) return null;
  const {
    registrationsPerEvent = [],
    monthlyKm = [],
    revenueBreakdown = [],
    roleDistribution = [
      { name: 'Admin', value: 1 },
      { name: 'Organizer', value: 1 },
      { name: 'Runner', value: 7 },
    ],
  } = charts;

  const totalRoles = roleDistribution.reduce((s, r) => s + (r.value || 0), 0);

  return (
    <div className="arc-grid-2" style={{ gap: '1.25rem' }}>
      <div className="arc-card" style={{ padding: '1.15rem' }}>
        <h4 style={{ marginBottom: '0.75rem' }}>Registrations per Event</h4>
        <div style={{ width: '100%', height: 240 }}>
          <ResponsiveContainer>
            <BarChart data={registrationsPerEvent}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(107,114,128,0.18)" vertical={false} />
              <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="registrations" fill="#E85D04" radius={[8, 8, 0, 0]} animationDuration={700} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="arc-card" style={{ padding: '1.15rem' }}>
        <h4 style={{ marginBottom: '0.75rem' }}>Monthly Logged Club KM</h4>
        <div style={{ width: '100%', height: 240 }}>
          <ResponsiveContainer>
            <AreaChart data={monthlyKm}>
              <defs>
                <linearGradient id="arcKmGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E85D04" stopOpacity={0.38} />
                  <stop offset="95%" stopColor="#E85D04" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(107,114,128,0.18)" vertical={false} />
              <XAxis dataKey="month" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="km"
                stroke="#E85D04"
                strokeWidth={2.5}
                fill="url(#arcKmGrad)"
                animationDuration={800}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="arc-card" style={{ padding: '1.15rem' }}>
        <h4 style={{ marginBottom: '0.75rem' }}>Revenue Breakdown (PKR)</h4>
        <div style={{ width: '100%', height: 240 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={revenueBreakdown}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={78}
                paddingAngle={3}
              >
                {revenueBreakdown.map((_, idx) => (
                  <Cell key={idx} fill={REVENUE_COLORS[idx % REVENUE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="arc-card" style={{ padding: '1.15rem', position: 'relative' }}>
        <h4 style={{ marginBottom: '0.75rem' }}>Role / Access Distribution</h4>
        <div style={{ width: '100%', height: 240, position: 'relative' }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={roleDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="48%"
                innerRadius={54}
                outerRadius={80}
                paddingAngle={4}
              >
                {roleDistribution.map((_, idx) => (
                  <Cell key={idx} fill={ROLE_COLORS[idx % ROLE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <div
            style={{
              position: 'absolute',
              top: '44%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              pointerEvents: 'none',
            }}
          >
            <div style={{ fontSize: '1.25rem', fontWeight: 900 }}>{totalRoles}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Users</div>
          </div>
        </div>
      </div>
    </div>
  );
}
