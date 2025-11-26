import React from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  VStack,
  HStack,
  Heading,
  Text,
  Switch,
  FormErrorMessage,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  useToast,
} from '@chakra-ui/react';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { researchService } from '../../services/research';
import type { CreateResearchPaperRequest, ResearchPaper } from '../../types';

interface ResearchPaperFormProps {
  paper?: ResearchPaper;
  onSubmit?: () => void;
  onCancel?: () => void;
}

const ResearchPaperForm: React.FC<ResearchPaperFormProps> = ({
  paper,
  onSubmit,
  onCancel,
}) => {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [keywordInput, setKeywordInput] = React.useState('');
  const [authorInput, setAuthorInput] = React.useState('');
  const [keywords, setKeywords] = React.useState<string[]>(paper?.keywords || []);
  const [authors, setAuthors] = React.useState<string[]>(paper?.authors || []);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CreateResearchPaperRequest>({
    defaultValues: {
      title: paper?.title || '',
      abstract: paper?.abstract || '',
      status: paper?.status || 'draft',
      venue_type: paper?.venue_type || '',
      venue_name: paper?.venue_name || '',
      venue_acronym: paper?.venue_acronym || '',
      research_area: paper?.research_area || '',
      future_work: paper?.future_work || '',
      notes: paper?.notes || '',
      is_public: paper?.is_public || false,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateResearchPaperRequest) => 
      researchService.createPaper({ ...data, keywords, authors }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['research-papers'] });
      toast({
        title: 'Success',
        description: 'Research paper created successfully',
        status: 'success',
        duration: 3000,
      });
      onSubmit?.();
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to create paper',
        status: 'error',
        duration: 5000,
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateResearchPaperRequest) => 
      researchService.updatePaper(paper!.id, { ...data, keywords, authors }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['research-papers'] });
      toast({
        title: 'Success',
        description: 'Research paper updated successfully',
        status: 'success',
        duration: 3000,
      });
      onSubmit?.();
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to update paper',
        status: 'error',
        duration: 5000,
      });
    },
  });

  const onFormSubmit = (data: CreateResearchPaperRequest) => {
    if (paper) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const addKeyword = () => {
    if (keywordInput.trim() && !keywords.includes(keywordInput.trim())) {
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput('');
    }
  };

  const removeKeyword = (index: number) => {
    setKeywords(keywords.filter((_, i) => i !== index));
  };

  const addAuthor = () => {
    if (authorInput.trim() && !authors.includes(authorInput.trim())) {
      setAuthors([...authors, authorInput.trim()]);
      setAuthorInput('');
    }
  };

  const removeAuthor = (index: number) => {
    setAuthors(authors.filter((_, i) => i !== index));
  };

  const handleKeywordKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addKeyword();
    }
  };

  const handleAuthorKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addAuthor();
    }
  };

  return (
    <Box maxW="4xl" mx="auto">
      <form onSubmit={handleSubmit(onFormSubmit)}>
        <VStack spacing={6} align="stretch">
          <Heading size="lg">
            {paper ? 'Edit Research Paper' : 'Add Research Paper'}
          </Heading>

          {/* Basic Information */}
          <VStack spacing={4} align="stretch">
            <Heading size="md" color="brand.600">Basic Information</Heading>
            
            <FormControl isInvalid={!!errors.title}>
              <FormLabel>Title</FormLabel>
              <Input
                {...register('title', { required: 'Title is required' })}
                placeholder="Enter paper title"
              />
              <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
            </FormControl>

            <FormControl>
              <FormLabel>Abstract</FormLabel>
              <Textarea
                {...register('abstract')}
                placeholder="Enter paper abstract"
                rows={4}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Authors</FormLabel>
              <VStack spacing={2} align="stretch">
                <HStack>
                  <Input
                    value={authorInput}
                    onChange={(e) => setAuthorInput(e.target.value)}
                    onKeyPress={handleAuthorKeyPress}
                    placeholder="Enter author name and press Enter"
                  />
                  <Button onClick={addAuthor} disabled={!authorInput.trim()}>
                    Add
                  </Button>
                </HStack>
                <Wrap>
                  {authors.map((author, index) => (
                    <WrapItem key={index}>
                      <Tag size="md" colorScheme="blue">
                        <TagLabel>{author}</TagLabel>
                        <TagCloseButton onClick={() => removeAuthor(index)} />
                      </Tag>
                    </WrapItem>
                  ))}
                </Wrap>
              </VStack>
            </FormControl>
          </VStack>

          {/* Publication Details */}
          <VStack spacing={4} align="stretch">
            <Heading size="md" color="brand.600">Publication Details</Heading>
            
            <HStack spacing={4}>
              <FormControl>
                <FormLabel>Status</FormLabel>
                <Select {...register('status')}>
                  <option value="draft">Draft</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="revision_required">Revision Required</option>
                  <option value="accepted">Accepted</option>
                  <option value="published">Published</option>
                  <option value="rejected">Rejected</option>
                </Select>
              </FormControl>

              <FormControl>
                <FormLabel>Venue Type</FormLabel>
                <Select {...register('venue_type')}>
                  <option value="">Select venue type</option>
                  <option value="conference">Conference</option>
                  <option value="journal">Journal</option>
                  <option value="workshop">Workshop</option>
                  <option value="preprint">Preprint</option>
                  <option value="thesis">Thesis</option>
                </Select>
              </FormControl>
            </HStack>

            <HStack spacing={4}>
              <FormControl>
                <FormLabel>Venue Name</FormLabel>
                <Input
                  {...register('venue_name')}
                  placeholder="e.g., IEEE Computer Vision and Pattern Recognition"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Venue Acronym</FormLabel>
                <Input
                  {...register('venue_acronym')}
                  placeholder="e.g., CVPR"
                />
              </FormControl>
            </HStack>

            <FormControl>
              <FormLabel>Research Area</FormLabel>
              <Input
                {...register('research_area')}
                placeholder="e.g., Machine Learning, Computer Vision"
              />
            </FormControl>
          </VStack>

          {/* Keywords */}
          <VStack spacing={4} align="stretch">
            <Heading size="md" color="brand.600">Keywords</Heading>
            
            <VStack spacing={2} align="stretch">
              <HStack>
                <Input
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyPress={handleKeywordKeyPress}
                  placeholder="Enter keyword and press Enter"
                />
                <Button onClick={addKeyword} disabled={!keywordInput.trim()}>
                  Add
                </Button>
              </HStack>
              <Wrap>
                {keywords.map((keyword, index) => (
                  <WrapItem key={index}>
                    <Tag size="md" colorScheme="green">
                      <TagLabel>{keyword}</TagLabel>
                      <TagCloseButton onClick={() => removeKeyword(index)} />
                    </Tag>
                  </WrapItem>
                ))}
              </Wrap>
            </VStack>
          </VStack>

          {/* Research Content */}
          <VStack spacing={4} align="stretch">
            <Heading size="md" color="brand.600">Research Content</Heading>
            
            <FormControl>
              <FormLabel>Future Work</FormLabel>
              <Textarea
                {...register('future_work')}
                placeholder="Describe future research directions"
                rows={3}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Notes</FormLabel>
              <Textarea
                {...register('notes')}
                placeholder="Additional notes or comments"
                rows={3}
              />
            </FormControl>
          </VStack>

          {/* Settings */}
          <VStack spacing={4} align="stretch">
            <Heading size="md" color="brand.600">Settings</Heading>
            
            <FormControl display="flex" alignItems="center">
              <FormLabel mb={0}>Make this paper public</FormLabel>
              <Controller
                name="is_public"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Switch
                    isChecked={value}
                    onChange={onChange}
                    colorScheme="brand"
                  />
                )}
              />
            </FormControl>
            <Text fontSize="sm" color="gray.500">
              Public papers can be viewed by other users in the platform
            </Text>
          </VStack>

          {/* Form Actions */}
          <HStack spacing={4} pt={4}>
            <Button
              type="submit"
              colorScheme="brand"
              isLoading={isSubmitting || createMutation.isPending || updateMutation.isPending}
              loadingText={paper ? 'Updating...' : 'Creating...'}
            >
              {paper ? 'Update Paper' : 'Create Paper'}
            </Button>
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </HStack>
        </VStack>
      </form>
    </Box>
  );
};

export default ResearchPaperForm;
