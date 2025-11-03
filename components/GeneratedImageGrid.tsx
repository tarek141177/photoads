
import React from 'react';

interface GeneratedImageGridProps {
  images: string[];
}

const GeneratedImageGrid: React.FC<GeneratedImageGridProps> = ({ images }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
      {images.map((imageSrc, index) => (
        <div key={index} className="group relative overflow-hidden rounded-lg shadow-lg bg-slate-800 border border-slate-700">
          <img
            src={imageSrc}
            alt={`Generated image ${index + 1}`}
            className="w-full h-auto object-cover aspect-square transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-center justify-center">
            <a
              href={imageSrc}
              download={`creative-image-${index + 1}.png`}
              className="bg-indigo-600 text-white py-2 px-4 rounded-lg opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 flex items-center space-x-2 space-x-reverse"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              <span>تحميل</span>
            </a>
          </div>
        </div>
      ))}
    </div>
  );
};

export default GeneratedImageGrid;
