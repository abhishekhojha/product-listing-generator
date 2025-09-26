"use client";

import { useState, useRef, useEffect } from "react"; // NEW: Imported useRef and useEffect
import { toast } from "sonner";

// Define a type for our structured product data
type ProductListing = {
  title: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  tags: string[];
};

export default function HomePage() {
  // State for form inputs
  const [productName, setProductName] = useState("");
  const [features, setFeatures] = useState("");
  const [keywords, setKeywords] = useState("");
  const [tone, setTone] = useState("Persuasive");

  // State for API response and loading status
  const [isLoading, setIsLoading] = useState(false);
  const [productListing, setProductListing] = useState<ProductListing | null>(null);
  const [error, setError] = useState<string | null>(null);

  // State to track which field is copied
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // NEW: Create a ref for the results container
  const resultsRef = useRef<HTMLDivElement>(null);

  // NEW: useEffect to scroll to results when they appear
  useEffect(() => {
    if (productListing && resultsRef.current) {
      resultsRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [productListing]); // This effect runs only when productListing changes

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setProductListing(null);
    setError(null);

    try {
      const response = await fetch('/api/generate-listing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName, features, keywords, tone }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate listing.');
      }
      const data: ProductListing = await response.json();
      setProductListing(data);
      toast.success('Listing generated successfully!');
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const CopyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>
  );
  
  const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
  );

  return (
    <main className="flex min-h-screen w-full flex-col items-center p-4 sm:p-8 md:p-12">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
              AI Product Listing Generator
            </h1>
            <p className="mt-4 text-lg text-white/80">
              Create compelling, SEO-optimized product listings in seconds.
            </p>
        </div>

        {/* Glassmorphism Card */}
        <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="productName" className="text-sm font-medium text-white">
                Product Name
              </label>
              <input
                type="text" id="productName" value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full p-3 bg-white/20 text-white rounded-lg border-2 border-transparent focus:border-white/50 focus:ring-0 transition-all"
                placeholder="e.g., Ergonomic Office Chair" required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="features" className="text-sm font-medium text-white">
                Key Features & Details
              </label>
              <textarea
                id="features" rows={3} value={features}
                onChange={(e) => setFeatures(e.target.value)}
                className="w-full p-3 bg-white/20 text-white rounded-lg border-2 border-transparent focus:border-white/50 focus:ring-0 transition-all"
                placeholder="e.g., Lumbar support, breathable mesh, 4D armrests" required
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="keywords" className="text-sm font-medium text-white">
                  Target Keywords
                </label>
                <input
                  type="text" id="keywords" value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  className="w-full p-3 bg-white/20 text-white rounded-lg border-2 border-transparent focus:border-white/50 focus:ring-0 transition-all"
                  placeholder="e.g., office chair, ergonomic, desk" required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="tone" className="text-sm font-medium text-white">
                  Tone
                </label>
                <select
                  id="tone" value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full p-3 bg-white/20 text-white rounded-lg border-2 border-transparent focus:border-white/50 focus:ring-0 transition-all appearance-none"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23fff' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
                >
                  <option className="bg-gray-800">Persuasive</option>
                  <option className="bg-gray-800">Luxury</option>
                  <option className="bg-gray-800">Playful</option>
                  <option className="bg-gray-800">Professional</option>
                </select>
              </div>
            </div>

            <button
              type="submit" disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-white font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 transition-all transform hover:scale-105"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : '✨'}
              <span>{isLoading ? "Generating..." : "Generate Listing"}</span>
            </button>
          </form>
        </div>

        {error && <div className="mt-8 text-center text-red-300 bg-red-500/20 p-4 rounded-lg">{error}</div>}
      
        {/* NEW: Attach the ref to this container div */}
        <div ref={resultsRef} className="w-full mt-12 space-y-6 animate-fade-in">
            {productListing && Object.entries(productListing).map(([key, value]) => (
                <div key={key} className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-white/20">
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="text-lg font-semibold capitalize text-white">
                          {key.replace(/([A-Z])/g, ' $1')}
                        </h3>
                        <button onClick={() => handleCopy(Array.isArray(value) ? value.join(", ") : value, key)} 
                                className="flex items-center gap-2 text-sm font-medium text-white/70 hover:text-white transition-colors focus:outline-none">
                          {copiedField === key ? <CheckIcon /> : <CopyIcon />}
                          <span>{copiedField === key ? 'Copied!' : 'Copy'}</span>
                        </button>
                    </div>
                    {key === 'tags' && Array.isArray(value) ? (
                        <div className="flex flex-wrap gap-2">
                          {value.map(tag => <span key={tag} className="px-3 py-1 text-xs font-medium bg-white/20 text-white rounded-full">{tag}</span>)}
                        </div>
                    ) : (
                      <p className="text-white/80 whitespace-pre-wrap">{value}</p>
                    )}
                </div>
            ))}
        </div>
      </div>
    </main>
  );
}