import React, { useState, useCallback, useEffect } from 'react';
import { generateCreativeImages } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import GeneratedImageGrid from './components/GeneratedImageGrid';
import Loader from './components/Loader';

const App: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showHeader, setShowHeader] = useState<boolean>(true);

  useEffect(() => {
    // Check for URL parameters to configure the iframe
    const params = new URLSearchParams(window.location.search);
    const initialPrompt = params.get('prompt');
    const hideHeader = params.get('hideHeader') === 'true';

    if (initialPrompt) {
      setPrompt(initialPrompt);
    }
    if (hideHeader) {
      setShowHeader(false);
    }
  }, []);


  const handleImageUpload = (file: File) => {
    setUploadedImage(file);
    setError(null);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    if (!uploadedImage) {
      setError('يرجى رفع صورة للمنتج أولاً.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);
    window.parent.postMessage({ type: 'GENERATION_START' }, '*');

    try {
      const base64Image = await fileToBase64(uploadedImage);
      const mimeType = uploadedImage.type;
      const images = await generateCreativeImages(base64Image, mimeType, prompt);
      setGeneratedImages(images);
      window.parent.postMessage({ type: 'GENERATION_SUCCESS', payload: { images } }, '*');
    } catch (err) {
      const errorMessage = 'عذرًا، حدث خطأ ما أثناء إنشاء الصور. يرجى المحاولة مرة أخرى.';
      console.error(err);
      setError(errorMessage);
      window.parent.postMessage({ type: 'GENERATION_ERROR', payload: { error: errorMessage } }, '*');
    } finally {
      setIsLoading(false);
    }
  }, [uploadedImage, prompt]);

  return (
    <div className="bg-transparent text-white h-full">
      <div className="container mx-auto px-4 py-8">
        {showHeader && (
            <header className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-indigo-500 text-transparent bg-clip-text">
                مولّد الصور التسويقية
            </h1>
            <p className="text-lg text-slate-300 max-w-2xl mx-auto">
                ارفع صورة لمنتجك واحصل على 5 أفكار إعلانية إبداعية لزيادة تفاعل حملاتك.
            </p>
            </header>
        )}

        <main>
          <form
            onSubmit={handleSubmit}
            className="max-w-xl mx-auto bg-slate-800 p-8 rounded-2xl shadow-lg border border-slate-700"
          >
            <div className="space-y-6">
              <ImageUploader onImageUpload={handleImageUpload} />
              <div>
                <label htmlFor="prompt" className="block text-sm font-medium text-slate-300 mb-2">
                  وصف إضافي (اختياري)
                </label>
                <input
                  id="prompt"
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="مثال: خلفية طبيعية، إضاءة دافئة"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>
            </div>
            {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
            <button
              type="submit"
              disabled={isLoading || !uploadedImage}
              className="w-full mt-8 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 space-x-reverse"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>جاري الإنشاء...</span>
                </>
              ) : (
                'أنشئ الصور الإبداعية'
              )}
            </button>
          </form>

          {isLoading && <Loader />}

          {generatedImages.length > 0 && (
            <div className="mt-16">
              <h2 className="text-3xl font-bold text-center mb-8">الصور المُنشأة</h2>
              <GeneratedImageGrid images={generatedImages} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;