import asyncio
import logging
from typing import Dict, List, Any, Optional
import numpy as np
from config.settings import settings


class EmbeddingManager:
    """Manages embeddings generation, storage, and similarity operations"""
    
    def __init__(self):
        self.dimension = settings.embedding_dimension
        self.similarity_threshold = settings.similarity_threshold
        self.max_results = settings.max_similarity_results
        self.logger = logging.getLogger(__name__)
    
    async def generate_and_store_embedding(
        self, 
        entity_id: str, 
        entity_type: str, 
        text_content: str,
        metadata: Dict[str, Any] = None
    ) -> List[float]:
        """Generate embedding and store in cache"""
        try:
            from services.litellm_client import LiteLLMClient
            
            llm_client = LiteLLMClient()
            embedding = await llm_client.generate_embedding(text_content)
            
            # Store in database (would connect to actual DB)
            await self._store_embedding(entity_id, entity_type, embedding, metadata)
            
            return embedding
            
        except Exception as e:
            self.logger.error(f"Error generating and storing embedding: {e}")
            raise e
    
    async def get_cached_embedding(self, entity_id: str, entity_type: str) -> Optional[List[float]]:
        """Retrieve cached embedding from database"""
        try:
            # This would connect to actual database
            # For now, return None to indicate no cached embedding
            return None
            
        except Exception as e:
            self.logger.error(f"Error retrieving cached embedding: {e}")
            return None
    
    def calculate_similarity(self, embedding1: List[float], embedding2: List[float]) -> float:
        """Calculate cosine similarity between two embeddings"""
        try:
            # Convert to numpy arrays
            vec1 = np.array(embedding1)
            vec2 = np.array(embedding2)
            
            # Calculate cosine similarity
            dot_product = np.dot(vec1, vec2)
            magnitude1 = np.linalg.norm(vec1)
            magnitude2 = np.linalg.norm(vec2)
            
            if magnitude1 == 0 or magnitude2 == 0:
                return 0.0
            
            similarity = dot_product / (magnitude1 * magnitude2)
            return float(similarity)
            
        except Exception as e:
            self.logger.error(f"Error calculating similarity: {e}")
            return 0.0
    
    async def find_similar_embeddings(
        self, 
        query_embedding: List[float], 
        entity_type: str,
        limit: int = None
    ) -> List[Dict[str, Any]]:
        """Find similar embeddings in the database"""
        try:
            if limit is None:
                limit = self.max_results
            
            # This would query the actual database with vector similarity search
            # For now, return empty list
            return []
            
        except Exception as e:
            self.logger.error(f"Error finding similar embeddings: {e}")
            return []
    
    async def batch_similarity_search(
        self, 
        query_embeddings: List[List[float]], 
        entity_type: str
    ) -> List[List[Dict[str, Any]]]:
        """Perform batch similarity search"""
        try:
            results = []
            for embedding in query_embeddings:
                similar = await self.find_similar_embeddings(embedding, entity_type)
                results.append(similar)
                
                # Small delay to avoid overwhelming the system
                await asyncio.sleep(0.1)
            
            return results
            
        except Exception as e:
            self.logger.error(f"Error in batch similarity search: {e}")
            return []
    
    def cluster_embeddings(
        self, 
        embeddings: List[List[float]], 
        n_clusters: int = 5
    ) -> Dict[str, Any]:
        """Cluster embeddings using K-means"""
        try:
            from sklearn.cluster import KMeans
            
            if len(embeddings) < n_clusters:
                n_clusters = len(embeddings)
            
            # Convert to numpy array
            embedding_matrix = np.array(embeddings)
            
            # Perform K-means clustering
            kmeans = KMeans(n_clusters=n_clusters, random_state=42)
            cluster_labels = kmeans.fit_predict(embedding_matrix)
            
            # Calculate cluster centers and metrics
            cluster_centers = kmeans.cluster_centers_
            inertia = kmeans.inertia_
            
            return {
                "cluster_labels": cluster_labels.tolist(),
                "cluster_centers": cluster_centers.tolist(),
                "n_clusters": n_clusters,
                "inertia": float(inertia),
                "cluster_sizes": np.bincount(cluster_labels).tolist()
            }
            
        except Exception as e:
            self.logger.error(f"Error clustering embeddings: {e}")
            return {}
    
    def reduce_dimensionality(
        self, 
        embeddings: List[List[float]], 
        method: str = "pca",
        n_components: int = 2
    ) -> List[List[float]]:
        """Reduce embedding dimensionality for visualization"""
        try:
            embedding_matrix = np.array(embeddings)
            
            if method.lower() == "pca":
                from sklearn.decomposition import PCA
                reducer = PCA(n_components=n_components)
            elif method.lower() == "tsne":
                from sklearn.manifold import TSNE
                reducer = TSNE(n_components=n_components, random_state=42)
            else:
                raise ValueError(f"Unsupported dimensionality reduction method: {method}")
            
            reduced = reducer.fit_transform(embedding_matrix)
            return reduced.tolist()
            
        except Exception as e:
            self.logger.error(f"Error reducing dimensionality: {e}")
            return []
    
    async def _store_embedding(
        self, 
        entity_id: str, 
        entity_type: str, 
        embedding: List[float], 
        metadata: Dict[str, Any] = None
    ):
        """Store embedding in database"""
        try:
            # This would connect to the actual PostgreSQL database
            # and store the embedding using pgvector
            
            # For now, just log the operation
            self.logger.info(f"Storing embedding for {entity_type}:{entity_id}")
            
            # Example SQL that would be executed:
            # INSERT INTO embedding_cache 
            # (entity_id, entity_type, embedding_vector, metadata, model_version)
            # VALUES (%s, %s, %s, %s, %s)
            # ON CONFLICT (entity_id, entity_type) 
            # DO UPDATE SET 
            #     embedding_vector = %s,
            #     metadata = %s,
            #     updated_at = NOW()
            
        except Exception as e:
            self.logger.error(f"Error storing embedding: {e}")
            raise e
    
    def validate_embedding(self, embedding: List[float]) -> bool:
        """Validate embedding format and dimensions"""
        try:
            if not isinstance(embedding, list):
                return False
            
            if len(embedding) != self.dimension:
                return False
            
            # Check if all values are valid numbers
            for value in embedding:
                if not isinstance(value, (int, float)) or np.isnan(value) or np.isinf(value):
                    return False
            
            return True
            
        except Exception:
            return False
    
    def normalize_embedding(self, embedding: List[float]) -> List[float]:
        """Normalize embedding to unit vector"""
        try:
            vec = np.array(embedding)
            magnitude = np.linalg.norm(vec)
            
            if magnitude == 0:
                return embedding
            
            normalized = vec / magnitude
            return normalized.tolist()
            
        except Exception as e:
            self.logger.error(f"Error normalizing embedding: {e}")
            return embedding


