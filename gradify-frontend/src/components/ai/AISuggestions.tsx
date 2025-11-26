import React, { useState } from 'react';
import { useAISuggestions } from '../../hooks/useAI';
import type { AISuggestion } from '../../services/aiService';

interface AISuggestionsProps {
  className?: string;
  type?: string;
  autoRefresh?: boolean;
}

export const AISuggestions: React.FC<AISuggestionsProps> = ({ 
  className, 
  type, 
  autoRefresh = false 
}) => {
  const [filter, setFilter] = useState<string>('all');
  const { 
    suggestions, 
    loading, 
    error, 
    total, 
    refresh, 
    acceptSuggestion, 
    rejectSuggestion, 
    rateSuggestion 
  } = useAISuggestions({ 
    type, 
    status: filter === 'all' ? undefined : filter,
    autoRefresh 
  });

  const [expandedSuggestion, setExpandedSuggestion] = useState<string | null>(null);

  const handleAccept = async (suggestionId: string) => {
    const success = await acceptSuggestion(suggestionId);
    if (success) {
      // Optionally show success message
      console.log('Suggestion accepted successfully');
    }
  };

  const handleReject = async (suggestionId: string) => {
    const success = await rejectSuggestion(suggestionId);
    if (success) {
      // Optionally show success message
      console.log('Suggestion rejected successfully');
    }
  };

  const handleRate = async (suggestionId: string, rating: number) => {
    const success = await rateSuggestion(suggestionId, rating);
    if (success) {
      // Optionally show success message
      console.log('Suggestion rated successfully');
    }
  };

  const renderSuggestion = (suggestion: AISuggestion) => {
    const isExpanded = expandedSuggestion === suggestion.id;
    
    return (
      <div 
        key={suggestion.id} 
        className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg text-gray-900">{suggestion.title}</h3>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 text-xs rounded-full ${
              suggestion.priority === 'high' ? 'bg-red-100 text-red-800' :
              suggestion.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
              'bg-green-100 text-green-800'
            }`}>
              {suggestion.priority}
            </span>
            <span className={`px-2 py-1 text-xs rounded-full ${
              suggestion.status === 'pending' ? 'bg-blue-100 text-blue-800' :
              suggestion.status === 'accepted' ? 'bg-green-100 text-green-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {suggestion.status}
            </span>
          </div>
        </div>

        <p className="text-gray-600 mb-3">{suggestion.description}</p>

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">
              Category: <span className="font-medium">{suggestion.category}</span>
            </span>
            <span className="text-sm text-gray-500">
              Confidence: <span className="font-medium">{Math.round(suggestion.confidence_score * 100)}%</span>
            </span>
            <span className="text-sm text-gray-500">
              Relevance: <span className="font-medium">{Math.round(suggestion.relevance_score * 100)}%</span>
            </span>
          </div>
          <button
            onClick={() => setExpandedSuggestion(isExpanded ? null : suggestion.id)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            {isExpanded ? 'Show Less' : 'Show More'}
          </button>
        </div>

        {isExpanded && (
          <div className="border-t pt-3 mt-3">
            <div className="mb-4">
              <h4 className="font-medium mb-2">Full Content:</h4>
              <div className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 p-3 rounded">
                {suggestion.content}
              </div>
            </div>

            {suggestion.user_feedback && (
              <div className="mb-4">
                <h4 className="font-medium mb-2">Your Feedback:</h4>
                <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded">
                  {suggestion.user_feedback}
                </p>
              </div>
            )}

            {suggestion.rating && (
              <div className="mb-4">
                <h4 className="font-medium mb-2">Rating:</h4>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`text-lg ${
                        star <= suggestion.rating! ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {suggestion.status === 'pending' && (
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => handleAccept(suggestion.id)}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-medium"
            >
              Accept
            </button>
            <button
              onClick={() => handleReject(suggestion.id)}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium"
            >
              Reject
            </button>
            <div className="flex items-center gap-1 ml-4">
              <span className="text-sm text-gray-600">Rate:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => handleRate(suggestion.id, star)}
                  className="text-lg text-gray-300 hover:text-yellow-400 transition-colors"
                >
                  ★
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="text-xs text-gray-400 mt-3">
          Created: {new Date(suggestion.created_at).toLocaleDateString()}
          {suggestion.viewed_at && (
            <span className="ml-4">
              Viewed: {new Date(suggestion.viewed_at).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
    );
  };

  if (loading && suggestions.length === 0) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Loading AI suggestions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            AI Suggestions {total > 0 && `(${total})`}
          </h2>
          <button
            onClick={refresh}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-4">
          {['all', 'pending', 'accepted', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}

      {suggestions.length === 0 && !loading ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🤖</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No AI suggestions available</h3>
          <p className="text-gray-600">
            {filter === 'all' 
              ? 'Start using Gradify to get personalized AI suggestions based on your academic activities.'
              : `No ${filter} suggestions found. Try a different filter.`
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {suggestions.map(renderSuggestion)}
        </div>
      )}
    </div>
  );
};

export default AISuggestions;
