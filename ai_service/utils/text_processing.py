import re
import string
from typing import List, Dict, Any
import logging


class TextProcessor:
    """Text processing utilities for AI analysis"""
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    def clean_text(self, text: str) -> str:
        """Clean and normalize text"""
        if not text:
            return ""
        
        # Remove excessive whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Remove control characters
        text = ''.join(char for char in text if ord(char) >= 32 or char in '\n\t')
        
        # Strip whitespace
        text = text.strip()
        
        return text
    
    def extract_keywords(self, text: str, min_length: int = 3, max_keywords: int = 20) -> List[str]:
        """Extract keywords from text"""
        try:
            # Clean text
            clean_text = self.clean_text(text.lower())
            
            # Remove punctuation and split into words
            translator = str.maketrans('', '', string.punctuation)
            words = clean_text.translate(translator).split()
            
            # Filter words by length and common stop words
            stop_words = {
                'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 
                'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during',
                'before', 'after', 'above', 'below', 'between', 'among', 'this', 'that',
                'these', 'those', 'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves',
                'you', 'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself',
                'she', 'her', 'hers', 'herself', 'it', 'its', 'itself', 'they', 'them', 'their',
                'theirs', 'themselves', 'what', 'which', 'who', 'whom', 'whose', 'this', 'that',
                'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
                'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing', 'will', 'would',
                'should', 'could', 'can', 'may', 'might', 'must', 'shall'
            }
            
            keywords = [word for word in words 
                       if len(word) >= min_length and word not in stop_words]
            
            # Count frequency
            word_freq = {}
            for word in keywords:
                word_freq[word] = word_freq.get(word, 0) + 1
            
            # Sort by frequency and return top keywords
            sorted_words = sorted(word_freq.items(), key=lambda x: x[1], reverse=True)
            return [word for word, freq in sorted_words[:max_keywords]]
            
        except Exception as e:
            self.logger.error(f"Error extracting keywords: {e}")
            return []
    
    def extract_sentences(self, text: str) -> List[str]:
        """Extract sentences from text"""
        try:
            # Simple sentence splitting
            sentences = re.split(r'[.!?]+', text)
            
            # Clean and filter sentences
            clean_sentences = []
            for sentence in sentences:
                sentence = sentence.strip()
                if len(sentence) > 10:  # Filter very short sentences
                    clean_sentences.append(sentence)
            
            return clean_sentences
            
        except Exception as e:
            self.logger.error(f"Error extracting sentences: {e}")
            return []
    
    def summarize_text(self, text: str, max_sentences: int = 3) -> str:
        """Create a simple extractive summary"""
        try:
            sentences = self.extract_sentences(text)
            
            if len(sentences) <= max_sentences:
                return text
            
            # Simple scoring based on sentence length and keyword frequency
            keywords = self.extract_keywords(text, max_keywords=10)
            
            sentence_scores = []
            for sentence in sentences:
                score = 0
                sentence_lower = sentence.lower()
                
                # Score based on keyword presence
                for keyword in keywords:
                    if keyword in sentence_lower:
                        score += 1
                
                # Prefer sentences of medium length
                if 50 <= len(sentence) <= 200:
                    score += 1
                
                sentence_scores.append((sentence, score))
            
            # Sort by score and take top sentences
            sorted_sentences = sorted(sentence_scores, key=lambda x: x[1], reverse=True)
            top_sentences = [sent for sent, score in sorted_sentences[:max_sentences]]
            
            return '. '.join(top_sentences) + '.'
            
        except Exception as e:
            self.logger.error(f"Error summarizing text: {e}")
            return text[:500] + "..." if len(text) > 500 else text
    
    def extract_citations(self, text: str) -> List[str]:
        """Extract citation patterns from academic text"""
        try:
            citations = []
            
            # Pattern for citations like [1], [2-5], [Smith et al., 2023]
            citation_patterns = [
                r'\[(\d+(?:-\d+)?(?:,\s*\d+(?:-\d+)?)*)\]',  # [1], [1-3], [1,2,3]
                r'\[([A-Za-z]+(?:\s+et\s+al\.)?(?:,\s*\d{4})?)\]',  # [Smith et al., 2023]
                r'\(([A-Za-z]+(?:\s+et\s+al\.)?(?:,\s*\d{4})?)\)',   # (Smith et al., 2023)
            ]
            
            for pattern in citation_patterns:
                matches = re.findall(pattern, text)
                citations.extend(matches)
            
            return list(set(citations))  # Remove duplicates
            
        except Exception as e:
            self.logger.error(f"Error extracting citations: {e}")
            return []
    
    def extract_technical_terms(self, text: str) -> List[str]:
        """Extract technical terms and acronyms"""
        try:
            terms = []
            
            # Find acronyms (2-5 uppercase letters)
            acronyms = re.findall(r'\b[A-Z]{2,5}\b', text)
            terms.extend(acronyms)
            
            # Find capitalized technical terms
            technical_terms = re.findall(r'\b[A-Z][a-z]+(?:[A-Z][a-z]*)*\b', text)
            terms.extend(technical_terms)
            
            # Find terms with numbers (like "Web3", "HTTP/2")
            alphanumeric_terms = re.findall(r'\b[A-Za-z]+\d+[A-Za-z]*\b', text)
            terms.extend(alphanumeric_terms)
            
            # Remove common words and filter by length
            common_words = {'The', 'This', 'That', 'These', 'Those', 'And', 'Or', 'But', 'If', 'Then'}
            terms = [term for term in terms if term not in common_words and len(term) >= 2]
            
            return list(set(terms))  # Remove duplicates
            
        except Exception as e:
            self.logger.error(f"Error extracting technical terms: {e}")
            return []
    
    def preprocess_for_embedding(self, text: str, max_length: int = 8000) -> str:
        """Preprocess text for embedding generation"""
        try:
            # Clean text
            clean_text = self.clean_text(text)
            
            # Truncate if too long
            if len(clean_text) > max_length:
                # Try to truncate at sentence boundary
                sentences = self.extract_sentences(clean_text)
                truncated = ""
                for sentence in sentences:
                    if len(truncated) + len(sentence) <= max_length:
                        truncated += sentence + ". "
                    else:
                        break
                
                if truncated:
                    clean_text = truncated.strip()
                else:
                    clean_text = clean_text[:max_length] + "..."
            
            return clean_text
            
        except Exception as e:
            self.logger.error(f"Error preprocessing text for embedding: {e}")
            return text[:max_length] if len(text) > max_length else text


