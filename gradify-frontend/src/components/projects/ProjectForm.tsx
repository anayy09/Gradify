import React, { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Textarea,
  Select,
  Switch,
  Button,
  Card,
  CardHeader,
  CardBody,
  Heading,
  IconButton,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  useColorModeValue,
  useToast,
  Divider,
  SimpleGrid,
} from '@chakra-ui/react';
import { FiPlus } from 'react-icons/fi';
import { useForm, Controller, type SubmitHandler } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '../../services/project';
import type { CreateProjectRequest, UpdateProjectRequest, Project } from '../../types';

interface ProjectFormProps {
  project?: Project;
  onSuccess: () => void;
  onCancel: () => void;
}

interface ProjectFormData {
  name: string;
  description: string;
  category: 'personal' | 'academic' | 'research' | 'work' | 'open_source';
  status: 'planning' | 'active' | 'completed' | 'on_hold' | 'cancelled';
  tech_stack: string[];
  languages: string[];
  frameworks: string[];
  databases: string[];
  deployment_platforms: string[];
  github_url: string;
  live_url: string;
  documentation_url: string;
  is_public: boolean;
  license: string;
  start_date: string;
  target_completion_date: string;
  estimated_hours: number;
  tags: string[];
  notes: string;
  is_featured: boolean;
}

