import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
        Syllabus to Calendar <span className="text-brand-primary">AI</span>
      </h1>
      <p className="mt-4 text-lg text-gray-600 max-w-xl mx-auto">
        Never miss a deadline again. Upload your course syllabi, and let our AI create a personalized calendar file for you in seconds.
      </p>
    </header>
  );
};
