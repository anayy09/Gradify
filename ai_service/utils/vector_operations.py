import numpy as np
from typing import List, Dict, Any, Tuple
import logging


class VectorOperations:
    """Vector operations and similarity calculations"""
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    def cosine_similarity(self, vec1: List[float], vec2: List[float]) -> float:
        """Calculate cosine similarity between two vectors"""
        try:
            a = np.array(vec1)
            b = np.array(vec2)
            
            dot_product = np.dot(a, b)
            magnitude_a = np.linalg.norm(a)
            magnitude_b = np.linalg.norm(b)
            
            if magnitude_a == 0 or magnitude_b == 0:
                return 0.0
            
            similarity = dot_product / (magnitude_a * magnitude_b)
            return float(similarity)
            
        except Exception as e:
            self.logger.error(f"Error calculating cosine similarity: {e}")
            return 0.0
    
    def euclidean_distance(self, vec1: List[float], vec2: List[float]) -> float:
        """Calculate Euclidean distance between two vectors"""
        try:
            a = np.array(vec1)
            b = np.array(vec2)
            distance = np.linalg.norm(a - b)
            return float(distance)
            
        except Exception as e:
            self.logger.error(f"Error calculating Euclidean distance: {e}")
            return float('inf')
    
    def manhattan_distance(self, vec1: List[float], vec2: List[float]) -> float:
        """Calculate Manhattan distance between two vectors"""
        try:
            a = np.array(vec1)
            b = np.array(vec2)
            distance = np.sum(np.abs(a - b))
            return float(distance)
            
        except Exception as e:
            self.logger.error(f"Error calculating Manhattan distance: {e}")
            return float('inf')
    
    def batch_cosine_similarity(
        self, 
        query_vector: List[float], 
        vectors: List[List[float]]
    ) -> List[float]:
        """Calculate cosine similarity between query vector and batch of vectors"""
        try:
            query = np.array(query_vector)
            matrix = np.array(vectors)
            
            # Normalize vectors
            query_norm = query / np.linalg.norm(query)
            matrix_norms = matrix / np.linalg.norm(matrix, axis=1, keepdims=True)
            
            # Calculate similarities
            similarities = np.dot(matrix_norms, query_norm)
            
            # Handle NaN values
            similarities = np.nan_to_num(similarities, nan=0.0)
            
            return similarities.tolist()
            
        except Exception as e:
            self.logger.error(f"Error calculating batch cosine similarity: {e}")
            return [0.0] * len(vectors)
    
    def find_top_k_similar(
        self, 
        query_vector: List[float], 
        vectors: List[List[float]], 
        k: int = 10,
        metadata: List[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """Find top-k most similar vectors"""
        try:
            if not vectors:
                return []
            
            # Calculate similarities
            similarities = self.batch_cosine_similarity(query_vector, vectors)
            
            # Create pairs of (index, similarity)
            indexed_similarities = list(enumerate(similarities))
            
            # Sort by similarity (descending)
            indexed_similarities.sort(key=lambda x: x[1], reverse=True)
            
            # Get top-k results
            top_k = indexed_similarities[:k]
            
            results = []
            for idx, similarity in top_k:
                result = {
                    "index": idx,
                    "similarity": similarity,
                    "vector": vectors[idx]
                }
                
                if metadata and idx < len(metadata):
                    result["metadata"] = metadata[idx]
                
                results.append(result)
            
            return results
            
        except Exception as e:
            self.logger.error(f"Error finding top-k similar vectors: {e}")
            return []
    
    def cluster_vectors(
        self, 
        vectors: List[List[float]], 
        n_clusters: int = 5,
        method: str = "kmeans"
    ) -> Dict[str, Any]:
        """Cluster vectors using specified method"""
        try:
            if len(vectors) < n_clusters:
                n_clusters = len(vectors)
            
            matrix = np.array(vectors)
            
            if method.lower() == "kmeans":
                from sklearn.cluster import KMeans
                clusterer = KMeans(n_clusters=n_clusters, random_state=42)
            elif method.lower() == "dbscan":
                from sklearn.cluster import DBSCAN
                clusterer = DBSCAN(eps=0.5, min_samples=2)
            else:
                raise ValueError(f"Unsupported clustering method: {method}")
            
            labels = clusterer.fit_predict(matrix)
            
            result = {
                "labels": labels.tolist(),
                "n_clusters": len(set(labels)) if method == "dbscan" else n_clusters,
                "method": method
            }
            
            # Add cluster centers for K-means
            if method.lower() == "kmeans" and hasattr(clusterer, 'cluster_centers_'):
                result["centers"] = clusterer.cluster_centers_.tolist()
                result["inertia"] = float(clusterer.inertia_)
            
            return result
            
        except Exception as e:
            self.logger.error(f"Error clustering vectors: {e}")
            return {"labels": [0] * len(vectors), "n_clusters": 1, "method": method}
    
    def reduce_dimensionality(
        self, 
        vectors: List[List[float]], 
        n_components: int = 2,
        method: str = "pca"
    ) -> List[List[float]]:
        """Reduce vector dimensionality for visualization"""
        try:
            matrix = np.array(vectors)
            
            if method.lower() == "pca":
                from sklearn.decomposition import PCA
                reducer = PCA(n_components=n_components)
            elif method.lower() == "tsne":
                from sklearn.manifold import TSNE
                reducer = TSNE(n_components=n_components, random_state=42)
            elif method.lower() == "umap":
                try:
                    import umap
                    reducer = umap.UMAP(n_components=n_components, random_state=42)
                except ImportError:
                    self.logger.warning("UMAP not available, falling back to PCA")
                    from sklearn.decomposition import PCA
                    reducer = PCA(n_components=n_components)
            else:
                raise ValueError(f"Unsupported dimensionality reduction method: {method}")
            
            reduced = reducer.fit_transform(matrix)
            return reduced.tolist()
            
        except Exception as e:
            self.logger.error(f"Error reducing dimensionality: {e}")
            return vectors
    
    def calculate_vector_statistics(self, vectors: List[List[float]]) -> Dict[str, Any]:
        """Calculate statistics for a collection of vectors"""
        try:
            if not vectors:
                return {}
            
            matrix = np.array(vectors)
            
            stats = {
                "count": len(vectors),
                "dimension": len(vectors[0]) if vectors else 0,
                "mean": np.mean(matrix, axis=0).tolist(),
                "std": np.std(matrix, axis=0).tolist(),
                "min": np.min(matrix, axis=0).tolist(),
                "max": np.max(matrix, axis=0).tolist(),
                "norm_mean": float(np.mean(np.linalg.norm(matrix, axis=1))),
                "norm_std": float(np.std(np.linalg.norm(matrix, axis=1)))
            }
            
            return stats
            
        except Exception as e:
            self.logger.error(f"Error calculating vector statistics: {e}")
            return {}
    
    def normalize_vectors(self, vectors: List[List[float]]) -> List[List[float]]:
        """Normalize vectors to unit length"""
        try:
            matrix = np.array(vectors)
            norms = np.linalg.norm(matrix, axis=1, keepdims=True)
            
            # Avoid division by zero
            norms[norms == 0] = 1
            
            normalized = matrix / norms
            return normalized.tolist()
            
        except Exception as e:
            self.logger.error(f"Error normalizing vectors: {e}")
            return vectors
    
    def calculate_centroid(
        self, 
        vectors: List[List[float]], 
        weights: List[float] = None
    ) -> List[float]:
        """Calculate centroid (weighted average) of vectors"""
        try:
            matrix = np.array(vectors)
            
            if weights is None:
                centroid = np.mean(matrix, axis=0)
            else:
                weights_array = np.array(weights)
                if len(weights_array) != len(vectors):
                    raise ValueError("Number of weights must match number of vectors")
                
                weights_array = weights_array / np.sum(weights_array)  # Normalize weights
                centroid = np.sum(matrix * weights_array.reshape(-1, 1), axis=0)
            
            return centroid.tolist()
            
        except Exception as e:
            self.logger.error(f"Error calculating centroid: {e}")
            return [0.0] * len(vectors[0]) if vectors else []
    
    def find_outliers(
        self, 
        vectors: List[List[float]], 
        method: str = "isolation_forest",
        threshold: float = 0.1
    ) -> List[int]:
        """Find outlier vectors"""
        try:
            if len(vectors) < 3:
                return []
            
            matrix = np.array(vectors)
            
            if method == "isolation_forest":
                from sklearn.ensemble import IsolationForest
                detector = IsolationForest(contamination=threshold, random_state=42)
                outlier_labels = detector.fit_predict(matrix)
                outliers = [i for i, label in enumerate(outlier_labels) if label == -1]
                
            elif method == "distance":
                # Distance-based outlier detection
                centroid = self.calculate_centroid(vectors)
                distances = [self.euclidean_distance(vec, centroid) for vec in vectors]
                
                # Use z-score to find outliers
                mean_dist = np.mean(distances)
                std_dist = np.std(distances)
                
                if std_dist == 0:
                    return []
                
                z_scores = [(d - mean_dist) / std_dist for d in distances]
                outliers = [i for i, z in enumerate(z_scores) if abs(z) > 2.0]
                
            else:
                raise ValueError(f"Unsupported outlier detection method: {method}")
            
            return outliers
            
        except Exception as e:
            self.logger.error(f"Error finding outliers: {e}")
            return []
    
    def calculate_diversity_score(self, vectors: List[List[float]]) -> float:
        """Calculate diversity score for a collection of vectors"""
        try:
            if len(vectors) < 2:
                return 0.0
            
            # Calculate pairwise distances
            total_distance = 0.0
            count = 0
            
            for i in range(len(vectors)):
                for j in range(i + 1, len(vectors)):
                    distance = self.euclidean_distance(vectors[i], vectors[j])
                    total_distance += distance
                    count += 1
            
            # Average distance as diversity score
            diversity = total_distance / count if count > 0 else 0.0
            return float(diversity)
            
        except Exception as e:
            self.logger.error(f"Error calculating diversity score: {e}")
            return 0.0
