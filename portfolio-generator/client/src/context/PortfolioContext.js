import React, { createContext, useContext, useState, useCallback } from 'react';

const PortfolioContext = createContext();

const defaultPortfolio = {
  templateId: 'modern',
  personalInfo: { name: '', title: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '', avatar: '' },
  bio: '',
  skills: [],
  projects: [],
  experience: [],
  education: [],
  certifications: [],
  socialLinks: { twitter: '', instagram: '', youtube: '', medium: '' },
  theme: { primaryColor: '#6366f1', accentColor: '#f59e0b', font: 'DM Sans', darkMode: true },
  score: null,
};

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState(defaultPortfolio);
  const [currentStep, setCurrentStep] = useState(0);
  const [savedId, setSavedId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const updatePortfolio = useCallback((updates) => {
    setPortfolio(prev => ({ ...prev, ...updates }));
  }, []);

  const updateSection = useCallback((section, value) => {
    setPortfolio(prev => ({ ...prev, [section]: value }));
  }, []);

  const resetPortfolio = useCallback(() => {
    setPortfolio(defaultPortfolio);
    setSavedId(null);
    setCurrentStep(0);
  }, []);

  return (
    <PortfolioContext.Provider value={{
      portfolio, setPortfolio, updatePortfolio, updateSection,
      currentStep, setCurrentStep,
      savedId, setSavedId,
      isSaving, setIsSaving,
      resetPortfolio,
    }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
