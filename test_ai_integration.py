#!/usr/bin/env python3
"""
Gradify AI Integration Test Suite

This script tests the complete AI integration including:
- AI service health and connectivity
- Backend AI endpoints
- Frontend AI components
- Database operations
- External API integrations
"""

import asyncio
import aiohttp
import json
import time
import os
from typing import Dict, List, Any

class GradifyAITester:
    def __init__(self):
        self.ai_service_url = os.getenv('AI_SERVICE_URL', 'http://localhost:8001')
        self.backend_url = os.getenv('BACKEND_URL', 'http://localhost:8080')
        self.auth_token = None
        self.test_results = []

    async def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting Gradify AI Integration Tests\n")
        
        # Test suites in order
        test_suites = [
            ("AI Service Health", self.test_ai_service_health),
            ("AI Service Endpoints", self.test_ai_service_endpoints),
            ("Backend Integration", self.test_backend_integration),
            ("Authentication", self.test_authentication),
            ("Research Analysis", self.test_research_analysis),
            ("Project Analysis", self.test_project_analysis),
            ("AI Suggestions", self.test_ai_suggestions),
            ("Embeddings", self.test_embeddings),
            ("External APIs", self.test_external_apis),
        ]
        
        total_tests = 0
        passed_tests = 0
        
        for suite_name, test_func in test_suites:
            print(f"🧪 Running {suite_name} tests...")
            try:
                results = await test_func()
                for result in results:
                    total_tests += 1
                    if result['passed']:
                        passed_tests += 1
                        print(f"  ✅ {result['name']}")
                    else:
                        print(f"  ❌ {result['name']}: {result['error']}")
                    self.test_results.append(result)
            except Exception as e:
                print(f"  ❌ {suite_name} suite failed: {str(e)}")
                self.test_results.append({
                    'suite': suite_name,
                    'name': f"{suite_name} Suite",
                    'passed': False,
                    'error': str(e)
                })
                total_tests += 1
            print()
        
        # Print summary
        print(f"📊 Test Summary: {passed_tests}/{total_tests} tests passed")
        if passed_tests == total_tests:
            print("🎉 All tests passed! AI integration is working correctly.")
        else:
            print("⚠️  Some tests failed. Check the output above for details.")
        
        return self.test_results

    async def test_ai_service_health(self) -> List[Dict]:
        """Test AI service health and basic connectivity"""
        results = []
        
        async with aiohttp.ClientSession() as session:
            # Health check
            try:
                async with session.get(f"{self.ai_service_url}/health") as response:
                    data = await response.json()
                    results.append({
                        'suite': 'AI Service Health',
                        'name': 'Health Check',
                        'passed': response.status == 200 and data.get('status') == 'healthy',
                        'error': None if response.status == 200 else f"Status: {response.status}"
                    })
            except Exception as e:
                results.append({
                    'suite': 'AI Service Health',
                    'name': 'Health Check',
                    'passed': False,
                    'error': str(e)
                })
            
            # API documentation
            try:
                async with session.get(f"{self.ai_service_url}/docs") as response:
                    results.append({
                        'suite': 'AI Service Health',
                        'name': 'API Documentation',
                        'passed': response.status == 200,
                        'error': None if response.status == 200 else f"Status: {response.status}"
                    })
            except Exception as e:
                results.append({
                    'suite': 'AI Service Health',
                    'name': 'API Documentation',
                    'passed': False,
                    'error': str(e)
                })
        
        return results

    async def test_ai_service_endpoints(self) -> List[Dict]:
        """Test AI service direct endpoints"""
        results = []
        
        async with aiohttp.ClientSession() as session:
            # Test embedding generation
            try:
                payload = {"text": "This is a test text for embedding generation"}
                async with session.post(
                    f"{self.ai_service_url}/embeddings/generate",
                    json=payload
                ) as response:
                    data = await response.json()
                    results.append({
                        'suite': 'AI Service Endpoints',
                        'name': 'Generate Embedding',
                        'passed': (response.status == 200 and 
                                 'embedding' in data and 
                                 isinstance(data['embedding'], list) and
                                 len(data['embedding']) > 0),
                        'error': None if response.status == 200 else f"Status: {response.status}"
                    })
            except Exception as e:
                results.append({
                    'suite': 'AI Service Endpoints',
                    'name': 'Generate Embedding',
                    'passed': False,
                    'error': str(e)
                })
            
            # Test text analysis
            try:
                async with session.post(
                    f"{self.ai_service_url}/utils/analyze-text",
                    params={"text": "Machine learning research", "analysis_type": "general"}
                ) as response:
                    results.append({
                        'suite': 'AI Service Endpoints',
                        'name': 'Text Analysis',
                        'passed': response.status == 200,
                        'error': None if response.status == 200 else f"Status: {response.status}"
                    })
            except Exception as e:
                results.append({
                    'suite': 'AI Service Endpoints',
                    'name': 'Text Analysis',
                    'passed': False,
                    'error': str(e)
                })
        
        return results

    async def test_backend_integration(self) -> List[Dict]:
        """Test backend AI integration endpoints"""
        results = []
        
        async with aiohttp.ClientSession() as session:
            # Test backend health
            try:
                async with session.get(f"{self.backend_url}/api/v1/health") as response:
                    results.append({
                        'suite': 'Backend Integration',
                        'name': 'Backend Health',
                        'passed': response.status == 200,
                        'error': None if response.status == 200 else f"Status: {response.status}"
                    })
            except Exception as e:
                results.append({
                    'suite': 'Backend Integration',
                    'name': 'Backend Health',
                    'passed': False,
                    'error': str(e)
                })
        
        return results

    async def test_authentication(self) -> List[Dict]:
        """Test authentication flow"""
        results = []
        
        # This would require creating a test user and getting a token
        # For now, we'll skip this or use a test token if available
        test_token = os.getenv('TEST_JWT_TOKEN')
        
        if test_token:
            self.auth_token = test_token
            results.append({
                'suite': 'Authentication',
                'name': 'Test Token Available',
                'passed': True,
                'error': None
            })
        else:
            results.append({
                'suite': 'Authentication',
                'name': 'Test Token Available',
                'passed': False,
                'error': 'No TEST_JWT_TOKEN provided in environment'
            })
        
        return results

    async def test_research_analysis(self) -> List[Dict]:
        """Test research analysis endpoints"""
        results = []
        
        if not self.auth_token:
            results.append({
                'suite': 'Research Analysis',
                'name': 'Research Paper Analysis',
                'passed': False,
                'error': 'No auth token available'
            })
            return results
        
        async with aiohttp.ClientSession() as session:
            headers = {'Authorization': f'Bearer {self.auth_token}'}
            
            # Test research paper analysis
            try:
                payload = {
                    "paper_content": "This paper presents a novel approach to machine learning in academic environments. We propose a new method for analyzing student performance using artificial intelligence techniques.",
                    "metadata": {
                        "title": "AI in Academic Environments",
                        "authors": ["Test Author"]
                    }
                }
                async with session.post(
                    f"{self.backend_url}/api/v1/ai/research/analyze-paper",
                    headers=headers,
                    json=payload
                ) as response:
                    results.append({
                        'suite': 'Research Analysis',
                        'name': 'Research Paper Analysis',
                        'passed': response.status == 200,
                        'error': None if response.status == 200 else f"Status: {response.status}"
                    })
            except Exception as e:
                results.append({
                    'suite': 'Research Analysis',
                    'name': 'Research Paper Analysis',
                    'passed': False,
                    'error': str(e)
                })
        
        return results

    async def test_project_analysis(self) -> List[Dict]:
        """Test project analysis endpoints"""
        results = []
        
        if not self.auth_token:
            results.append({
                'suite': 'Project Analysis',
                'name': 'Repository Analysis',
                'passed': False,
                'error': 'No auth token available'
            })
            return results
        
        async with aiohttp.ClientSession() as session:
            headers = {'Authorization': f'Bearer {self.auth_token}'}
            
            # Test repository analysis (using a public repo)
            try:
                payload = {
                    "github_url": "https://github.com/microsoft/vscode"
                }
                async with session.post(
                    f"{self.backend_url}/api/v1/ai/projects/analyze-repository",
                    headers=headers,
                    json=payload
                ) as response:
                    results.append({
                        'suite': 'Project Analysis',
                        'name': 'Repository Analysis',
                        'passed': response.status == 200,
                        'error': None if response.status == 200 else f"Status: {response.status}"
                    })
            except Exception as e:
                results.append({
                    'suite': 'Project Analysis',
                    'name': 'Repository Analysis',
                    'passed': False,
                    'error': str(e)
                })
            
            # Test project recommendations
            try:
                payload = {
                    "user_skills": ["Python", "JavaScript", "React"],
                    "learning_goals": ["Machine Learning", "Web Development"],
                    "experience_level": "intermediate"
                }
                async with session.post(
                    f"{self.backend_url}/api/v1/ai/projects/recommendations",
                    headers=headers,
                    json=payload
                ) as response:
                    results.append({
                        'suite': 'Project Analysis',
                        'name': 'Project Recommendations',
                        'passed': response.status == 200,
                        'error': None if response.status == 200 else f"Status: {response.status}"
                    })
            except Exception as e:
                results.append({
                    'suite': 'Project Analysis',
                    'name': 'Project Recommendations',
                    'passed': False,
                    'error': str(e)
                })
        
        return results

    async def test_ai_suggestions(self) -> List[Dict]:
        """Test AI suggestions endpoints"""
        results = []
        
        if not self.auth_token:
            results.append({
                'suite': 'AI Suggestions',
                'name': 'Get AI Suggestions',
                'passed': False,
                'error': 'No auth token available'
            })
            return results
        
        async with aiohttp.ClientSession() as session:
            headers = {'Authorization': f'Bearer {self.auth_token}'}
            
            # Test getting AI suggestions
            try:
                async with session.get(
                    f"{self.backend_url}/api/v1/ai/suggestions",
                    headers=headers
                ) as response:
                    results.append({
                        'suite': 'AI Suggestions',
                        'name': 'Get AI Suggestions',
                        'passed': response.status == 200,
                        'error': None if response.status == 200 else f"Status: {response.status}"
                    })
            except Exception as e:
                results.append({
                    'suite': 'AI Suggestions',
                    'name': 'Get AI Suggestions',
                    'passed': False,
                    'error': str(e)
                })
        
        return results

    async def test_embeddings(self) -> List[Dict]:
        """Test embeddings functionality"""
        results = []
        
        async with aiohttp.ClientSession() as session:
            # Test similarity search
            try:
                # First generate an embedding
                payload = {"text": "machine learning artificial intelligence"}
                async with session.post(
                    f"{self.ai_service_url}/embeddings/generate",
                    json=payload
                ) as response:
                    if response.status == 200:
                        embedding_data = await response.json()
                        embedding = embedding_data['embedding']
                        
                        # Now test similarity search
                        search_payload = {
                            "query_embedding": embedding,
                            "entity_type": "test",
                            "limit": 5
                        }
                        async with session.post(
                            f"{self.ai_service_url}/embeddings/similarity-search",
                            json=search_payload
                        ) as search_response:
                            results.append({
                                'suite': 'Embeddings',
                                'name': 'Similarity Search',
                                'passed': search_response.status == 200,
                                'error': None if search_response.status == 200 else f"Status: {search_response.status}"
                            })
                    else:
                        results.append({
                            'suite': 'Embeddings',
                            'name': 'Similarity Search',
                            'passed': False,
                            'error': f"Failed to generate embedding: {response.status}"
                        })
            except Exception as e:
                results.append({
                    'suite': 'Embeddings',
                    'name': 'Similarity Search',
                    'passed': False,
                    'error': str(e)
                })
        
        return results

    async def test_external_apis(self) -> List[Dict]:
        """Test external API integrations"""
        results = []
        
        # Test academic search
        async with aiohttp.ClientSession() as session:
            try:
                async with session.get(
                    f"{self.ai_service_url}/academic/search-papers",
                    params={"query": "machine learning", "limit": 5}
                ) as response:
                    results.append({
                        'suite': 'External APIs',
                        'name': 'Academic Paper Search',
                        'passed': response.status == 200,
                        'error': None if response.status == 200 else f"Status: {response.status}"
                    })
            except Exception as e:
                results.append({
                    'suite': 'External APIs',
                    'name': 'Academic Paper Search',
                    'passed': False,
                    'error': str(e)
                })
            
            # Test trending technologies
            try:
                async with session.get(
                    f"{self.ai_service_url}/projects/trending-technologies"
                ) as response:
                    results.append({
                        'suite': 'External APIs',
                        'name': 'Trending Technologies',
                        'passed': response.status == 200,
                        'error': None if response.status == 200 else f"Status: {response.status}"
                    })
            except Exception as e:
                results.append({
                    'suite': 'External APIs',
                    'name': 'Trending Technologies',
                    'passed': False,
                    'error': str(e)
                })
        
        return results

async def main():
    """Main test runner"""
    tester = GradifyAITester()
    results = await tester.run_all_tests()
    
    # Save results to file
    with open('ai_test_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    
    print(f"\n📄 Detailed results saved to ai_test_results.json")

if __name__ == "__main__":
    asyncio.run(main())