class VectorOperations:
    """Utility class for vector operations and similarity calculations"""
    
    @staticmethod
    def cosine_similarity(vec1: List[float], vec2: List[float]) -> float:
        """Calculate cosine similarity between two vectors"""
        try:
            a = np.array(vec1)
            b = np.array(vec2)
            
            dot_product = np.dot(a, b)
            magnitude_a = np.linalg.norm(a)
            magnitude_b = np.linalg.norm(b)
            
            if magnitude_a == 0 or magnitude_b == 0:
                return 0.0
            
            return float(dot_product / (magnitude_a * magnitude_b))
            
        except Exception:
            return 0.0
    
    @staticmethod
    def euclidean_distance(vec1: List[float], vec2: List[float]) -> float:
        """Calculate Euclidean distance between two vectors"""
        try:
            a = np.array(vec1)
            b = np.array(vec2)
            return float(np.linalg.norm(a - b))
        except Exception:
            return float('inf')
    
    @staticmethod
    def manhattan_distance(vec1: List[float], vec2: List[float]) -> float:
        """Calculate Manhattan distance between two vectors"""
        try:
            a = np.array(vec1)
            b = np.array(vec2)
            return float(np.sum(np.abs(a - b)))
        except Exception:
            return float('inf')
    
    @staticmethod
    def vector_mean(vectors: List[List[float]]) -> List[float]:
        """Calculate mean vector from a list of vectors"""
        try:
            if not vectors:
                return []
            
            matrix = np.array(vectors)
            mean_vector = np.mean(matrix, axis=0)
            return mean_vector.tolist()
            
        except Exception:
            return []
    
    @staticmethod
    def vector_centroid(vectors: List[List[float]], weights: List[float] = None) -> List[float]:
        """Calculate weighted centroid of vectors"""
        try:
            if not vectors:
                return []
            
            matrix = np.array(vectors)
            
            if weights is None:
                weights = [1.0] * len(vectors)
            
            weights_array = np.array(weights)
            weighted_sum = np.sum(matrix * weights_array.reshape(-1, 1), axis=0)
            total_weight = np.sum(weights_array)
            
            if total_weight == 0:
                return VectorOperations.vector_mean(vectors)
            
            centroid = weighted_sum / total_weight
            return centroid.tolist()
            
        except Exception:
            return []
    
    @staticmethod
    def find_outliers(
        vectors: List[List[float]], 
        threshold: float = 2.0
    ) -> List[int]:
        """Find outlier vectors using z-score method"""
        try:
            if len(vectors) < 3:
                return []
            
            matrix = np.array(vectors)
            
            # Calculate distances from centroid
            centroid = np.mean(matrix, axis=0)
            distances = [np.linalg.norm(vec - centroid) for vec in matrix]
            
            # Calculate z-scores
            mean_distance = np.mean(distances)
            std_distance = np.std(distances)
            
            if std_distance == 0:
                return []
            
            z_scores = [(d - mean_distance) / std_distance for d in distances]
            
            # Find outliers
            outliers = [i for i, z in enumerate(z_scores) if abs(z) > threshold]
            return outliers
            
        except Exception:
            return []
