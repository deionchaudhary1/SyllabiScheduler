import React, { useState, useCallback, useMemo } from 'react';
import { UploadCloudIcon, FileIcon, XIcon } from './Icons';

interface FileUploadProps {
  onFilesSelected: (files: FileList | null) => void;
  disabled: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, disabled }) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newFiles = Array.from(event.target.files);
      setSelectedFiles(newFiles);
      onFilesSelected(event.target.files);
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      // FIX: Replaced `Array.from().forEach()` with a standard for-loop
      // to avoid potential TypeScript type inference issues with FileList.
      const filesArray: File[] = [];
      const dataTransfer = new DataTransfer();
      for (let i = 0; i < droppedFiles.length; i++) {
        const file = droppedFiles[i];
        if (file) {
          filesArray.push(file);
          dataTransfer.items.add(file);
        }
      }
      setSelectedFiles(filesArray);
      onFilesSelected(dataTransfer.files);
    }
  };
  
  // FIX: Wrapped `removeFile` in `useCallback` for performance and to provide a stable function reference for useMemo.
  const removeFile = useCallback((index: number) => {
    const newFiles = [...selectedFiles];
    newFiles.splice(index, 1);
    setSelectedFiles(newFiles);
    
    const dataTransfer = new DataTransfer();
    newFiles.forEach(file => dataTransfer.items.add(file));
    onFilesSelected(newFiles.length > 0 ? dataTransfer.files : null);
  }, [selectedFiles, onFilesSelected]);

  const selectedFileNames = useMemo(() => {
    return selectedFiles.map((file, index) => (
      <div key={file.name + index} className="flex items-center justify-between bg-gray-100 p-2 rounded-md text-sm">
        <div className="flex items-center truncate">
          <FileIcon className="w-5 h-5 text-gray-500 mr-2 flex-shrink-0" />
          <span className="truncate" title={file.name}>{file.name}</span>
        </div>
        <button onClick={() => removeFile(index)} className="ml-2 text-gray-500 hover:text-red-500 p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-red-400">
          <XIcon className="w-4 h-4" />
        </button>
      </div>
    ));
  }, [selectedFiles, removeFile]);

  return (
    <div>
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200
          ${disabled ? 'cursor-not-allowed bg-gray-100' : 'cursor-pointer'}
          ${isDragging ? 'border-brand-primary bg-indigo-50' : 'border-gray-300 hover:border-brand-primary'}
        `}
      >
        <input
          type="file"
          id="file-upload"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={handleFileChange}
          accept=".pdf"
          multiple
          disabled={disabled}
        />
        <label htmlFor="file-upload" className={`flex flex-col items-center justify-center space-y-2 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
            <UploadCloudIcon className="w-12 h-12 text-gray-400" />
            <p className="text-gray-600 font-semibold">
              <span className="text-brand-primary">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500">PDF files only</p>
        </label>
      </div>
      {selectedFiles.length > 0 && (
        <div className="mt-4 space-y-2">
            <h3 className="font-semibold text-gray-700">Selected Syllabi:</h3>
            {selectedFileNames}
        </div>
      )}
    </div>
  );
};

export default FileUpload;