class DocumentParser:
    """Parse different document formats"""
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    def parse_pdf_text(self, pdf_content: bytes) -> str:
        """Parse text from PDF content"""
        try:
            # This would use a proper PDF parsing library
            # For now, return placeholder
            return "PDF content would be extracted here"
            
        except Exception as e:
            self.logger.error(f"Error parsing PDF: {e}")
            return ""
    
    def parse_markdown(self, markdown_text: str) -> Dict[str, Any]:
        """Parse markdown and extract structure"""
        try:
            # Extract headers
            headers = re.findall(r'^#+\s*(.+)$', markdown_text, re.MULTILINE)
            
            # Extract code blocks
            code_blocks = re.findall(r'```(\w+)?\n(.*?)\n```', markdown_text, re.DOTALL)
            
            # Extract links
            links = re.findall(r'\[([^\]]+)\]\(([^)]+)\)', markdown_text)
            
            # Remove markdown formatting for clean text
            clean_text = re.sub(r'#+\s*', '', markdown_text)  # Remove headers
            clean_text = re.sub(r'\*\*(.*?)\*\*', r'\1', clean_text)  # Remove bold
            clean_text = re.sub(r'\*(.*?)\*', r'\1', clean_text)  # Remove italic
            clean_text = re.sub(r'```.*?\n(.*?)\n```', '', clean_text, flags=re.DOTALL)  # Remove code blocks
            clean_text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', clean_text)  # Remove links
            
            return {
                "headers": headers,
                "code_blocks": code_blocks,
                "links": links,
                "clean_text": clean_text.strip()
            }
            
        except Exception as e:
            self.logger.error(f"Error parsing markdown: {e}")
            return {"clean_text": markdown_text}
    
    def extract_code_info(self, code_text: str, language: str = None) -> Dict[str, Any]:
        """Extract information from code"""
        try:
            info = {
                "language": language,
                "line_count": len(code_text.split('\n')),
                "char_count": len(code_text),
                "functions": [],
                "classes": [],
                "imports": [],
                "comments": []
            }
            
            # Language-specific parsing
            if language in ['python', 'py']:
                info.update(self._parse_python_code(code_text))
            elif language in ['javascript', 'js', 'typescript', 'ts']:
                info.update(self._parse_javascript_code(code_text))
            elif language in ['java']:
                info.update(self._parse_java_code(code_text))
            elif language in ['go']:
                info.update(self._parse_go_code(code_text))
            
            return info
            
        except Exception as e:
            self.logger.error(f"Error extracting code info: {e}")
            return {"language": language, "error": str(e)}
    
    def _parse_python_code(self, code: str) -> Dict[str, Any]:
        """Parse Python code for functions, classes, imports"""
        try:
            functions = re.findall(r'def\s+(\w+)', code)
            classes = re.findall(r'class\s+(\w+)', code)
            imports = re.findall(r'(?:from\s+\w+\s+)?import\s+([^\n]+)', code)
            comments = re.findall(r'#.*$', code, re.MULTILINE)
            
            return {
                "functions": functions,
                "classes": classes,
                "imports": imports,
                "comments": comments
            }
        except:
            return {}
    
    def _parse_javascript_code(self, code: str) -> Dict[str, Any]:
        """Parse JavaScript/TypeScript code"""
        try:
            functions = re.findall(r'function\s+(\w+)|(\w+)\s*=\s*(?:function|\()', code)
            classes = re.findall(r'class\s+(\w+)', code)
            imports = re.findall(r'import.*?from\s+[\'"]([^\'"]+)[\'"]', code)
            comments = re.findall(r'//.*$|/\*.*?\*/', code, re.MULTILINE | re.DOTALL)
            
            # Flatten function names
            functions = [f[0] or f[1] for f in functions if f[0] or f[1]]
            
            return {
                "functions": functions,
                "classes": classes,
                "imports": imports,
                "comments": comments
            }
        except:
            return {}
    
    def _parse_java_code(self, code: str) -> Dict[str, Any]:
        """Parse Java code"""
        try:
            functions = re.findall(r'(?:public|private|protected)?\s*\w+\s+(\w+)\s*\([^)]*\)\s*{', code)
            classes = re.findall(r'(?:public\s+)?class\s+(\w+)', code)
            imports = re.findall(r'import\s+([^;]+);', code)
            comments = re.findall(r'//.*$|/\*.*?\*/', code, re.MULTILINE | re.DOTALL)
            
            return {
                "functions": functions,
                "classes": classes,
                "imports": imports,
                "comments": comments
            }
        except:
            return {}
    
    def _parse_go_code(self, code: str) -> Dict[str, Any]:
        """Parse Go code"""
        try:
            functions = re.findall(r'func\s+(?:\(\w+\s+\*?\w+\)\s+)?(\w+)', code)
            types = re.findall(r'type\s+(\w+)\s+(?:struct|interface)', code)
            imports = re.findall(r'import\s+(?:\(([^)]+)\)|"([^"]+)")', code)
            comments = re.findall(r'//.*$|/\*.*?\*/', code, re.MULTILINE | re.DOTALL)
            
            # Flatten imports
            flat_imports = []
            for imp in imports:
                if imp[0]:  # Multi-line import
                    flat_imports.extend(re.findall(r'"([^"]+)"', imp[0]))
                else:  # Single import
                    flat_imports.append(imp[1])
            
            return {
                "functions": functions,
                "classes": types,  # Go types instead of classes
                "imports": flat_imports,
                "comments": comments
            }
        except:
            return {}
