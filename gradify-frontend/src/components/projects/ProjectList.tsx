import React, { useState } from 'react';
import {
  Box,
  Card,
  CardHeader,
  CardBody,
  Heading,
  Text,
  VStack,
  HStack,
  Badge,
  Button,
  Input,
  Select,
  Wrap,
  WrapItem,
  useColorModeValue,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Icon,
  Link,
  Tooltip,
  Flex,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
  Spinner,
  Alert,
  AlertIcon,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
} from '@chakra-ui/react';
import {
  FiSearch,
  FiMoreVertical,
  FiEdit,
  FiTrash2,
  FiStar,
  FiGithub,
  FiExternalLink,
  FiCode,
  FiGitBranch,
  FiTrendingUp,
  FiBookOpen,
  FiTarget,
  FiPlus,
} from 'react-icons/fi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { projectService } from '../../services/project';
import type { Project, ProjectFilters } from '../../types';

interface ProjectListProps {
  onEditProject: (project: Project) => void;
  onCreateProject: () => void;
}

const ProjectList: React.FC<ProjectListProps> = ({
  onEditProject,
  onCreateProject,
}) => {
  const [filters, setFilters] = useState<ProjectFilters>({
    page: 1,
    limit: 12,
    sort_by: 'updated_at',
    sort_order: 'desc',
  });
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();

  const queryClient = useQueryClient();

  const {
    data: projectsResponse,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['projects', filters],
    queryFn: () => projectService.getProjects(filters),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => projectService.deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projectStats'] });
      onDeleteClose();
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: ({ id, featured }: { id: string; featured: boolean }) =>
      projectService.toggleFeaturedStatus(id, featured),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['featuredProjects'] });
    },
  });

  const handleSearchChange = (value: string) => {
    setFilters(prev => ({ ...prev, search: value || undefined, page: 1 }));
  };

  const handleFilterChange = (field: keyof ProjectFilters, value: any) => {
    setFilters(prev => ({ ...prev, [field]: value || undefined, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleDeleteProject = (project: Project) => {
    setSelectedProject(project);
    onDeleteOpen();
  };

  const confirmDelete = () => {
    if (selectedProject) {
      deleteMutation.mutate(selectedProject.id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'green';
      case 'active':
        return 'blue';
      case 'planning':
        return 'purple';
      case 'on_hold':
        return 'orange';
      case 'cancelled':
        return 'red';
      default:
        return 'gray';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'academic':
        return FiBookOpen;
      case 'research':
        return FiTarget;
      case 'work':
        return FiCode;
      case 'open_source':
        return FiGithub;
      default:
        return FiCode;
    }
  };

  const getComplexityColor = (score?: number) => {
    if (!score) return 'gray';
    if (score <= 3) return 'green';
    if (score <= 6) return 'yellow';
    if (score <= 8) return 'orange';
    return 'red';
  };

  const categories = ['personal', 'academic', 'research', 'work', 'open_source'];
  const statuses = ['planning', 'active', 'completed', 'on_hold', 'cancelled'];
  const skillLevels = ['beginner', 'intermediate', 'advanced'];

  if (error) {
    return (
      <Alert status="error">
        <AlertIcon />
        Error loading projects. Please try again.
      </Alert>
    );
  }

  return (
    <Box p={6} maxW="container.xl" mx="auto">
      <VStack spacing={6} align="stretch">
        {/* Header */}
        <Flex justify="space-between" align="center">
          <Heading size="lg" color="blue.500">
            Project Portfolio
          </Heading>
          <Button onClick={onCreateProject} colorScheme="blue" leftIcon={<FiPlus />}>
            New Project
          </Button>
        </Flex>

        {/* Filters */}
        <Card bg={cardBg} borderColor={borderColor}>
          <CardBody>
            <VStack spacing={4}>
              <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4} w="full">
                <InputGroup>
                  <InputLeftElement pointerEvents="none">
                    <Icon as={FiSearch} color="gray.400" />
                  </InputLeftElement>
                  <Input
                    placeholder="Search projects..."
                    value={filters.search || ''}
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />
                </InputGroup>

                <Select
                  placeholder="All Categories"
                  value={filters.category || ''}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </Select>

                <Select
                  placeholder="All Statuses"
                  value={filters.status || ''}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                    </option>
                  ))}
                </Select>

                <Select
                  placeholder="All Skill Levels"
                  value={filters.skill_level || ''}
                  onChange={(e) => handleFilterChange('skill_level', e.target.value)}
                >
                  {skillLevels.map(level => (
                    <option key={level} value={level}>
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </option>
                  ))}
                </Select>
              </SimpleGrid>

              <HStack spacing={4} w="full">
                <Select
                  placeholder="Sort by..."
                  value={filters.sort_by || ''}
                  onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                  maxW="200px"
                >
                  <option value="name">Name</option>
                  <option value="created_at">Created Date</option>
                  <option value="updated_at">Updated Date</option>
                  <option value="complexity_score">Complexity</option>
                  <option value="stars">Stars</option>
                </Select>

                <Select
                  value={filters.sort_order || 'desc'}
                  onChange={(e) => handleFilterChange('sort_order', e.target.value)}
                  maxW="150px"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </Select>
              </HStack>
            </VStack>
          </CardBody>
        </Card>

        {/* Project Grid */}
        {isLoading ? (
          <Flex justify="center" py={10}>
            <Spinner size="lg" />
          </Flex>
        ) : (
          <>
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
              {projectsResponse?.projects.map((project: Project) => (
                <Card key={project.id} bg={cardBg} borderColor={borderColor} position="relative">
                  <CardHeader pb={3}>
                    <Flex justify="space-between" align="start">
                      <VStack align="start" spacing={1} flex={1}>
                        <HStack>
                          <Icon as={getCategoryIcon(project.category)} color="blue.400" />
                          <Heading size="md" noOfLines={1}>
                            {project.name}
                          </Heading>
                          {project.is_featured && <Icon as={FiStar} color="yellow.400" />}
                        </HStack>
                        <Badge colorScheme={getStatusColor(project.status)} size="sm">
                          {project.status.replace('_', ' ')}
                        </Badge>
                      </VStack>

                      <Menu>
                        <MenuButton
                          as={IconButton}
                          icon={<FiMoreVertical />}
                          variant="ghost"
                          size="sm"
                        />
                        <MenuList>
                          <MenuItem icon={<FiEdit />} onClick={() => onEditProject(project)}>
                            Edit Project
                          </MenuItem>
                          <MenuItem 
                            icon={<FiStar />} 
                            onClick={() => toggleFeaturedMutation.mutate({
                              id: project.id,
                              featured: !project.is_featured
                            })}
                          >
                            {project.is_featured ? 'Remove from Featured' : 'Add to Featured'}
                          </MenuItem>
                          <MenuItem 
                            icon={<FiTrash2 />} 
                            color="red.500"
                            onClick={() => handleDeleteProject(project)}
                          >
                            Delete Project
                          </MenuItem>
                        </MenuList>
                      </Menu>
                    </Flex>
                  </CardHeader>

                  <CardBody pt={0}>
                    <VStack align="stretch" spacing={4}>
                      <Text fontSize="sm" color="gray.600" noOfLines={3}>
                        {project.description || 'No description provided'}
                      </Text>

                      {/* Tech Stack */}
                      {project.tech_stack && project.tech_stack.length > 0 && (
                        <Box>
                          <Text fontSize="xs" fontWeight="semibold" mb={2} color="gray.500">
                            Tech Stack
                          </Text>
                          <Wrap spacing={1}>
                            {project.tech_stack.slice(0, 4).map((tech) => (
                              <WrapItem key={tech}>
                                <Badge variant="outline" size="sm">
                                  {tech}
                                </Badge>
                              </WrapItem>
                            ))}
                            {project.tech_stack.length > 4 && (
                              <WrapItem>
                                <Badge variant="outline" size="sm" color="gray.500">
                                  +{project.tech_stack.length - 4} more
                                </Badge>
                              </WrapItem>
                            )}
                          </Wrap>
                        </Box>
                      )}

                      {/* Project Stats */}
                      <SimpleGrid columns={2} spacing={4} fontSize="sm">
                        {project.complexity_score && (
                          <VStack spacing={1}>
                            <HStack>
                              <Icon as={FiTrendingUp} color={`${getComplexityColor(project.complexity_score)}.400`} />
                              <Text fontSize="xs" color="gray.500">Complexity</Text>
                            </HStack>
                            <Text fontWeight="semibold">
                              {project.complexity_score}/10
                            </Text>
                          </VStack>
                        )}

                        {project.stars > 0 && (
                          <VStack spacing={1}>
                            <HStack>
                              <Icon as={FiStar} color="yellow.400" />
                              <Text fontSize="xs" color="gray.500">Stars</Text>
                            </HStack>
                            <Text fontWeight="semibold">{project.stars}</Text>
                          </VStack>
                        )}

                        {project.commit_count > 0 && (
                          <VStack spacing={1}>
                            <HStack>
                              <Icon as={FiGitBranch} color="gray.400" />
                              <Text fontSize="xs" color="gray.500">Commits</Text>
                            </HStack>
                            <Text fontWeight="semibold">{project.commit_count}</Text>
                          </VStack>
                        )}

                        {project.skill_level && (
                          <VStack spacing={1}>
                            <HStack>
                              <Icon as={FiCode} color="blue.400" />
                              <Text fontSize="xs" color="gray.500">Level</Text>
                            </HStack>
                            <Text fontWeight="semibold" textTransform="capitalize">
                              {project.skill_level}
                            </Text>
                          </VStack>
                        )}
                      </SimpleGrid>

                      {/* Links */}
                      <HStack spacing={2}>
                        {project.github_url && (
                          <Tooltip label="View on GitHub">
                            <IconButton
                              as={Link}
                              href={project.github_url}
                              isExternal
                              aria-label="GitHub"
                              icon={<FiGithub />}
                              size="sm"
                              variant="outline"
                            />
                          </Tooltip>
                        )}
                        {project.live_url && (
                          <Tooltip label="View Live Demo">
                            <IconButton
                              as={Link}
                              href={project.live_url}
                              isExternal
                              aria-label="Live Demo"
                              icon={<FiExternalLink />}
                              size="sm"
                              variant="outline"
                            />
                          </Tooltip>
                        )}
                        {project.documentation_url && (
                          <Tooltip label="View Documentation">
                            <IconButton
                              as={Link}
                              href={project.documentation_url}
                              isExternal
                              aria-label="Documentation"
                              icon={<FiBookOpen />}
                              size="sm"
                              variant="outline"
                            />
                          </Tooltip>
                        )}
                      </HStack>

                      {/* Footer */}
                      <HStack justify="space-between" fontSize="xs" color="gray.500">
                        <Text>
                          Updated {format(parseISO(project.updated_at), 'MMM dd, yyyy')}
                        </Text>
                        <Badge colorScheme="gray" variant="outline">
                          {project.category}
                        </Badge>
                      </HStack>
                    </VStack>
                  </CardBody>
                </Card>
              ))}
            </SimpleGrid>

            {/* Pagination */}
            {projectsResponse && projectsResponse.pagination.total_pages > 1 && (
              <Flex justify="center" align="center" gap={4}>
                <Button
                  size="sm"
                  onClick={() => handlePageChange(filters.page! - 1)}
                  isDisabled={filters.page === 1}
                >
                  Previous
                </Button>
                <Text fontSize="sm">
                  Page {filters.page} of {projectsResponse.pagination.total_pages}
                </Text>
                <Button
                  size="sm"
                  onClick={() => handlePageChange(filters.page! + 1)}
                  isDisabled={filters.page === projectsResponse.pagination.total_pages}
                >
                  Next
                </Button>
              </Flex>
            )}

            {/* Empty State */}
            {projectsResponse?.projects.length === 0 && (
              <Card bg={cardBg} borderColor={borderColor}>
                <CardBody textAlign="center" py={10}>
                  <VStack spacing={4}>
                    <Icon as={FiCode} size="lg" color="gray.400" />
                    <Heading size="md" color="gray.500">
                      No projects found
                    </Heading>
                    <Text color="gray.500">
                      {filters.search || filters.category || filters.status
                        ? 'Try adjusting your filters or search terms.'
                        : 'Get started by creating your first project.'}
                    </Text>
                    <Button onClick={onCreateProject} colorScheme="blue">
                      Create Project
                    </Button>
                  </VStack>
                </CardBody>
              </Card>
            )}
          </>
        )}
      </VStack>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Delete Project</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <Text>
              Are you sure you want to delete "{selectedProject?.name}"? This action cannot be undone.
            </Text>
            <HStack spacing={4} mt={6}>
              <Button variant="outline" onClick={onDeleteClose}>
                Cancel
              </Button>
              <Button
                colorScheme="red"
                onClick={confirmDelete}
                isLoading={deleteMutation.isPending}
              >
                Delete
              </Button>
            </HStack>
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ProjectList;
