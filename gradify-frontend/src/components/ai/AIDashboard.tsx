import React from 'react';
import { useAIInsights, useTrendingData } from '../../hooks/useAI';

interface AIDashboardProps {
  userProfile?: Record<string, any>;
  className?: string;
}

export const AIDashboard: React.FC<AIDashboardProps> = ({ userProfile, className }) => {
  const { insights, analytics, loading: insightsLoading, error: insightsError } = useAIInsights(userProfile);
  const { 
    technologies, 
    researchTrends, 
    loading: trendsLoading, 
    error: trendsError 
  } = useTrendingData();

  const loading = insightsLoading || trendsLoading;
  const error = insightsError || trendsError;

  const renderInsightsSection = () => {
    if (!insights) return null;

    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <span className="text-2xl">🎯</span>
          Personalized Insights
        </h3>
        
        {insights.research_suggestions && insights.research_suggestions.length > 0 && (
          <div className="mb-6">
            <h4 className="font-medium mb-3 text-gray-900">Research Suggestions</h4>
            <div className="space-y-3">
              {insights.research_suggestions.slice(0, 3).map((suggestion: any, index: number) => (
                <div key={index} className="bg-blue-50 border border-blue-200 rounded p-3">
                  <h5 className="font-medium text-blue-900 mb-1">{suggestion.title}</h5>
                  <p className="text-blue-800 text-sm">{suggestion.description}</p>
                  {suggestion.relevance_score && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs text-blue-700">Relevance:</span>
                      <div className="flex-1 bg-blue-200 rounded-full h-1.5 max-w-24">
                        <div
                          className="bg-blue-600 h-1.5 rounded-full"
                          style={{ width: `${suggestion.relevance_score * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-blue-700">
                        {Math.round(suggestion.relevance_score * 100)}%
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-xs text-gray-500">
          Insights generated: {new Date(insights.insights_generated_at).toLocaleString()}
        </div>
      </div>
    );
  };

  const renderAnalyticsSection = () => {
    if (!analytics) return null;

    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <span className="text-2xl">📊</span>
          Academic Analytics
        </h3>
        
        {analytics.research_trends && (
          <div className="mb-6">
            <h4 className="font-medium mb-3 text-gray-900">Research Trends</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(analytics.research_trends).slice(0, 6).map(([key, value]: [string, any]) => (
                <div key={key} className="bg-gray-50 p-3 rounded">
                  <div className="text-sm text-gray-600 capitalize mb-1">
                    {key.replace('_', ' ')}
                  </div>
                  <div className="font-semibold text-gray-900">
                    {typeof value === 'object' ? JSON.stringify(value) : value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {analytics.collaboration_opportunities && analytics.collaboration_opportunities.length > 0 && (
          <div className="mb-6">
            <h4 className="font-medium mb-3 text-gray-900">Collaboration Opportunities</h4>
            <div className="space-y-2">
              {analytics.collaboration_opportunities.slice(0, 3).map((opportunity: any, index: number) => (
                <div key={index} className="bg-green-50 border border-green-200 rounded p-3">
                  <h5 className="font-medium text-green-900 mb-1">{opportunity.title}</h5>
                  <p className="text-green-800 text-sm">{opportunity.description}</p>
                  {opportunity.match_score && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs text-green-700">Match:</span>
                      <div className="flex-1 bg-green-200 rounded-full h-1.5 max-w-24">
                        <div
                          className="bg-green-600 h-1.5 rounded-full"
                          style={{ width: `${opportunity.match_score * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-green-700">
                        {Math.round(opportunity.match_score * 100)}%
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-xs text-gray-500">
          Analytics generated: {new Date(analytics.analytics_generated_at).toLocaleString()}
        </div>
      </div>
    );
  };

  const renderTrendingSection = () => {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <span className="text-2xl">🔥</span>
          Trending Now
        </h3>
        
        {technologies && (
          <div className="mb-6">
            <h4 className="font-medium mb-3 text-gray-900">Popular Technologies</h4>
            {technologies.trending_languages && (
              <div className="mb-4">
                <h5 className="text-sm font-medium text-gray-700 mb-2">Programming Languages</h5>
                <div className="flex flex-wrap gap-2">
                  {technologies.trending_languages.slice(0, 8).map((lang: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {technologies.trending_frameworks && (
              <div className="mb-4">
                <h5 className="text-sm font-medium text-gray-700 mb-2">Frameworks & Libraries</h5>
                <div className="flex flex-wrap gap-2">
                  {technologies.trending_frameworks.slice(0, 8).map((framework: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm"
                    >
                      {framework}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {researchTrends && (
          <div>
            <h4 className="font-medium mb-3 text-gray-900">Research Areas</h4>
            {researchTrends.hot_topics && (
              <div className="flex flex-wrap gap-2">
                {researchTrends.hot_topics.slice(0, 10).map((topic: string, index: number) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderQuickStats = () => {
    const stats = [
      {
        label: 'Research Suggestions',
        value: insights?.research_suggestions?.length || 0,
        icon: '📚',
        color: 'text-blue-600',
      },
      {
        label: 'Collaboration Opportunities',
        value: analytics?.collaboration_opportunities?.length || 0,
        icon: '🤝',
        color: 'text-green-600',
      },
      {
        label: 'Trending Technologies',
        value: technologies?.trending_languages?.length || 0,
        icon: '💻',
        color: 'text-purple-600',
      },
      {
        label: 'Hot Research Topics',
        value: researchTrends?.hot_topics?.length || 0,
        icon: '🔬',
        color: 'text-red-600',
      },
    ];

    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg border border-gray-200 p-4 text-center shadow-sm">
            <div className="text-2xl mb-2">{stat.icon}</div>
            <div className={`text-2xl font-bold ${stat.color} mb-1`}>
              {loading ? '...' : stat.value}
            </div>
            <div className="text-sm text-gray-600">{stat.label}</div>
          </div>
        ))}
      </div>
    );
  };

  if (loading && !insights && !analytics && !technologies && !researchTrends) {
    return (
      <div className={`flex items-center justify-center p-12 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading AI Dashboard</h3>
          <p className="text-gray-600">Gathering insights and analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">AI Dashboard</h2>
        <p className="text-gray-600">
          AI-powered insights, recommendations, and trends tailored for your academic journey
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          <strong>Error:</strong> {error}
        </div>
      )}

      {renderQuickStats()}

      <div className="space-y-6">
        {renderInsightsSection()}
        {renderAnalyticsSection()}
        {renderTrendingSection()}
      </div>

      {!userProfile && (
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <span className="text-yellow-600">⚠️</span>
            <div>
              <h4 className="font-medium text-yellow-800">Complete Your Profile</h4>
              <p className="text-sm text-yellow-700">
                Add your research interests and academic goals to get more personalized AI insights.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIDashboard;
