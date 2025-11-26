import React, { useState } from 'react';
import { useProjectAnalysis } from '../../hooks/useAI';

interface ProjectAnalyzerProps {
  className?: string;
}

export const ProjectAnalyzer: React.FC<ProjectAnalyzerProps> = ({ className }) => {
  const [repoUrl, setRepoUrl] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [newGoal, setNewGoal] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('intermediate');
  const [activeTab, setActiveTab] = useState<'analyze' | 'recommend'>('analyze');

  const { 
    loading, 
    error, 
    lastAnalysis, 
    analyzeRepository, 
    getProjectRecommendations 
  } = useProjectAnalysis();

  const handleAnalyzeRepo = async () => {
    if (!repoUrl.trim()) return;
    await analyzeRepository(repoUrl);
  };

  const handleGetRecommendations = async () => {
    if (skills.length === 0) return;
    await getProjectRecommendations(skills, goals, experienceLevel);
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const addGoal = () => {
    if (newGoal.trim() && !goals.includes(newGoal.trim())) {
      setGoals([...goals, newGoal.trim()]);
      setNewGoal('');
    }
  };

  const removeGoal = (goalToRemove: string) => {
    setGoals(goals.filter(goal => goal !== goalToRemove));
  };

  const renderRepositoryAnalysis = () => {
    if (!lastAnalysis?.analysis) return null;

    const analysis = lastAnalysis.analysis;

    return (
      <div className="space-y-6 mt-6">
        <div className="border-t pt-6">
          <h3 className="text-xl font-semibold mb-4">Repository Analysis Results</h3>
          
          {/* Repository Overview */}
          {analysis.repository_overview && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h4 className="font-medium mb-2 text-blue-900">Repository Overview</h4>
              <p className="text-blue-800 text-sm">{analysis.repository_overview}</p>
            </div>
          )}

          {/* Technologies Used */}
          {analysis.technologies && analysis.technologies.length > 0 && (
            <div className="mb-4">
              <h4 className="font-medium mb-2">Technologies Used</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.technologies.map((tech: string, index: number) => (
                  <span 
                    key={index}
                    className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Code Quality */}
          {analysis.code_quality && (
            <div className="mb-4">
              <h4 className="font-medium mb-2">Code Quality Assessment</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.entries(analysis.code_quality).map(([metric, value]: [string, any]) => (
                  <div key={metric} className="bg-gray-50 p-3 rounded">
                    <div className="text-sm text-gray-600 capitalize mb-1">
                      {metric.replace('_', ' ')}
                    </div>
                    <div className="font-semibold">
                      {typeof value === 'number' ? `${Math.round(value * 100)}%` : value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Learning Opportunities */}
          {analysis.learning_opportunities && analysis.learning_opportunities.length > 0 && (
            <div className="mb-4">
              <h4 className="font-medium mb-2">Learning Opportunities</h4>
              <ul className="space-y-2">
                {analysis.learning_opportunities.map((opportunity: string, index: number) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <span className="text-green-600 mt-1">📚</span>
                    {opportunity}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Improvement Suggestions */}
          {analysis.improvement_suggestions && analysis.improvement_suggestions.length > 0 && (
            <div className="mb-4">
              <h4 className="font-medium mb-2">Improvement Suggestions</h4>
              <ul className="space-y-2">
                {analysis.improvement_suggestions.map((suggestion: string, index: number) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <span className="text-blue-600 mt-1">💡</span>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderProjectRecommendations = () => {
    if (!lastAnalysis?.recommendations) return null;

    const recommendations = lastAnalysis.recommendations;

    return (
      <div className="space-y-6 mt-6">
        <div className="border-t pt-6">
          <h3 className="text-xl font-semibold mb-4">Project Recommendations</h3>
          
          <div className="grid gap-4">
            {recommendations.map((rec: any, index: number) => (
              <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-lg">{rec.title}</h4>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    rec.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                    rec.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {rec.difficulty}
                  </span>
                </div>
                
                <p className="text-gray-600 mb-3">{rec.description}</p>
                
                {rec.technologies && rec.technologies.length > 0 && (
                  <div className="mb-3">
                    <span className="text-sm font-medium text-gray-700">Technologies: </span>
                    <div className="inline-flex flex-wrap gap-1 mt-1">
                      {rec.technologies.map((tech: string, techIndex: number) => (
                        <span 
                          key={techIndex}
                          className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {rec.learning_outcomes && rec.learning_outcomes.length > 0 && (
                  <div className="mb-3">
                    <span className="text-sm font-medium text-gray-700">Learning Outcomes:</span>
                    <ul className="mt-1 space-y-1">
                      {rec.learning_outcomes.map((outcome: string, outcomeIndex: number) => (
                        <li key={outcomeIndex} className="text-sm text-gray-600 ml-4">
                          • {outcome}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {rec.estimated_time && (
                  <div className="text-sm text-gray-500">
                    Estimated time: {rec.estimated_time}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={className}>
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('analyze')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'analyze'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Analyze Repository
            </button>
            <button
              onClick={() => setActiveTab('recommend')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'recommend'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Get Recommendations
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'analyze' && (
            <div>
              <h3 className="text-xl font-semibold mb-4">Repository Analysis</h3>
              <p className="text-gray-600 mb-4">
                Analyze a GitHub repository to get insights about code quality, technologies used, and learning opportunities.
              </p>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="repo-url" className="block text-sm font-medium text-gray-700 mb-2">
                    GitHub Repository URL
                  </label>
                  <input
                    type="url"
                    id="repo-url"
                    value={repoUrl}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/username/repository"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {error && (
                  <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleAnalyzeRepo}
                  disabled={loading || !repoUrl.trim()}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {loading ? 'Analyzing Repository...' : 'Analyze Repository'}
                </button>
              </div>

              {renderRepositoryAnalysis()}
            </div>
          )}

          {activeTab === 'recommend' && (
            <div>
              <h3 className="text-xl font-semibold mb-4">Project Recommendations</h3>
              <p className="text-gray-600 mb-4">
                Get personalized project recommendations based on your skills and learning goals.
              </p>
              
              <div className="space-y-6">
                {/* Skills Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Skills
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewSkill(e.target.value)}
                      placeholder="Add a skill (e.g., React, Python, Machine Learning)"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                    />
                    <button
                      onClick={addSkill}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm flex items-center gap-1"
                      >
                        {skill}
                        <button
                          onClick={() => removeSkill(skill)}
                          className="text-blue-600 hover:text-blue-800 ml-1"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Goals Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Learning Goals
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={newGoal}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewGoal(e.target.value)}
                      placeholder="Add a learning goal (e.g., Build a web app, Learn data science)"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      onKeyPress={(e) => e.key === 'Enter' && addGoal()}
                    />
                    <button
                      onClick={addGoal}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {goals.map((goal) => (
                      <span
                        key={goal}
                        className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm flex items-center gap-1"
                      >
                        {goal}
                        <button
                          onClick={() => removeGoal(goal)}
                          className="text-green-600 hover:text-green-800 ml-1"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Experience Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Experience Level
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setExperienceLevel(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                {error && (
                  <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleGetRecommendations}
                  disabled={loading || skills.length === 0}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {loading ? 'Getting Recommendations...' : 'Get Project Recommendations'}
                </button>
              </div>

              {renderProjectRecommendations()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectAnalyzer;
