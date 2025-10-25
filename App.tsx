
import React, { useState, useCallback } from 'react';
import { CalendarEvent, AppStatus } from './types';
import { extractTextFromPdfs } from './services/pdfParser';
import { analyzeSyllabi } from './services/geminiService';
import { createIcsFile } from './services/calendarService';
import FileUpload from './components/FileUpload';
import Loader from './components/Loader';
import { Header } from './components/Header';
import { DownloadIcon, AlertTriangleIcon, CheckCircleIcon } from './components/Icons';

const App: React.FC = () => {
  const [files, setFiles] = useState<FileList | null>(null);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [icsContent, setIcsContent] = useState<string | null>(null);

  const handleFileChange = (selectedFiles: FileList | null) => {
    if (selectedFiles && selectedFiles.length > 0) {
      setFiles(selectedFiles);
      setStatus(AppStatus.IDLE);
      setIcsContent(null);
      setErrorMessage(null);
    }
  };
  
  const handleGenerateCalendar = useCallback(async () => {
    if (!files || files.length === 0) {
      setErrorMessage("Please select at least one syllabus PDF file.");
      setStatus(AppStatus.ERROR);
      return;
    }

    setIcsContent(null);
    setErrorMessage(null);
    
    try {
      setStatus(AppStatus.PARSING);
      const syllabiText = await extractTextFromPdfs(files);
      
      if (!syllabiText.trim()) {
        throw new Error("Could not extract any text from the provided PDFs. Please ensure they are not image-based.");
      }
      
      setStatus(AppStatus.ANALYZING);
      const calendarEvents = await analyzeSyllabi(syllabiText);

      if (calendarEvents.length === 0) {
        throw new Error("The AI could not identify any calendar events in the syllabi. Please try with different files.");
      }

      setStatus(AppStatus.GENERATING);
      const icsData = createIcsFile(calendarEvents);
      setIcsContent(icsData);
      setStatus(AppStatus.SUCCESS);

    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "An unknown error occurred.";
      setErrorMessage(`Error: ${message}`);
      setStatus(AppStatus.ERROR);
    }
  }, [files]);

  const downloadIcsFile = () => {
    if (!icsContent) return;
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'syllabus_calendar.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isLoading = status === AppStatus.PARSING || status === AppStatus.ANALYZING || status === AppStatus.GENERATING;

  const renderStatusContent = () => {
    switch(status) {
      case AppStatus.SUCCESS:
        return (
          <div className="text-center p-6 bg-green-50 border border-green-200 rounded-lg animate-fade-in">
            <CheckCircleIcon className="w-12 h-12 text-brand-secondary mx-auto mb-3" />
            <h3 className="text-xl font-semibold text-gray-800">Your Calendar is Ready!</h3>
            <p className="text-gray-600 mt-2 mb-4">Your personalized calendar file has been successfully generated.</p>
            <button
              onClick={downloadIcsFile}
              className="w-full bg-brand-secondary text-white font-bold py-3 px-4 rounded-lg hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-transform transform hover:scale-105"
            >
              <DownloadIcon className="inline-block w-5 h-5 mr-2" />
              Download .ics File
            </button>
             <p className="text-xs text-gray-500 mt-4">Import this file into Google Calendar, Apple Calendar, or any other calendar app.</p>
          </div>
        );
      case AppStatus.ERROR:
        return (
           <div className="text-center p-6 bg-red-50 border border-red-200 rounded-lg animate-fade-in">
             <AlertTriangleIcon className="w-12 h-12 text-red-500 mx-auto mb-3" />
             <h3 className="text-xl font-semibold text-red-700">An Error Occurred</h3>
             <p className="text-red-600 mt-2">{errorMessage}</p>
          </div>
        );
      default:
        return (
          <>
            <FileUpload onFilesSelected={handleFileChange} disabled={isLoading} />
            <div className="mt-6">
              <button
                onClick={handleGenerateCalendar}
                disabled={!files || isLoading}
                className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-lg disabled:bg-indigo-300 disabled:cursor-not-allowed hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-transform transform hover:scale-105 disabled:transform-none"
              >
                {isLoading ? <Loader message={status.replace('_', ' ')} /> : 'Generate Calendar'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-4 text-center">
              Please double-check the generated calendar for accuracy. AI can make mistakes.
            </p>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
       <div className="w-full max-w-2xl mx-auto">
        <Header />
        <main className="mt-8 bg-white p-6 sm:p-10 rounded-2xl shadow-xl transition-all">
          {renderStatusContent()}
        </main>
        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Syllabus to Calendar AI. All rights reserved.</p>
        </footer>
       </div>
    </div>
  );
};

export default App;
