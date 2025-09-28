import React from 'react';
import { motion } from 'framer-motion';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import './ChartSection.css';

const ChartSection = ({ chartData }) => {
  if (!chartData) return null;

  const { monthlyProgress, courseCategories } = chartData;

  return (
    <div className="charts-container">
      {/* Progress Chart */}
      <motion.div 
        className="chart-card chart-large"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="chart-header">
          <h3>Progreso Mensual</h3>
          <p>Estudiantes y proyectos activos</p>
        </div>
        <div className="chart-content">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyProgress}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="month" 
                stroke="#6b7280"
                fontSize={12}
              />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="students" 
                stroke="#4285F4" 
                strokeWidth={3}
                dot={{ fill: '#4285F4', strokeWidth: 2, r: 6 }}
                name="Estudiantes"
              />
              <Line 
                type="monotone" 
                dataKey="projects" 
                stroke="#C41E3A" 
                strokeWidth={3}
                dot={{ fill: '#C41E3A', strokeWidth: 2, r: 6 }}
                name="Proyectos"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Course Categories */}
      <motion.div 
        className="chart-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <div className="chart-header">
          <h3>Categorías de Cursos</h3>
          <p>Distribución por área</p>
        </div>
        <div className="chart-content">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={courseCategories}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {courseCategories.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            {courseCategories.map((category, index) => (
              <div key={index} className="legend-item">
                <div 
                  className="legend-color" 
                  style={{ backgroundColor: category.color }}
                ></div>
                <span className="legend-text">{category.name}</span>
                <span className="legend-value">{category.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Performance Bar Chart */}
      <motion.div 
        className="chart-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="chart-header">
          <h3>Rendimiento por Mes</h3>
          <p>Comparativa de actividad</p>
        </div>
        <div className="chart-content">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyProgress}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="month" 
                stroke="#6b7280"
                fontSize={12}
              />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Bar 
                dataKey="projects" 
                fill="#34A853"
                radius={[4, 4, 0, 0]}
                name="Proyectos"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
};

export default ChartSection;