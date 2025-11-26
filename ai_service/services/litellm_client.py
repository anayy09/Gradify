import asyncio
import logging
from typing import Dict, List, Optional, Any
import litellm
import numpy as np
from config.settings import settings


class LiteLLMClient:
    """Client for interacting with LiteLLM API for various AI operations"""
    
    def __init__(self):
        self.api_key = settings.ai_api_key
        self.base_url = settings.ai_api_base_url
        self.models = settings.models
        self.max_retries = settings.retry_attempts
        self.timeout = settings.request_timeout
        
        # Configure LiteLLM
        litellm.api_key = self.api_key
        litellm.api_base = self.base_url
        
        self.logger = logging.getLogger(__name__)
    
    async def generate_embedding(self, text: str, model: str = None) -> List[float]:
        """Generate embeddings for given text using nomic-embed-text-v1.5"""
        if model is None:
            model = self.models['embeddings']
        
        try:
            # Clean and prepare text
            cleaned_text = self._preprocess_text(text)
            
            response = await litellm.aembedding(
                model=model,
                input=cleaned_text,
                api_key=self.api_key,
                timeout=self.timeout
            )
            
            if response and 'data' in response and len(response['data']) > 0:
                return response['data'][0]['embedding']
            else:
                raise Exception("Invalid response format from embedding API")
                
        except Exception as e:
            self.logger.error(f"Error generating embedding: {e}")
            # Try backup model if primary fails
            if model != self.models['backup']:
                return await self.generate_embedding(text, self.models['backup'])
            raise e
    
    async def generate_completion(
        self, 
        messages: List[Dict[str, str]], 
        model: str = None,
        temperature: float = 0.7,
        max_tokens: int = 2000
    ) -> str:
        """Generate text completion using reasoning model"""
        if model is None:
            model = self.models['reasoning']
        
        try:
            response = await litellm.acompletion(
                model=model,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
                api_key=self.api_key,
                timeout=self.timeout
            )
            
            if response and response.choices and len(response.choices) > 0:
                return response.choices[0].message.content
            else:
                raise Exception("Invalid response format from completion API")
                
        except Exception as e:
            self.logger.error(f"Error generating completion: {e}")
            # Try backup model if primary fails
            if model != self.models['backup']:
                return await self.generate_completion(messages, self.models['backup'], temperature, max_tokens)
            raise e
    
    async def analyze_code(
        self, 
        code: str, 
        analysis_type: str = "complexity",
        model: str = None
    ) -> Dict[str, Any]:
        """Analyze code using specialized code analysis model"""
        if model is None:
            model = self.models['code_analysis']
        
        prompt = self._build_code_analysis_prompt(code, analysis_type)
        
        messages = [
            {"role": "system", "content": "You are an expert code analyzer. Provide detailed, structured analysis."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.generate_completion(messages, model, temperature=0.3)
            return self._parse_code_analysis_response(response)
        except Exception as e:
            self.logger.error(f"Error analyzing code: {e}")
            raise e
    
    async def batch_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings for multiple texts in batch"""
        embeddings = []
        batch_size = settings.batch_size
        
        for i in range(0, len(texts), batch_size):
            batch = texts[i:i + batch_size]
            batch_embeddings = []
            
            for text in batch:
                try:
                    embedding = await self.generate_embedding(text)
                    batch_embeddings.append(embedding)
                    # Small delay to respect rate limits
                    await asyncio.sleep(0.1)
                except Exception as e:
                    self.logger.error(f"Failed to generate embedding for text: {e}")
                    # Add zero vector as placeholder
                    batch_embeddings.append([0.0] * settings.embedding_dimension)
            
            embeddings.extend(batch_embeddings)
        
        return embeddings
    
    def _preprocess_text(self, text: str) -> str:
        """Clean and preprocess text for embedding generation"""
        if not text:
            return ""
        
        # Remove excessive whitespace
        text = " ".join(text.split())
        
        # Truncate if too long (LiteLLM has token limits)
        max_chars = 8000  # Rough estimate for token limit
        if len(text) > max_chars:
            text = text[:max_chars] + "..."
        
        return text
    
    def _build_code_analysis_prompt(self, code: str, analysis_type: str) -> str:
        """Build prompt for code analysis"""
        prompts = {
            "complexity": f"""
                Analyze the complexity of this code and provide a structured assessment:
                
                Code:
                ```
                {code}
                ```
                
                Please provide:
                1. Complexity score (1-10)
                2. Technology stack used
                3. Code quality assessment
                4. Learning value for students
                5. Required skill level
                6. Potential improvements
                
                Respond in valid JSON format.
            """,
            "tech_stack": f"""
                Analyze this code and identify the technology stack:
                
                Code:
                ```
                {code}
                ```
                
                Please identify:
                1. Programming languages
                2. Frameworks and libraries
                3. Databases used
                4. Deployment technologies
                5. Development tools
                
                Respond in valid JSON format.
            """,
            "learning_value": f"""
                Assess the learning value of this code for CS students:
                
                Code:
                ```
                {code}
                ```
                
                Please evaluate:
                1. Educational concepts demonstrated
                2. Skill level required
                3. Learning outcomes
                4. Prerequisites needed
                5. Suggested improvements for learning
                
                Respond in valid JSON format.
            """
        }
        
        return prompts.get(analysis_type, prompts["complexity"])
    
    def _parse_code_analysis_response(self, response: str) -> Dict[str, Any]:
        """Parse and validate code analysis response"""
        try:
            import json
            return json.loads(response)
        except json.JSONDecodeError:
            # If JSON parsing fails, return a structured fallback
            return {
                "error": "Failed to parse response",
                "raw_response": response,
                "complexity_score": 5,
                "tech_stack": [],
                "learning_value": 5
            }
