import React, { useState } from 'react';
import { useResearchAnalysis } from '../../hooks/useAI';

interface ResearchAnalyzerProps {
  className?: string;
}

export const ResearchAnalyzer: React.FC<ResearchAnalyzerProps> = ({ className }) => {
  const [paperContent, setPaperContent] = useState('');
  const [metadata, setMetadata] = useState('{}');
  const { loading, error, lastAnalysis, analyzePaper } = useResearchAnalysis();

  const handleAnalyze = async () => {
    if (!paperContent.trim()) return;

    try {
      let parsedMetadata = {};
      if (metadata.trim()) {
        parsedMetadata = JSON.parse(metadata);
      }
      await analyzePaper(paperContent, parsedMetadata);
    } catch (err) {
      console.error('Error analyzing paper:', err);
    }
  };

  const renderAnalysisResults = () => {
    if (!lastAnalysis) return null;

    const analysis = lastAnalysis.analysis;

    return (
      <div className="space-y-6 mt-6">
        <hr className="border-gray-200" />
        
        {/* Summary */}
        {analysis.summary && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
              📄 Summary
            </h3>
            <p className="text-gray-600">{analysis.summary}</p>
          </div>
        )}

        {/* Key Findings */}
        {analysis.key_findings && analysis.key_findings.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              💡 Key Findings
            </h3>
            <ul className="space-y-2">
              {analysis.key_findings.map((finding: string, index: number) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-yellow-500 mt-1">⭐</span>
                  <span className="text-gray-700">{finding}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Research Areas */}
        {analysis.research_areas && analysis.research_areas.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              📈 Research Areas
            </h3>
            <div className="flex flex-wrap gap-2">
              {analysis.research_areas.map((area: string, index: number) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Collaboration Potential */}
        {analysis.collaboration_potential && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              👥 Collaboration Potential
            </h3>
            <div className="space-y-3">
              {analysis.collaboration_potential.suggested_collaborators && (
                <div>
                  <h4 className="font-medium mb-2">Suggested Collaborators</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.collaboration_potential.suggested_collaborators.map((collaborator: string, index: number) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm border border-green-200"
                      >
                        {collaborator}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {analysis.collaboration_potential.research_opportunities && (
                <div>
                  <h4 className="font-medium mb-2">Research Opportunities</h4>
                  <ul className="space-y-1">
                    {analysis.collaboration_potential.research_opportunities.map((opportunity: string, index: number) => (
                      <li key={index} className="text-gray-600">
                        • {opportunity}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Relevance Score */}
        {analysis.relevance_score !== undefined && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h3 className="font-semibold text-lg mb-3">Relevance Score</h3>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${analysis.relevance_score * 100}%` }}
                />
              </div>
              <span className="text-sm font-medium">
                {Math.round(analysis.relevance_score * 100)}%
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={className}>
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Research Paper Analyzer</h2>
          <p className="text-gray-600 mt-1">
            Analyze research papers to get insights, key findings, and collaboration opportunities
          </p>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label htmlFor="paper-content" className="block text-sm font-medium text-gray-700 mb-2">
              Paper Content
            </label>
            <textarea
              id="paper-content"
              placeholder="Paste your research paper content here..."
              value={paperContent}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setPaperContent(e.target.value)}
              className="w-full min-h-[200px] px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical"
            />
          </div>

          <div>
            <label htmlFor="metadata" className="block text-sm font-medium text-gray-700 mb-2">
              Metadata (Optional JSON)
            </label>
            <textarea
              id="metadata"
              placeholder='{"title": "Paper Title", "authors": ["Author 1"], "journal": "Journal Name"}'
              value={metadata}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setMetadata(e.target.value)}
              className="w-full h-20 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical"
            />
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded-md">
              <strong>Error:</strong> {error}
            </div>
          )}

          <button 
            onClick={handleAnalyze} 
            disabled={loading || !paperContent.trim()}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Analyzing Paper...
              </span>
            ) : (
              'Analyze Paper'
            )}
          </button>

          {renderAnalysisResults()}
        </div>
      </div>
    </div>
  );
};

export default ResearchAnalyzer;