const ProjectForm: React.FC<ProjectFormProps> = ({
  project,
  onSuccess,
  onCancel,
}) => {
  const [newTech, setNewTech] = useState('');
  const [newLanguage, setNewLanguage] = useState('');
  const [newFramework, setNewFramework] = useState('');
  const [newDatabase, setNewDatabase] = useState('');
  const [newPlatform, setNewPlatform] = useState('');
  const [newTag, setNewTag] = useState('');

  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const toast = useToast();
  const queryClient = useQueryClient();

  const {
    control,
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormData>({
    defaultValues: {
      name: project?.name || '',
      description: project?.description || '',
      category: (project?.category as ProjectFormData['category']) || 'personal',
      status: (project?.status as ProjectFormData['status']) || 'planning',
      tech_stack: project?.tech_stack || [],
      languages: project?.languages || [],
      frameworks: project?.frameworks || [],
      databases: project?.databases || [],
      deployment_platforms: project?.deployment_platforms || [],
      github_url: project?.github_url || '',
      live_url: project?.live_url || '',
      documentation_url: project?.documentation_url || '',
      is_public: project?.is_public ?? true,
      license: project?.license || '',
      start_date: project?.start_date?.split('T')[0] || '',
      target_completion_date: project?.target_completion_date?.split('T')[0] || '',
      estimated_hours: project?.estimated_hours || 0,
      tags: project?.tags || [],
      notes: project?.notes || '',
      is_featured: project?.is_featured || false,
    },
  });

  const watchedValues = watch();

  const createMutation = useMutation({
    mutationFn: (data: CreateProjectRequest) => projectService.createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projectStats'] });
      toast({
        title: 'Project created successfully',
        status: 'success',
        duration: 3000,
      });
      onSuccess();
    },
    onError: () => {
      toast({
        title: 'Error creating project',
        status: 'error',
        duration: 3000,
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProjectRequest }) =>
      projectService.updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projectStats'] });
      toast({
        title: 'Project updated successfully',
        status: 'success',
        duration: 3000,
      });
      onSuccess();
    },
    onError: () => {
      toast({
        title: 'Error updating project',
        status: 'error',
        duration: 3000,
      });
    },
  });

  const addArrayItem = (field: keyof ProjectFormData, value: string, setValue: Function) => {
    if (!value.trim()) return;
    
    const currentValues = getValues(field) as string[];
    if (!currentValues.includes(value.trim())) {
      setValue(field, [...currentValues, value.trim()]);
    }
  };

  const removeArrayItem = (field: keyof ProjectFormData, index: number, setValue: Function) => {
    const currentValues = getValues(field) as string[];
    setValue(field, currentValues.filter((_, i) => i !== index));
  };

  const onSubmit: SubmitHandler<ProjectFormData> = async (data) => {
    // Convert date strings (YYYY-MM-DD) to ISO strings (with time) or undefined
    const formattedData = {
      ...data,
      estimated_hours: data.estimated_hours || undefined,
      start_date: data.start_date ? new Date(data.start_date + 'T00:00:00Z').toISOString() : undefined,
      target_completion_date: data.target_completion_date ? new Date(data.target_completion_date + 'T00:00:00Z').toISOString() : undefined,
      github_url: data.github_url || undefined,
      live_url: data.live_url || undefined,
      documentation_url: data.documentation_url || undefined,
      license: data.license || undefined,
      notes: data.notes || undefined,
    };

    if (project) {
      updateMutation.mutate({ id: project.id, data: formattedData });
    } else {
      createMutation.mutate(formattedData);
    }
  };

  const categories = [
    { value: 'personal', label: 'Personal' },
    { value: 'academic', label: 'Academic' },
    { value: 'research', label: 'Research' },
    { value: 'work', label: 'Work' },
    { value: 'open_source', label: 'Open Source' },
  ];

  const statuses = [
    { value: 'planning', label: 'Planning' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
    { value: 'on_hold', label: 'On Hold' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <Box p={6} maxW="container.lg" mx="auto">
      <Card bg={cardBg} borderColor={borderColor}>
        <CardHeader>
          <Heading size="lg">
            {project ? 'Edit Project' : 'Create New Project'}
          </Heading>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)}>
            <VStack spacing={6} align="stretch">
              {/* Basic Information */}
              <Box>
                <Heading size="md" mb={4}>Basic Information</Heading>
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                  <FormControl isInvalid={!!errors.name}>
                    <FormLabel>Project Name *</FormLabel>
                    <Input
                      {...register('name', { required: 'Project name is required' })}
                      placeholder="Enter project name"
                    />
                    <FormErrorMessage>{errors.name?.message}</FormErrorMessage>
                  </FormControl>

                  <FormControl isInvalid={!!errors.category}>
                    <FormLabel>Category *</FormLabel>
                    <Select {...register('category', { required: 'Category is required' })}>
                      {categories.map(category => (
                        <option key={category.value} value={category.value}>
                          {category.label}
                        </option>
                      ))}
                    </Select>
                    <FormErrorMessage>{errors.category?.message}</FormErrorMessage>
                  </FormControl>
                </SimpleGrid>

                <FormControl mt={4}>
                  <FormLabel>Description</FormLabel>
                  <Textarea
                    {...register('description')}
                    placeholder="Describe your project..."
                    rows={4}
                  />
                </FormControl>

                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mt={4}>
                  <FormControl>
                    <FormLabel>Status</FormLabel>
                    <Select {...register('status')}>
                      {statuses.map(status => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl>
                    <FormLabel>Estimated Hours</FormLabel>
                    <Input
                      type="number"
                      {...register('estimated_hours', { valueAsNumber: true })}
                      placeholder="0"
                      min="0"
                    />
                  </FormControl>
                </SimpleGrid>
              </Box>

              <Divider />

              {/* Timeline */}
              <Box>
                <Heading size="md" mb={4}>Timeline</Heading>
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                  <FormControl>
                    <FormLabel>Start Date</FormLabel>
                    <Input
                      type="date"
                      {...register('start_date')}
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Target Completion Date</FormLabel>
                    <Input
                      type="date"
                      {...register('target_completion_date')}
                    />
                  </FormControl>
                </SimpleGrid>
              </Box>

              <Divider />

              {/* Technology Stack */}
              <Box>
                <Heading size="md" mb={4}>Technology Stack</Heading>
                
                {/* Tech Stack */}
                <FormControl mb={4}>
                  <FormLabel>Technologies</FormLabel>
                  <HStack mb={2}>
                    <Input
                      value={newTech}
                      onChange={(e) => setNewTech(e.target.value)}
                      placeholder="Add technology..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addArrayItem('tech_stack', newTech, setValue);
                          setNewTech('');
                        }
                      }}
                    />
                    <IconButton
                      aria-label="Add technology"
                      icon={<FiPlus />}
                      onClick={() => {
                        addArrayItem('tech_stack', newTech, setValue);
                        setNewTech('');
                      }}
                    />
                  </HStack>
                  <Wrap>
                    {watchedValues.tech_stack?.map((tech, index) => (
                      <WrapItem key={index}>
                        <Tag>
                          <TagLabel>{tech}</TagLabel>
                          <TagCloseButton
                            onClick={() => removeArrayItem('tech_stack', index, setValue)}
                          />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </FormControl>

                {/* Languages */}
                <FormControl mb={4}>
                  <FormLabel>Programming Languages</FormLabel>
                  <HStack mb={2}>
                    <Input
                      value={newLanguage}
                      onChange={(e) => setNewLanguage(e.target.value)}
                      placeholder="Add language..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addArrayItem('languages', newLanguage, setValue);
                          setNewLanguage('');
                        }
                      }}
                    />
                    <IconButton
                      aria-label="Add language"
                      icon={<FiPlus />}
                      onClick={() => {
                        addArrayItem('languages', newLanguage, setValue);
                        setNewLanguage('');
                      }}
                    />
                  </HStack>
                  <Wrap>
                    {watchedValues.languages?.map((lang, index) => (
                      <WrapItem key={index}>
                        <Tag colorScheme="blue">
                          <TagLabel>{lang}</TagLabel>
                          <TagCloseButton
                            onClick={() => removeArrayItem('languages', index, setValue)}
                          />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </FormControl>

                {/* Frameworks */}
                <FormControl mb={4}>
                  <FormLabel>Frameworks & Libraries</FormLabel>
                  <HStack mb={2}>
                    <Input
                      value={newFramework}
                      onChange={(e) => setNewFramework(e.target.value)}
                      placeholder="Add framework..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addArrayItem('frameworks', newFramework, setValue);
                          setNewFramework('');
                        }
                      }}
                    />
                    <IconButton
                      aria-label="Add framework"
                      icon={<FiPlus />}
                      onClick={() => {
                        addArrayItem('frameworks', newFramework, setValue);
                        setNewFramework('');
                      }}
                    />
                  </HStack>
                  <Wrap>
                    {watchedValues.frameworks?.map((framework, index) => (
                      <WrapItem key={index}>
                        <Tag colorScheme="green">
                          <TagLabel>{framework}</TagLabel>
                          <TagCloseButton
                            onClick={() => removeArrayItem('frameworks', index, setValue)}
                          />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </FormControl>

                {/* Databases */}
                <FormControl mb={4}>
                  <FormLabel>Databases</FormLabel>
                  <HStack mb={2}>
                    <Input
                      value={newDatabase}
                      onChange={(e) => setNewDatabase(e.target.value)}
                      placeholder="Add database..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addArrayItem('databases', newDatabase, setValue);
                          setNewDatabase('');
                        }
                      }}
                    />
                    <IconButton
                      aria-label="Add database"
                      icon={<FiPlus />}
                      onClick={() => {
                        addArrayItem('databases', newDatabase, setValue);
                        setNewDatabase('');
                      }}
                    />
                  </HStack>
                  <Wrap>
                    {watchedValues.databases?.map((db, index) => (
                      <WrapItem key={index}>
                        <Tag colorScheme="purple">
                          <TagLabel>{db}</TagLabel>
                          <TagCloseButton
                            onClick={() => removeArrayItem('databases', index, setValue)}
                          />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </FormControl>

                {/* Deployment Platforms */}
                <FormControl>
                  <FormLabel>Deployment Platforms</FormLabel>
                  <HStack mb={2}>
                    <Input
                      value={newPlatform}
                      onChange={(e) => setNewPlatform(e.target.value)}
                      placeholder="Add platform..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addArrayItem('deployment_platforms', newPlatform, setValue);
                          setNewPlatform('');
                        }
                      }}
                    />
                    <IconButton
                      aria-label="Add platform"
                      icon={<FiPlus />}
                      onClick={() => {
                        addArrayItem('deployment_platforms', newPlatform, setValue);
                        setNewPlatform('');
                      }}
                    />
                  </HStack>
                  <Wrap>
                    {watchedValues.deployment_platforms?.map((platform, index) => (
                      <WrapItem key={index}>
                        <Tag colorScheme="orange">
                          <TagLabel>{platform}</TagLabel>
                          <TagCloseButton
                            onClick={() => removeArrayItem('deployment_platforms', index, setValue)}
                          />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </FormControl>
              </Box>

              <Divider />

              {/* Links & Resources */}
              <Box>
                <Heading size="md" mb={4}>Links & Resources</Heading>
                <SimpleGrid columns={{ base: 1, md: 1 }} spacing={4}>
                  <FormControl>
                    <FormLabel>GitHub Repository</FormLabel>
                    <Input
                      {...register('github_url')}
                      placeholder="https://github.com/username/repo"
                      type="url"
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Live Demo URL</FormLabel>
                    <Input
                      {...register('live_url')}
                      placeholder="https://yourproject.com"
                      type="url"
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Documentation URL</FormLabel>
                    <Input
                      {...register('documentation_url')}
                      placeholder="https://docs.yourproject.com"
                      type="url"
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>License</FormLabel>
                    <Input
                      {...register('license')}
                      placeholder="e.g., MIT, Apache 2.0, GPL-3.0"
                    />
                  </FormControl>
                </SimpleGrid>
              </Box>

              <Divider />

              {/* Tags and Notes */}
              <Box>
                <Heading size="md" mb={4}>Additional Information</Heading>
                
                <FormControl mb={4}>
                  <FormLabel>Tags</FormLabel>
                  <HStack mb={2}>
                    <Input
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      placeholder="Add tag..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addArrayItem('tags', newTag, setValue);
                          setNewTag('');
                        }
                      }}
                    />
                    <IconButton
                      aria-label="Add tag"
                      icon={<FiPlus />}
                      onClick={() => {
                        addArrayItem('tags', newTag, setValue);
                        setNewTag('');
                      }}
                    />
                  </HStack>
                  <Wrap>
                    {watchedValues.tags?.map((tag, index) => (
                      <WrapItem key={index}>
                        <Tag colorScheme="gray">
                          <TagLabel>{tag}</TagLabel>
                          <TagCloseButton
                            onClick={() => removeArrayItem('tags', index, setValue)}
                          />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </FormControl>

                <FormControl>
                  <FormLabel>Notes</FormLabel>
                  <Textarea
                    {...register('notes')}
                    placeholder="Additional notes about the project..."
                    rows={4}
                  />
                </FormControl>
              </Box>

              <Divider />

              {/* Settings */}
              <Box>
                <Heading size="md" mb={4}>Settings</Heading>
                <VStack align="start" spacing={4}>
                  <FormControl display="flex" alignItems="center">
                    <FormLabel mb="0">Public Project</FormLabel>
                    <Controller
                      control={control}
                      name="is_public"
                      render={({ field: { onChange, value } }) => (
                        <Switch isChecked={value} onChange={onChange} />
                      )}
                    />
                  </FormControl>

                  <FormControl display="flex" alignItems="center">
                    <FormLabel mb="0">Featured Project</FormLabel>
                    <Controller
                      control={control}
                      name="is_featured"
                      render={({ field: { onChange, value } }) => (
                        <Switch isChecked={value} onChange={onChange} />
                      )}
                    />
                  </FormControl>
                </VStack>
              </Box>

              {/* Actions */}
              <HStack spacing={4} justify="flex-end">
                <Button variant="outline" onClick={onCancel}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  colorScheme="blue"
                  isLoading={isSubmitting || createMutation.isPending || updateMutation.isPending}
                >
                  {project ? 'Update Project' : 'Create Project'}
                </Button>
              </HStack>
            </VStack>
          </form>
        </CardBody>
      </Card>
    </Box>
  );
};

export default ProjectForm;
