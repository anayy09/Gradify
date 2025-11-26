import asyncio
import logging
from typing import Dict, Any, Optional
import json
from config.settings import settings


class CacheManager:
    """Redis cache manager for AI service"""
    
    def __init__(self):
        self.redis_url = settings.redis_url
        self.ttl = settings.cache_ttl
        self.logger = logging.getLogger(__name__)
        self._redis = None
    
    async def connect(self):
        """Connect to Redis"""
        try:
            # This would connect to actual Redis instance
            # For now, use in-memory cache
            self._cache = {}
            self.logger.info("Connected to cache (in-memory)")
        except Exception as e:
            self.logger.error(f"Error connecting to cache: {e}")
            self._cache = {}
    
    async def get(self, key: str) -> Optional[Any]:
        """Get value from cache"""
        try:
            if not hasattr(self, '_cache'):
                await self.connect()
            
            value = self._cache.get(key)
            if value:
                return json.loads(value)
            return None
            
        except Exception as e:
            self.logger.error(f"Error getting from cache: {e}")
            return None
    
    async def set(self, key: str, value: Any, ttl: int = None) -> bool:
        """Set value in cache"""
        try:
            if not hasattr(self, '_cache'):
                await self.connect()
            
            if ttl is None:
                ttl = self.ttl
            
            # Store as JSON string
            self._cache[key] = json.dumps(value)
            
            # In a real implementation, you would set TTL
            # For now, just store without expiration
            return True
            
        except Exception as e:
            self.logger.error(f"Error setting cache: {e}")
            return False
    
    async def delete(self, key: str) -> bool:
        """Delete key from cache"""
        try:
            if not hasattr(self, '_cache'):
                await self.connect()
            
            if key in self._cache:
                del self._cache[key]
                return True
            return False
            
        except Exception as e:
            self.logger.error(f"Error deleting from cache: {e}")
            return False
    
    async def exists(self, key: str) -> bool:
        """Check if key exists in cache"""
        try:
            if not hasattr(self, '_cache'):
                await self.connect()
            
            return key in self._cache
            
        except Exception as e:
            self.logger.error(f"Error checking cache existence: {e}")
            return False
    
    async def clear(self) -> bool:
        """Clear all cache"""
        try:
            if not hasattr(self, '_cache'):
                await self.connect()
            
            self._cache.clear()
            return True
            
        except Exception as e:
            self.logger.error(f"Error clearing cache: {e}")
            return False
    
    def generate_cache_key(self, prefix: str, *args) -> str:
        """Generate cache key from prefix and arguments"""
        # Convert all args to strings and join
        key_parts = [prefix] + [str(arg) for arg in args]
        return ":".join(key_parts)
    
    async def cache_embedding(self, entity_id: str, entity_type: str, embedding: list) -> bool:
        """Cache embedding with specific key format"""
        key = self.generate_cache_key("embedding", entity_type, entity_id)
        return await self.set(key, embedding, ttl=self.ttl * 24)  # Cache embeddings longer
    
    async def get_cached_embedding(self, entity_id: str, entity_type: str) -> Optional[list]:
        """Get cached embedding"""
        key = self.generate_cache_key("embedding", entity_type, entity_id)
        return await self.get(key)
    
    async def cache_analysis_result(self, analysis_type: str, content_hash: str, result: Dict[str, Any]) -> bool:
        """Cache analysis result"""
        key = self.generate_cache_key("analysis", analysis_type, content_hash)
        return await self.set(key, result)
    
    async def get_cached_analysis(self, analysis_type: str, content_hash: str) -> Optional[Dict[str, Any]]:
        """Get cached analysis result"""
        key = self.generate_cache_key("analysis", analysis_type, content_hash)
        return await self.get(key)


# Global cache manager instance
cache_manager = CacheManager()
