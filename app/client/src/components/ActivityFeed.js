import React from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Upload, 
  Brain, 
  User,
  Clock,
  Heart
} from 'lucide-react';
import './ActivityFeed.css';

const ActivityFeed = ({ activities }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'course':
        return BookOpen;
      case 'project':
        return Upload;
      case 'ai':
        return Brain;
      case 'inclusive':
        return Heart;
      default:
        return User;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'course':
        return 'activity-course';
      case 'project':
        return 'activity-project';
      case 'ai':
        return 'activity-ai';
      case 'inclusive':
        return 'activity-inclusive';
      default:
        return 'activity-default';
    }
  };

  return (
    <div className="activity-feed">
      <div className="activity-list">
        {activities.map((activity, index) => {
          const Icon = getActivityIcon(activity.type);
          const colorClass = getActivityColor(activity.type);
          
          return (
            <motion.div
              key={activity.id}
              className="activity-item"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <div className={`activity-icon ${colorClass}`}>
                <Icon size={18} />
              </div>
              
              <div className="activity-content">
                <div className="activity-header">
                  <span className="activity-user">{activity.user}</span>
                  <div className="activity-time">
                    <Clock size={14} />
                    {activity.time}
                  </div>
                </div>
                <div className="activity-action">
                  {activity.action}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      
      {/* Activity Summary */}
      <div className="activity-summary">
        <div className="summary-item">
          <div className="summary-icon activity-course">
            <BookOpen size={16} />
          </div>
          <div className="summary-text">
            <span className="summary-count">12</span>
            <span className="summary-label">Cursos hoy</span>
          </div>
        </div>
        
        <div className="summary-item">
          <div className="summary-icon activity-project">
            <Upload size={16} />
          </div>
          <div className="summary-text">
            <span className="summary-count">8</span>
            <span className="summary-label">Proyectos</span>
          </div>
        </div>
        
        <div className="summary-item">
          <div className="summary-icon activity-ai">
            <Brain size={16} />
          </div>
          <div className="summary-text">
            <span className="summary-count">24</span>
            <span className="summary-label">IA Requests</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityFeed;