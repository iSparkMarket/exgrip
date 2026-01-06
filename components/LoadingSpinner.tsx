
import React from 'react';

/**
 * Renders a simple loading spinner.
 */
const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center p-4">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
      <span className="ml-2 text-gray-600">Generating code...</span>
    </div>
  );
};

export default LoadingSpinner;
