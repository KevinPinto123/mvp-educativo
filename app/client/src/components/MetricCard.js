import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import './MetricCard.css';

const MetricCard = ({ title, value, icon: Icon, color, trend }) => {
  const isPositiveTrend = trend && trend.startsWith('+');
  
  const colorClasses = {
    blue: 'metric-card-blue',
    green: 'metric-card-green',
    yellow: 'metric-card-yellow',
    red: 'metric-card-red'
  };

  return (
    <motion.div 
      className={`metric-card ${colorClasses[color]}`}
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <div className="metric-header">
        <div className="metric-icon">
          <Icon size={24} />
        </div>
        {trend && (
          <div className={`metric-trend ${isPositiveTrend ? 'positive' : 'negative'}`}>
            {isPositiveTrend ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {trend}
          </div>
        )}
      </div>
      
      <div className="metric-content">
        <div className="metric-value">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        <div className="metric-title">{title}</div>
      </div>
      
      <div className="metric-background">
        <Icon size={80} />
      </div>
    </motion.div>
  );
};

export default MetricCard;