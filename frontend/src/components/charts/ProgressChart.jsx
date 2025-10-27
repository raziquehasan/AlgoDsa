import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
);

export const ProgressLineChart = ({ data, title = "Progress Over Time" }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: title,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="h-64 w-full">
      <Line options={options} data={data} />
    </div>
  );
};

export const TopicMasteryChart = ({ data, title = "Topic Mastery" }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
      },
      title: {
        display: true,
        text: title,
      },
    },
  };

  return (
    <div className="h-64 w-full">
      <Doughnut options={options} data={data} />
    </div>
  );
};

export const SubmissionChart = ({ data, title = "Submission Statistics" }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: title,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="h-64 w-full">
      <Bar options={options} data={data} />
    </div>
  );
};

export const ActivityHeatmap = ({ data, year = new Date().getFullYear() }) => {
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getActivityLevel = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    const activity = data[dateStr];
    if (!activity) return 0;
    return Math.min(activity.level || 0, 4);
  };

  const getActivityColor = (level) => {
    const colors = [
      'bg-muted', // No activity
      'bg-green-200 dark:bg-green-900', // Low
      'bg-green-300 dark:bg-green-700', // Medium
      'bg-green-400 dark:bg-green-600', // High
      'bg-green-500 dark:bg-green-500'  // Very high
    ];
    return colors[level] || colors[0];
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Activity in {year}</h3>
      <div className="grid grid-cols-12 gap-1">
        {months.map((month, monthIndex) => (
          <div key={month} className="space-y-1">
            <div className="text-xs text-muted-foreground text-center mb-1">
              {month}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: getDaysInMonth(monthIndex, year) }, (_, day) => {
                const date = new Date(year, monthIndex, day + 1);
                const level = getActivityLevel(date);
                return (
                  <div
                    key={day}
                    className={`w-3 h-3 rounded-sm ${getActivityColor(level)}`}
                    title={`${date.toDateString()}: ${data[date.toISOString().split('T')[0]]?.count || 0} problems`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
      
      <div className="flex items-center justify-between mt-4 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex space-x-1">
          {[0, 1, 2, 3, 4].map(level => (
            <div
              key={level}
              className={`w-3 h-3 rounded-sm ${getActivityColor(level)}`}
            />
          ))}
        </div>
        <span>More</span>
      </div>
    </div>
  );
};
