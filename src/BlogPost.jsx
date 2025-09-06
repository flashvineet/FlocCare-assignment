import React, { useState, useEffect } from 'react';


const App = () => {
    const [prompt, setPrompt] = useState('');
    const [blogContent, setBlogContent] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent';
    const API_KEY = "AIzaSyBifFuWw3aKyg9uBT0Bb0ST4JurItJ6lvM"; 

    useEffect(() => {
        const script = document.createElement('script');
        script.src = "https://cdn.tailwindcss.com";
        document.head.appendChild(script);
        return () => {
            if (document.head.contains(script)) {
                document.head.removeChild(script);
            }
        };
    }, []);

    const markdownToHtml = (markdown) => {
        const lines = markdown.split('\n');
        let html = '';
        let listOpen = false;

        lines.forEach(line => {
            const trimmedLine = line.trim();

            if (trimmedLine.startsWith('### ')) {
                if (listOpen) { html += '</ul>'; listOpen = false; }
                html += `<h3>${trimmedLine.substring(4)}</h3>`;
            } else if (trimmedLine.startsWith('## ')) {
                if (listOpen) { html += '</ul>'; listOpen = false; }
                html += `<h2>${trimmedLine.substring(3)}</h2>`;
            } else if (trimmedLine.startsWith('# ')) {
                if (listOpen) { html += '</ul>'; listOpen = false; }
                html += `<h1>${trimmedLine.substring(2)}</h1>`;
            }
            else if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
                if (!listOpen) { html += '<ul>'; listOpen = true; }
                html += `<li>${trimmedLine.substring(2)}</li>`;
            }
            else if (trimmedLine.match(/^\d+\. /)) {
                if (!listOpen) { html += '<ol>'; listOpen = true; }
                const content = trimmedLine.substring(trimmedLine.indexOf('.') + 1).trim();
                html += `<li>${content}</li>`;
            }
            else if (trimmedLine === '') {
                if (listOpen) { html += '</ul>'; listOpen = false; }
            }
            else {
                if (listOpen) { html += '</ul>'; listOpen = false; }
                html += `<p>${trimmedLine}</p>`;
            }
        });

        if (listOpen) {
            html += '</ul>';
        }

        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        
        html = html.replace(/<p><\/p>/g, '');

        return html;
    };

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            setError('Please enter a prompt to generate a blog post.');
            setBlogContent('');
            return;
        }

        if (API_KEY === 'YOUR_API_KEY_HERE' || API_KEY === '') {
            setError('Please provide a valid API key to use the service.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setBlogContent('');

        const systemPrompt = "Act as a professional content writer and blogger. Create a well-formatted, 1000-word blog post based on the user's prompt. The post should include a clear title, an introduction, multiple body paragraphs with descriptive subheadings, and a concise conclusion. The content must be engaging and informative. Use markdown to format the post with headings (`#`, `##`), bullet points (`-`), and bold text (`**`). Do not include any introductory or concluding text outside of the markdown content itself.";

        const payload = {
            contents: [{
                parts: [{ text: prompt }]
            }],
            systemInstruction: {
                parts: [{ text: systemPrompt }]
            },
        };

        try {
            const response = await fetch(`${API_URL}?key=${API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('API Error:', errorData);
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            const result = await response.json();
            const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

            if (text) {
                const generatedHtml = markdownToHtml(text);
                setBlogContent(generatedHtml);
            } else {
                setError('Failed to generate content. The API response was empty. Please try a different prompt.');
            }

        } catch (err) {
            console.error('Error generating blog:', err);
            setError(`An error occurred: ${err.message}. Please check your API key and network connection.`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <style>{`
                /* Custom CSS for the loading spinner */
                .spinner {
                    width: 2rem;
                    height: 2rem;
                    border: 4px solid #f3f3f3;
                    border-top: 4px solid #3b82f6;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                }
                
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                
                /* Custom styles for blog post content */
                .prose {
                    h1, h2, h3, h4, h5, h6 {
                        font-family: 'Inter', sans-serif;
                        font-weight: 700;
                        margin-top: 1.5rem;
                        margin-bottom: 0.5rem;
                        line-height: 1.25;
                    }
                
                    h1 {
                        font-size: 2.25rem;
                    }
                    h2 {
                        font-size: 1.875rem;
                    }
                    h3 {
                        font-size: 1.5rem;
                    }
                
                    p {
                        margin-top: 1rem;
                        margin-bottom: 1rem;
                        line-height: 1.75;
                    }
                
                    ul, ol {
                        margin-top: 1rem;
                        margin-bottom: 1rem;
                        padding-left: 1.5rem;
                    }
                    
                    li {
                        margin-bottom: 0.5rem;
                    }
                    
                    strong, em {
                        font-weight: 600;
                    }
                }
            `}</style>
            <div className="bg-gray-50 text-gray-800 font-inter min-h-screen flex items-center justify-center">
                <div className="container mx-auto p-4 md:p-8 max-w-4xl">
    
                    {/* Header */}
                    <header className="bg-white rounded-xl shadow-lg p-6 mb-8 text-center">
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">AI Blog Generator</h1>
                        <p className="text-gray-600">Enter a prompt and let AI create a 1000-word blog post for you.</p>
                    </header>
    
                    {/* Prompt Section */}
                    <section className="bg-white rounded-xl shadow-lg p-6 mb-8">
                        <div className="mb-4">
                            <label htmlFor="prompt-input" className="block text-lg font-medium text-gray-700 mb-2">Your Prompt</label>
                            <textarea
                                id="prompt-input"
                                rows="6"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                                placeholder="e.g., The future of renewable energy and its impact on the economy."
                            />
                        </div>
                        <button
                            id="generate-button"
                            onClick={handleGenerate}
                            disabled={isLoading}
                            className="w-full py-3 px-4 bg-blue-600 text-white font-semibold rounded-md shadow-md hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? 'Generating...' : 'Generate Blog'}
                        </button>
                    </section>
    
                    {/* Loading Indicator */}
                    {isLoading && (
                        <div id="loading-indicator" className="flex justify-center items-center py-8">
                            <div className="spinner"></div>
                            <p className="ml-4 text-lg text-gray-600">Generating your blog post...</p>
                        </div>
                    )}
    
                    {/* Blog Content Display */}
                    {error && (
                        <section id="blog-error" className="bg-white rounded-xl shadow-lg p-6 min-h-[100px] flex items-center justify-center">
                            <p className="text-red-500 text-center">{error}</p>
                        </section>
                    )}
    
                    {blogContent && !isLoading && (
                        <section
                            id="blog-content"
                            className="bg-white rounded-xl shadow-lg p-6 min-h-[300px] prose lg:prose-lg max-w-none"
                            dangerouslySetInnerHTML={{ __html: blogContent }}
                        />
                    )}
    
                </div>
            </div>
        </>
    );
};

export default App;
